<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'

import type { DayOfWeek, TimeBlock } from '@/types/TimeBlock'
import { toMinutes, formatMinutes, findFreeRanges } from '@/utils/time'
import { useTimeBlocks } from '@/composables/useTimeBlocks'
import LobbyHeader from '@/components/LobbyHeader.vue'
import TimeBlockModal from '@/components/TimeBlockModal.vue'
import LobbyCalendar from '@/components/LobbyCalendar.vue'
import LobbyToolbar from '@/components/LobbyToolbar.vue'
import LobbySummary from '@/components/LobbySummary.vue'

const route = useRoute()
const lobbyName = ref('Freitagsrunde')
const currentUser = ref('Luca')
const participants = ref(['Alex', 'Luca', 'Sara'])
const freeSlots = computed(() =>
  days.flatMap((d) => freeSlotsForDay(d.key).map((s) => ({ ...s, day: d.label }))),
)
const { timeBlocks, loadTimeBlocks, saveBlock, deleteTimeBlock } = useTimeBlocks()
const days: { key: DayOfWeek; label: string }[] = [
  { key: 'MONDAY', label: 'Mo' },
  { key: 'TUESDAY', label: 'Di' },
  { key: 'WEDNESDAY', label: 'Mi' },
  { key: 'THURSDAY', label: 'Do' },
  { key: 'FRIDAY', label: 'Fr' },
  { key: 'SATURDAY', label: 'Sa' },
  { key: 'SUNDAY', label: 'So' },
]
const hours = computed(() =>
  Array.from({ length: maxHour.value - minHour.value + 1 }, (_, i) => i + minHour.value),
)
const showFreeSlots = ref(true)
const myTimeBlocks = computed(() =>
  timeBlocks.value.filter((b) => b.personName === currentUser.value),
)
const showModal = ref(false)
const editingBlock = ref<TimeBlock | null>(null)
const hiddenPeople = ref<string[]>([])
const minHour = ref(8)
const maxHour = ref(22)
const minHours = ref(2)

function openCreate() {
  editingBlock.value = null
  showModal.value = true
}
function openEdit(block: TimeBlock) {
  editingBlock.value = block
  showModal.value = true
}
function freeSlotsForDay(day: DayOfWeek) {
  const busy = timeBlocks.value
    .filter((b) => b.dayOfWeek === day && !hiddenPeople.value.includes(b.personName))
    .map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime) }))
  return findFreeRanges(busy, minHour.value * 60, maxHour.value * 60, minHours.value * 60).map(
    (r) => ({
      id: `free-${day}-${r.start}`,
      startTime: formatMinutes(r.start),
      endTime: formatMinutes(r.end),
      duration: `${Math.round(((r.end - r.start) / 60) * 10) / 10}h`,
    }),
  )
}

async function saveTimeBlock(payload: {
  dayOfWeek: DayOfWeek
  startTime: string
  endTime: string
}) {
  const ok = await saveBlock(
    {
      personName: currentUser.value,
      ...payload,
    },
    editingBlock.value?.id ?? null,
  )
  if (ok) showModal.value = false
}

onMounted(loadTimeBlocks)
</script>

<template>
  <div class="lobby-page">
    <LobbyHeader
      :lobby-name="lobbyName"
      :code="String(route.params.code ?? '')"
      :current-user="currentUser"
      @create="openCreate()"
    />
    <main class="lobby-Main">
      <div class="lobby-layout">
        <div class="toolbar-area">
          <LobbyToolbar
            :participants="participants"
            :current-user="currentUser"
            v-model:min-hour="minHour"
            v-model:max-hour="maxHour"
            v-model:min-hours="minHours"
            v-model:show-free-slots="showFreeSlots"
            v-model:hidden-people="hiddenPeople"
          />
        </div>
        <div class="calendar-area">
          <LobbyCalendar
            :days="days"
            :hours="hours"
            :min-hour="minHour"
            :current-user="currentUser"
            :participants="participants"
            :show-free-slots="showFreeSlots"
            :time-blocks="timeBlocks"
            :hidden-people="hiddenPeople"
            :free-slots-for-day="freeSlotsForDay"
          />
        </div>
        <LobbySummary
          :free-slots="freeSlots"
          :my-time-blocks="myTimeBlocks"
          :days="days"
          @edit="openEdit"
          @delete="deleteTimeBlock"
        />
      </div>
      <TimeBlockModal
        v-if="showModal"
        :block="editingBlock"
        :days="days"
        @close="showModal = false"
        @save="saveTimeBlock"
      />
    </main>
  </div>
</template>

<style scoped>
.lobby-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.lobby-Main {
  flex: 1;
  min-height: 0;
  width: 100%;
  margin: 0 auto;
  padding: 1.25rem 2rem 1.5rem;
  display: flex;
  flex-direction: column;
}
.toolbar-area {
  grid-area: toolbar;
  min-width: 0;
}
.calendar-area {
  grid-area: calendar;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.lobby-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr) 290px;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas:
    '. toolbar .'
    'mine calendar free';
  column-gap: 1.5rem;
  row-gap: 1rem;
  align-items: stretch;
}
@media (max-width: 1499px) {
  .lobby-layout {
    grid-template-columns: minmax(0, 1fr) 320px;
    grid-template-rows: auto minmax(0, 1fr);
    grid-template-areas:
      'toolbar .'
      'calendar sidebar';
  }
}
@media (max-width: 1099px) {
  .lobby-page {
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }
  .lobby-Main {
    flex: none;
    overflow: visible;
  }
  .lobby-layout {
    flex: none;
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    grid-template-areas:
      'toolbar'
      'calendar'
      'sidebar';
    align-items: start;
  }
  .calendar-area {
    height: auto;
  }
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
