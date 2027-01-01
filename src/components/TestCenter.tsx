import { useMemo, useState } from 'react'
import { Check, CircleAlert, Play, Plus, RotateCcw } from 'lucide-react'
import { bruteForceMajority, findMajorityTrace } from '../engine/majority'

function makeSeededLargeCase() {
  let seed = 246813579
  const randomIndex = (length: number) => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return Math.floor((seed / 2 ** 32) * length)
  }
  const candidates = ['A', 'B', 'C', 'D', 'E', 'F']
  return {
    name: 'Large seeded random (256)',
    values: Array.from({ length: 256 }, () => candidates[randomIndex(candidates.length)]),
  }
}

const testCases = [
  { name: 'Majority exists', values: ['A', 'B', 'A', 'A', 'C', 'A', 'A'] },
  { name: 'No majority', values: ['A', 'B', 'C', 'A', 'B', 'C'] },
  { name: 'All identical', values: ['A', 'A', 'A', 'A', 'A'] },
  { name: 'Four candidates', values: ['A', 'B', 'C', 'D'] },
  { name: 'Alternate pattern', values: ['A', 'B', 'A', 'B', 'A'] },
  { name: 'Mixed candidate pattern', values: ['A', 'B', 'C', 'A', 'B', 'A'] },
  { name: 'Exactly half', values: ['A', 'B', 'A', 'B'] },
  { name: 'Left half majority', values: ['A', 'A', 'B', 'C', 'D'] },
  { name: 'Right half majority', values: ['B', 'C', 'D', 'A', 'A'] },
  { name: 'Single vote', values: ['A'] },
  makeSeededLargeCase(),
]

interface TestResult {
  name: string
  values: string[]
  expected: string | null
  actual: string | null
  passed: boolean
}

export default function TestCenter() {
  const [custom, setCustom] = useState('')
  const [results, setResults] = useState<TestResult[]>([])

  const summary = useMemo(() => ({
    passed: results.filter((result) => result.passed).length,
    total: results.length,
  }), [results])

  const runTest = (test: { name: string; values: string[] }) => {
    const expected = bruteForceMajority(test.values)
    const actual = findMajorityTrace(test.values).result
    const result = { name: test.name, values: test.values, expected, actual, passed: expected === actual }
    setResults((current) => {
      const remaining = current.filter((item) => item.name !== test.name)
      return [...remaining, result]
    })
  }

  const runAll = () => testCases.forEach(runTest)

  const addCustom = () => {
    const values = custom.split(/[,\s]+/).map((value) => value.trim()).filter(Boolean)
    if (!values.length) return
    runTest({ name: 'Custom test', values })
  }

  return (
    <div className="page-section test-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Test center</span>
          <h2>Verify every edge case.</h2>
        </div>
        <button className="primary-button" onClick={runAll}><Play size={16} fill="currentColor" /> Run all tests</button>
      </div>

      {results.length > 0 && (
        <div className={`test-summary ${summary.passed === summary.total ? 'passed' : 'failed'}`}>
          {summary.passed === summary.total ? <Check size={18} /> : <CircleAlert size={18} />}
          <strong>{summary.passed} / {summary.total} passed</strong>
          <button onClick={() => setResults([])} title="Clear results"><RotateCcw size={15} /></button>
        </div>
      )}

      <div className="test-layout">
        <div className="test-cases">
          {testCases.map((test) => {
            const result = results.find((item) => item.name === test.name)
            return (
              <button
                className={`test-row ${result ? (result.passed ? 'pass' : 'fail') : ''}`}
                key={test.name}
                onClick={() => {
                  runTest(test)
                }}
              >
                <span className="test-result-icon">{result ? (result.passed ? <Check size={14} /> : <CircleAlert size={14} />) : <Plus size={14} />}</span>
                <span><strong>{test.name}</strong><code>{test.values.join(' ')}</code></span>
                <Play size={15} />
              </button>
            )
          })}
        </div>

        <aside className="custom-test">
          <span className="field-label">Custom test</span>
          <textarea
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            placeholder="A B A A C"
            aria-label="Custom test vote array"
          />
          <button className="secondary-button" onClick={addCustom}><Plus size={16} /> Run custom test</button>
          {results.map((result) => (
            <div className="test-detail" key={`${result.name}-${result.values.join('-')}`}>
              <div><strong>{result.name}</strong><span className={result.passed ? 'pass-text' : 'fail-text'}>{result.passed ? 'Passed' : 'Failed'}</span></div>
              <p>Expected: <b>{result.expected ?? 'No majority'}</b></p>
              <p>Actual: <b>{result.actual ?? 'No majority'}</b></p>
            </div>
          ))}
          {results.length === 0 && <div className="empty-state">Run a test to compare against the brute-force reference.</div>}
        </aside>
      </div>
    </div>
  )
}
