import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { InfiniteCoreVisual } from '../visual/core/InfiniteCore'
import './WelcomePage.css'

export default function WelcomePage() {
  return (
    <main className="welcome-page">
      <div className="welcome-video-backdrop" aria-hidden="true">
        <video
          className="welcome-background-video"
          src="/videos/infinite-core-cinematic.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
        <div className="welcome-video-shade" />
      </div>
      <header className="welcome-header">
        <Link to="/" className="welcome-brand" aria-label="PROMPTARENA home">
          <span className="welcome-brand-mark"><Sparkles size={17} /></span>
          <span>PROMPT<span>ARENA</span></span>
        </Link>
        <span className="welcome-header-status">
          <span /> AN INTELLIGENCE PLAYGROUND
        </span>
      </header>

      <section className="welcome-hero">
        <div className="welcome-copy">
          <span className="welcome-eyebrow">A NEW WORLD OF AI BEGINS HERE</span>
          <h1>
            Don't just use AI.
            <span> Explore what it can become.</span>
          </h1>
          <p>
            Challenge intelligence. Discover models. Create without limits.
            PROMPTARENA brings the AI universe together in one place.
          </p>

          <Link to="/gate" className="welcome-start-button">
            START THE EXPERIENCE <ArrowRight size={18} />
          </Link>

          <div className="welcome-proof">
            <span>01 — CHALLENGE</span>
            <span>02 — DISCOVER</span>
            <span>03 — CREATE</span>
          </div>
        </div>

        <div className="welcome-visual">
          <InfiniteCoreVisual variant="welcome" />
          <span className="welcome-visual-note">INTERACT WITH THE CORE · DRAG TO EXPLORE</span>
        </div>
      </section>

      <footer className="welcome-footer">
        <span>THINK. EXPERIMENT. CHALLENGE EVERYTHING.</span>
        <span>© 2026 PROMPTARENA</span>
      </footer>
    </main>
  )
}
