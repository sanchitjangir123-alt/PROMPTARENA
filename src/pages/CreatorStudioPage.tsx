import { useState } from 'react'
import {
  Sparkles,
  PenLine,
  Code2,
  Lightbulb,
  Image,
  FileText,
  Copy,
  Check,
  RefreshCw,
  WandSparkles,
  SlidersHorizontal,
  ArrowUpRight,
  Terminal,
  ChevronDown,
  RotateCcw,
} from 'lucide-react'
import './CreatorStudioPage.css'

const modes = [
  { id: 'Writing', description: 'Articles, stories and copy', icon: PenLine },
  { id: 'Coding', description: 'Code and technical solutions', icon: Code2 },
  { id: 'Brainstorm', description: 'Ideas and creative thinking', icon: Lightbulb },
  { id: 'Image concepts', description: 'Visual concepts and prompts', icon: Image },
  { id: 'Summarize', description: 'Condense complex information', icon: FileText },
]

const tones = ['Professional', 'Conversational', 'Creative', 'Technical', 'Persuasive']
const lengths = ['Concise', 'Balanced', 'Detailed']
const formats = ['Structured', 'Paragraphs', 'Bullet points', 'Markdown']

function createDemoOutput(prompt: string, mode: string, tone: string, length: string, format: string) {
  const cleanPrompt = prompt.trim()

  const introduction = `This is an illustrative ${mode.toLowerCase()} response based on your prompt. It is a local demonstration, not output from a live AI model.`

  if (mode === 'Coding') {
    return `// CREATOR STUDIO — CODE PREVIEW
// Demo output · Not production-ready code

/*
Your request:
${cleanPrompt}
*/

// Implementation approach

1. Break the problem into smaller components.
2. Define the expected inputs and outputs.
3. Implement the core logic.
4. Validate edge cases and error handling.
5. Test the result before deployment.

// Configuration
const config = {
  approach: '${tone.toLowerCase()}',
  detail: '${length.toLowerCase()}',
  output: '${format.toLowerCase()}',
}

console.log('Implementation plan ready', config)

// Connect a live coding model to generate
// actual implementation code.`
  }

  if (mode === 'Image concepts') {
    return `VISUAL CONCEPT BRIEF

Concept
A visual direction inspired by: ${cleanPrompt}

Art direction
• Composition: Strong focal point with deliberate visual hierarchy.
• Lighting: Cinematic directional lighting with controlled contrast.
• Palette: Deep obsidian, electric violet and restrained cyan.
• Atmosphere: Premium, atmospheric and visually distinctive.

Production notes
• Maintain a clear subject.
• Avoid unnecessary visual clutter.
• Use intentional negative space.
• Ensure the concept works at multiple aspect ratios.

This is a concept brief, not a generated image or image-generation prompt from a live model.`
  }

  if (mode === 'Summarize') {
    return `SUMMARY

Subject
${cleanPrompt}

Key points
• Identify the central idea and its purpose.
• Separate essential information from supporting details.
• Preserve important context and qualifications.
• Present the result in a clear, accessible structure.

Takeaway
The next step is to validate the key information against the original source.

${introduction}`
  }

  if (mode === 'Brainstorm') {
    return `CREATIVE EXPLORATION

Starting point
${cleanPrompt}

Three directions to explore

01 — The focused approach
Build a clear, practical solution around the central idea.

02 — The unexpected approach
Challenge conventional assumptions and explore a less obvious direction.

03 — The ambitious approach
Push the concept further with a distinctive experience or execution.

Evaluation
Compare feasibility, originality and potential impact before choosing a direction.

${introduction}`
  }

  return `CREATIVE DRAFT

Direction
${cleanPrompt}

${introduction}

Suggested structure

01. Opening
Establish the subject with a clear and engaging introduction.

02. Main message
Develop the central idea with relevant context, useful details and a coherent flow.

03. Supporting perspective
Add examples, observations or practical insights that make the content more valuable.

04. Closing
Finish with a memorable conclusion and a clear next step.

Writing settings
Tone: ${tone}
Length: ${length}
Format: ${format}

Connect a live AI model to generate a complete, context-aware draft.`
}

