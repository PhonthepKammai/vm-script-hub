<script setup lang="ts">
import { Copy, Eraser, Plus, Trash2 } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { copyText } from '@/services/clipboard'
import { useNotesStore } from '@/stores/notes'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const notes = useNotesStore()
const ui = useUiStore()
const value = (e: Event) => (e.target as HTMLInputElement | HTMLTextAreaElement).value

async function copy() {
  const ok = await copyText(notes.active?.content ?? '')
  ui.notify(t(ok ? 'toast.copied' : 'toast.copyFailed'))
}
function clear() {
  if (confirm(t('confirm.clear'))) notes.update({ content: '' })
}
function remove() {
  if (notes.active && confirm(t('confirm.remove'))) void notes.remove(notes.active.id, t('notes.untitled'))
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-col gap-2">
    <div class="flex gap-1 overflow-x-auto">
      <button v-for="tab in notes.tabs" :key="tab.id" class="btn max-w-40 shrink-0"
        :class="{ 'btn-on': tab.id === notes.activeId }" @click="notes.activeId = tab.id">
        <span class="truncate">{{ tab.title || t('notes.untitled') }}</span>
      </button>
      <button class="btn" :aria-label="t('notes.add')" @click="notes.add(t('notes.untitled'))"><Plus :size="16" /></button>
    </div>
    <div class="flex gap-1">
      <input class="field flex-1" :aria-label="t('notes.name')" :value="notes.active?.title"
        @input="notes.update({ title: value($event) })" />
      <button class="btn" :title="t('action.copy')" @click="copy"><Copy :size="16" /></button>
      <button class="btn" :title="t('action.clear')" @click="clear"><Eraser :size="16" /></button>
      <button class="btn" :title="t('action.remove')" @click="remove"><Trash2 :size="16" /></button>
    </div>
    <textarea class="field min-h-64 flex-1 resize-none" :placeholder="t('notes.placeholder')"
      :value="notes.active?.content" @input="notes.update({ content: value($event) })" />
  </div>
</template>
