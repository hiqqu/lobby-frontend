<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import type { Ref } from 'vue'
import type { DayOfWeek } from '../types/TimeBlock'
import { DAYS_IN_ORDER, formatDay } from '../utils/timeBlockFormat'

const emit = defineEmits<{
  created: []
}>()

// v-model bindet jedes Eingabefeld an eines dieser refs
const personName = ref('')
const dayOfWeek: Ref<DayOfWeek | ''> = ref('')
const startTime = ref('') // <input type="time"> liefert 'HH:MM'
const endTime = ref('')

const errorMessage = ref('')
const saving = ref(false)

// Gibt eine Fehlermeldung zurück oder '' wenn alles passt
function validate(): string {
  if (!personName.value.trim() || !dayOfWeek.value || !startTime.value || !endTime.value) {
    return 'Bitte alle Felder ausfüllen.'
  }
  // 'HH:MM' lässt sich als String vergleichen
  if (endTime.value <= startTime.value) {
    return 'Das Ende muss nach dem Start liegen.'
  }
  return ''
}

async function submit() {
  errorMessage.value = validate()
  if (errorMessage.value) return

  saving.value = true
  try {
    const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL
    await axios.post(baseUrl + '/timeblocks', {
      personName: personName.value.trim(),
      dayOfWeek: dayOfWeek.value,
      startTime: startTime.value,
      endTime: endTime.value,
    })
    personName.value = ''
    dayOfWeek.value = ''
    startTime.value = ''
    endTime.value = ''
    emit('created')
  } catch (e) {
    console.log('Error:', e)
    errorMessage.value = 'Speichern fehlgeschlagen. Ist das Backend erreichbar?'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <h2>Zeitblock eintragen</h2>

    <div class="fields">
      <label>
        Name
        <input v-model="personName" type="text" name="personName" />
      </label>

      <label>
        Wochentag
        <select v-model="dayOfWeek" name="dayOfWeek">
          <option disabled value="">Bitte wählen</option>
          <option v-for="day in DAYS_IN_ORDER" :key="day" :value="day">{{ formatDay(day) }}</option>
        </select>
      </label>

      <label>
        Von
        <input v-model="startTime" type="time" name="startTime" />
      </label>

      <label>
        Bis
        <input v-model="endTime" type="time" name="endTime" />
      </label>
    </div>

    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

    <button type="submit" :disabled="saving">Speichern</button>
  </form>
</template>

<style scoped>
.form {
  margin-bottom: 2rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
}

h2 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
}

.fields {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  margin-bottom: 1rem;
}

label {
  display: grid;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

input,
select {
  padding: 0.4rem 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font: inherit;
  color: var(--color-heading);
  background: var(--color-background);
}

.error {
  margin-bottom: 1rem;
  color: var(--color-busy);
}

button {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font: inherit;
  font-weight: 600;
  color: var(--color-heading);
  background: var(--color-background);
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
