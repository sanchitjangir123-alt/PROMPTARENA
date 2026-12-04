
import { useMemo, useState } from 'react'
import {
  Search,
  ArrowUpRight,
  BrainCircuit,
  X,
  Layers3,
  SlidersHorizontal,
  Sparkles,
  Code2,
  PenLine,
  Image as ImageIcon,
  Database,
} from 'lucide-react'
import './ModelsPage.css'

type Model = {
  id: string
  name: string
  provider: string
  category: string
  description: string
  strengths: string[]
  color: string
  initial: string
  type: 'Proprietary' | 'Open-weight'
  context: string
}

const catalogue: Model[] = [
  {
    id: 'gpt',
    name: 'GPT',
    provider: 'OpenAI',
    category: 'General',
    description:
      'A general-purpose AI model family for reasoning, writing, coding, and everyday problem-solving.',
    strengths: ['Reasoning', 'Writing', 'Coding'],
    color: 'openai',
    initial: 'G',
    type: 'Proprietary',
    context: 'Varies by model version',
  },
  {
    id: 'claude',
    name: 'Claude',
    provider: 'Anthropic',
    category: 'Writing',
    description:
      'An AI model family designed for helpful conversations, analysis, writing, and software development.',
    strengths: ['Writing', 'Analysis', 'Coding'],
    color: 'anthropic',
    initial: 'C',
    type: 'Proprietary',
    context: 'Varies by model version',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    provider: 'Google',
    category: 'Multimodal',
    description:
      'A multimodal model family built to work across text, images, code, and other information formats.',
    strengths: ['Multimodal', 'Reasoning', 'Research'],
    color: 'google',
    initial: '✦',
    type: 'Proprietary',
    context: 'Varies by model version',
  },
  {
    id: 'llama',
    name: 'Llama',
    provider: 'Meta',
    category: 'Open models',
    description:
      'A family of openly available-weight models that developers can adapt and run in different environments.',
    strengths: ['Open-weight', 'Coding', 'Local use'],
    color: 'meta',
    initial: 'L',
    type: 'Open-weight',
    context: 'Varies by model version',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    provider: 'DeepSeek',
    category: 'Reasoning',
    description:
      'A model family known for reasoning-focused and code-oriented model offerings.',
    strengths: ['Reasoning', 'Mathematics', 'Coding'],
    color: 'deepseek',
    initial: 'D',
    type: 'Open-weight',
    context: 'Varies by model version',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    provider: 'Mistral AI',
    category: 'Open models',
    description:
      'A range of language models, including open-weight options, for building AI-powered applications.',
    strengths: ['Open-weight', 'Multilingual', 'Coding'],
    color: 'mistral',
    initial: 'M',
    type: 'Open-weight',
    context: 'Varies by model version',
  },
]

const filters = [
  { label: 'All models', icon: Layers3 },
  { label: 'Reasoning', icon: BrainCircuit },
  { label: 'Coding', icon: Code2 },
  { label: 'Writing', icon: PenLine },
  { label: 'Multimodal', icon: ImageIcon },
  { label: 'Open-weight', icon: Database },
]

function ModelsPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All models')
  const [selectedModel, setSelectedModel] = useState<Model | null>(null)

  const visibleModels = useMemo(() => {
    const query = search.trim().toLowerCase()

    return catalogue.filter((model) => {
      const matchesSearch =
        query.length === 0 ||
        [
          model.name,
          model.provider,
          model.description,
          model.category,
          model.type,
          ...model.strengths,
        ].some((value) => value.toLowerCase().includes(query))

      const matchesFilter =
        activeFilter === 'All models' ||
        (activeFilter === 'Open-weight'
          ? model.type === 'Open-weight'
          : model.strengths.some(
              (strength) =>
                strength.toLowerCase() === activeFilter.toLowerCase(),
            ))

      return matchesSearch && matchesFilter
    })
  }, [search, activeFilter])

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter)
  }

  const resetFilters = () => {
    setSearch('')
    setActiveFilter('All models')
  }

  return (
    <main className="models-page">
      <header className="models-heading">
        <div>
          <div className="models-eyebrow">
            <span />
            THE MODEL UNIVERSE
          </div>
          <h1>Find your next AI advantage.</h1>
          <p>
            Explore model families, discover their strengths, and find the
            right intelligence for your next creation.
          </p>
        </div>

        <div className="models-count">
          <BrainCircuit size={16} />
          <span>{catalogue.length} MODEL FAMILIES</span>
        </div>
      </header>

      <section className="models-feature">
        <div className="models-feature-copy">
          <span className="models-feature-label">
            <Sparkles size={13} />
            YOUR INTELLIGENCE PLAYGROUND
          </span>
          <h2>Every model has a different edge.</h2>
          <p>
            Compare capabilities, explore strengths, and discover which
            model fits the challenge ahead.
          </p>
        </div>

        <div className="models-feature-art" aria-hidden="true">
          <div className="feature-art-index">
            <span>INTELLIGENCE</span>
            <strong>06</strong>
            <span>MODEL FAMILIES</span>
          </div>
          <div className="feature-art-axis" />
          <div className="feature-art-ring feature-art-ring-one" />
          <div className="feature-art-ring feature-art-ring-two" />
          <div className="feature-art-core">
            <BrainCircuit size={31} strokeWidth={1.35} />
          </div>
          <div className="feature-art-marker marker-one">01 <span>REASON</span></div>
          <div className="feature-art-marker marker-two">02 <span>CREATE</span></div>
          <div className="feature-art-marker marker-three">03 <span>BUILD</span></div>
        </div>
      </section>

      <section className="models-catalogue">
        <div className="models-catalogue-heading">
          <div>
            <div className="models-section-kicker">THE DIRECTORY</div>
            <h2>Explore models</h2>
          </div>
          <span className="models-result-count">
            {visibleModels.length} RESULTS
          </span>
        </div>

        <div className="models-search-row">
          <div className="models-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search models, providers, or capabilities..."
              aria-label="Search models"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="models-filter-label">
            <SlidersHorizontal size={14} />
            FILTER
          </div>
        </div>

        <div className="models-filter-list" role="group" aria-label="Filter models">
          {filters.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className={activeFilter === label ? 'active' : ''}
              aria-pressed={activeFilter === label}
              onClick={() => handleFilterChange(label)}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        <div className="models-grid" aria-live="polite">
          {visibleModels.map((model) => (
            <article
              className={`universe-model-card ${model.color}`}
              key={model.id}
            >
              <div className="universe-card-top">
                <div className="universe-model-identity">
                  <div className="universe-model-logo">{model.initial}</div>
                  <div>
                    <h3>{model.name}</h3>
                    <span>{model.provider}</span>
                  </div>
                </div>

                <span
                  className={`universe-model-type ${
                    model.type === 'Open-weight' ? 'open' : ''
                  }`}
                >
                  {model.type}
                </span>
              </div>

              <p className="universe-model-description">
                {model.description}
              </p>

              <div className="universe-strengths">
                {model.strengths.map((strength) => (
                  <span key={strength}>{strength}</span>
                ))}
              </div>

              <div className="universe-card-bottom">
                <span>MODEL FAMILY</span>
                <button
                  type="button"
                  onClick={() => setSelectedModel(model)}
                >
                  Explore model <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {visibleModels.length === 0 && (
          <div className="models-empty">
            <Search size={25} />
            <h3>No models found</h3>
            <p>
              Try another search or remove some filters to explore the
              directory.
            </p>
            <button type="button" onClick={resetFilters}>
              Reset filters
            </button>
          </div>
        )}

        <p className="models-disclaimer">
          Model families are shown for discovery purposes. Exact versions,
          benchmarks, pricing, and API availability may vary by provider.
        </p>
      </section>

      {selectedModel && (
        <div
          className="model-detail-backdrop"
          onClick={() => setSelectedModel(null)}
          role="presentation"
        >
          <section
            className="model-detail-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="model-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="model-detail-close"
              onClick={() => setSelectedModel(null)}
              aria-label="Close model details"
            >
              <X size={17} />
            </button>

            <div className="model-detail-kicker">
              MODEL INTELLIGENCE PROFILE
            </div>

            <div className="model-detail-identity">
              <div
                className={`universe-model-logo ${selectedModel.color}`}
              >
                {selectedModel.initial}
              </div>
              <div>
                <h2 id="model-detail-title">{selectedModel.name}</h2>
                <span>{selectedModel.provider}</span>
              </div>
            </div>

            <p className="model-detail-description">
              {selectedModel.description}
            </p>

            <div className="model-detail-meta">
              <div>
                <span>MODEL TYPE</span>
                <strong>{selectedModel.type}</strong>
              </div>
              <div>
                <span>CONTEXT WINDOW</span>
                <strong>{selectedModel.context}</strong>
              </div>
            </div>

            <div className="model-detail-strengths">
              <span>CORE CAPABILITIES</span>
              <div className="universe-strengths">
                {selectedModel.strengths.map((strength) => (
                  <span key={strength}>{strength}</span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="model-detail-action"
              onClick={() => setSelectedModel(null)}
            >
              Back to directory <ArrowUpRight size={15} />
            </button>
          </section>
        </div>
      )}
    </main>
  )
}

export default ModelsPage
