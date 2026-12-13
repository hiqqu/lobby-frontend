<script setup lang="ts">
import { Pencil, Trash2 } from '@lucide/vue'
import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'

const props = defineProps<{
  freeSlots: { id: string; day: string; startTime: string; endTime: string; duration: string }[]
  myTimeBlocks: TimeBlock[]
  days: { key: DayOfWeek; label: string }[]
}>()
defineEmits<{ (e: 'edit', block: TimeBlock): void; (e: 'delete', id: number): void }>()
function dayLabel(key: DayOfWeek) {
  return props.days.find((d) => d.key === key)?.label ?? key
}
</script>

<template>
  <div class="bottom-grid">
    <section class="panel-card panel-free">
      <h3>Gemeinsame freie Slots</h3>
      <div class="slot-row" v-for="slot in freeSlots" :key="slot.id">
        <span class="slot-dot"></span>
        <span class="slot-day">{{ slot.day }}</span>
        <span class="slot-time">{{ slot.startTime }}–{{ slot.endTime }}</span>
        <span class="slot-duration">{{ slot.duration }}</span>
      </div>
    </section>
    <section class="panel-card panel-mine">
      <h3>Meine Zeiten</h3>
      <div class="my-row" v-for="block in myTimeBlocks" :key="block.id">
        <div class="my-info">
          <span class="slot-day">{{ dayLabel(block.dayOfWeek) }}</span>
          <span class="slot-time">
            {{ block.startTime.slice(0, 5) }}–{{ block.endTime.slice(0, 5) }}
          </span>
        </div>
        <div class="row-actions">
          <button type="button" class="icon-btn" @click="$emit('edit', block)">
            <Pencil :size="15" />
          </button>
          <button type="button" class="icon-btn" @click="$emit('delete', block.id)">
            <Trash2 :size="15" />
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.bottom-grid {
  display: contents;
}
.panel-mine {
  grid-area: mine;
  position: sticky;
  top: 1.5rem;
  max-height: calc(100vh - 3rem);
  overflow-y: auto;
}
.panel-free {
  grid-area: free;
  position: sticky;
  top: 1.5rem;
  max-height: calc(100vh - 3rem);
  overflow-y: auto;
}
@media (max-width: 1499px) {
  .bottom-grid {
    grid-area: sidebar;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: sticky;
    top: 1.5rem;
  }
  .panel-mine,
  .panel-free {
    grid-area: auto;
    position: static;
    max-height: none;
    overflow-y: visible;
  }
}
@media (max-width: 1099px) {
  .bottom-grid {
    position: static;
  }
}
@media (max-width: 1099px) and (min-width: 641px) {
  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.25rem;
  }
}
.panel-card {
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: 1.25rem 1.5rem;
}
.panel-card h3 {
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}
.slot-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid var(--color-border);
}
.slot-day {
  min-width: 1.75rem;
  font-weight: 600;
}
.slot-time {
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}
.slot-duration {
  margin-left: auto;
  background: var(--slot-free-bg);
  color: var(--slot-free-title);
  border: 1px solid var(--slot-free-border);
  border-radius: 9999px;
  padding: 0.1rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.my-info {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.slot-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border);
}
.slot-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: var(--color-primary);
  flex-shrink: 0;
}
.slot-row:last-child {
  border-bottom: none;
}
.my-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--color-border);
}
.my-row:last-child {
  border-bottom: none;
}
.row-actions {
  display: flex;
  gap: 0.4rem;
}
.icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0.35rem;
  color: var(--text-muted);
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s, color 0.15s;
}
.icon-btn:hover {
  background: var(--color-muted);
  border-color: var(--color-border);
  color: var(--text-primary);
}
</style>
