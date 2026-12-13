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
    <section class="panel-card">
      <h3>Gemeinsame freie Slots</h3>
      <div class="slot-row" v-for="slot in freeSlots" :key="slot.id">
        <span class="slot-dot"></span>
        <span>
          {{ slot.day }} · {{ slot.startTime }}–{{ slot.endTime }} · {{ slot.duration }}
        </span>
      </div>
    </section>
    <section class="panel-card">
      <h3>Meine Zeiten</h3>
      <div class="my-row" v-for="block in myTimeBlocks" :key="block.id">
        <span>
          {{ dayLabel(block.dayOfWeek) }} · {{ block.startTime.slice(0, 5) }}–{{
            block.endTime.slice(0, 5)
          }}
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
    </section>
  </div>
</template>

<style scoped>
.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 1.5rem;
}
.panel-card {
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.5rem;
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
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0.35rem;
  color: var(--text-muted);
  cursor: pointer;
}
</style>
