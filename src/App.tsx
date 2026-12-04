
import { Link } from 'react-router-dom'

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioWaveform,
  Command,
  Cpu,
  Layers3,
  Menu,
  Orbit,
  Sparkles,
  Swords,
  WandSparkles,
  Zap,
} from 'lucide-react'
import './App.css'

const models = [
  { name: 'Claude', version: 'Sonnet', color: 'coral', response: 'The most interesting ideas often begin with a question nobody thought to ask.' },
  { name: 'GPT', version: 'OpenAI', color: 'green', response: 'Creativity is intelligence having fun. Let’s explore what happens when we combine both.' },
  { name: 'Gemini', version: 'Google', color: 'blue', response: 'Imagine a space where every idea becomes an experiment and every experiment reveals something new.' },
]

const features = [
  {
    number: '01',
    icon: Swords,
    title: 'Enter the Arena',
    description: 'Put leading AI models head-to-head. One prompt, multiple perspectives. You decide who wins.',
    tag: 'MULTI-MODEL BATTLES',
    path: '/arena',
  },
  {
    number: '02',
    icon: Orbit,
    title: 'Explore the Universe',
    description: 'Discover models, compare their strengths and find the right intelligence for every challenge.',
    tag: 'MODEL DISCOVERY',
    path: '/models',
  },
  {
    number: '03',
    icon: WandSparkles,
    title: 'Create without limits',
    description: 'Turn rough ideas into polished creations with a workspace built for experimentation.',
    tag: 'CREATOR STUDIO',
    path: '/studio',
  },
]

