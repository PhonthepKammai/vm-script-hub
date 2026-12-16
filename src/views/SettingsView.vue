<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Category, LanguageDef } from '@/domain/models'
import { exportBackup, importBackup } from '@/services/backup'
import * as service from '@/services/library'
import { useNotesStore } from '@/stores/notes'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()
const notes = useNotesStore()
const languages = ref<LanguageDef[]>([])
const categories = ref<Category[]>([])
const lang = reactive({ code: '', label: '', badge: '' })
const categoryName = ref('')

async function refresh() {
  languages.value = await service.listLanguages()
  categories.value = await service.listCategories()
}
onMounted(() => run(refresh))

async function run(task: () => Promise<unknown>) {
  try {
    await task()
  } catch {
    ui.notify(t('toast.failed'))
  }
}
const addLanguage = () => run(async () => {
  const code = lang.code.trim(), label = lang.label.trim()
  if (!code || !label) return
  const order = Math.max(-1, ...languages.value.map((l) => l.order)) + 1
  await service.addLanguage({ code, label, badge: lang.badge.trim() || code.toUpperCase(), order, builtIn: false })
  Object.assign(lang, { code: '', label: '', badge: '' })
  await refresh()
})
const addCategory = () => run(async () => {
  const name = categoryName.value.trim()
  if (!name) return
  const now = Date.now()
  const order = Math.max(-1, ...categories.value.map((c) => c.order)) + 1
  await service.saveCategory({ id: crypto.randomUUID(), name, order, createdAt: now, updatedAt: now })
  categoryName.value = ''
  await refresh()
})
const rename = (category: Category, event: Event) => run(async () => {
  const name = (event.target as HTMLInputElement).value.trim()
  if (name) await service.saveCategory({ ...category, name, updatedAt: Date.now() })
  await refresh()
})
const remove = (task: () => Promise<unknown>) => run(async () => {
  if (!confirm(t('confirm.remove'))) return
  await task()
  await refresh()
})
const download = () => run(async () => {
  await notes.flush()
  const url = URL.createObjectURL(await exportBackup())
  const link = document.createElement('a')
  link.href = url
  link.download = `script-hub-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})
const upload = (event: Event) => run(async () => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || !confirm(t('confirm.replace'))) return
  await notes.flush()
  await importBackup(file)
  location.reload()
})
</script>

<template>
  <div class="space-y-6">
    <section class="space-y-2">
      <h2 class="font-semibold">{{ t('settings.languages') }}</h2>
      <div v-for="l in languages" :key="l.code" class="flex items-center gap-2 text-sm">
        <span class="btn w-14 justify-center">{{ l.badge }}</span><span class="flex-1">{{ l.label }} ({{ l.code }})</span>
        <button v-if="!l.builtIn" class="btn" :title="t('action.remove')" @click="remove(() => service.deleteLanguage(l.code))"><Trash2 :size="16" /></button>
      </div>
      <div class="flex flex-wrap gap-1">
        <input v-model="lang.code" class="field w-24" :placeholder="t('settings.code')" />
        <input v-model="lang.label" class="field flex-1" :placeholder="t('settings.label')" />
        <input v-model="lang.badge" class="field w-20" :placeholder="t('settings.badge')" />
        <button class="btn" @click="addLanguage">{{ t('action.add') }}</button>
      </div>
    </section>
    <section class="space-y-2">
      <h2 class="font-semibold">{{ t('settings.categories') }}</h2>
      <div v-for="c in categories" :key="c.id" class="flex gap-1">
        <input class="field flex-1" :value="c.name" @change="rename(c, $event)" />
        <button class="btn" :title="t('action.remove')" @click="remove(() => service.deleteCategory(c.id))"><Trash2 :size="16" /></button>
      </div>
      <div class="flex gap-1">
        <input v-model="categoryName" class="field flex-1" :placeholder="t('settings.newCategory')" @keydown.enter="!$event.isComposing && addCategory()" />
        <button class="btn" @click="addCategory">{{ t('action.add') }}</button>
      </div>
    </section>
    <section class="space-y-2">
      <h2 class="font-semibold">{{ t('settings.backup') }}</h2>
      <button class="btn mr-2" @click="download">{{ t('settings.export') }}</button>
      <label class="btn cursor-pointer">{{ t('settings.import') }}<input type="file" accept="application/json,.json" class="sr-only" @change="upload" /></label>
    </section>
  </div>
</template>
