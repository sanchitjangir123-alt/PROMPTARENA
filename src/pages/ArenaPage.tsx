import { useEffect, useRef, useState, type FormEvent } from 'react'

import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Crown,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  ThumbsUp,
  Zap,
} from 'lucide-react'

import { saveBattle } from '../lib/battleHistory'
import './ArenaPage.css'

const models = [
  {
    id: 'claude',
    name: 'Claude Sonnet',
    provider: 'ANTHROPIC',
    color: 'claude',
    initial: 'C',
    available: false,
  },
  {
    id: 'gpt',
    name: 'GPT',
    provider: 'OPENAI',
    color: 'gpt',
    initial: 'G',
    available: false,
  },
  {
    id: 'gemini',
    name: 'Gemini 3.5 Flash-Lite',
    provider: 'GOOGLE',
    color: 'gemini',
    initial: '✦',
    available: true,
  },
  {
    id: 'groq',
    name: 'GPT-OSS 20B',
    provider: 'GROQ',
    color: 'groq',
    initial: 'G',
    available: true,
  },
]

type ProviderId = 'google' | 'groq'

type ContestantState = {
  text: string
  status: 'idle' | 'thinking' | 'streaming' | 'completed' | 'error'
  model: string
  provider: string
  latencyMs?: number
  timeToFirstTokenMs?: number
  error?: string
}

const createInitialContestants = (): Record<ProviderId, ContestantState> => ({
  google: {
    text: '',
    status: 'idle',
    model: 'Gemini 3.5 Flash-Lite',
    provider: 'google',
  },
  groq: {
    text: '',
    status: 'idle',
    model: 'GPT-OSS 20B',
    provider: 'groq',
  },
})

