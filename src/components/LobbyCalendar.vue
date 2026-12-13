<script setup lang="ts">
import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'
import { toMinutes, formatMinutes, mergeRanges, type Range } from '@/utils/time'
import { participantAccentVar } from '@/utils/participants'

const props = defineProps<{
  days: { key: DayOfWeek; label: string }[]
  hours: number[]
  minHour: number
  currentUser: string
  participants: string[]
  showFreeSlots: boolean
  timeBlocks: TimeBlock[]
  hiddenPeople: string[]
  freeSlotsForDay: (
    day: DayOfWeek,
  ) => { id: string; startTime: string; endTime: string; duration: string }[]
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
function formatBlockTime(time: string, compact: boolean) {
  if (compact) {
    return time.slice(0, 5).replace(':00', '')
  } else {
    return time.slice(0, 5)
  }
}
function blockStyle(block: {
  startTime: string
  endTime: string
  col?: number
  totalCols?: number
}) {
  const col = block.col ?? 0
  const totalMinutes = Math.max(1, props.hours.length * 60)
  const startOffset = toMinutes(block.startTime) - props.minHour * 60
  const durationMinutes = Math.max(0, toMinutes(block.endTime) - toMinutes(block.startTime))
  const topPct = (startOffset / totalMinutes) * 100
  const heightPct = (durationMinutes / totalMinutes) * 100
  const total = block.totalCols ?? 1
  return {
    top: `calc(${topPct}% + 1px)`,
    height: `calc(${heightPct}% - 2px)`,
    left: `calc(${(col / total) * 100}% + 3px)`,
    width: `calc(${100 / total}% - 6px)`,
  }
}
</script>

<template>
  <section class="calender-card">
    <div class="calender-scroll">
      <div class="calender-header">
        <div></div>
        <div class="day-header" v-for="day in days" :key="day.key">{{ day.label }}</div>
      </div>
      <div class="calender-body" :style="{ '--hour-count': hours.length }">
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
            :style="{
              ...blockStyle(block),
              '--member-accent': participantAccentVar(block.personName, participants, currentUser),
            }"
          >
            <strong>{{ block.personName }}</strong>
            <span
              >{{ formatBlockTime(block.startTime, block.totalCols >= 3) }}–{{
                formatBlockTime(block.endTime, block.totalCols >= 3)
              }}</span
            >
          </div>
          <div
            v-for="slot in showFreeSlots ? freeSlotsForDay(day.key) : []"
            :key="slot.id"
            class="free-slot"
            :style="blockStyle(slot)"
          >
            <strong>Frei · {{ slot.duration }}</strong>
            <span>{{ slot.startTime }}–{{ slot.endTime }}</span>
          </div>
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
  box-shadow: var(--shadow-card);
  overflow: hidden;
  flex: 1;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.calender-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
.calender-header {
  display: grid;
  grid-template-columns: 56px repeat(7, 1fr);
  background: var(--bg-subtle);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
  flex-shrink: 0;
}
.calender-body {
  display: grid;
  grid-template-columns: 56px repeat(7, 1fr);
  flex: 1;
  min-height: calc(var(--hour-count, 15) * 34px);
}
.day-header {
  text-align: center;
  padding: 0.75rem 0;
  font-weight: 600;
  font-size: 0.9rem;
}
.time-column {
  display: flex;
  flex-direction: column;
}
.time-label {
  flex: 1;
  min-height: 34px;
  text-align: center;
  font-size: 0.75rem;
  color: var(--text-muted);
  padding-top: 4px;
  font-variant-numeric: tabular-nums;
}
.day-column {
  position: relative;
  border-left: 1px solid var(--color-grid-line);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.hour-cell {
  flex: 1;
  min-height: 34px;
  border-bottom: 1px solid var(--color-grid-line);
}
.hour-cell:last-child {
  border-bottom: none;
}
@media (max-width: 1099px) {
  .calender-card {
    height: auto;
  }
  .calender-scroll {
    overflow-y: visible;
  }
}

.time-block {
  position: absolute;
  left: 4px;
  border-radius: 6px;
  padding: 4px 6px;
  font-size: 0.8rem;
  background: var(--block-other-bg);
  border: 1px solid var(--block-other-border);
  border-left: 3px solid var(--member-accent);
  color: var(--block-other-title);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  container-type: inline-size;
}
.time-block strong {
  font-size: 0.78rem;
  line-height: 1.25;
  color: var(--block-other-title);
}
.time-block span {
  font-size: 0.7rem;
  color: var(--block-other-meta);
}
.time-block span,
.free-slot span {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.time-block.is-me {
  background: var(--block-own-bg);
  color: var(--block-own-title);
  border-color: var(--block-own-border);
  border-left: 3px solid var(--block-own-accent);
}
.time-block.is-me strong {
  color: var(--block-own-title);
}
.time-block.is-me span {
  color: var(--block-own-meta);
}
.free-slot {
  position: absolute;
  border-radius: 6px;
  padding: 4px 7px;
  font-size: 0.8rem;
  background: var(--slot-free-bg);
  color: var(--slot-free-title);
  border: 1.5px solid var(--slot-free-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.free-slot strong {
  font-size: 0.78rem;
  line-height: 1.25;
  color: var(--slot-free-title);
}
.free-slot span {
  font-size: 0.7rem;
  color: var(--slot-free-meta);
}
</style>
