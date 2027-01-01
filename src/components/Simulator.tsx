import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Pause,
  Play,
  Plus,
  RefreshCcw,
  RotateCcw,
  Save,
  Shuffle,
  Trash2,
  Undo2,
} from 'lucide-react'
import { findMajorityTrace, getStatistics } from '../engine/majority'
import type { ExecutionTrace } from '../types'

const scenarios: Array<{ name: string; values: string[] }> = [
  { name: 'Majority exists', values: ['A', 'B', 'A', 'A', 'C', 'A', 'A'] },
  { name: 'No majority', values: ['A', 'B', 'C', 'A', 'B', 'C'] },
  { name: 'All identical', values: ['A', 'A', 'A', 'A', 'A'] },
  { name: 'Exactly half', values: ['A', 'B', 'A', 'B'] },
  { name: 'Left majority', values: ['A', 'A', 'B', 'C', 'D'] },
  { name: 'Right majority', values: ['B', 'C', 'D', 'A', 'A'] },
  { name: 'Mixed halves', values: ['A', 'B', 'C', 'A', 'B', 'A'] },
]

export default function Simulator() {
  const [votes, setVotes] = useState(['A', 'B', 'A', 'A', 'C', 'A', 'A'])
  const [arrayText, setArrayText] = useState(votes.join(' '))
  const [candidate, setCandidate] = useState('D')
  const [undoStack, setUndoStack] = useState<string[][]>([])
  const [trace, setTrace] = useState<ExecutionTrace>(() => findMajorityTrace(votes))
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(800)
  const [message, setMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const stats = useMemo(() => getStatistics(votes), [votes])
  const currentEvent = trace.events[Math.min(step, trace.events.length - 1)]
  const majorityCount = trace.result ? stats.find((stat) => stat.candidate === trace.result)?.count ?? 0 : 0

  const pushUndo = (next: string[]) => {
    setUndoStack((stack) => [...stack.slice(-19), [...votes]])
    setVotes(next)
    setArrayText(next.join(' '))
  }

  const runAnalysis = (values = votes) => {
    const nextTrace = findMajorityTrace(values)
    setTrace(nextTrace)
    setStep(0)
    setPlaying(false)
    setMessage(nextTrace.result ? `Analysis complete: ${nextTrace.result} is the majority.` : 'Analysis complete: no strict majority.')
    localStorage.setItem('majorityvote-last-trace', JSON.stringify(nextTrace))
    window.dispatchEvent(new CustomEvent('majorityvote:trace', { detail: nextTrace }))
  }

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStep((current) => {
        if (current >= trace.events.length - 1) {
          setPlaying(false)
          return current
        }
        return current + 1
      })
    }, speed)
    return () => window.clearInterval(timer)
  }, [playing, speed, trace.events.length])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('majorityvote:step', { detail: step }))
  }, [step])

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).matches('input, textarea')) return
      if (event.key === 'ArrowRight') setStep((value) => Math.min(value + 1, trace.events.length - 1))
      if (event.key === 'ArrowLeft') setStep((value) => Math.max(value - 1, 0))
      if (event.code === 'Space') {
        event.preventDefault()
        setPlaying((value) => !value)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [trace.events.length])

  const parseArray = () => {
    const parsed = arrayText.split(/[,\s]+/).map((value) => value.trim()).filter(Boolean)
    if (parsed.length === 0) {
      setMessage('Enter at least one vote or choose a scenario.')
      return
    }
    pushUndo(parsed)
  }

  const randomize = () => {
    const candidates = ['A', 'B', 'C', 'D']
    const length = 12
    const next = Array.from({ length }, () => candidates[Math.floor(Math.random() * candidates.length)])
    pushUndo(next)
  }

  const reset = () => {
    pushUndo(['A', 'B', 'A', 'A', 'C', 'A', 'A'])
  }

  const undo = () => {
    const previous = undoStack.at(-1)
    if (!previous) return
    setUndoStack((stack) => stack.slice(0, -1))
    setVotes(previous)
    setArrayText(previous.join(' '))
  }

  const copyInput = async () => {
    await navigator.clipboard.writeText(votes.join(' '))
    setMessage('Vote array copied.')
  }

  const saveSimulation = () => {
    localStorage.setItem('majorityvote-saved', JSON.stringify(votes))
    setMessage('Simulation saved in this browser.')
  }

  const exportJson = () => {
    const report = { votes, result: trace.result, statistics: stats, trace }
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'majorityvote-simulation.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const addVote = () => {
    if (!candidate.trim()) return
    pushUndo([...votes, candidate.trim()])
  }

  return (
    <div className="page-section simulator-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Voting laboratory</span>
          <h2>Build a vote. Watch it resolve.</h2>
        </div>
        <div className="heading-actions">
          <button className="text-button" onClick={saveSimulation}><Save size={16} /> Save</button>
          <button className="text-button" onClick={exportJson}><Download size={16} /> Export JSON</button>
        </div>
      </div>

      <div className="simulator-grid">
        <aside className="control-panel">
          <div className="panel-heading">
            <span>Vote distribution</span>
            <button className="icon-button compact" onClick={reset} title="Reset"><RotateCcw size={15} /></button>
          </div>

          <label className="field-label" htmlFor="array-input">Array input</label>
          <div className="array-input-row">
            <input
              id="array-input"
              value={arrayText}
              onChange={(event) => setArrayText(event.target.value)}
              onBlur={parseArray}
              placeholder="A B A C"
              ref={inputRef}
            />
            <button className="icon-button" onClick={copyInput} title="Copy input"><Copy size={16} /></button>
          </div>

          <div className="quick-add">
            <label className="field-label" htmlFor="candidate-input">Add candidate</label>
            <div>
              <input
                id="candidate-input"
                value={candidate}
                onChange={(event) => setCandidate(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && addVote()}
              />
              <button className="icon-button" onClick={addVote} title="Add vote"><Plus size={16} /></button>
            </div>
          </div>

          <div className="scenario-group">
            <span className="field-label">Predefined scenarios</span>
            <div className="scenario-list">
              {scenarios.map((scenario) => (
                <button
                  key={scenario.name}
                  onClick={() => {
                    pushUndo(scenario.values)
                    setMessage(`${scenario.name} loaded.`)
                  }}
                >
                  {scenario.name}<ChevronRight size={14} />
                </button>
              ))}
            </div>
          </div>

          <div className="control-actions">
            <button className="primary-button" onClick={() => runAnalysis(votes)}><Play size={16} fill="currentColor" /> Run analysis</button>
            <button className="secondary-button" onClick={randomize}><Shuffle size={16} /> Randomize</button>
          </div>
          <div className="input-actions">
            <button onClick={undo} disabled={undoStack.length === 0}><Undo2 size={15} /> Undo</button>
            <button onClick={() => pushUndo(votes.slice(0, -1))} disabled={votes.length === 0}><Trash2 size={15} /> Remove last</button>
          </div>
          {message && <div className="validation-message" role="status">{message}</div>}
        </aside>

        <div className="lab-content">
          <div className="metrics-row">
            <div className="metric-card"><span>Total votes</span><strong>{votes.length}</strong></div>
            <div className="metric-card"><span>Unique candidates</span><strong>{stats.length}</strong></div>
            <div className="metric-card"><span>Majority threshold</span><strong>{votes.length === 0 ? '—' : `> ${(votes.length / 2).toFixed(votes.length % 2 ? 1 : 0)}`}</strong></div>
            <div className={`metric-card result ${trace.result ? 'has-result' : ''}`}>
              <span>Status</span>
              <strong>{trace.result ?? 'No majority'}</strong>
            </div>
          </div>

          <div className="distribution-card">
            <div className="card-heading">
              <div><span>Live distribution</span><small>{majorityCount} of {votes.length} votes</small></div>
              <span className="live-indicator"><i /> Live</span>
            </div>
            <div className="distribution-chart">
              {stats.map((stat) => (
                <div className="bar-row" key={stat.candidate}>
                  <div className="candidate-label"><i style={{ background: stat.color }} />{stat.candidate}</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${stat.percentage}%`, background: stat.color }} />
                  </div>
                  <strong>{stat.count}</strong>
                  <span>{stat.percentage.toFixed(1)}%</span>
                </div>
              ))}
              {stats.length === 0 && <div className="empty-state">No votes to display.</div>}
            </div>
          </div>

          <div className="array-card">
            <div className="card-heading">
              <div><span>Execution array</span><small>{trace.events.length} trace events</small></div>
            </div>
            <div className="vote-array">
              {votes.map((vote, index) => {
                const active = currentEvent && index >= currentEvent.low && index <= currentEvent.high
                const mid = currentEvent?.mid
                return (
                  <div
                    key={`${vote}-${index}`}
                    className={`vote-cell ${active ? 'active' : ''} ${index === mid ? 'mid' : ''}`}
                    title={`Index ${index}: ${vote}`}
                  >
                    <span>{index}</span>
                    <strong>{vote}</strong>
                  </div>
                )
              })}
              {votes.length === 0 && <div className="empty-state">Add votes to begin.</div>}
            </div>
          </div>

          <div className="event-card">
            <div className="event-topline">
              <div>
                <span className={`event-kind ${currentEvent.kind}`}>{currentEvent.kind.replaceAll('_', ' ')}</span>
                <h3>{currentEvent.title}</h3>
              </div>
              <span>{step + 1} / {trace.events.length}</span>
            </div>
            <p>{currentEvent.detail}</p>
            {(currentEvent.leftCount !== undefined || currentEvent.rightCount !== undefined) && (
              <div className="count-summary">
                <span>{currentEvent.leftCandidate ?? 'Left'} <strong>{currentEvent.leftCount ?? 0}</strong></span>
                <span>{currentEvent.rightCandidate ?? 'Right'} <strong>{currentEvent.rightCount ?? 0}</strong></span>
                <span>Threshold <strong>&gt; {currentEvent.threshold ?? 0}</strong></span>
              </div>
            )}
            <div className="playback">
              <div className="playback-controls">
                <button onClick={() => setStep(0)} title="Restart"><RefreshCcw size={16} /></button>
                <button onClick={() => setStep((value) => Math.max(0, value - 1))} title="Previous"><ChevronLeft size={18} /></button>
                <button className="play-button" onClick={() => setPlaying((value) => !value)} title={playing ? 'Pause' : 'Play'}>
                  {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                </button>
                <button onClick={() => setStep((value) => Math.min(trace.events.length - 1, value + 1))} title="Next"><ChevronRight size={18} /></button>
              </div>
              <input
                className="timeline"
                type="range"
                min="0"
                max={Math.max(0, trace.events.length - 1)}
                value={step}
                onChange={(event) => setStep(Number(event.target.value))}
                aria-label="Execution timeline"
              />
              <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-label="Playback speed">
                <option value="1200">0.5×</option>
                <option value="800">1×</option>
                <option value="400">2×</option>
                <option value="200">4×</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
