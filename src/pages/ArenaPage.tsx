import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Crown,
  FlaskConical,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react'
import './ArenaPage.css'

const models = [
  {
    id: 'claude',
    name: 'Claude Sonnet',
    provider: 'ANTHROPIC',
    color: 'claude',
    initial: 'C',
  },
  {
    id: 'gpt',
    name: 'GPT',
    provider: 'OPENAI',
    color: 'gpt',
    initial: 'G',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    provider: 'GOOGLE',
    color: 'gemini',
    initial: '✦',
  },
]

const demoResponses: Record<string, string> = {
  claude:
    'A strong product begins with a clear understanding of the problem. Start by identifying one specific user pain point, validate it with real conversations, and build the smallest experience that solves it exceptionally well. Refine through feedback rather than adding features prematurely.',
  gpt:
    'Think of your product as a focused solution to a real problem. Here is a practical approach:\n\n1. Define the audience and their biggest frustration.\n2. Validate demand before building.\n3. Create a small, usable first version.\n4. Measure what users actually do.\n5. Improve based on evidence.\n\nClarity beats complexity at the beginning.',
  gemini:
    'Build with intention, not just ambition. The most effective starting point is a narrow, measurable problem. Understand the user, prototype a solution, test it in the real world, and use those insights to shape the next iteration. A useful product earns its complexity over time.',
}

function ArenaPage() {
  const [selectedModels, setSelectedModels] = useState<string[]>([
    'claude',
    'gpt',
    'gemini',
  ])
  const [prompt, setPrompt] = useState('')
  const [submittedPrompt, setSubmittedPrompt] = useState('')
  const [hasCompared, setHasCompared] = useState(false)
  const [votes, setVotes] = useState<Record<string, 'up' | 'down'>>({})
  const [copied, setCopied] = useState<string | null>(null)

  const toggleModel = (id: string) => {
    setSelectedModels((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  const runComparison = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!prompt.trim() || selectedModels.length === 0) return
    setSubmittedPrompt(prompt.trim())
    setHasCompared(true)
    setVotes({})
  }

  const copyResponse = async (id: string) => {
    const response = demoResponses[id]
    try {
      await navigator.clipboard.writeText(response)
      setCopied(id)
      window.setTimeout(() => setCopied(null), 1600)
    } catch {
      setCopied(null)
    }
  }

  const resetArena = () => {
    setPrompt('')
    setSubmittedPrompt('')
    setHasCompared(false)
    setVotes({})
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
          <span className="arena-mode"><FlaskConical size={13} /> DEMO MODE</span>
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
          <span className="arena-selection-count">
            {selectedModels.length} SELECTED
          </span>
        </div>

        <div className="arena-model-grid">
          {models.map((model) => {
            const selected = selectedModels.includes(model.id)
            return (
              <button
                className={`arena-model-option ${model.color}${selected ? ' selected' : ''}`}
                key={model.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleModel(model.id)}
              >
                <span className="arena-model-avatar">{model.initial}</span>
                <span className="arena-model-info">
                  <strong>{model.name}</strong>
                  <small>{model.provider}</small>
                </span>
                <span className="arena-model-check">
                  {selected && <Check size={13} />}
                </span>
              </button>
            )
          })}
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
              placeholder="Give the models something worth thinking about..."
              maxLength={3000}
              aria-label="Your prompt"
            />
            <div className="arena-prompt-footer">
              <span>{prompt.length.toLocaleString()} / 3,000</span>
              <button
                type="submit"
                disabled={!prompt.trim() || selectedModels.length === 0}
                className="arena-launch-button"
              >
                <Zap size={15} />
                Run comparison
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="arena-composer-footnote">
            <Sparkles size={13} />
            Compare different perspectives on the same challenge.
          </div>
        </form>
      </section>

      {hasCompared && (
        <section className="arena-results" aria-live="polite">
          <div className="arena-results-heading">
            <div>
              <div className="arena-eyebrow">THE RESULTS</div>
              <h2>Three minds. One challenge.</h2>
            </div>
            <button className="arena-reset-button" onClick={resetArena} type="button">
              <RotateCcw size={14} /> New battle
            </button>
          </div>

          <div className="arena-submitted-prompt">
            <span>YOUR PROMPT</span>
            <p>{submittedPrompt}</p>
          </div>

          <div className="arena-demo-notice">
            <FlaskConical size={15} />
            <span>
              These are illustrative demo responses, not live outputs from AI
              providers. Real model connections will be integrated separately.
            </span>
          </div>

          <div className="arena-response-grid">
            {models
              .filter((model) => selectedModels.includes(model.id))
              .map((model) => (
                <article className={`arena-response-card ${model.color}`} key={model.id}>
                  <div className="arena-response-header">
                    <div className="arena-response-model">
                      <span className="arena-model-avatar">{model.initial}</span>
                      <div>
                        <strong>{model.name}</strong>
                        <small>{model.provider}</small>
                      </div>
                    </div>
                    <span className="arena-demo-tag">DEMO</span>
                  </div>

                  <div className="arena-response-body">
                    {demoResponses[model.id]}
                  </div>

                  <div className="arena-response-actions">
                    <button
                      type="button"
                      onClick={() => copyResponse(model.id)}
                      aria-label="Copy response"
                    >
                      {copied === model.id ? <Check size={14} /> : <Copy size={14} />}
                      {copied === model.id ? 'Copied' : 'Copy'}
                    </button>
                    <div>
                      <button
                        type="button"
                        className={votes[model.id] === 'up' ? 'voted' : ''}
                        aria-label="Vote this response up"
                        aria-pressed={votes[model.id] === 'up'}
                        onClick={() => setVotes((current) => ({
                          ...current,
                          [model.id]: current[model.id] === 'up' ? undefined as never : 'up',
                        }))}
                      >
                        <ThumbsUp size={14} />
                      </button>
                      <button
                        type="button"
                        className={votes[model.id] === 'down' ? 'voted' : ''}
                        aria-label="Vote this response down"
                        aria-pressed={votes[model.id] === 'down'}
                        onClick={() => setVotes((current) => ({
                          ...current,
                          [model.id]: current[model.id] === 'down' ? undefined as never : 'down',
                        }))}
                      >
                        <ThumbsDown size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>

          <div className="arena-vote-note">
            <Crown size={15} />
            Your feedback helps identify the response you prefer.
          </div>
        </section>
      )}

      {!hasCompared && (
        <section className="arena-empty-state">
          <div className="arena-empty-icon"><Send size={19} /></div>
          <div>
            <strong>The arena is waiting.</strong>
            <p>Choose your models, write a prompt, and start your first comparison.</p>
          </div>
          <ChevronDown size={17} />
        </section>
      )}

      <div className="arena-bottom-note">
        <Plus size={13} />
        More models and live provider integrations are planned.
      </div>
    </div>
  )
}

export default ArenaPage
