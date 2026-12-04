import { useEffect, useState } from 'react'
import {
  Target,
  Check,
  Bookmark,
  ChevronRight,
  Clock3,
  Pencil,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react'
import { getBattleHistory, type BattleRecord } from '../lib/battleHistory'
import './PlayerProfilePage.css'

type ProfileTab = 'Overview' | 'Battle history' | 'Saved creations'

const creations = [
  { title: 'The Future of Human Creativity', type: 'WRITING', date: 'Dec 02', description: 'A creative exploration of human imagination in an AI-powered world.' },
  { title: 'Neon City — Visual Direction', type: 'IMAGE CONCEPT', date: 'Dec 01', description: 'A cinematic visual concept built around light, atmosphere and contrast.' },
  { title: 'Product Launch Blueprint', type: 'BRAINSTORM', date: 'Nov 29', description: 'A structured launch concept with positioning and growth directions.' },
]

function PlayerProfilePage() {
  const [activeTab, setActiveTab] = useState<ProfileTab>('Overview')
  const [displayName, setDisplayName] = useState('Arena Explorer')
  const [draftName, setDraftName] = useState('Arena Explorer')
  const [editing, setEditing] = useState(false)
  const [history, setHistory] = useState<BattleRecord[]>(getBattleHistory)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    const refreshHistory = () => setHistory(getBattleHistory())
    window.addEventListener('storage', refreshHistory)
    window.addEventListener('promptarena:battle-history-updated', refreshHistory)

    return () => {
      window.removeEventListener('storage', refreshHistory)
      window.removeEventListener('promptarena:battle-history-updated', refreshHistory)
    }
  }, [])

  const formatDate = (value: string) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return 'Unknown date'

    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  }

  const renderGeneration = (record: BattleRecord) => {
    const failed = record.outcome === 'failed'

    return (
      <article className="profile-battle-entry" key={record.id}>
        <button
          type="button"
          className="profile-battle-row profile-generation-button"
          onClick={() => setExpandedId(expandedId === record.id ? null : record.id)}
          aria-expanded={expandedId === record.id}
        >
          <div className={`profile-battle-result ${failed ? 'lost' : 'won'}`}>
            <Sparkles size={16} />
          </div>
          <div className="profile-battle-info">
            <strong>{record.prompt}</strong>
            <span>{record.model} · {record.provider}</span>
          </div>
          <span className={`profile-result-label ${failed ? 'lost' : 'won'}`}>
            {failed ? 'FAILED' : 'SAVED'}
          </span>
          <span className="profile-battle-date">{formatDate(record.createdAt)}</span>
          <ChevronRight
            size={15}
            className={expandedId === record.id ? 'profile-generation-chevron expanded' : 'profile-generation-chevron'}
          />
        </button>

        {expandedId === record.id && (
          <div className="profile-generation-detail">
            <span className="profile-overline">YOUR PROMPT</span>
            <p>{record.prompt}</p>

            {record.error && (
              <>
                <span className="profile-overline">ERROR DETAILS</span>
                <p className="profile-generation-error">{record.error}</p>
              </>
            )}

            <span className="profile-overline">AI RESPONSE</span>
            <p className="profile-generation-response">
              {record.response.trim() || 'No response text was returned.'}
            </p>

            {(record.latencyMs !== undefined ||
              record.timeToFirstTokenMs !== undefined ||
              record.battleDurationMs !== undefined) && (
              <div className="profile-generation-metrics">
                {record.latencyMs !== undefined && (
                  <span>Response: {(record.latencyMs / 1000).toFixed(2)}s</span>
                )}
                {record.timeToFirstTokenMs !== undefined && (
                  <span>TTFT: {(record.timeToFirstTokenMs / 1000).toFixed(2)}s</span>
                )}
                {record.battleDurationMs !== undefined && (
                  <span>Battle: {(record.battleDurationMs / 1000).toFixed(2)}s</span>
                )}
              </div>
            )}
          </div>
        )}
      </article>
    )
  }

  const saveName = () => {
    const cleaned = draftName.trim()
    if (cleaned) {
      setDisplayName(cleaned.slice(0, 24))
      setDraftName(cleaned.slice(0, 24))
      setEditing(false)
    }
  }

  return (
    <div className="profile-page">
      <section className="profile-heading">
        <div>
          <div className="profile-eyebrow">
            <span />
            PLAYER IDENTITY
          </div>
          <h1>Player <span>Profile.</span></h1>
          <p>Your journey through the AI Arena, all in one place.</p>
        </div>
        <div className="profile-heading-tag">
          <span className="profile-heading-dot" />
          LOCAL PLAYER DATA
        </div>
      </section>

      <section className="profile-hero">
        <div className="profile-hero-grid" />
        <div className="profile-hero-content">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              <span>{displayName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="profile-avatar-status" />
          </div>

          <div className="profile-identity">
            <div className="profile-rank-label">
              <Shield size={13} />
              LOCAL PROFILE
            </div>
            <div className="profile-name-row">
              {editing ? (
                <div className="profile-name-edit">
                  <input
                    aria-label="Display name"
                    value={draftName}
                    maxLength={24}
                    onChange={(event) => setDraftName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') saveName()
                      if (event.key === 'Escape') {
                        setDraftName(displayName)
                        setEditing(false)
                      }
                    }}
                    autoFocus
                  />
                  <button type="button" onClick={saveName} aria-label="Save display name">
                    <Check size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <h2>{displayName}</h2>
                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={() => {
                      setDraftName(displayName)
                      setEditing(true)
                    }}
                    aria-label="Edit display name"
                  >
                    <Pencil size={14} />
                  </button>
                </>
              )}
            </div>
            <p className="profile-handle">Personal workspace · This browser</p>
            <div className="profile-badges">
              <span><Shield size={12} /> Local profile</span>
              <span><Sparkles size={12} /> Gemini enabled</span>
            </div>
          </div>

          <div className="profile-level">
            <div className="profile-level-top">
              <span>PROFILE STATUS</span>
              <strong>LOCAL</strong>
            </div>
            <div className="profile-level-bottom">
              <span>Storage</span>
              <span>Browser only</span>
            </div>
            <div className="profile-level-next">Your saved generations stay on this device.</div>
          </div>
        </div>
        <div className="profile-hero-footer">
          <span><Shield size={13} /> PROFILE STORAGE</span>
          <strong>LOCAL ONLY</strong>
          <span className="profile-hero-footer-note">Your AI workspace, on this device.</span>
        </div>
      </section>

      <section className="profile-stats" aria-label="Player statistics">
        <article className="profile-stat-card">
          <div className="profile-stat-icon violet"><Swords size={18} /></div>
          <span className="profile-stat-label">GENERATIONS RUN</span>
          <strong>{history.length.toString().padStart(2, '0')}</strong>
          <span className="profile-stat-foot">Saved AI responses</span>
        </article>
        <article className="profile-stat-card">
          <div className="profile-stat-icon cyan"><Sparkles size={18} /></div>
          <span className="profile-stat-label">AI PROVIDER</span>
          <strong>01</strong>
          <span className="profile-stat-foot">Gemini connected</span>
        </article>
        <article className="profile-stat-card">
          <div className="profile-stat-icon magenta"><Bookmark size={18} /></div>
          <span className="profile-stat-label">STUDIO MODES</span>
          <strong>05</strong>
          <span className="profile-stat-foot">Available creation workflows</span>
        </article>
        <article className="profile-stat-card">
          <div className="profile-stat-icon amber"><Clock3 size={18} /></div>
          <span className="profile-stat-label">HISTORY STORAGE</span>
          <strong>LOCAL</strong>
          <span className="profile-stat-foot">This browser only</span>
        </article>
      </section>

      <nav className="profile-tabs" aria-label="Profile sections">
        {(['Overview', 'Battle history', 'Saved creations'] as ProfileTab[]).map((tab) => (
          <button
            type="button"
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
            aria-pressed={activeTab === tab}
          >
            {tab === 'Overview' && <Target size={15} />}
            {tab === 'Battle history' && <Swords size={15} />}
            {tab === 'Saved creations' && <Bookmark size={15} />}
            {tab}
          </button>
        ))}
      </nav>

      {activeTab === 'Overview' && (
        <div className="profile-overview">
          <section className="profile-section profile-activity-section">
            <div className="profile-section-heading">
              <div>
                <span className="profile-overline">YOUR AI ACTIVITY</span>
                <h3>Recent generations</h3>
              </div>
              <button
                type="button"
                className="profile-text-link"
                onClick={() => setActiveTab('Battle history')}
              >
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="profile-battle-list">
              {history.length > 0 ? (
                history.slice(0, 3).map(renderGeneration)
              ) : (
                <div className="profile-history-empty">
                  <Sparkles size={22} />
                  <strong>Your arena journey starts here.</strong>
                  <span>Run your first AI generation to see it appear here.</span>
                  <button type="button" onClick={() => window.location.assign('/arena')}>
                    Enter the Arena <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'Battle history' && (
        <section className="profile-section profile-tab-panel">
          <div className="profile-section-heading">
            <div>
              <span className="profile-overline">YOUR AI ACTIVITY</span>
              <h3>Generation history</h3>
            </div>
            <span className="profile-section-count">
              {history.length} {history.length === 1 ? 'GENERATION' : 'GENERATIONS'}
            </span>
          </div>
          <div className="profile-battle-list">
            {history.length > 0 ? (
              history.map(renderGeneration)
            ) : (
              <div className="profile-history-empty">
                <Sparkles size={22} />
                <strong>No generations saved yet.</strong>
                <span>Your successful Gemini responses will be stored here automatically.</span>
                <button type="button" onClick={() => window.location.assign('/arena')}>
                  Enter the Arena <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === 'Saved creations' && (
        <section className="profile-section profile-tab-panel">
          <div className="profile-section-heading">
            <div>
              <span className="profile-overline">YOUR CREATIVE ARCHIVE</span>
              <h3>Saved creations</h3>
            </div>
            <span className="profile-section-count">03 PROJECTS</span>
          </div>
          <div className="profile-creation-grid">
            {creations.map((creation, index) => (
              <article className="profile-creation-card" key={creation.title}>
                <div className={`profile-creation-art art-${index + 1}`}>
                  <div className="profile-creation-art-orbit" />
                  <Sparkles size={23} />
                  <span>{creation.type}</span>
                </div>
                <div className="profile-creation-content">
                  <span className="profile-creation-date"><Clock3 size={11} /> {creation.date}</span>
                  <h4>{creation.title}</h4>
                  <p>{creation.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="profile-footnote">
        <Shield size={13} />
        <span>Your generation history is saved locally in this browser. It is not synced across devices.</span>
      </div>
    </div>
  )
}

export default PlayerProfilePage
