import { describe, expect, it } from 'vitest'
import { bruteForceMajority, countVotes, findMajorityTrace, getNodeLifecycles, getNodeStatusAtStep, getStatistics } from './majority'

describe('divide-and-conquer majority engine', () => {
  it('finds the known majority sample', () => {
    expect(findMajorityTrace(['A', 'B', 'A', 'A', 'C', 'A', 'A']).result).toBe('A')
  })

  it('returns null for no majority', () => {
    expect(findMajorityTrace(['A', 'B', 'C', 'A', 'B', 'C']).result).toBeNull()
  })

  it('handles empty, single, identical, odd, even, and exact-half inputs', () => {
    expect(findMajorityTrace([]).result).toBeNull()
    expect(findMajorityTrace(['A']).result).toBe('A')
    expect(findMajorityTrace(['A', 'A', 'A', 'A', 'A']).result).toBe('A')
    expect(findMajorityTrace(['A', 'B', 'A', 'B']).result).toBeNull()
  })

  it('keeps an empty-string candidate distinct from no majority', () => {
    const trace = findMajorityTrace(['', ''])
    expect(trace.result).toBe('')
    expect(trace.events.at(-1)?.title).toBe('Majority candidate: ')
  })

  it('does not treat exactly half as a majority', () => {
    expect(bruteForceMajority(['A', 'B', 'A', 'B'])).toBeNull()
  })

  it('does not perform candidate recounts when each recursive pair agrees', () => {
    expect(findMajorityTrace(['A', 'A', 'A', 'A', 'A', 'A', 'A']).countOperations).toBe(0)
  })

  it('counts within inclusive ranges', () => {
    expect(countVotes(['A', 'B', 'A', 'C'], 1, 3, 'A')).toBe(1)
  })

  it('creates an event and tree from real recursive calls', () => {
    const trace = findMajorityTrace(['A', 'B', 'A', 'A', 'C', 'A', 'A'])
    expect(trace.events.length).toBeGreaterThan(10)
    expect(trace.tree.length).toBeGreaterThan(1)
    expect(trace.events.some((event) => event.kind === 'divide')).toBe(true)
    expect(trace.events.some((event) => event.kind === 'base')).toBe(true)
    expect(trace.events.at(-1)?.kind).toBe('final')
  })

  it('reconstructs pending, active, and completed recursion nodes from the timeline', () => {
    const trace = findMajorityTrace(['A', 'B'])
    const lifecycle = getNodeLifecycles(trace.events)
    const leaf = trace.tree.find((node) => node.id === 'node-1')!
    const enteredAt = lifecycle.get(leaf.id)!.enteredAt!
    const returnedAt = lifecycle.get(leaf.id)!.returnedAt!
    expect(getNodeStatusAtStep(lifecycle.get(leaf.id), enteredAt - 1)).toBe('pending')
    expect(getNodeStatusAtStep(lifecycle.get(leaf.id), enteredAt)).toBe('active')
    expect(getNodeStatusAtStep(lifecycle.get(leaf.id), returnedAt)).toBe('completed')
  })

  it('matches brute force for deterministic randomized arrays', () => {
    let seed = 987654321
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 2 ** 32
    }
    const candidates = ['A', 'B', 'C', 'D', 'candidate-X']
    for (let size = 0; size <= 80; size += 1) {
      const values = Array.from({ length: size }, () => candidates[Math.floor(random() * candidates.length)])
      expect(findMajorityTrace(values).result).toBe(bruteForceMajority(values))
    }
  })

  it('calculates live statistics and percentages', () => {
    const stats = getStatistics(['A', 'B', 'A'])
    expect(stats.find((item) => item.candidate === 'A')?.count).toBe(2)
    expect(stats.find((item) => item.candidate === 'A')?.percentage).toBeCloseTo(66.666, 2)
  })
})
