import { ref } from 'vue'

const saved = localStorage.getItem('theme')
const initial: 'light' | 'dark' = saved === 'dark' ? 'dark' : 'light'
const mode = ref<'light' | 'dark'>(initial)
document.documentElement.classList.toggle('dark', initial === 'dark')

export function useTheme() {
  function setTheme(next: 'light' | 'dark'){
    mode.value = next
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('theme', next)
  }
  return { mode, setTheme }
}
