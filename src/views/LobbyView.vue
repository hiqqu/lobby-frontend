<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Moon, Sun, Plus, Share2, ChevronDown } from '@lucide/vue'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const route = useRoute()
const mode = ref<'dark' | 'light'>('light')
const lobbyName = ref('Freitagsrunde')
const currentUser = ref('Luca')
</script>

<template>
  <header class="lobby-Header">
    <div class="links-Header">
      <RouterLink to="/" class="LOBBY">Lobby</RouterLink>
      <span>{{ lobbyName }}</span>
      <span>{{ route.params.code }}</span>
    </div>
    <div class="rechts-Header">
      <button class="plus-btn">+Zeitblock</button>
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
  <div></div>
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
</style>
