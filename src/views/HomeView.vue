<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Sun, Moon } from '@lucide/vue'
import { useTheme } from '@/composables/useTheme.ts'

const { mode, setTheme } = useTheme()
const usage = ref<'create' | 'join'>('create')
const lobbycode = ref('')
const router = useRouter()

function startLobby() {
  let id: string
  if (usage.value === 'join') {
    id = lobbycode.value.trim()
    if (!id) return
  }
  else {
    id = 'K7P2QX'
  }
  router.push(`/lobby/${id}`)
}
</script>

<template>
  <div class="landing-page">
    <header class="header">
      <span class="LOBBY">Lobby</span>
      <div class="theme-switch">
        <button
          type="button"
          class="theme-btn"
          :class="{ active: mode === 'light' }"
          @click="setTheme('light')"
          aria-label="Light Mode"
        >
          <Sun :size="16" />
        </button>
        <button
          type="button"
          class="theme-btn"
          :class="{ active: mode === 'dark' }"
          @click="setTheme('dark')"
          aria-label="Dark Mode"
        >
          <Moon :size="16" />
        </button>
      </div>
    </header>
    <main class="content">
      <h1>Gemeinsame Zeiten in Sekunden.</h1>
      <p>Ohne Account. Link teilen, belegte Zeiten eintragen, freie Fenster sofort erkennen.</p>
      <div class="create-join">
        <div class="btnbg">
          <button
            type="button"
            class="lobby-btn"
            :class="{ active: usage === 'create' }"
            @click="usage = 'create'"
          >
            Neue Lobby
          </button>
          <button
            type="button"
            class="lobby-btn"
            :class="{ active: usage === 'join' }"
            @click="usage = 'join'"
          >
            Code eingeben
          </button>
        </div>
        <input
          v-model="lobbycode"
          type="text"
          :placeholder="usage === 'create' ? 'z.B. Freitagsrunde' : 'z.B. K7P2QX'"
          class="lobby-input"
        />
        <button type="button" class="start-btn" @click="startLobby()">Lobby starten</button>
      </div>
      <div class="preview-block">placeholder</div>
    </main>
  </div>
</template>

<style scoped>
.landing-page {
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
}

.LOBBY {
  font-size: 2.5rem;
  font-weight: 800;
}

.content {
  text-align: center;
  margin-top: 10rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content > h1 {
  font-size: 4rem;
  line-height: 1.1;
  font-weight: 600;
}

.content > p {
  color: var(--text-muted);
  margin-top: 0.75rem;
}

.btnbg {
  display: flex;
  background: var(--color-muted);
  padding: 4px;
  border-radius: var(--radius-sm);
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  font: inherit;
  height: 42px;
}

.lobby-btn {
  border: none;
  background: transparent;
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  cursor: pointer;
  height: 100%;
}

.lobby-btn.active {
  background: var(--bg-surface);
  font-weight: 600;
}

.start-btn {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.65rem 1.25rem;
  font-weight: 600;
  cursor: pointer;
  height: 42px;
}

.lobby-input {
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 0.65rem 0.9rem;
  font: inherit;
  height: 42px;
}

.create-join {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  margin-top: 2rem;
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

.preview-block {
  max-width: 960px;
  margin: 3.5rem auto 0;
  background: var(--bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.05);
  min-height: 360px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  flex: 1;
  border-bottom: none;
  width: calc(100% - 4rem);
}
</style>
