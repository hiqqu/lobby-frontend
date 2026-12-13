<script setup lang="ts">
import { Moon, Sun, ChevronDown } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { useTheme } from '@/composables/useTheme.ts'

const { mode, setTheme } = useTheme()
defineProps<{ lobbyName: string; code: string; currentUser: string }>()
defineEmits<{ (e: 'create'): void }>()
</script>

<template>
  <header class="lobby-Header">
    <div class="header-inner">
      <div class="links-Header">
        <RouterLink to="/" class="LOBBY">Lobby</RouterLink>
        <span>{{ lobbyName }}</span>
        <span class="code-badge">{{ code }}</span>
      </div>
      <div class="rechts-Header">
        <button class="plus-btn" @click="$emit('create')">+ Zeitblock</button>
        <button class="share-btn">Teilen</button>
        <button class="user-btn"><ChevronDown :size="14" />{{ currentUser }}</button>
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
      </div>
    </div>
  </header>
</template>

<style scoped>
.lobby-Header {
  background: var(--bg-surface);
  border-bottom: 1px solid var(--color-border);
  padding: 0.75rem 2rem;
}
.header-inner {
  width: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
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
.code-badge {
  background: var(--color-muted);
  color: var(--text-muted);
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  font-size: 0.82rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 0.04em;
}
.plus-btn {
  background: var(--cta-bg);
  color: var(--cta-fg);
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s;
}
.plus-btn:hover {
  background: var(--cta-hover);
}
.user-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--color-muted);
  border: 1px solid var(--color-border);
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
.share-btn {
  background: var(--color-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
