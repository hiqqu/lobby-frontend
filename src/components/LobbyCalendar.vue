<script setup lang="ts">
import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'
import { toMinutes, formatMinutes, mergeRanges, type Range } from '@/utils/time'

const props = defineProps<{
  days: { key: DayOfWeek; label: string }[]
  hours: number[]
  minHour: number
  currentUser: string
  showFreeSlots: boolean
  timeBlocks: TimeBlock[]
  hiddenPeople: string[]
  freeSlotsForDay: (day: DayOfWeek) => { id: string; startTime: string; endTime: string }[]
}>()

function blocksForDay(day: DayOfWeek) {
  const map = new Map<string, Range[]>()
  for (const x of props.timeBlocks) {
    if (x.dayOfWeek !== day || props.hiddenPeople.includes(x.personName)) continue
    const arr = map.get(x.personName) ?? []
    arr.push({ start: toMinutes(x.startTime), end: toMinutes(x.endTime) })
    map.set(x.personName, arr)
  }

  const result = []
  for (const [owner, ranges] of map.entries()) {
    for (const r of mergeRanges(ranges)) {
      result.push({
        col: 0,
        personName: owner,
        startTime: formatMinutes(r.start),
        endTime: formatMinutes(r.end),
        id: `${owner}-${r.start}`,
        owner,
        from: formatMinutes(r.start),
        to: formatMinutes(r.end),
      })
    }
  }
  result.sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
  const colEnds: number[] = []
  for (const block of result) {
    const start = toMinutes(block.startTime)
    let col = colEnds.findIndex((e) => e <= start)
    if (col === -1) {
      col = colEnds.length
    }
    const end = toMinutes(block.endTime)
    colEnds[col] = end
    block.col = col
  }
  const totalCols = Math.max(1, colEnds.length)
  return result.map((b) => ({ ...b, totalCols }))
}
function blockStyle(block: {
  startTime: string
  endTime: string
  col?: number
  totalCols?: number
}) {
  const col = block.col ?? 0
  const top = (toMinutes(block.startTime) - props.minHour * 60) * 0.8
  const height = (toMinutes(block.endTime) - toMinutes(block.startTime)) * 0.8
  const total = block.totalCols ?? 1
  return {
    top: `${top}px`,
    height: `${height}px`,
    left: `calc(${(col / total) * 100}% + 4px)`,
    width: `calc(${100 / total}% - 8px)`,
  }
}
</script>

<template>
  <section class="calender-card">
    <div class="calender-header">
      <div></div>
      <div class="day-header" v-for="day in days" :key="day.key">{{ day.label }}</div>
    </div>
    <div class="calender-body">
      <div class="time-column">
        <div class="time-label" v-for="hour in hours" :key="hour">
          {{ String(hour).padStart(2, '0') }}:00
        </div>
      </div>
      <div class="day-column" v-for="day in days" :key="day.key">
        <div class="hour-cell" v-for="hour in hours" :key="hour"></div>
        <div
          v-for="block in blocksForDay(day.key)"
          :key="block.id"
          class="time-block"
          :class="{ 'is-me': block.personName === currentUser }"
          :style="blockStyle(block)"
        >
          <strong>{{ block.personName }}</strong>
          <span>{{ block.startTime.slice(0, 5) }}–{{ block.endTime.slice(0, 5) }}</span>
        </div>
        <div
          v-for="slot in showFreeSlots ? freeSlotsForDay(day.key) : []"
          :key="slot.id"
          class="free-slot"
          :style="blockStyle(slot)"
        >
          <strong>
            {{ day.label }}
          </strong>
          <span> {{ slot.startTime }}–{{ slot.endTime }} </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.calender-card {
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.calender-header {
  display: grid;
  grid-template-columns: 64px repeat(7, 1fr);
  border-bottom: 1px solid var(--color-border);
}
.calender-body {
  display: grid;
  grid-template-columns: 64px repeat(7, 1fr);
}
.day-header {
  text-align: center;
  padding: 0.75rem 0;
  font-weight: 600;
  font-size: 0.9rem;
}
.time-label {
  height: 48px;
  text-align: center;
  font-size: 0.75rem;
  color: var(--text-muted);
  padding-top: 4px;
}
.day-column {
  position: relative;
  border-left: 1px solid var(--color-border);
  overflow: hidden;
}
.hour-cell {
  height: 48px;
  border-bottom: 1px solid var(--color-border);
}
.time-block {
  position: absolute;
  left: 4px;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.8rem;
  background: var(--color-muted);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.time-block.is-me {
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border-color: var(--color-primary);
  border-left: 3px solid var(--color-primary);
}
.free-slot {
  position: absolute;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.8rem;
  background: rgba(128, 128, 128, 0.08);
  color: var(--text-primary);
  border: 1.5px dashed var(--text-muted);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
