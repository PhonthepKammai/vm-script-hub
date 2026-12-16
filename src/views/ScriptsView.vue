<script setup lang="ts">
import { Plus, X } from 'lucide-vue-next'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { useI18n } from 'vue-i18n'
import ScriptCard from '@/components/scripts/ScriptCard.vue'
import ScriptEditor from '@/components/scripts/ScriptEditor.vue'
import type { Script } from '@/domain/models'
import { useScriptsStore } from '@/stores/scripts'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const store = useScriptsStore()
const ui = useUiStore()
const query = ref('')
const category = ref('')
const language = ref('')
const editing = ref<Script | null>(null)
const editorOpen = ref(false)
const searchBox = ref<HTMLInputElement>()

function searchText(script: Script): string {
  const bodies = script.type === 'checklist'
    ? Object.values(script.variants).flatMap((v) => (v ? [v.intro, ...v.items.map((i) => i.text), v.outro] : []))
    : Object.values(script.variants).map((v) => v?.body ?? '')
  return [script.title, ...bodies].join('\n').toLowerCase()
}
async function run(task: () => Promise<unknown>) {
  try {
    await task()
  } catch {
    ui.notify(t('toast.failed'))
  }
}
const visible = computed({
  get: () => {
    const q = query.value.trim().toLowerCase()
    return store.scripts.filter((s) =>
      (!category.value || s.categoryIds.includes(category.value)) &&
      (!language.value || language.value in s.variants) &&
      (!q || searchText(s).includes(q)))
  },
  set: (list: Script[]) => void run(() => store.reorder(list)),
})
function open(script: Script | null) {
  editing.value = script
  editorOpen.value = true
}
function remove(id: string) {
  if (confirm(t('confirm.remove'))) void run(() => store.remove(id))
}
function onKey(e: KeyboardEvent) {
  const typing = e.target instanceof HTMLElement && e.target.matches('input, textarea, select')
  if (e.key === '/' && !typing && !editorOpen.value && !ui.drawerOpen) {
    e.preventDefault()
    searchBox.value?.focus()
  }
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  void run(store.load)
})
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="space-y-2">
    <div class="flex gap-1">
      <input ref="searchBox" v-model="query" class="field flex-1" :placeholder="`${t('action.search')} ( / )`" @keydown.esc="query = ''" />
      <button v-if="query" class="btn" :title="t('action.clear')" @click="query = ''; searchBox?.focus()"><X :size="16" /></button>
      <select v-model="language" class="field">
        <option value="">{{ t('scripts.anyLanguage') }}</option>
        <option v-for="l in store.languages" :key="l.code" :value="l.code">{{ l.badge }}</option>
      </select>
      <button class="btn" :disabled="store.loading" @click="open(null)"><Plus :size="16" />{{ t('scripts.new') }}</button>
    </div>
    <div class="flex gap-1 overflow-x-auto">
      <button class="btn shrink-0" :class="{ 'btn-on': !category }" @click="category = ''">{{ t('scripts.all') }}</button>
      <button v-for="c in store.categories" :key="c.id" class="btn shrink-0" :class="{ 'btn-on': category === c.id }" @click="category = c.id">{{ c.name }}</button>
    </div>

    <div v-if="store.loading" class="space-y-2"><div v-for="n in 3" :key="n" class="h-24 animate-pulse rounded-lg bg-line" /></div>
    <p v-else-if="!visible.length" class="py-12 text-center text-muted">{{ t(store.scripts.length ? 'scripts.noMatch' : 'scripts.empty') }}</p>
    <VueDraggable v-show="!store.loading" v-model="visible" target=".sort-target" handle=".drag-handle" :animation="180">
      <TransitionGroup tag="div" name="list" class="sort-target relative grid gap-2">
        <div v-for="script in visible" :key="script.id" class="w-full min-w-0">
          <ScriptCard :script="script" :language="language" @edit="open(script)" @remove="remove(script.id)" />
        </div>
      </TransitionGroup>
    </VueDraggable>

    <Transition name="pop">
      <ScriptEditor v-if="editorOpen" :script="editing" @close="editorOpen = false" />
    </Transition>
  </div>
</template>