function ArenaPage() {
  const [prompt, setPrompt] = useState('')
  const [submittedPrompt, setSubmittedPrompt] = useState('')
  const [hasCompared, setHasCompared] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [contestants, setContestants] = useState<Record<ProviderId, ContestantState>>(
    createInitialContestants,
  )
  const [error, setError] = useState('')
  const [votedFor, setVotedFor] = useState<ProviderId | null>(null)
  const [copied, setCopied] = useState<ProviderId | null>(null)
  const [battleMetrics, setBattleMetrics] = useState<{
    battleId?: string
    durationMs?: number
    completedCount?: number
    failedCount?: number
  } | null>(null)
  const activeBattleController = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      const controller = activeBattleController.current
      activeBattleController.current = null
      controller?.abort()
    }
  }, [])

  const runComparison = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanPrompt = prompt.trim()
    if (!cleanPrompt || isLoading) return

    setSubmittedPrompt(cleanPrompt)
    setHasCompared(true)
    setIsLoading(true)
    setContestants({
      google: { ...createInitialContestants().google, status: 'thinking' },
      groq: { ...createInitialContestants().groq, status: 'thinking' },
    })
    setError('')
    setVotedFor(null)
    setCopied(null)
    setBattleMetrics(null)

    const controller = new AbortController()
    activeBattleController.current = controller

    const responses: Record<ProviderId, string> = {
      google: '',
      groq: '',
    }

    const metadata: Record<ProviderId, {
      model: string
      provider: string
      latencyMs?: number
      timeToFirstTokenMs?: number
      outcome?: 'completed' | 'failed'
      error?: string
    }> = {
      google: { model: 'gemini-3.5-flash-lite', provider: 'google' },
      groq: { model: 'openai/gpt-oss-20b', provider: 'groq' },
    }

    const finalBattleMetrics: {
      battleId?: string
      durationMs?: number
      completedCount?: number
      failedCount?: number
    } = {}

    const consumeEvent = (line: string) => {
      if (!line.trim()) return

      const event = JSON.parse(line) as {
        type?: string
        text?: string
        model?: string
        provider?: string
        providerId?: string
        contestantId?: string
        latencyMs?: number
        timeToFirstTokenMs?: number
        durationMs?: number
        completedCount?: number
        failedCount?: number
        battleId?: string
        error?: string
      }

      if (event.type === 'battle_done') {
        Object.assign(finalBattleMetrics, {
          battleId: event.battleId,
          durationMs: event.durationMs,
          completedCount: event.completedCount,
          failedCount: event.failedCount,
        })
        setBattleMetrics({ ...finalBattleMetrics })
        return
      }

      const id = event.providerId
      if (id !== 'google' && id !== 'groq') return
      const providerId: ProviderId = id

      if (event.type === 'delta' && typeof event.text === 'string') {
        responses[providerId] += event.text
        setContestants(current => ({
          ...current,
          [providerId]: {
            ...current[providerId],
            text: responses[providerId],
            status: 'streaming',
          },
        }))
      } else if (event.type === 'done') {
        metadata[providerId] = {
          ...metadata[providerId],
          model: event.model || metadata[providerId].model,
          provider: event.provider || metadata[providerId].provider,
          latencyMs: event.latencyMs,
          timeToFirstTokenMs: event.timeToFirstTokenMs,
          outcome: 'completed',
        }
        setContestants(current => ({
          ...current,
          [providerId]: {
            ...current[providerId],
            status: 'completed',
            model: metadata[providerId].model,
            provider: metadata[providerId].provider,
            latencyMs: event.latencyMs,
            timeToFirstTokenMs: event.timeToFirstTokenMs,
          },
        }))
      } else if (event.type === 'error') {
        metadata[providerId] = {
          ...metadata[providerId],
          latencyMs: event.latencyMs,
          timeToFirstTokenMs: event.timeToFirstTokenMs,
          outcome: 'failed',
          error: event.error || 'This provider could not complete the response.',
        }
        setContestants(current => ({
          ...current,
          [providerId]: {
            ...current[providerId],
            status: 'error',
            error: metadata[providerId].error,
            latencyMs: event.latencyMs,
            timeToFirstTokenMs: event.timeToFirstTokenMs,
          },
        }))
      }
    }

    try {
      const result = await fetch('/api/battle/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: cleanPrompt,
          providers: ['google', 'groq'],
        }),
      })

      if (!result.ok) {
        const data = await result.json().catch(() => ({})) as {
          error?: string
        }
        throw new Error(data.error || `AI battle failed (${result.status})`)
      }

      if (!result.body) {
        throw new Error('The streaming response was unavailable.')
      }

      const reader = result.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          consumeEvent(line)
        }
      }

      buffer += decoder.decode()
      if (buffer.trim()) {
        for (const line of buffer.split('\n')) {
          consumeEvent(line)
        }
      }

      let successfulResponses = 0

      for (const providerId of ['google', 'groq'] as const) {
        const providerMetadata = metadata[providerId]
        if (!providerMetadata.outcome) continue

        if (providerMetadata.outcome === 'completed' && responses[providerId].trim()) {
          successfulResponses += 1
        }

        try {
          saveBattle({
            prompt: cleanPrompt,
            response: responses[providerId],
            model: providerMetadata.model,
            provider: providerMetadata.provider,
            outcome: providerMetadata.outcome,
            error: providerMetadata.error,
            latencyMs: providerMetadata.latencyMs,
            timeToFirstTokenMs: providerMetadata.timeToFirstTokenMs,
            battleId: finalBattleMetrics.battleId,
            battleDurationMs: finalBattleMetrics.durationMs,
            completedCount: finalBattleMetrics.completedCount,
            failedCount: finalBattleMetrics.failedCount,
          })
        } catch (storageError) {
          console.warn('Unable to save battle history:', storageError)
        }
      }
      if (successfulResponses === 0) {
        throw new Error('Neither AI provider returned a response. Please try again.')
      }
    } catch (err) {
      if (
        controller.signal.aborted ||
        activeBattleController.current !== controller
      ) return

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while running the AI battle.',
      )
    } finally {
      if (activeBattleController.current === controller) {
        activeBattleController.current = null
        setIsLoading(false)
      }
    }
  }

  const copyResponse = async (providerId: ProviderId) => {
    const response = contestants[providerId].text
    if (!response) return

    try {
      await navigator.clipboard.writeText(response)
      setCopied(providerId)
      window.setTimeout(() => setCopied(null), 1600)
    } catch {
      setCopied(null)
    }
  }

  const toggleVote = (providerId: ProviderId) => {
    if (isLoading || votedFor) return

    const bothCompleted =
      contestants.google.status === 'completed' &&
      contestants.groq.status === 'completed' &&
      Boolean(contestants.google.text) &&
      Boolean(contestants.groq.text)

    if (!bothCompleted) return
    setVotedFor(providerId)
  }

  const resetArena = () => {
    activeBattleController.current?.abort()
    activeBattleController.current = null
    setPrompt('')
    setSubmittedPrompt('')
    setHasCompared(false)
    setIsLoading(false)
    setContestants(createInitialContestants())
    setError('')
    setVotedFor(null)
    setCopied(null)
    setBattleMetrics(null)
  }

  return (
    <div className="arena-page">
      <div className="arena-heading">
        <div>
          <div className="arena-eyebrow">
            <span className="arena-eyebrow-dot" />
            THE BATTLEFIELD
          </div>
          <h1>AI Arena<span>.</span></h1>
          <p>One prompt. Multiple minds. You decide who delivers.</p>
        </div>

        <div className="arena-heading-meta">
          <span className="arena-mode">
            <Zap size={13} /> LIVE INFERENCE
          </span>
          <button className="arena-help" type="button" title="About the Arena">
            <CircleHelp size={17} />
          </button>
        </div>
      </div>

      <section className="arena-composer">
        <div className="arena-section-top">
          <div>
            <span className="arena-step">01</span>
            <h2>Choose your contenders</h2>
          </div>
          <span className="arena-selection-count">2 LIVE MODELS</span>
        </div>

        <div className="arena-model-grid">
          {models.map((model) => (
            <div
              className={`arena-model-option ${model.color}${model.available ? ' selected' : ' unavailable'}`}
              key={model.id}
              aria-label={`${model.name}: ${model.available ? 'Available' : 'Coming soon'}`}
            >
              <span className="arena-model-avatar">{model.initial}</span>

              <span className="arena-model-info">
                <strong>{model.name}</strong>
                <small>{model.provider}</small>
              </span>

              <span className="arena-model-check">
                {model.available
                  ? <Check size={13} />
                  : <span className="arena-coming-soon">SOON</span>}
              </span>
            </div>
          ))}
        </div>

        <form className="arena-prompt-form" onSubmit={runComparison}>
          <div className="arena-section-top prompt-section-top">
            <div>
              <span className="arena-step">02</span>
              <h2>Set the challenge</h2>
            </div>
            <span className="arena-optional-label">YOUR PROMPT</span>
          </div>

          <div className="arena-prompt-box">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Give both models something worth thinking about..."
              maxLength={3000}
              aria-label="Your prompt"
              disabled={isLoading}
            />

            <div className="arena-prompt-footer">
              <span>{prompt.length.toLocaleString()} / 3,000</span>

              <button
                type="submit"
                disabled={!prompt.trim() || isLoading}
                className="arena-launch-button"
              >
                <Zap size={15} />
                {isLoading ? 'Generating...' : 'Run comparison'}
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="arena-composer-footnote">
            <Sparkles size={13} />
            Your prompt is sent securely through the PROMPTARENA API.
          </div>
        </form>
      </section>

      {hasCompared && (
        <section className="arena-results" aria-live="polite">
          <div className="arena-results-heading">
            <div>
              <div className="arena-eyebrow">THE RESULTS</div>
              <h2>Two models. One verdict.</h2>
            </div>
            <button
              className="arena-reset-button"
              onClick={resetArena}
              type="button"
            >
              <RotateCcw size={14} /> {isLoading ? 'Cancel battle' : 'New battle'}
            </button>
          </div>

          <div className="arena-submitted-prompt">
            <span>YOUR PROMPT</span>
            <p>{submittedPrompt}</p>
          </div>

          <div className="arena-live-notice">
            <span className="arena-live-dot" />
            <span>
              {isLoading
                ? 'Both contestants are generating independent responses...'
                : votedFor
                  ? 'Your blind vote is locked. Contestant identities are now revealed.'
                  : 'Responses are ready for blind evaluation. Choose your preferred answer to reveal the models.'}
            </span>
          </div>

          {battleMetrics && (
            <div className="arena-battle-metrics">
              {battleMetrics.durationMs !== undefined && (
                <span>Total battle: {(battleMetrics.durationMs / 1000).toFixed(2)}s</span>
              )}
              {battleMetrics.completedCount !== undefined && (
                <span>Completed: {battleMetrics.completedCount}</span>
              )}
              {battleMetrics.failedCount !== undefined && (
                <span>Failed: {battleMetrics.failedCount}</span>
              )}
            </div>
          )}

          {error && (
            <div className="arena-response-error">
              <strong>Battle notice</strong>
              <p>{error}</p>
            </div>
          )}

          <div className="arena-response-grid">
            {(['google', 'groq'] as const).map((providerId, index) => {
              const contestant = contestants[providerId]
              const label = index === 0 ? 'Contestant A' : 'Contestant B'
              const revealed = votedFor !== null
              const canVote =
                !isLoading &&
                !votedFor &&
                contestants.google.status === 'completed' &&
                contestants.groq.status === 'completed' &&
                Boolean(contestants.google.text) &&
                Boolean(contestants.groq.text)

              const statusLabel = {
                idle: 'WAITING',
                thinking: 'THINKING',
                streaming: 'STREAMING',
                completed: 'COMPLETE',
                error: 'ERROR',
              }[contestant.status]

              return (
                <article
                  className={`arena-response-card ${providerId === 'google' ? 'gemini' : 'groq'}`}
                  key={providerId}
                >
                  <div className="arena-response-header">
                    <div className="arena-response-model">
                      <span className="arena-model-avatar">
                        {providerId === 'google' ? '✦' : 'G'}
                      </span>
                      <div>
                        <strong>
                          {revealed ? contestant.model : label}
                        </strong>
                        <small>
                          {revealed
                            ? contestant.provider.toUpperCase()
                            : 'BLIND CONTESTANT'}
                          {revealed && contestant.latencyMs !== undefined
                            ? ` · ${(contestant.latencyMs / 1000).toFixed(2)}s`
                            : ''}
                          {revealed && contestant.timeToFirstTokenMs !== undefined
                            ? ` · TTFT ${(contestant.timeToFirstTokenMs / 1000).toFixed(2)}s`
                            : ''}
                        </small>
                      </div>
                    </div>
                    <span className="arena-live-tag">{statusLabel}</span>
                  </div>

                  <div className="arena-response-body">
                    {contestant.status === 'thinking' && !contestant.text ? (
                      <div className="arena-loading">
                        <span />
                        <span />
                        <span />
                        <p>{label} is thinking...</p>
                      </div>
                    ) : contestant.status === 'error' && !contestant.text ? (
                      <div className="arena-response-error">
                        <strong>Response unavailable</strong>
                        <p>{contestant.error}</p>
                        <span>The other contestant can still finish.</span>
                      </div>
                    ) : contestant.text ? (
                      <>
                        {contestant.text}
                        {contestant.status === 'streaming' && (
                          <span className="arena-stream-cursor" />
                        )}
                      </>
                    ) : (
                      'Waiting for response...'
                    )}
                  </div>

                  <div className="arena-response-actions">
                    <button
                      type="button"
                      onClick={() => copyResponse(providerId)}
                      aria-label={`Copy ${label} response`}
                      disabled={!contestant.text || isLoading}
                    >
                      {copied === providerId
                        ? <Check size={14} />
                        : <Copy size={14} />}
                      {copied === providerId ? 'Copied' : 'Copy'}
                    </button>

                    <button
                      type="button"
                      className={votedFor === providerId ? 'voted' : ''}
                      onClick={() => toggleVote(providerId)}
                      disabled={!canVote}
                      aria-pressed={votedFor === providerId}
                    >
                      <ThumbsUp size={14} />
                      {votedFor === providerId
                        ? 'Your pick'
                        : votedFor
                          ? 'Vote locked'
                          : 'Choose winner'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="arena-vote-note">
            <Crown size={15} />
            {votedFor
              ? `You selected ${votedFor === 'google' ? 'Contestant A' : 'Contestant B'}. The vote is locked for this battle.`
              : 'Your vote stays blind until you choose. Both responses must finish before voting.'}
          </div>
        </section>
      )}
      {!hasCompared && (
        <section className="arena-empty-state">
          <div className="arena-empty-icon"><Send size={19} /></div>
          <div>
            <strong>The arena is waiting.</strong>
            <p>Challenge two live models, compare their answers, and choose your winner.</p>
          </div>
          <ChevronDown size={17} />
        </section>
      )}

      <div className="arena-bottom-note">
        <Plus size={13} />
        Gemini and Groq are live. Additional model providers are coming soon.
      </div>
    </div>
  )
}

export default ArenaPage
