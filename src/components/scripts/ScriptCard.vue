<script setup lang="ts">
import { GripVertical, Pencil, RotateCcw, Trash2 } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Id, Script } from '@/domain/models'
import { buildChecklist, fillVariables, findVariables } from '@/domain/script'
import { copyText } from '@/services/clipboard'
import { useScriptsStore } from '@/stores/scripts'
import { useUiStore } from '@/stores/ui'

const props = defineProps<{ script: Script; language: string }>()
defineEmits<{ edit: []; remove: [] }>()
const { t, locale } = useI18n()
const store = useScriptsStore()
const ui = useUiStore()

const chosen = ref('')
watch(() => props.language, () => (chosen.value = ''))
const codes = computed(() => Object.keys(props.script.variants))
const code = computed(() =>
  [chosen.value, props.language, locale.value, 'en'].find((c) => codes.value.includes(c)) ?? codes.value[0] ?? '')
const badge = (c: string) => store.languages.find((l) => l.code === c)?.badge ?? c.toUpperCase()

const unchecked = ref(new Set<Id>())
const values = ref<Record<string, string>>({})
watch(() => props.script, () => unchecked.value.clear())

const items = computed(() => (props.script.type === 'checklist' ? props.script.variants[code.value]?.items ?? [] : []))
const variables = computed(() =>
  props.script.type === 'variable' ? findVariables(props.script.variants[code.value]?.body ?? '') : [])
const output = computed(() => {
  const s = props.script
  if (s.type === 'checklist') {
    const body = s.variants[code.value]
    return body ? buildChecklist(body, unchecked.value) : ''
  }
  const body = s.variants[code.value]?.body ?? ''
  return s.type === 'variable' ? fillVariables(body, values.value) : body
})

const toggle = (id: Id) => {
  if (!unchecked.value.delete(id)) unchecked.value.add(id)
}
const copied = ref(false)
let timer = 0
async function copy() {
  const ok = await copyText(output.value)
  ui.notify(t(ok ? 'toast.copied' : 'toast.copyFailed'))
  if (!ok) return
  copied.value = true
  clearTimeout(timer)
  timer = window.setTimeout(() => (copied.value = false), 1200)
}
</script>

<template>
  <article class="card-copy space-y-2" :class="{ '!border-copied': copied }" role="button" tabindex="0"
    @click="copy" @keydown.enter.self="copy" @keydown.space.self.prevent="copy">
    <div class="flex items-center gap-1">
      <button class="drag-handle cursor-grab text-muted" :aria-label="t('scripts.drag')" @click.stop><GripVertical :size="16" /></button>
      <h3 class="min-w-0 flex-1 truncate font-semibold">{{ script.title }}</h3>
      <span v-if="copied" class="text-xs text-copied">{{ t('toast.copied') }}</span>
      <div class="flex gap-1" @click.stop>
        <button v-for="c in codes" :key="c" class="btn !py-0.5 text-xs" :class="{ 'btn-on': c === code }" @click="chosen = c">{{ badge(c) }}</button>
        <button class="btn !py-0.5" :title="t('action.edit')" @click="$emit('edit')"><Pencil :size="14" /></button>
        <button class="btn !py-0.5" :title="t('action.remove')" @click="$emit('remove')"><Trash2 :size="14" /></button>
      </div>
    </div>

    <div v-if="items.length" class="control-zone grid gap-1" :class="items.length >= 5 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'" @click.stop>
      <label v-for="item in items" :key="item.id" class="flex cursor-pointer items-start gap-2 text-sm">
        <input type="checkbox" class="mt-1" :checked="!unchecked.has(item.id)" @change="toggle(item.id)" />
        <span class="min-w-0 break-words">{{ item.text }}</span>
      </label>
    </div>

    <div v-if="variables.length" class="control-zone flex flex-wrap items-center gap-1" @click.stop>
      <label v-for="name in variables" :key="name" class="flex min-w-32 flex-1 items-center gap-1 text-xs text-muted">
        ${{ name }}<input v-model="values[name]" class="field w-full text-ink" />
      </label>
      <button class="btn" :title="t('scripts.reset')" @click="values = {}"><RotateCcw :size="14" /></button>
    </div>

    <p class="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-sm">{{ output }}</p>

    <div class="flex flex-wrap gap-1">
      <template v-for="c in store.categories" :key="c.id">
        <span v-if="script.categoryIds.includes(c.id)" class="rounded bg-canvas px-1.5 text-xs text-muted">{{ c.name }}</span>
      </template>
    </div>
  </article>
</template>
