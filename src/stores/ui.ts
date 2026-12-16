import { defineStore } from 'pinia'
import { ref, watchEffect } from 'vue'

export type View = 'scripts' | 'gallery' | 'notes' | 'settings'

export const useUiStore = defineStore('ui', () => {
  const view = ref<View>('scripts')
  const drawerOpen = ref(false)
  const toast = ref('')
  const saved = localStorage.getItem('theme')
  const dark = ref(saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
  watchEffect(() => document.documentElement.classList.toggle('dark', dark.value))

  function toggleTheme() {
    dark.value = !dark.value
    localStorage.setItem('theme', dark.value ? 'dark' : 'light')
  }
  let timer = 0
  function notify(message: string) {
    toast.value = message
    clearTimeout(timer)
    timer = window.setTimeout(() => (toast.value = ''), 1800)
  }
  return { view, drawerOpen, toast, dark, toggleTheme, notify }
})
