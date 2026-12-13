<script setup lang="ts">
import { computed } from 'vue'
import { Pencil, Trash2 } from '@lucide/vue'
import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'

const props = defineProps<{
  freeSlots: { id: string; day: string; startTime: string; endTime: string; duration: string }[]
  myTimeBlocks: TimeBlock[]
  days: { key: DayOfWeek; label: string }[]
}>()
defineEmits<{ (e: 'edit', block: TimeBlock): void; (e: 'delete', id: number): void }>()

const fullDayNames: Record<DayOfWeek, string> = {
  MONDAY: 'Montag',
  TUESDAY: 'Dienstag',
  WEDNESDAY: 'Mittwoch',
  THURSDAY: 'Donnerstag',
  FRIDAY: 'Freitag',
  SATURDAY: 'Samstag',
  SUNDAY: 'Sonntag',
}

const groupedFreeSlots = computed(() =>
  props.days
    .map((d) => ({
      key: d.key,
      label: fullDayNames[d.key],
      items: props.freeSlots.filter((s) => s.day === d.label),
    }))
    .filter((g) => g.items.length > 0),
)

const groupedMyBlocks = computed(() =>
  props.days
    .map((d) => ({
      key: d.key,
      label: fullDayNames[d.key],
      items: props.myTimeBlocks
        .filter((b) => b.dayOfWeek === d.key)
        .slice()
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }))
    .filter((g) => g.items.length > 0),
)
</script>

<template>
  <div class="bottom-grid">
    <section class="panel-card panel-free">
      <h3>Gemeinsame freie Slots</h3>
      <div class="panel-list">
        <div class="day-group" v-for="group in groupedFreeSlots" :key="group.key">
          <div class="day-heading">{{ group.label }}</div>
          <div class="slot-row" v-for="slot in group.items" :key="slot.id">
            <span class="slot-dot"></span>
            <span class="slot-time">{{ slot.startTime }}–{{ slot.endTime }}</span>
            <span class="slot-duration">{{ slot.duration }}</span>
          </div>
        </div>
      </div>
    </section>
    <section class="panel-card panel-mine">
      <h3>Meine Zeiten</h3>
      <div class="panel-list">
        <div class="day-group" v-for="group in groupedMyBlocks" :key="group.key">
          <div class="day-heading">{{ group.label }}</div>
          <div class="my-row" v-for="block in group.items" :key="block.id">
            <span class="slot-time">
              {{ block.startTime.slice(0, 5) }}–{{ block.endTime.slice(0, 5) }}
            </span>
            <div class="row-actions">
              <button type="button" class="icon-btn" @click="$emit('edit', block)">
                <Pencil :size="15" />
              </button>
              <button type="button" class="icon-btn" @click="$emit('delete', block.id)">
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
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
  height: 100%;
  min-height: 0;
}
.panel-free {
  grid-area: free;
  height: 100%;
  min-height: 0;
}
@media (max-width: 1499px) {
  .bottom-grid {
    grid-area: sidebar;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }
  .panel-mine,
  .panel-free {
    grid-area: auto;
    flex: 1;
    min-height: 0;
    height: auto;
  }
}
@media (max-width: 1099px) {
  .bottom-grid {
    height: auto;
    overflow: visible;
  }
  .panel-mine,
  .panel-free {
    flex: none;
    height: auto;
    overflow: visible;
  }
  .panel-list {
    overflow-y: visible;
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
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.panel-card h3 {
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  flex-shrink: 0;
}
.panel-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.day-group {
  margin-bottom: 0.9rem;
}
.day-group:last-child {
  margin-bottom: 0;
}
.day-heading {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.02em;
  margin-bottom: 0.25rem;
}
.slot-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
}
.slot-time {
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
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
  padding: 0.45rem 0;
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
