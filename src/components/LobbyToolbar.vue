<script setup lang="ts">
import { ref } from 'vue'
import { Filter } from '@lucide/vue'
import { participantAccentVar } from '@/utils/participants'

defineProps<{ participants: string[]; currentUser: string }>()

const minHour = defineModel<number>('minHour', { required: true })
const maxHour = defineModel<number>('maxHour', { required: true })
const minHours = defineModel<number>('minHours', { required: true })
const showFreeSlots = defineModel<boolean>('showFreeSlots', { required: true })
const hiddenPeople = defineModel<string[]>('hiddenPeople', { required: true })
const showFilterMenu = ref(false)
const allHours = Array.from({ length: 25 }, (_, i) => i)

function togglePerson(name: string) {
  if (hiddenPeople.value.includes(name)) {
    hiddenPeople.value = hiddenPeople.value.filter((p) => p !== name)
  } else {
    hiddenPeople.value.push(name)
  }
}
function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase()
}
</script>

<template>
  <div class="toolbar">
    <div class="avatar">
      <button
        v-for="person in participants"
        :key="person"
        :class="{ 'is-me': person === currentUser, 'is-hidden': hiddenPeople.includes(person) }"
        :style="{ '--member-accent': participantAccentVar(person, participants, currentUser) }"
        :title="person"
        type="button"
        class="avatar-button"
        @click="togglePerson(person)"
      >
        {{ getInitials(person) }}
      </button>
    </div>
    <div class="filters">
      <button type="button" class="filter-chip" @click="showFilterMenu = !showFilterMenu">
        {{ String(minHour).padStart(2, '0') }}–{{ String(maxHour).padStart(2, '0') }} Uhr
      </button>
      <button type="button" class="filter-chip" @click="showFilterMenu = !showFilterMenu">
        ≥ {{ minHours }}h
      </button>
      <button type="button" class="filter-btn" @click="showFilterMenu = !showFilterMenu">
        <Filter :size="14" />
        Filter
      </button>
      <button
        type="button"
        class="switch-btn"
        :class="{ active: showFreeSlots }"
        @click="showFreeSlots = !showFreeSlots"
      >
        <span class="switch-track">
          <span class="switch-thumb"></span>
        </span>
        <span>Freie Slots einblenden</span>
      </button>
      <div v-if="showFilterMenu" class="filter-popover">
        <label class="modal-field">
          <span>Ab</span>
          <select v-model.number="minHour">
            <option v-for="h in allHours" :key="h" :value="h" :disabled="h >= maxHour">
              {{ String(h).padStart(2, '0') }}:00
            </option>
          </select>
        </label>
        <label class="modal-field">
          <span>Bis</span>
          <select v-model.number="maxHour">
            <option v-for="h in allHours" :key="h" :value="h" :disabled="h <= minHour">
              {{ String(h).padStart(2, '0') }}:00
            </option>
          </select>
        </label>
        <label class="modal-field">
          <span>Mindestdauer</span>
          <select v-model.number="minHours">
            <option v-for="d in [1, 2, 3, 4]" :key="d" :value="d">≥ {{ d }}h</option>
          </select>
        </label>
      </div>
    </div>
  </div>
</template>

<style scoped>
.avatar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.avatar-button {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  font-weight: 600;
  font-size: 0.8rem;
  background: var(--color-muted);
  color: var(--text-primary);
  border: 2px solid var(--member-accent);
  cursor: pointer;
  transition: opacity 0.15s, border-color 0.15s;
}
.avatar-button.is-hidden {
  opacity: 0.38;
  border-color: var(--color-border);
  cursor: pointer;
}
.avatar-button.is-me {
  background: var(--block-own-bg);
  color: var(--block-own-title);
  border-color: var(--block-own-accent);
}
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.filter-chip {
  background: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0 0.65rem;
  height: 32px;
  display: inline-flex;
  align-items: center;
  font-size: 0.85rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background-color 0.15s;
}
.filter-chip:hover {
  background: var(--color-muted);
}
.filters {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  position: relative;
}
.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0 0.7rem;
  height: 32px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: background-color 0.15s;
}
.filter-btn:hover {
  background: var(--color-muted);
}
.filter-popover {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  z-index: 30;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  min-width: 220px;
}
.switch-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 0.85rem;
}
.switch-track {
  width: 38px;
  height: 22px;
  border-radius: 9999px;
  background: var(--color-muted);
  padding: 2px;
  display: flex;
  align-items: center;
  transition: background 0.2s;
}
.switch-thumb {
  width: 18px;
  height: 18px;
  border-radius: 9999px;
  background: #fff;
  transition: transform 0.2s;
}
.switch-btn.active .switch-track {
  background: var(--color-primary);
}
.switch-btn.active .switch-thumb {
  transform: translateX(16px);
}
.modal-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}
.filter-popover select {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font: inherit;
  color: var(--text-primary);
}
</style>
