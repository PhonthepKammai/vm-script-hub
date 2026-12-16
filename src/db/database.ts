import Dexie, { type EntityTable } from 'dexie'
import type { Category, GalleryImage, ImageBlob, LanguageDef, NoteTab, Script } from '@/domain/models'

export const DEFAULT_LANGUAGES: LanguageDef[] = [
  { code: 'th', label: 'ไทย', badge: 'TH', order: 0, builtIn: true },
  { code: 'en', label: 'English', badge: 'EN', order: 1, builtIn: true },
]

class HubDatabase extends Dexie {
  scripts!: EntityTable<Script, 'id'>
  images!: EntityTable<GalleryImage, 'id'>
  imageBlobs!: EntityTable<ImageBlob, 'id'>
  categories!: EntityTable<Category, 'id'>
  notes!: EntityTable<NoteTab, 'id'>
  languages!: EntityTable<LanguageDef, 'code'>

  constructor() {
    super('script-hub')
    this.version(1).stores({
      scripts: 'id, type, order, *categoryIds',
      images: 'id, order, *categoryIds, *languages',
      imageBlobs: 'id',
      categories: 'id, order',
      notes: 'id, order',
      languages: 'code, order',
    })
    this.on('populate', (tx) => tx.table('languages').bulkAdd(DEFAULT_LANGUAGES))
  }
}

export const db = new HubDatabase()
