export interface BattleRecord {
  id: string
  prompt: string
  response: string
  model: string
  provider: string
  createdAt: string
  outcome?: 'completed' | 'failed'
  error?: string
  latencyMs?: number
  timeToFirstTokenMs?: number
  battleId?: string
  battleDurationMs?: number
  completedCount?: number
  failedCount?: number
}

const STORAGE_KEY = 'promptarena_battle_history'
const MAX_RECORDS = 50

export function getBattleHistory(): BattleRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed)) return []

    return parsed.filter((item): item is BattleRecord =>
      typeof item?.id === 'string' &&
      typeof item?.prompt === 'string' &&
      typeof item?.response === 'string' &&
      typeof item?.model === 'string' &&
      typeof item?.provider === 'string' &&
      typeof item?.createdAt === 'string'
    )
  } catch {
    return []
  }
}

export function saveBattle(
  record: Omit<BattleRecord, 'id' | 'createdAt'>
): BattleRecord {
  const battle: BattleRecord = {
    ...record,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }

  const history = getBattleHistory()

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([battle, ...history].slice(0, MAX_RECORDS))
  )

  window.dispatchEvent(new Event('promptarena:battle-history-updated'))

  return battle
}
