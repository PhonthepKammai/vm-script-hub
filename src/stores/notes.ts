import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { NoteTab } from '@/domain/models'
import * as service from '@/services/library'

export const useNotesStore = defineStore('notes', () => {
  const tabs = ref<NoteTab[]>([])
  const activeId = ref('')
  const active = computed(() => tabs.value.find((t) => t.id === activeId.value))
  const pending = new Map<string, number>()

  async function add(title: string) {
    const now = Date.now()
    const order = Math.max(-1, ...tabs.value.map((t) => t.order)) + 1
    const note: NoteTab = { id: crypto.randomUUID(), title, content: '', order, createdAt: now, updatedAt: now }
    await service.saveNote(note)
    tabs.value.push(note)
    activeId.value = note.id
  }
  async function load(defaultTitle: string) {
    tabs.value = await service.listNotes()
    activeId.value = tabs.value[0]?.id ?? ''
    if (!activeId.value) await add(defaultTitle)
  }
  async function persist(id: string) {
    clearTimeout(pending.get(id))
    pending.delete(id)
    const note = tabs.value.find((t) => t.id === id)
    if (note) await service.saveNote(note)
  }
  function update(patch: Partial<Pick<NoteTab, 'title' | 'content'>>) {
    const note = active.value
    if (!note) return
    Object.assign(note, patch, { updatedAt: Date.now() })
    clearTimeout(pending.get(note.id))
    pending.set(note.id, window.setTimeout(() => void persist(note.id), 300))
  }
  const flush = () => Promise.all([...pending.keys()].map(persist))
  async function remove(id: string, defaultTitle: string) {
    clearTimeout(pending.get(id))
    pending.delete(id)
    await service.deleteNote(id)
    tabs.value = tabs.value.filter((t) => t.id !== id)
    if (activeId.value === id) activeId.value = tabs.value[0]?.id ?? ''
    if (!tabs.value.length) await add(defaultTitle)
  }
  window.addEventListener('pagehide', () => void flush())
  return { tabs, activeId, active, load, add, update, remove, flush }
})