function CreatorStudioPage() {
  const [mode, setMode] = useState('Writing')
  const [prompt, setPrompt] = useState('')
  const [tone, setTone] = useState('Professional')
  const [length, setLength] = useState('Balanced')
  const [format, setFormat] = useState('Structured')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const generate = () => {
    if (!prompt.trim()) return
    setOutput(createDemoOutput(prompt, mode, tone, length, format))
    setCopied(false)
  }

  const copyOutput = async () => {
    if (!output) return

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const clearStudio = () => {
    setPrompt('')
    setOutput('')
    setCopied(false)
  }

  return (
    <div className="studio-page">
      <section className="studio-heading">
        <div>
          <div className="studio-eyebrow">
            <span className="studio-eyebrow-dot" />
            CREATIVE WORKSPACE
          </div>
          <h1>Creator <span>Studio.</span></h1>
          <p>Turn a blank canvas into something worth sharing.</p>
        </div>

        <div className="studio-heading-meta">
          <div className="studio-demo-indicator">
            <span />
            LOCAL DEMO
          </div>
          <button className="studio-clear-button" onClick={clearStudio}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </section>

      <section className="studio-mode-section">
        <div className="studio-section-heading">
          <div>
            <span className="studio-overline">01 / SELECT YOUR WORKFLOW</span>
            <h2>What are we creating?</h2>
          </div>
          <span className="studio-step-count">5 CREATIVE MODES</span>
        </div>

        <div className="studio-mode-grid">
          {modes.map(({ id, description, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`studio-mode-card${mode === id ? ' selected' : ''}`}
              onClick={() => {
                setMode(id)
                setOutput('')
              }}
              aria-pressed={mode === id}
            >
              <span className="studio-mode-icon"><Icon size={19} /></span>
              <span className="studio-mode-name">{id}</span>
              <span className="studio-mode-description">{description}</span>
              {mode === id && <span className="studio-mode-selected"><Check size={12} /></span>}
            </button>
          ))}
        </div>
      </section>

      <div className="studio-workspace">
        <section className="studio-composer">
          <div className="studio-panel-heading">
            <div>
              <span className="studio-overline">02 / YOUR INSTRUCTIONS</span>
              <h2>Prompt composer</h2>
            </div>
            <span className="studio-panel-icon"><WandSparkles size={17} /></span>
          </div>

          <label className="studio-field-label" htmlFor="studio-prompt">
            YOUR PROMPT
          </label>

          <textarea
            id="studio-prompt"
            className="studio-prompt-input"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Describe what you want to create. Be specific about your goal, audience and the result you expect..."
            maxLength={3000}
          />

          <div className="studio-prompt-footer">
            <span>Be clear. Be specific. Create something great.</span>
            <span>{prompt.length.toLocaleString()} / 3,000</span>
          </div>

          <div className="studio-settings-heading">
            <SlidersHorizontal size={15} />
            OUTPUT SETTINGS
          </div>

          <div className="studio-settings-grid">
            <label className="studio-setting">
              <span>Tone</span>
              <span className="studio-select-wrap">
                <select value={tone} onChange={(event) => setTone(event.target.value)}>
                  {tones.map((item) => <option key={item}>{item}</option>)}
                </select>
                <ChevronDown size={13} />
              </span>
            </label>

            <label className="studio-setting">
              <span>Length</span>
              <span className="studio-select-wrap">
                <select value={length} onChange={(event) => setLength(event.target.value)}>
                  {lengths.map((item) => <option key={item}>{item}</option>)}
                </select>
                <ChevronDown size={13} />
              </span>
            </label>

            <label className="studio-setting studio-setting-wide">
              <span>Format</span>
              <span className="studio-select-wrap">
                <select value={format} onChange={(event) => setFormat(event.target.value)}>
                  {formats.map((item) => <option key={item}>{item}</option>)}
                </select>
                <ChevronDown size={13} />
              </span>
            </label>
          </div>

          <button
            type="button"
            className="studio-generate-button"
            onClick={generate}
            disabled={!prompt.trim()}
          >
            <Sparkles size={16} />
            Generate preview
            <ArrowUpRight size={16} />
          </button>
          <p className="studio-generate-note">
            <Terminal size={12} />
            Local demonstration · No API calls or usage charges
          </p>
        </section>

        <section className="studio-output">
          <div className="studio-output-header">
            <div>
              <span className="studio-overline">03 / YOUR CREATION</span>
              <h2>Output preview</h2>
            </div>
            {output && (
              <button className="studio-copy-button" onClick={copyOutput}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>

          {output ? (
            <div className="studio-output-content">
              <div className="studio-output-meta">
                <span><Sparkles size={13} /> PREVIEW GENERATED</span>
                <span>{mode.toUpperCase()}</span>
              </div>
              <pre>{output}</pre>
              <div className="studio-output-bottom">
                <span>Illustrative local output</span>
                <button onClick={generate}>
                  <RefreshCw size={13} />
                  Regenerate
                </button>
              </div>
            </div>
          ) : (
            <div className="studio-empty-state">
              <div className="studio-empty-art">
                <div className="studio-empty-orbit orbit-one" />
                <div className="studio-empty-orbit orbit-two" />
                <div className="studio-empty-core"><WandSparkles size={27} /></div>
                <span className="studio-empty-star star-one">✦</span>
                <span className="studio-empty-star star-two">✧</span>
              </div>
              <h3>Your next creation starts here.</h3>
              <p>Choose a creative mode, write your prompt and generate a preview to see your work take shape.</p>
              <div className="studio-empty-hint">
                <Sparkles size={13} />
                YOUR CANVAS IS READY
              </div>
            </div>
          )}
        </section>
      </div>

      <footer className="studio-footer">
        <span><Sparkles size={13} /> PROMPTARENA CREATOR STUDIO</span>
        <span>MAKE IDEAS REAL.</span>
      </footer>
    </div>
  )
}

export default CreatorStudioPage
