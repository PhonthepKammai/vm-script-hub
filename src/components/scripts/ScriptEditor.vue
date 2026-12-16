<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ChecklistBody, Localized, Script, ScriptType, TextBody } from '@/domain/models'
import { useScriptsStore } from '@/stores/scripts'
import { useUiStore } from '@/stores/ui'

const props = defineProps<{ script: Script | null }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const store = useScriptsStore()
const ui = useUiStore()
const types: ScriptType[] = ['plain', 'checklist', 'variable']
const codes = [...new Set([...store.languages.map((l) => l.code), ...Object.keys(props.script?.variants ?? {})])]
const active = ref(codes[0] ?? 'en')

interface Text { body: string; intro: string; items: string; outro: string }
function toText(code: string): Text {
  const text: Text = { body: '', intro: '', items: '', outro: '' }
  const s = props.script
  if (s?.type === 'checklist') {
    const v = s.variants[code]
    if (v) Object.assign(text, { intro: v.intro, outro: v.outro, items: v.items.map((i) => i.text).join('\n') })
  } else if (s) text.body = s.variants[code]?.body ?? ''
  return text
}
const draft = reactive({
  title: props.script?.title ?? '',
  type: props.script?.type ?? ('plain' as ScriptType),
  categoryIds: [...(props.script?.categoryIds ?? [])],
  texts: Object.fromEntries(codes.map((c) => [c, toText(c)])),
})
const initial = JSON.stringify(draft)
const newCategory = ref('')

function toggle(id: string) {
  const at = draft.categoryIds.indexOf(id)
  if (at < 0) draft.categoryIds.push(id)
  else draft.categoryIds.splice(at, 1)
}
async function createCategory() {
  const name = newCategory.value.trim()
  if (!name) return
  try {
    const id = await store.addCategory(name)
    if (!draft.categoryIds.includes(id)) draft.categoryIds.push(id)
    newCategory.value = ''
  } catch {
    ui.notify(t('toast.failed'))
  }
}
async function save() {
  const plain: Localized<TextBody> = {}
  const list: Localized<ChecklistBody> = {}
  for (const [code, x] of Object.entries(draft.texts)) {
    const items = x.items.split('\n').map((line) => line.trim()).filter(Boolean).map((text, i) => ({ id: String(i), text }))
    if (items.length) list[code] = { intro: x.intro, items, outro: x.outro }
    if (x.body.trim()) plain[code] = { body: x.body }
  }
  const title = draft.title.trim()
  if (!title || !Object.keys(draft.type === 'checklist' ? list : plain).length) return ui.notify(t('scripts.required'))
  const now = Date.now()
  const base = {
    id: props.script?.id ?? crypto.randomUUID(), title, categoryIds: [...draft.categoryIds],
    order: props.script?.order ?? store.nextOrder(store.scripts), createdAt: props.script?.createdAt ?? now, updatedAt: now,
  }
  try {
    await store.save(draft.type === 'checklist' ? { ...base, type: 'checklist', variants: list } : { ...base, type: draft.type, variants: plain })
    emit('close')
  } catch {
    ui.notify(t('toast.failed'))
  }
}
function close() {
  if (JSON.stringify(draft) === initial || confirm(t('scripts.discard'))) emit('close')
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && !e.isComposing && !ui.drawerOpen) close()
}
// Capture phase: runs before the app closes the drawer on the same key press.
onMounted(() => window.addEventListener('keydown', onKey, true))
onUnmounted(() => window.removeEventListener('keydown', onKey, true))
</script>

<template>
  <div class="fixed inset-0 z-20 overflow-y-auto bg-black/40 p-2">
    <div class="mx-auto max-w-lg space-y-2 rounded-lg border border-line bg-surface p-3" role="dialog" aria-modal="true">
      <input v-model="draft.title" class="field w-full" :placeholder="t('scripts.title')" autofocus />
      <select v-model="draft.type" class="field w-full">
        <option v-for="type in types" :key="type" :value="type">{{ t(`scripts.${type}`) }}</option>
      </select>
      <div class="flex flex-wrap gap-1">
        <button v-for="c in store.categories" :key="c.id" class="btn" :class="{ 'btn-on': draft.categoryIds.includes(c.id) }"
          :aria-pressed="draft.categoryIds.includes(c.id)" @click="toggle(c.id)">{{ c.name }}</button>
        <input v-model="newCategory" class="field w-36" :placeholder="t('settings.newCategory')" @keydown.enter="!$event.isComposing && createCategory()" />
        <button class="btn" @click="createCategory">{{ t('action.add') }}</button>
      </div>
      <div class="flex flex-wrap gap-1">
        <button v-for="c in codes" :key="c" class="btn" :class="{ 'btn-on': c === active }" @click="active = c">{{ c.toUpperCase() }}</button>
      </div>
      <template v-for="(text, c) in draft.texts" :key="c">
        <div v-if="c === active" class="space-y-2">
          <template v-if="draft.type === 'checklist'">
            <textarea v-model="text.intro" rows="2" class="field w-full" :placeholder="t('scripts.intro')" />
            <textarea v-model="text.items" rows="8" class="field w-full" :placeholder="t('scripts.items')" />
            <textarea v-model="text.outro" rows="2" class="field w-full" :placeholder="t('scripts.outro')" />
          </template>
          <textarea v-else v-model="text.body" rows="8" class="field w-full" :placeholder="t('scripts.body')" />
        </div>
      </template>
      <div class="flex justify-end gap-1">
        <button class="btn" @click="close">{{ t('scripts.cancel') }}</button>
        <button class="btn btn-on" @click="save">{{ t('scripts.save') }}</button>
      </div>
    </div>
  </div>
</template>
