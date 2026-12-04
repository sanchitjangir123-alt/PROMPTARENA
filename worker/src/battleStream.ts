import { createProviderStream } from './gateway'
import { ProviderError, type Env } from './providers/types'

const encoder = new TextEncoder()

type StreamEvent = {
  type: 'battle_started' | 'delta' | 'done' | 'error' | 'battle_done'
  battleId: string
  contestantId?: string
  providerId?: string
  text?: string
  model?: string
  provider?: string
  latencyMs?: number
  timeToFirstTokenMs?: number
  error?: string
  durationMs?: number
  completedCount?: number
  failedCount?: number
}

type ContestantOutcome = 'completed' | 'failed'

function parseSSEBlock(block: string): { event: string; data: string } {
  let event = ''
  const data: string[] = []

  for (const line of block.split(/\r?\n/)) {
    if (line.startsWith('event:')) event = line.slice(6).trim()
    if (line.startsWith('data:')) data.push(line.slice(5).trim())
  }

  return { event, data: data.join('\n') }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function consumeProvider(
  battleId: string,
  providerId: string,
  contestantId: string,
  prompt: string,
  env: Env,
  signal: AbortSignal,
  send: (event: StreamEvent) => void,
): Promise<ContestantOutcome> {
  const startedAt = performance.now()
  let firstTokenAt: number | undefined

  const timeToFirstTokenMs = () =>
    firstTokenAt === undefined
      ? undefined
      : Math.round(firstTokenAt - startedAt)

  try {
    const { response, model, provider } =
      await createProviderStream(providerId, prompt, env, signal)

    if (!response.body) {
      throw new ProviderError('Provider returned no stream', 502)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    const modelOutputIndexes = new Set<number>()

    const processBlock = (block: string) => {
      if (!block.trim()) return

      const { event: eventName, data: rawData } = parseSSEBlock(block)
      if (!rawData || rawData === '[DONE]') return

      let parsed: unknown
      try {
        parsed = JSON.parse(rawData)
      } catch {
        return
      }

      if (!isRecord(parsed)) return
      const payload = parsed

      const eventType =
        typeof payload.event_type === 'string'
          ? payload.event_type
          : typeof payload.type === 'string'
            ? payload.type
            : eventName

      if (providerId === 'google') {
        if (eventType === 'step.start') {
          const step = isRecord(payload.step) ? payload.step : payload
          const index = payload.index

          if (
            step.type === 'model_output' &&
            typeof index === 'number'
          ) {
            modelOutputIndexes.add(index)
          }
          return
        }

        if (eventType === 'step.delta') {
          const index = payload.index
          if (typeof index !== 'number' || !modelOutputIndexes.has(index)) {
            return
          }

          const delta = isRecord(payload.delta) ? payload.delta : undefined

          if (
            delta?.type === 'text' &&
            typeof delta.text === 'string' &&
            delta.text
          ) {
            firstTokenAt ??= performance.now()
            send({
              type: 'delta',
              battleId,
              contestantId,
              providerId,
              text: delta.text,
            })
          }
          return
        }

        if (eventType === 'step.stop') {
          const index = payload.index
          if (typeof index === 'number') {
            modelOutputIndexes.delete(index)
          }
          return
        }

        if (eventType === 'error' || eventType === 'interaction.error') {
          const providerError = isRecord(payload.error)
            ? payload.error
            : undefined

          throw new Error(
            typeof providerError?.message === 'string'
              ? providerError.message
              : 'Gemini stream failed',
          )
        }
        return
      }

      if (payload.error) {
        const providerError = isRecord(payload.error)
          ? payload.error
          : undefined

        throw new Error(
          typeof providerError?.message === 'string'
            ? providerError.message
            : 'Groq stream failed',
        )
      }

      const choices = payload.choices
      const firstChoice = Array.isArray(choices) ? choices[0] : undefined
      const choiceDelta =
        isRecord(firstChoice) && isRecord(firstChoice.delta)
          ? firstChoice.delta
          : undefined
      const text = choiceDelta?.content
      if (typeof text === 'string' && text) {
        firstTokenAt ??= performance.now()

        send({
          type: 'delta',
          battleId,
          contestantId,
          providerId,
          text,
        })
      }
    }

    try {
      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        const blocks = buffer.split(/\r?\n\r?\n/)
        buffer = blocks.pop() || ''

        for (const block of blocks) {
          processBlock(block)
        }
      }

      buffer += decoder.decode()

      if (buffer.trim()) {
        processBlock(buffer)
      }
    } finally {
      reader.releaseLock()
    }

    send({
      type: 'done',
      battleId,
      contestantId,
      providerId,
      model,
      provider,
      latencyMs: Math.round(performance.now() - startedAt),
      timeToFirstTokenMs: timeToFirstTokenMs(),
    })

    return 'completed'
  } catch (error) {
    if (signal.aborted) return 'failed'
    send({
      type: 'error',
      battleId,
      contestantId,
      providerId,
      error:
        error instanceof ProviderError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'AI request failed',
      latencyMs: Math.round(performance.now() - startedAt),
      timeToFirstTokenMs: timeToFirstTokenMs(),
    })

    return 'failed'
  }
}

export function createBattleStreamResponse(
  prompt: string,
  providerIds: string[],
  env: Env,
  requestSignal?: AbortSignal,
): Response {
  const battleId = crypto.randomUUID()
  const battleStartedAt = performance.now()
  const abortController = new AbortController()
  const signal = abortController.signal
  let cancelled = false
  let closed = false

  const cancelBattle = () => {
    if (cancelled) return
    cancelled = true
    abortController.abort()
  }

  const onRequestAbort = () => cancelBattle()
  if (requestSignal?.aborted) {
    cancelBattle()
  } else {
    requestSignal?.addEventListener('abort', onRequestAbort, { once: true })
  }

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: StreamEvent) => {
        if (cancelled || closed) return
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}
`))
        } catch {
          cancelBattle()
        }
      }

      try {
        if (cancelled) return

        send({
          type: 'battle_started',
          battleId,
        })

        const outcomes = await Promise.all(
          providerIds.map((providerId, index) =>
            consumeProvider(
              battleId,
              providerId,
              `contestant-${index + 1}`,
              prompt,
              env,
              signal,
              send,
            ),
          ),
        )

        if (cancelled) return

        const completedCount = outcomes.filter(
          outcome => outcome === 'completed',
        ).length

        const failedCount = outcomes.length - completedCount

        send({
          type: 'battle_done',
          battleId,
          durationMs: Math.round(performance.now() - battleStartedAt),
          completedCount,
          failedCount,
        })
      } finally {
        requestSignal?.removeEventListener('abort', onRequestAbort)
        if (!cancelled && !closed) {
          closed = true
          try {
            controller.close()
          } catch {
            cancelBattle()
          }
        }
      }
    },
    cancel() {
      cancelBattle()
    },
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
