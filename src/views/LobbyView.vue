<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Moon, Sun, Pencil, ChevronDown, Filter, Trash2 } from '@lucide/vue'
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'

const route = useRoute()
const mode = ref<'dark' | 'light'>('light')
const lobbyName = ref('Freitagsrunde')
const currentUser = ref('Luca')
const participants = ref(['Alex', 'Luca', 'Sara'])
const showFreeSlots = ref(true)
const timeBlocks = ref<TimeBlock[]>([])
const days: { key: DayOfWeek; label: string }[] = [
  { key: 'MONDAY', label: 'Mo' },
  { key: 'TUESDAY', label: 'Di' },
  { key: 'WEDNESDAY', label: 'Mi' },
  { key: 'THURSDAY', label: 'Do' },
  { key: 'FRIDAY', label: 'Fr' },
  { key: 'SATURDAY', label: 'Sa' },
  { key: 'SUNDAY', label: 'So' },
]
const hours = Array.from({ length: 15 }, (_, i) => i + 8)
const freeSlots = ref([
  { id: 1, day: 'Fr', range: '18:00–22:00', duration: '4h' },
  { id: 2, day: 'Mi', range: '13:00–17:00', duration: '4h' },
  { id: 3, day: 'Do', range: '20:00–22:00', duration: '2h' },
])
const myTimeBlocks = computed(() =>
  timeBlocks.value.filter((b) => b.personName === currentUser.value),
)
const showModal = ref(false)
const newDay = ref<DayOfWeek>('MONDAY')
const newStart = ref('10:00')
const newEnd = ref('12:00')
const editingId = ref<number | null>(null)

function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase()
}
function toMinutes(time: string): number {
  const parts = time.split(':').map(Number)
  return (parts[0] ?? 0) * 60 + (parts[1] ?? 0)
}
function blocksForDay(day: DayOfWeek) {
  return timeBlocks.value.filter((block) => block.dayOfWeek === day)
}
function blockStyle(block: TimeBlock) {
  const top = (toMinutes(block.startTime) - 480) * 0.8
  const height = (toMinutes(block.endTime) - toMinutes(block.startTime)) * 0.8
  return {
    top: `${top}px`,
    height: `${height}px`,
  }
}
function dayLabel(key: DayOfWeek) {
  return days.find((d) => d.key === key)?.label ?? key
}
function openCreate() {
  editingId.value = null
  newDay.value = 'MONDAY'
  newStart.value = '10:00'
  newEnd.value = '12:00'
  showModal.value = true
}
function openEdit(block: TimeBlock) {
  editingId.value = block.id
  newDay.value = block.dayOfWeek
  newStart.value = block.startTime.slice(0, 5)
  newEnd.value = block.endTime.slice(0, 5)
  showModal.value = true
}

async function saveTimeBlock() {
  const isEdit = editingId.value !== null
  let url
  let method
  if (isEdit) {
    url = `https://lobby-backend-ub0n.onrender.com/timeblocks/${editingId.value}`
    method = 'PUT'
  } else {
    url = 'https://lobby-backend-ub0n.onrender.com/timeblocks'
    method = 'POST'
  }
  const response = await fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      personName: currentUser.value,
      dayOfWeek: newDay.value,
      startTime: newStart.value,
      endTime: newEnd.value,
    }),
  })

  if (response.ok) {
    const saved = await response.json()
    if (isEdit) {
      timeBlocks.value = timeBlocks.value.map((b) => (b.id === saved.id ? saved : b))
    } else {
      timeBlocks.value.push(saved)
    }
    showModal.value = false
  }
}

async function deleteTimeBlock(id: number) {
  const response = await fetch(`https://lobby-backend-ub0n.onrender.com/timeblocks/${id}`, {
    method: 'DELETE',
  })

  if (response.ok) {
    timeBlocks.value = timeBlocks.value.filter((b) => b.id !== id)
  }
}

onMounted(async () => {
  const response = await fetch('https://lobby-backend-ub0n.onrender.com/timeblocks')
  if (response.ok) {
    timeBlocks.value = await response.json()
  }
})
</script>

