import { DEFAULT_LANGUAGES, db } from '@/db/database'
import type { Category, GalleryImage, LanguageDef, NoteTab, Script } from '@/domain/models'

interface Backup {
  version: 1
  scripts: Script[]
  categories: Category[]
  images: GalleryImage[]
  blobs: { id: string; data: string }[]
  notes: NoteTab[]
  languages: LanguageDef[]
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

function toBlob(url: string): Blob {
  const [head = '', body = ''] = url.split(',')
  const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0))
  return new Blob([bytes], { type: head.slice(5).split(';')[0] })
}

export async function exportBackup(): Promise<Blob> {
  const rows = await db.transaction('r', db.tables, async () => ({
    scripts: await db.scripts.toArray(),
    categories: await db.categories.toArray(),
    images: await db.images.toArray(),
    stored: await db.imageBlobs.toArray(),
    notes: await db.notes.toArray(),
    languages: await db.languages.toArray(),
  }))
  const { stored, ...rest } = rows
  const blobs = await Promise.all(stored.map(async (b) => ({ id: b.id, data: await toDataUrl(b.blob) })))
  const backup: Backup = { version: 1, ...rest, blobs }
  return new Blob([JSON.stringify(backup)], { type: 'application/json' })
}

type Kind = 'string' | 'number' | 'boolean' | 'object' | 'array'
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const is = (v: unknown, kind: Kind) =>
  kind === 'array' ? Array.isArray(v) : kind === 'object' ? isRecord(v) : typeof v === kind
const rowsMatch = (rows: unknown, shape: Record<string, Kind>) =>
  Array.isArray(rows) && rows.every((r) => isRecord(r) && Object.entries(shape).every(([k, kind]) => is(r[k], kind)))

function isBackup(v: unknown): v is Backup {
  if (!isRecord(v) || v.version !== 1) return false
  const sorted: Record<string, Kind> = { id: 'string', order: 'number' }
  return (
    rowsMatch(v.scripts, { ...sorted, title: 'string', type: 'string', categoryIds: 'array', variants: 'object' }) &&
    rowsMatch(v.categories, { ...sorted, name: 'string' }) &&
    rowsMatch(v.images, { ...sorted, title: 'string', categoryIds: 'array', languages: 'array' }) &&
    rowsMatch(v.blobs, { id: 'string', data: 'string' }) &&
    rowsMatch(v.notes, { ...sorted, title: 'string', content: 'string' }) &&
    rowsMatch(v.languages, { code: 'string', label: 'string', badge: 'string', order: 'number', builtIn: 'boolean' })
  )
}

/** Replaces all data. Everything is parsed first, and a failed write rolls back. */
export async function importBackup(file: File): Promise<void> {
  const data: unknown = JSON.parse(await file.text())
  if (!isBackup(data)) throw new Error('invalid backup')
  const blobs = data.blobs.map((b) => ({ id: b.id, blob: toBlob(b.data) }))
  const missing = DEFAULT_LANGUAGES.filter((d) => !data.languages.some((l) => l.code === d.code))

  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((t) => t.clear()))
    await db.scripts.bulkAdd(data.scripts)
    await db.categories.bulkAdd(data.categories)
    await db.images.bulkAdd(data.images)
    await db.imageBlobs.bulkAdd(blobs)
    await db.notes.bulkAdd(data.notes)
    await db.languages.bulkAdd([...data.languages, ...missing])
  })
}
