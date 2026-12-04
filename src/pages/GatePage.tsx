import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Swords, Compass, WandSparkles, UserRound } from 'lucide-react'
import './GatePage.css'

const destinations = [
  { id: 'arena', number: '01', name: 'THE ARENA', detail: 'Where intelligence is challenged.', path: '/arena', icon: Swords },
  { id: 'models', number: '02', name: 'MODEL UNIVERSE', detail: 'Explore the minds behind AI.', path: '/models', icon: Compass },
  { id: 'studio', number: '03', name: 'CREATOR STUDIO', detail: 'Turn imagination into creation.', path: '/studio', icon: WandSparkles },
  { id: 'profile', number: '04', name: 'YOUR IDENTITY', detail: 'Your journey. Your reputation.', path: '/profile', icon: UserRound },
]

export default function GatePage() {
  const [scroll, setScroll] = useState(0)
  const [active, setActive] = useState('arena')
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScroll(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  const movePointer = (event: React.MouseEvent<HTMLElement>) => {
    setPointer({
      x: (event.clientX / window.innerWidth - 0.5) * 2,
      y: (event.clientY / window.innerHeight - 0.5) * 2,
    })
  }

  return (
    <main className="gate-page" onMouseMove={movePointer}>
      <div className="gate-environment" style={{
        opacity: 1 - scroll * 0.88,
        transform: `translate(${pointer.x * -9}px, ${pointer.y * -7}px)`,
      }}>
        <video
          className="gate-video"
          src="/videos/gate-cinematic.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div className="gate-video-shade" />
        <div className="gate-atmosphere" />
      </div>

      <header className="gate-header">
        <Link to="/" className="gate-brand">PROMPT<span>ARENA</span></Link>
        <span className="gate-status"><i /> SYSTEM ONLINE</span>
      </header>

      <section className="gate-arrival">
        <div className="gate-coordinate">PA / GATE-001 / ACCESS POINT</div>
        <div className="gate-heading">
          <span className="gate-kicker">BEYOND THE ORDINARY</span>
          <h1>ENTER THE<br /><span>INTELLIGENCE</span><br />UNIVERSE.</h1>
          <p>A world built to challenge, explore and create with artificial intelligence.</p>
        </div>
        <div className="gate-bottom">
          <span>01 — THE THRESHOLD</span>
          <a href="#gate-discovery">DESCEND INTO THE UNKNOWN <ArrowDown size={15} /></a>
          <span>SCROLL TO EXPLORE</span>
        </div>
      </section>

      <section className="gate-discovery" id="gate-discovery">
        <div className="gate-discovery-heading">
          <span className="gate-kicker">CHOOSE YOUR DESTINATION</span>
          <h2>THE UNIVERSE<br /><span>IS YOURS.</span></h2>
          <p>Four gateways. Infinite possibilities.</p>
        </div>

        <div className="gate-destinations">
          {destinations.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`gate-destination ${active === item.id ? 'is-active' : ''}`}
                onMouseEnter={() => setActive(item.id)}
                onFocus={() => setActive(item.id)}
              >
                <span className="gate-destination-number">{item.number}</span>
                <Icon className="gate-destination-icon" size={22} />
                <span className="gate-destination-copy">
                  <strong>{item.name}</strong>
                  <small>{item.detail}</small>
                </span>
                <ArrowUpRight className="gate-destination-arrow" size={20} />
              </Link>
            )
          })}
        </div>

        <footer className="gate-footer">
          <span>PROMPTARENA — THINK. EXPERIMENT. CHALLENGE EVERYTHING.</span>
          <Link to="/">RETURN TO ORIGIN <ArrowUpRight size={13} /></Link>
        </footer>
      </section>

      <div className="gate-progress" style={{ transform: `scaleX(${scroll})` }} />
    </main>
  )
}