<template>
  <header class="lobby-Header">
    <div class="links-Header">
      <RouterLink to="/" class="LOBBY">Lobby</RouterLink>
      <span>{{ lobbyName }}</span>
      <span class="code-badge">{{ route.params.code }}</span>
    </div>
    <div class="rechts-Header">
      <button class="plus-btn" @click="openCreate()">+Zeitblock</button>
      <button class="share-btn">Teilen</button>
      <button class="user-btn"><ChevronDown :size="14" />{{ currentUser }}</button>
      <div class="theme-switch">
        <button
          type="button"
          class="theme-btn"
          :class="{ active: mode === 'light' }"
          @click="mode = 'light'"
          aria-label="Light Mode"
        >
          <Sun :size="16" />
        </button>
        <button
          type="button"
          class="theme-btn"
          :class="{ active: mode === 'dark' }"
          @click="mode = 'dark'"
          aria-label="Dark Mode"
        >
          <Moon :size="16" />
        </button>
      </div>
    </div>
  </header>
  <main class="lobby-Main">
    <div class="toolbar">
      <div class="avatar">
        <button
          v-for="person in participants"
          :key="person"
          :class="{ 'is-me': person === currentUser }"
          type="button"
          class="avatar-button"
        >
          {{ getInitials(person) }}
        </button>
      </div>
      <div class="filters">
        <button type="button" class="filter-chip">08-22 Uhr</button>
        <button type="button" class="filter-chip">≥ 2h</button>
        <button type="button" class="filter-btn"><Filter :size="14" /> Filter</button>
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
      </div>
    </div>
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
        </div>
      </div>
    </section>
    <div class="bottom-grid">
      <section class="panel-card">
        <h3>Gemeinsame freie Slots</h3>
        <div class="slot-row" v-for="slot in freeSlots" :key="slot.id">
          <span class="slot-dot"></span>
          <span> {{ slot.day }} · {{ slot.range }} · {{ slot.duration }} </span>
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
            <button type="button" class="icon-btn" @click="openEdit(block)">
              <Pencil :size="15" />
            </button>
            <button type="button" class="icon-btn" @click="deleteTimeBlock(block.id)">
              <Trash2 :size="15" />
            </button>
          </div>
        </div>
      </section>
    </div>
    <div v-if="showModal" class="modal-backdrop">
      <div class="modal-card">
        <h3>{{ editingId ? 'Zeitblock bearbeiten' : 'Zeitblock hinzufügen' }}</h3>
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
        <div class="modal-actions">
          <button type="button" class="share-btn" @click="showModal = false">Abbrechen</button>
          <button type="button" class="plus-btn" @click="saveTimeBlock()">Speichern</button>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.lobby-Header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--color-border);
  padding: 0.75rem 2rem;
}
.rechts-Header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.links-Header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.LOBBY {
  text-decoration: none;
  color: inherit;
  font-weight: 800;
  font-size: 1.35rem;
  border-right: 1px solid var(--color-border);
  padding-right: 0.75rem;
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
.user-btn {
  background: var(--color-muted);
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.theme-switch {
  display: flex;
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  padding: 3px;
  border-radius: 9999px;
  gap: 2px;
}
.theme-btn {
  border: none;
  background: transparent;
  border-radius: 9999px;
  padding: 0.3rem 0.65rem;
  cursor: pointer;
}
.theme-btn.active {
  background: var(--color-muted);
  font-weight: 600;
}

.code-badge {
  background: var(--color-muted);
  color: var(--text-muted);
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  font-size: 0.85rem;
}

.lobby-Main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 1.5rem 2rem;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}
.avatar-button {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  font-weight: 600;
  font-size: 0.8rem;
  background: var(--color-muted);
  color: var(--text-muted);
  border: 2px solid var(--bg-page);
}
.avatar-button.is-me {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.filter-chip {
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
  border-radius: 6px;
  padding: 0.3rem 0.6rem;
  font-size: 0.85rem;
  font-weight: 500;
}
.filters {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.filter-btn {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0.3rem 0.7rem;
  font-size: 0.85rem;
  cursor: pointer;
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
}
.hour-cell {
  height: 48px;
  border-bottom: 1px solid var(--color-border);
}

.time-block {
  position: absolute;
  left: 4px;
  right: 4px;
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
.modal-card select,
.modal-card input {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font: inherit;
  color: var(--text-primary);
}
.modal-actions {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.25rem;
}
</style>
