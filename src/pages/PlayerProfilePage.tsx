import { useState } from 'react'
import {
  Award,
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  Crown,
  Flame,
  Pencil,
  Shield,
  Sparkles,
  Star,
  Swords,
  Target,
  Trophy,
  TrendingUp,
  Zap,
} from 'lucide-react'
import './PlayerProfilePage.css'

type ProfileTab = 'Overview' | 'Battle history' | 'Saved creations'

const achievements = [
  {
    name: 'First Contact',
    detail: 'Complete your first AI battle',
    icon: Zap,
    progress: 'UNLOCKED',
    unlocked: true,
  },
  {
    name: 'Sharp Mind',
    detail: 'Win 10 arena battles',
    icon: Target,
    progress: '7 / 10',
    unlocked: false,
  },
  {
    name: 'Creative Force',
    detail: 'Create 5 studio projects',
    icon: Sparkles,
    progress: '3 / 5',
    unlocked: false,
  },
  {
    name: 'Unstoppable',
    detail: 'Reach a 5-win streak',
    icon: Flame,
    progress: 'UNLOCKED',
    unlocked: true,
  },
  {
    name: 'Arena Veteran',
    detail: 'Complete 50 battles',
    icon: Shield,
    progress: '18 / 50',
    unlocked: false,
  },
  {
    name: 'Rising Champion',
    detail: 'Earn 1,000 experience points',
    icon: Crown,
    progress: '640 / 1,000 XP',
    unlocked: false,
  },
]

const battles = [
  { opponent: 'GPT vs Claude', category: 'Reasoning challenge', result: 'VICTORY', date: 'Today', score: '+35 XP', won: true },
  { opponent: 'Gemini vs GPT', category: 'Creative writing', result: 'VICTORY', date: 'Yesterday', score: '+35 XP', won: true },
  { opponent: 'Claude vs Gemini', category: 'Code challenge', result: 'DEFEAT', date: 'Dec 01', score: '+10 XP', won: false },
  { opponent: 'GPT vs DeepSeek', category: 'Logic challenge', result: 'VICTORY', date: 'Nov 30', score: '+35 XP', won: true },
]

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
              <Crown size={13} />
              ROOKIE TIER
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
            <p className="profile-handle">@arena-player · Member since December 2026</p>
            <div className="profile-badges">
              <span><Star size={12} /> Early Explorer</span>
              <span><Flame size={12} /> Active Player</span>
            </div>
          </div>

          <div className="profile-level">
            <div className="profile-level-top">
              <span>PLAYER LEVEL</span>
              <strong>04</strong>
            </div>
            <div className="profile-level-track">
              <span />
            </div>
            <div className="profile-level-bottom">
              <span>640 XP</span>
              <span>1,000 XP</span>
            </div>
            <div className="profile-level-next">360 XP to level 5</div>
          </div>
        </div>
        <div className="profile-hero-footer">
          <span><Shield size={13} /> YOUR ARENA ID</span>
          <strong>PA-000184</strong>
          <span className="profile-hero-footer-note">A new challenger enters the arena.</span>
        </div>
      </section>

      <section className="profile-stats" aria-label="Player statistics">
        <article className="profile-stat-card">
          <div className="profile-stat-icon violet"><Swords size={18} /></div>
          <span className="profile-stat-label">BATTLES PLAYED</span>
          <strong>18</strong>
          <span className="profile-stat-foot">Across 4 categories</span>
        </article>
        <article className="profile-stat-card">
          <div className="profile-stat-icon cyan"><Trophy size={18} /></div>
          <span className="profile-stat-label">BATTLES WON</span>
          <strong>12</strong>
          <span className="profile-stat-foot"><TrendingUp size={12} /> 66.7% win rate</span>
        </article>
        <article className="profile-stat-card">
          <div className="profile-stat-icon magenta"><Sparkles size={18} /></div>
          <span className="profile-stat-label">CREATIONS</span>
          <strong>03</strong>
          <span className="profile-stat-foot">Made in Creator Studio</span>
        </article>
        <article className="profile-stat-card">
          <div className="profile-stat-icon amber"><Award size={18} /></div>
          <span className="profile-stat-label">ACHIEVEMENTS</span>
          <strong>02<span className="profile-stat-total"> / 06</span></strong>
          <span className="profile-stat-foot">Keep pushing forward</span>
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
          <section className="profile-section">
            <div className="profile-section-heading">
              <div>
                <span className="profile-overline">YOUR PROGRESSION</span>
                <h3>Achievements</h3>
              </div>
              <span className="profile-section-count">02 / 06 UNLOCKED</span>
            </div>
            <div className="profile-achievement-grid">
              {achievements.map(({ name, detail, icon: Icon, progress, unlocked }) => (
                <article className={`profile-achievement ${unlocked ? 'unlocked' : ''}`} key={name}>
                  <div className="profile-achievement-icon"><Icon size={19} /></div>
                  <div className="profile-achievement-info">
                    <strong>{name}</strong>
                    <span>{detail}</span>
                    <small className={unlocked ? 'is-unlocked' : ''}>{progress}</small>
                  </div>
                  {unlocked && <Check className="profile-achievement-check" size={15} />}
                </article>
              ))}
            </div>
          </section>

          <section className="profile-section profile-activity-section">
            <div className="profile-section-heading">
              <div>
                <span className="profile-overline">LATEST MATCHES</span>
                <h3>Recent battles</h3>
              </div>
              <button type="button" className="profile-text-link" onClick={() => setActiveTab('Battle history')}>
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="profile-battle-list">
              {battles.slice(0, 3).map((battle) => (
                <article className="profile-battle-row" key={`${battle.opponent}-${battle.date}`}>
                  <div className={`profile-battle-result ${battle.won ? 'won' : 'lost'}`}>
                    {battle.won ? <Trophy size={16} /> : <Swords size={16} />}
                  </div>
                  <div className="profile-battle-info">
                    <strong>{battle.opponent}</strong>
                    <span>{battle.category}</span>
                  </div>
                  <span className={`profile-result-label ${battle.won ? 'won' : 'lost'}`}>{battle.result}</span>
                  <span className="profile-battle-date">{battle.date}</span>
                  <span className="profile-battle-xp">{battle.score}</span>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'Battle history' && (
        <section className="profile-section profile-tab-panel">
          <div className="profile-section-heading">
            <div>
              <span className="profile-overline">YOUR MATCH RECORD</span>
              <h3>Battle history</h3>
            </div>
            <span className="profile-section-count">4 RECENT MATCHES</span>
          </div>
          <div className="profile-battle-list">
            {battles.map((battle) => (
              <article className="profile-battle-row" key={`${battle.opponent}-${battle.date}`}>
                <div className={`profile-battle-result ${battle.won ? 'won' : 'lost'}`}>
                  {battle.won ? <Trophy size={16} /> : <Swords size={16} />}
                </div>
                <div className="profile-battle-info">
                  <strong>{battle.opponent}</strong>
                  <span>{battle.category}</span>
                </div>
                <span className={`profile-result-label ${battle.won ? 'won' : 'lost'}`}>{battle.result}</span>
                <span className="profile-battle-date">{battle.date}</span>
                <span className="profile-battle-xp">{battle.score}</span>
              </article>
            ))}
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
        <span>Profile statistics and activity shown here are illustrative demo data stored locally in this experience.</span>
      </div>
    </div>
  )
}

export default PlayerProfilePage
