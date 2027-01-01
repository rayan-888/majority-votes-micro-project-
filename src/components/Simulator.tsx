import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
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

const MAX_VOTES = 512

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
  const [randomSize, setRandomSize] = useState(12)
  const inputRef = useRef<HTMLInputElement>(null)

  const stats = useMemo(() => getStatistics(votes), [votes])
  const analysisMatchesVotes = votes.length === trace.votes.length
    && votes.every((vote, index) => vote === trace.votes[index])
  const currentEvent = analysisMatchesVotes
    ? trace.events[Math.min(step, trace.events.length - 1)]
    : undefined
  const draftDirty = arrayText !== votes.join(' ')
  const majorityCount = analysisMatchesVotes && trace.result !== null
    ? stats.find((stat) => stat.candidate === trace.result)?.count ?? 0
    : 0
  const majorityPercent = votes.length > 0 ? (majorityCount / votes.length) * 100 : 0
  const majorityColor = trace.result === null ? undefined : stats.find((stat) => stat.candidate === trace.result)?.color

  const pushUndo = (next: string[]) => {
    if (next.length > MAX_VOTES) {
      setMessage(`A simulation can contain at most ${MAX_VOTES} votes.`)
      return
    }
    if (next.length === votes.length && next.every((vote, index) => vote === votes[index])) {
      setArrayText(next.join(' '))
      return
    }
    setUndoStack((stack) => [...stack.slice(-19), [...votes]])
    setVotes(next)
    setArrayText(next.join(' '))
    setPlaying(false)
    setStep(0)
    setMessage('')
    window.dispatchEvent(new CustomEvent('majorityvote:dirty'))
  }

  const runAnalysis = (values: string[] = votes) => {
    if (values.length > MAX_VOTES) {
      setMessage(`A simulation can contain at most ${MAX_VOTES} votes.`)
      return
    }
    if (values.length !== votes.length || values.some((vote, index) => vote !== votes[index])) {
      setUndoStack((stack) => [...stack.slice(-19), [...votes]])
    }
    setVotes(values)
    setArrayText(values.join(' '))
    const nextTrace = findMajorityTrace(values)
    setTrace(nextTrace)
    setStep(0)
    setPlaying(false)
    setMessage(nextTrace.result !== null ? `Analysis complete: ${nextTrace.result} is the majority.` : 'Analysis complete: no strict majority.')
    try {
      localStorage.setItem('majorityvote-last-trace', JSON.stringify(nextTrace))
    } catch {
      setMessage('Analysis completed, but this browser could not save the trace.')
    }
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
      if ((event.target as HTMLElement).matches('input, textarea, select, button, [contenteditable="true"]')) return
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      if (!analysisMatchesVotes) return
      if (event.key === 'ArrowRight') setStep((value) => Math.min(value + 1, trace.events.length - 1))
      if (event.key === 'ArrowLeft') setStep((value) => Math.max(value - 1, 0))
      if (event.code === 'Space') {
        event.preventDefault()
        setPlaying((value) => !value)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [analysisMatchesVotes, trace.events.length])

  const parseArray = (): string[] | null => {
    const parsed = arrayText.split(/[,\s]+/).map((value) => value.trim()).filter(Boolean)
    if (parsed.length > MAX_VOTES) {
      setMessage(`A simulation can contain at most ${MAX_VOTES} votes; received ${parsed.length}.`)
      return null
    }
    if (parsed.some((label) => label.length > 40)) {
      setMessage('Candidate labels must be 40 characters or fewer.')
      return null
    }
    return parsed
  }

  const applyArray = () => {
    const parsed = parseArray()
    if (parsed === null) return
    pushUndo(parsed)
    setMessage(`${parsed.length} vote${parsed.length === 1 ? '' : 's'} ready to analyze.`)
  }

  const runDraftAnalysis = () => {
    const parsed = parseArray()
    if (parsed === null) return
    runAnalysis(parsed)
  }

  const randomize = () => {
    const candidates = ['A', 'B', 'C', 'D']
    const next = Array.from({ length: randomSize }, () => candidates[Math.floor(Math.random() * candidates.length)])
    pushUndo(next)
    setMessage(`Generated ${randomSize} random votes. Run analysis to see the result.`)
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
    setPlaying(false)
    setStep(0)
    window.dispatchEvent(new CustomEvent('majorityvote:dirty'))
  }

  const copyInput = async () => {
    try {
      await navigator.clipboard.writeText(votes.join(' '))
      setMessage('Vote array copied.')
    } catch {
      setMessage('Clipboard access is unavailable in this browser.')
    }
  }

  const saveSimulation = () => {
    try {
      localStorage.setItem('majorityvote-saved', JSON.stringify(votes))
      setMessage('Simulation saved in this browser.')
    } catch {
      setMessage('This browser could not save the simulation.')
    }
  }

  const loadSaved = () => {
    try {
      const saved = localStorage.getItem('majorityvote-saved')
      if (!saved) {
        setMessage('No saved simulation was found in this browser.')
        return
      }
      const parsed: unknown = JSON.parse(saved)
      if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string') || parsed.length > MAX_VOTES) {
        setMessage('The saved simulation is invalid or exceeds the vote limit.')
        return
      }
      pushUndo(parsed)
      setMessage('Saved simulation loaded. Run analysis to refresh the result.')
    } catch {
      setMessage('The saved simulation could not be read.')
    }
  }

  const exportJson = () => {
    const report = {
      votes,
      analyzedVotes: trace.votes,
      result: analysisMatchesVotes ? trace.result : null,
      isAnalysisCurrent: analysisMatchesVotes,
      statistics: stats,
      trace,
    }
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'majorityvote-simulation.json'
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('Simulation report exported as JSON.')
  }

  const exportCsv = () => {
    if (!analysisMatchesVotes) {
      setMessage('Run analysis on the current votes before exporting the execution trace.')
      return
    }
    const escape = (value: string | number | null | undefined) => {
      const text = value === null || value === undefined ? '' : String(value)
      return `"${text.replaceAll('"', '""')}"`
    }
    const rows = [
      ['step', 'event', 'node', 'range', 'left_candidate', 'right_candidate', 'left_count', 'right_count', 'threshold', 'result', 'detail'],
      ...trace.events.map((event) => [
        event.id + 1,
        event.kind,
        event.nodeId,
        `${event.low}:${event.high}`,
        event.leftCandidate,
        event.rightCandidate,
        event.leftCount,
        event.rightCount,
        event.threshold,
        event.result,
        event.detail,
      ]),
    ]
    const csv = rows.map((row) => row.map(escape).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'majorityvote-execution.csv'
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('Execution report exported as CSV.')
  }

  const addVote = () => {
    const label = candidate.trim()
    if (!label) {
      setMessage('Enter a candidate label before adding a vote.')
      return
    }
    if (label.length > 40) {
      setMessage('Candidate labels must be 40 characters or fewer.')
      return
    }
    if (/\s/.test(label)) {
      setMessage('Use one label per vote (no spaces). Separate votes with spaces or commas.')
      return
    }
    pushUndo([...votes, label])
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
          <button className="text-button" onClick={loadSaved}><RotateCcw size={16} /> Load saved</button>
          <button className="text-button" onClick={exportJson}><Download size={16} /> Export JSON</button>
          <button className="text-button" onClick={exportCsv}><FileText size={16} /> Export CSV</button>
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
              placeholder="A B A C"
              ref={inputRef}
              aria-describedby="array-hint"
            />
            <button className="icon-button" onClick={copyInput} title="Copy applied votes" aria-label="Copy applied votes"><Copy size={16} /></button>
          </div>
          <small id="array-hint" className="field-hint">Separate labels with spaces or commas. Up to {MAX_VOTES} votes.</small>
          <button className="apply-array-button" onClick={applyArray} disabled={!draftDirty}>Apply vote array</button>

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
            <button className="primary-button" onClick={runDraftAnalysis}><Play size={16} fill="currentColor" /> Run analysis</button>
            <div className="randomizer-control">
              <label htmlFor="random-size">Votes</label>
              <input id="random-size" type="number" min="1" max={MAX_VOTES} value={randomSize} onChange={(event) => setRandomSize(Math.max(1, Math.min(MAX_VOTES, Number(event.target.value) || 1)))} />
              <button className="secondary-button" onClick={randomize}><Shuffle size={16} /><span>Randomize</span></button>
            </div>
          </div>
          <div className="input-actions">
            <button onClick={undo} disabled={undoStack.length === 0}><Undo2 size={15} /> Undo</button>
            <button onClick={() => pushUndo(votes.slice(0, -1))} disabled={votes.length === 0}><Trash2 size={15} /> Remove last</button>
          </div>
          {message && <div className="validation-message" role="status">{message}</div>}
        </aside>

        <div className="lab-content">
          <div
            className={`result-banner ${!analysisMatchesVotes ? 'pending' : trace.result !== null ? 'winner' : 'no-winner'}`}
            style={{ '--winner-color': majorityColor ?? 'var(--muted-2)' } as CSSProperties}
            role="status"
            aria-live="polite"
          >
            <div className="result-mark">{analysisMatchesVotes ? (trace.result !== null ? '✓' : '—') : '…'}</div>
            <div className="result-copy">
              <span>{!analysisMatchesVotes ? 'ANALYSIS NEEDED' : trace.result !== null ? 'STRICT MAJORITY FOUND' : 'NO STRICT MAJORITY'}</span>
              <strong>{!analysisMatchesVotes ? 'Your votes are ready.' : trace.result !== null ? trace.result : 'The field is split.'}</strong>
              <small>{!analysisMatchesVotes
                ? 'Run the algorithm to reveal who crossed the halfway line.'
                : trace.result !== null
                  ? `${majorityCount} of ${votes.length} votes · ${majorityPercent.toFixed(1)}% of the ballot`
                  : `No candidate exceeded ${Math.floor(votes.length / 2)} of ${votes.length} votes.`}</small>
            </div>
            <div className="result-progress">
              <div><span>Majority line</span><strong>{votes.length ? `>${Math.floor(votes.length / 2)}` : '—'}</strong></div>
              <div className="result-track"><i style={{ width: `${analysisMatchesVotes ? majorityPercent : 0}%` }} /></div>
              <small>{analysisMatchesVotes && trace.result !== null ? `${(majorityPercent - 50).toFixed(1)} pts above halfway` : 'Over half of all votes required'}</small>
            </div>
          </div>

          <div className="metrics-row">
            <div className="metric-card"><span>Total votes</span><strong>{votes.length}</strong></div>
            <div className="metric-card"><span>Candidates</span><strong>{stats.length}</strong></div>
            <div className="metric-card"><span>Required to win</span><strong>{votes.length ? Math.floor(votes.length / 2) + 1 : '—'}</strong></div>
            <div className="metric-card"><span>Execution steps</span><strong>{analysisMatchesVotes ? trace.events.length : '—'}</strong></div>
          </div>

          <div className="distribution-card">
            <div className="card-heading">
              <div><span>Live distribution</span><small>{analysisMatchesVotes && trace.result !== null ? `${majorityCount} of ${votes.length} votes` : `${votes.length} votes · result pending`}</small></div>
              <span className="live-indicator"><i /> Live</span>
            </div>
            <div className="distribution-chart">
              {stats.map((stat) => (
                <div className="bar-row" key={stat.candidate}>
                  <div className="candidate-label" title={stat.candidate}><i style={{ background: stat.color }} /><span>{stat.candidate}</span></div>
                  <div
                    className="bar-track"
                    role="meter"
                    aria-label={`${stat.candidate} vote share`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Number(stat.percentage.toFixed(1))}
                  >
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
              <div><span>Execution array</span><small>{analysisMatchesVotes ? `${trace.events.length} trace events` : 'Trace out of date'}</small></div>
            </div>
            <div className="vote-array">
              {votes.map((vote, index) => {
                const active = currentEvent && index >= currentEvent.low && index <= currentEvent.high
                const mid = currentEvent?.mid
                return (
                  <button
                    key={`${vote}-${index}`}
                    className={`vote-cell ${active ? 'active' : ''} ${index === mid ? 'mid' : ''}`}
                    title={`Index ${index}: ${vote}`}
                    aria-label={`Remove vote ${vote} at index ${index}`}
                    onClick={() => pushUndo(votes.filter((_, voteIndex) => voteIndex !== index))}
                  >
                    <span>{index}</span>
                    <strong>{vote}</strong>
                    <span className="remove-ballot" aria-hidden="true">×</span>
                  </button>
                )
              })}
              {votes.length === 0 && <div className="empty-state">Add votes to begin.</div>}
            </div>
          </div>

          <div className="event-card">
            {currentEvent ? (
              <>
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
              </>
            ) : (
              <div className="stale-trace-message">
                <span className="event-kind">analysis required</span>
                <h3>Votes changed since the last run.</h3>
                <p>Run analysis to generate a synchronized trace for this vote array.</p>
              </div>
            )}
            <div className="playback">
              <div className="playback-controls">
                <button disabled={!currentEvent} onClick={() => setStep(0)} title="Restart"><RefreshCcw size={16} /></button>
                <button disabled={!currentEvent} onClick={() => setStep((value) => Math.max(0, value - 1))} title="Previous"><ChevronLeft size={18} /></button>
                <button disabled={!currentEvent} className="play-button" onClick={() => setPlaying((value) => !value)} title={playing ? 'Pause' : 'Play'}>
                  {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                </button>
                <button disabled={!currentEvent} onClick={() => setStep((value) => Math.min(trace.events.length - 1, value + 1))} title="Next"><ChevronRight size={18} /></button>
              </div>
              <input
                className="timeline"
                type="range"
                min="0"
                max={Math.max(0, trace.events.length - 1)}
                value={step}
                disabled={!currentEvent}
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
