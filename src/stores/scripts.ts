import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { Category, LanguageDef, Script } from '@/domain/models'
import { mergeReorder } from '@/domain/order'
import * as service from '@/services/library'

export const useScriptsStore = defineStore('scripts', () => {
  // shallowRef keeps records as plain objects, which IndexedDB can clone.
  const scripts = shallowRef<Script[]>([])
  const categories = shallowRef<Category[]>([])
  const languages = shallowRef<LanguageDef[]>([])
  const loading = ref(true)

  async function load() {
    try {
      ;[scripts.value, categories.value, languages.value] = await Promise.all([
        service.listScripts(), service.listCategories(), service.listLanguages(),
      ])
    } finally {
      loading.value = false
    }
  }
  const nextOrder = (rows: { order: number }[]) => Math.max(-1, ...rows.map((r) => r.order)) + 1

  async function save(script: Script) {
    await service.saveScript(script)
    scripts.value = await service.listScripts()
  }
  async function remove(id: string) {
    await service.deleteScript(id)
    scripts.value = scripts.value.filter((s) => s.id !== id)
  }
  async function reorder(visible: Script[]) {
    const previous = scripts.value
    scripts.value = mergeReorder(previous, visible)
    try {
      await service.saveScripts(scripts.value)
    } catch (error) {
      scripts.value = previous
      throw error
    }
  }
  async function addCategory(name: string): Promise<string> {
    const existing = categories.value.find((c) => c.name === name)
    if (existing) return existing.id
    const now = Date.now()
    const category = { id: crypto.randomUUID(), name, order: nextOrder(categories.value), createdAt: now, updatedAt: now }
    await service.saveCategory(category)
    categories.value = [...categories.value, category]
    return category.id
  }
  return { scripts, categories, languages, loading, load, nextOrder, save, remove, reorder, addCategory }
})
