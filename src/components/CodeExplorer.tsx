import { useEffect, useState } from 'react'
import { findMajorityTrace } from '../engine/majority'
import type { ExecutionTrace } from '../types'

const pythonLines = [
  'def count_votes(votes, low, high, candidate):',
  '    count = 0',
  '    for i in range(low, high + 1):',
  '        if votes[i] == candidate:',
  '            count += 1',
  '    return count',
  '',
  'def find_majority(votes, low, high):',
  '    if low == high:',
  '        return votes[low]',
  '',
  '    mid = (low + high) // 2',
  '    left = find_majority(votes, low, mid)',
  '    right = find_majority(votes, mid + 1, high)',
  '',
  '    if left == right:',
  '        return left',
  '',
  '    total = high - low + 1',
  '    left_count = count_votes(votes, low, high, left)',
  '    right_count = count_votes(votes, low, high, right)',
  '',
  '    if left_count > total // 2:',
  '        return left',
  '    if right_count > total // 2:',
  '        return right',
  '',
  '    return None',
]

export default function CodeExplorer() {
  const [trace, setTrace] = useState<ExecutionTrace>(() => {
    const saved = localStorage.getItem('majorityvote-last-trace')
    return saved ? JSON.parse(saved) as ExecutionTrace : findMajorityTrace(['A', 'B', 'A', 'A', 'C', 'A', 'A'])
  })
  const [step, setStep] = useState(0)
  const [stale, setStale] = useState(false)

  useEffect(() => {
    const onTrace = (event: Event) => {
      setTrace((event as CustomEvent<ExecutionTrace>).detail)
      setStale(false)
    }
    const onStep = (event: Event) => setStep((event as CustomEvent<number>).detail)
    const onDirty = () => setStale(true)
    window.addEventListener('majorityvote:trace', onTrace)
    window.addEventListener('majorityvote:step', onStep)
    window.addEventListener('majorityvote:dirty', onDirty)
    return () => {
      window.removeEventListener('majorityvote:trace', onTrace)
      window.removeEventListener('majorityvote:step', onStep)
      window.removeEventListener('majorityvote:dirty', onDirty)
    }
  }, [])

  const event = trace.events[Math.min(step, trace.events.length - 1)]
  const activeLine = stale ? -1 : event?.codeLine ?? 0

  return (
    <div className="code-explorer">
      <div className="code-explorer-heading">
        <div><span>Live code explorer</span><small>{stale ? 'Run analysis to refresh code synchronization' : 'Python reference · synchronized with playback'}</small></div>
        <span className="active-line-badge">{stale ? 'Out of date' : `Line ${activeLine + 1}`}</span>
      </div>
      <pre aria-label="Python source with active execution line">
        {pythonLines.map((line, index) => (
          <div className={index === activeLine ? 'code-line active' : 'code-line'} key={`${index}-${line}`}>
            <span className="line-number">{index + 1}</span>
            <code>{line || ' '}</code>
          </div>
        ))}
      </pre>
    </div>
  )
}
