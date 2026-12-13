<script setup lang="ts">
import { ref } from 'vue'
import { toMinutes } from '@/utils/time'
import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'

const props = defineProps<{ block: TimeBlock | null; days: { key: DayOfWeek; label: string }[] }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', payload: { dayOfWeek: DayOfWeek; startTime: string; endTime: string }): void
}>()

const newDay = ref<DayOfWeek>(props.block?.dayOfWeek ?? 'MONDAY')
const newStart = ref(props.block ? props.block.startTime.slice(0, 5) : '10:00')
const newEnd = ref(props.block ? props.block.endTime.slice(0, 5) : '12:00')
const errorMsg = ref('')

function submit() {
  if (toMinutes(newEnd.value) <= toMinutes(newStart.value)) {
    errorMsg.value = 'Endzeit muss nach der Startzeit liegen.'
  } else {
    emit('save', { dayOfWeek: newDay.value, startTime: newStart.value, endTime: newEnd.value })
  }
}
</script>

<template>
  <div class="modal-backdrop">
    <div class="modal-card">
      <h3>{{ block ? 'Zeitblock bearbeiten' : 'Zeitblock hinzufügen' }}</h3>
      <label class="modal-field">
        <span>Tag</span>
        <select v-model="newDay">
          <option v-for="day in days" :key="day.key" :value="day.key">{{ day.label }}</option>
        </select>
      </label>
      <label class="modal-field">
        <span>Von</span>
        <input type="time" v-model="newStart" />
      </label>
      <label class="modal-field">
        <span>Bis</span>
        <input type="time" v-model="newEnd" />
      </label>
      <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
      <div class="modal-actions">
        <button type="button" class="share-btn" @click="$emit('close')">Abbrechen</button>
        <button type="button" class="plus-btn" @click="submit()">Speichern</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}
.modal-card {
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.modal-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.25rem;
}
.error-msg {
  color: #dc2626;
  font-size: 0.85rem;
}
.plus-btn {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.share-btn {
  background: var(--color-muted);
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.modal-card select,
.modal-card input{
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font: inherit;
  color: var(--text-primary);
}
</style>