function App() {
  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        <span>A new arena for artificial intelligence</span>
        <span className="announcement-divider">/</span>
        <a href="#arena">Discover the experience <ArrowUpRight size={12} /></a>
      </div>

      <header className="navbar">
        <Link className="brand" to="/" aria-label="PromptArena home">
          <span className="brand-mark"><Command size={19} strokeWidth={2.3} /></span>
          <span>PROMPT<span className="brand-light">ARENA</span></span>
        </Link>

        <nav className="nav-links">
          <Link to="/arena">The Arena</Link>
          <Link to="/models">Explore models</Link>
          <Link to="/studio">Creator Studio</Link>
        </nav>

        <div className="nav-actions">
          <Link className="nav-login" to="/profile">Log in</Link>
          <Link className="button button-nav" to="/arena">Enter the Arena <ArrowUpRight size={15} /></Link>
        </div>
        <button className="mobile-menu" aria-label="Open navigation"><Menu size={22} /></button>
      </header>

      <section className="hero" id="arena">
        <div className="hero-glow" />
        <div className="hero-grid" />

        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> THE NEXT PLAYGROUND FOR AI</div>

          <h1>
            Don't just use AI.
            <br />
            <span className="gradient-text">Challenge it.</span>
          </h1>

          <p className="hero-description">
            One prompt. Multiple minds. Infinite possibilities.
            Step into a new kind of AI experience where ideas
            compete, creativity evolves, and you call the shots.
          </p>

          <div className="hero-actions">
            <Link className="button button-primary" to="/arena">
              Enter the Arena <ArrowUpRight size={17} />
            </Link>
            <Link className="button button-secondary" to="/models">
              Explore the universe <ArrowDown size={15} />
            </Link>
          </div>

          <div className="hero-proof">
            <div className="proof-symbols">
              <span><Cpu size={14} /></span>
              <span><Sparkles size={14} /></span>
              <span><Layers3 size={14} /></span>
            </div>
            <p>One destination. A universe of intelligence.</p>
          </div>
        </div>

        <div className="arena-visual" id="arena-preview">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-glow" />

          <div className="arena-window">
            <div className="window-topbar">
              <div className="window-brand">
                <span className="mini-brand"><Swords size={13} /></span>
                <span>ARENA <span className="muted">/ LIVE PREVIEW</span></span>
              </div>
              <span className="live-indicator"><i /> SIMULATION</span>
            </div>

            <div className="arena-content">
              <div className="arena-heading">
                <div>
                  <span className="micro-label">THE BATTLEFIELD</span>
                  <h3>Three minds.<br /><span>One challenge.</span></h3>
                </div>
                <div className="round-number">ROUND <strong>001</strong></div>
              </div>

              <div className="prompt-box">
                <span className="prompt-label"><Sparkles size={12} /> YOUR PROMPT</span>
                <p>Describe a future where human creativity and artificial intelligence build something extraordinary.</p>
              </div>

              <div className="model-grid">
                {models.map((model, index) => (
                  <article className="model-card" key={model.name}>
                    <div className="model-card-top">
                      <span className={`model-avatar ${model.color}`}>
                        {model.name.charAt(0)}
                      </span>
                      <div className="model-name">
                        <strong>{model.name}</strong>
                        <span>{model.version}</span>
                      </div>
                      <span className="model-index">0{index + 1}</span>
                    </div>
                    <p>{model.response}</p>
                    <div className="response-footer">
                      <span><AudioWaveform size={12} /> RESPONSE READY</span>
                      <span className="response-dot" />
                    </div>
                  </article>
                ))}
              </div>

              <div className="arena-bottom">
                <span><span className="bottom-dot" /> ALL RESPONSES GENERATED</span>
                <span>YOUR VOTE. YOUR CALL. <ArrowRight size={12} /></span>
              </div>
            </div>
          </div>

          <div className="floating-label floating-label-top">
            <span className="float-icon violet"><Zap size={14} /></span>
            <span><strong>Think differently.</strong><small>Compare every perspective.</small></span>
          </div>

          <div className="floating-label floating-label-bottom">
            <span className="float-icon cyan"><Swords size={14} /></span>
            <span><strong>The choice is yours.</strong><small>You decide the winner.</small></span>
          </div>
        </div>

        <div className="hero-index"><span>01</span> / 04</div>
      </section>

      <section className="signal-strip">
        <span className="signal-label">A DIFFERENT WAY TO EXPERIENCE AI</span>
        <div className="signal-items">
          <span><Swords size={14} /> COMPETE</span>
          <span><Orbit size={14} /> DISCOVER</span>
          <span><WandSparkles size={14} /> CREATE</span>
          <span><Sparkles size={14} /> EXPLORE</span>
        </div>
      </section>

      <section className="features-section" id="universe">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR WORLD. YOUR RULES.</div>
            <h2>More than a chatbox.<br /><span className="muted-heading">A whole new arena.</span></h2>
          </div>
          <p>Everything you need to explore the possibilities of AI, brought together in one place.</p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <article className="feature-card" key={feature.number}>
                <div className="feature-card-top">
                  <span className="feature-icon"><Icon size={21} /></span>
                  <span className="feature-number">{feature.number}</span>
                </div>
                <div className="feature-card-content">
                  <span className="feature-tag">{feature.tag}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
                <Link to={feature.path} className="feature-link" aria-label={`Explore ${feature.title}`}>
                  <ArrowUpRight size={18} />
                </Link>
              </article>
            )
          })}
        </div>
      </section>

      <section className="closing-section" id="studio">
        <div className="closing-glow" />
        <span className="closing-kicker"><span /> THE GAME IS YOURS TO CHANGE</span>
        <h2>Your next idea<br />deserves an <span>arena.</span></h2>
        <Link className="button button-primary" to="/arena">
          Discover PROMPTARENA <ArrowUpRight size={17} />
        </Link>
        <p>Think. Experiment. Challenge everything.</p>
      </section>

      <footer className="footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark"><Command size={17} /></span>
          <span>PROMPT<span className="brand-light">ARENA</span></span>
        </Link>
        <span className="footer-copy">A new playground for artificial intelligence.</span>
        <span className="footer-year">© 2026 PROMPTARENA</span>
      </footer>
    </main>
  )
}

export default App
