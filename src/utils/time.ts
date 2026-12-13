export type Range = { start: number; end: number }

export function toMinutes(time: string): number {
  const parts = time.split(':').map(Number)
  return (parts[0] ?? 0) * 60 + (parts[1] ?? 0)
}

export function formatMinutes(mins: number): string {
  const h = String(Math.floor(mins / 60)).padStart(2, '0')
  const m = String(mins % 60).padStart(2, '0')
  return `${h}:${m}`
}

export function mergeRanges(ranges: Range[]): Range[] {
  if (ranges.length === 0) return []
  const sorted = [...ranges].sort((a, b) => a.start - b.start)
  const result: Range[] = [{ ...sorted[0]! }]

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i]!
    const last = result[result.length - 1]!
    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end)
    } else {
      result.push({ ...current })
    }
  }
  return result
}

export function findFreeRanges(busy: Range[], dayStart: number, dayEnd: number, minDuration: number): Range[]{
  const merged = mergeRanges(busy)
  let cursor = dayStart
  const free: Range[] = []
  for (const b of merged){
    if(b.start - cursor >= minDuration){
      free.push({ start: cursor, end: b.start })
    }
    cursor = Math.max(cursor, b.end)
  }
  if (dayEnd - cursor >= minDuration){
    free.push({ start: cursor, end: dayEnd })
  }
  return free
}
