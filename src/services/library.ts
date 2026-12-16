import { db } from '@/db/database'
import type { Category, LanguageDef, NoteTab, Script } from '@/domain/models'

export const listNotes = () => db.notes.orderBy('order').toArray()
export const saveNote = (note: NoteTab) => db.notes.put({ ...note })
export const deleteNote = (id: string) => db.notes.delete(id)
export const listLanguages = () => db.languages.orderBy('order').toArray()
export const addLanguage = (lang: LanguageDef) => db.languages.add(lang)
export const deleteLanguage = (code: string) => db.languages.delete(code)
export const listCategories = () => db.categories.orderBy('order').toArray()
export const saveCategory = (category: Category) => db.categories.put({ ...category })

export function deleteCategory(id: string) {
  return db.transaction('rw', db.categories, db.scripts, db.images, async () => {
    const strip = (item: { categoryIds: string[] }) => {
      item.categoryIds = item.categoryIds.filter((c) => c !== id)
    }
    await db.scripts.where('categoryIds').equals(id).modify(strip)
    await db.images.where('categoryIds').equals(id).modify(strip)
    await db.categories.delete(id)
  })
}

export const listScripts = () => db.scripts.orderBy('order').toArray()
export const saveScript = (script: Script) => db.scripts.put(script)
export const saveScripts = (scripts: Script[]) => db.scripts.bulkPut(scripts)
export const deleteScript = (id: string) => db.scripts.delete(id)
