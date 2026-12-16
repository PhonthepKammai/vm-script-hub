<script setup lang="ts">
import { FileText, Image, Moon, NotebookPen, PanelRightOpen, Settings, Sun, X } from 'lucide-vue-next'
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import NotePad from '@/components/notes/NotePad.vue'
import { setUiLocale, uiLocales } from '@/i18n'
import { useNotesStore } from '@/stores/notes'
import { useUiStore } from '@/stores/ui'
import ScriptsView from '@/views/ScriptsView.vue'
import SettingsView from '@/views/SettingsView.vue'

const { t, locale } = useI18n()
const ui = useUiStore()
const notes = useNotesStore()
const state = ref<'loading' | 'ready' | 'error'>('loading')
const nav = [
  { view: 'scripts', icon: FileText }, { view: 'gallery', icon: Image },
  { view: 'notes', icon: NotebookPen }, { view: 'settings', icon: Settings },
] as const
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') ui.drawerOpen = false
}

onMounted(async () => {
  window.addEventListener('keydown', onKey)
  try {
    await notes.load(t('notes.untitled'))
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
})
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <header class="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-line bg-surface p-2">
    <button v-for="item in nav" :key="item.view" class="btn" :class="{ 'btn-on': ui.view === item.view }"
      :title="t(`nav.${item.view}`)" @click="ui.view = item.view">
      <component :is="item.icon" :size="16" /><span class="hidden sm:inline">{{ t(`nav.${item.view}`) }}</span>
    </button>
    <span class="flex-1" />
    <select class="field" :value="locale" @change="setUiLocale(($event.target as HTMLSelectElement).value)">
      <option v-for="code in uiLocales" :key="code" :value="code">{{ code.toUpperCase() }}</option>
    </select>
    <button class="btn" :title="t('app.theme')" @click="ui.toggleTheme"><component :is="ui.dark ? Sun : Moon" :size="16" /></button>
    <button class="btn" :title="t('nav.notes')" @click="ui.drawerOpen = true"><PanelRightOpen :size="16" /></button>
  </header>

  <main class="mx-auto max-w-4xl p-3">
    <div v-if="state === 'loading'" class="h-40 animate-pulse rounded-lg bg-line" />
    <p v-else-if="state === 'error'" role="alert">{{ t('app.loadError') }}</p>
    <Transition v-else name="fade" mode="out-in">
      <div :key="ui.view">
        <NotePad v-if="ui.view === 'notes'" class="!h-[calc(100dvh-5rem)]" />
        <ScriptsView v-else-if="ui.view === 'scripts'" />
        <SettingsView v-else-if="ui.view === 'settings'" />
        <p v-else class="py-16 text-center text-muted">{{ t('app.comingSoon') }}</p>
      </div>
    </Transition>
  </main>

  <Transition name="fade"><div v-if="ui.drawerOpen" class="fixed inset-0 z-20 bg-black/40" @click="ui.drawerOpen = false" /></Transition>
  <Transition name="drawer">
    <aside v-if="ui.drawerOpen" class="fixed inset-y-0 right-0 z-30 flex w-full max-w-sm flex-col gap-2 border-l border-line bg-canvas p-3">
      <button class="btn self-end" title="Esc" @click="ui.drawerOpen = false"><X :size="16" /></button>
      <NotePad v-if="state === 'ready'" class="flex-1" />
    </aside>
  </Transition>
  <Transition name="pop">
    <div v-if="ui.toast" role="status" class="fixed bottom-4 left-4 z-40 rounded-md bg-ink px-3 py-2 text-sm text-canvas">{{ ui.toast }}</div>
  </Transition>
</template>
