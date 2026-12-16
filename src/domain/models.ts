export type LocaleCode = string
export type Id = string
export type Localized<T> = Partial<Record<LocaleCode, T>>

export interface LanguageDef {
  code: LocaleCode
  label: string
  badge: string
  order: number
  builtIn: boolean
}

interface Entity { id: Id; createdAt: number; updatedAt: number }
interface Sortable extends Entity { order: number }

export interface Category extends Sortable { name: string }

interface ScriptBase extends Sortable { title: string; categoryIds: Id[] }

export interface ChecklistItem { id: Id; text: string }
export interface TextBody { body: string }
export interface ChecklistBody { intro: string; items: ChecklistItem[]; outro: string }

export type Script =
  | (ScriptBase & { type: 'plain'; variants: Localized<TextBody> })
  | (ScriptBase & { type: 'checklist'; variants: Localized<ChecklistBody> })
  | (ScriptBase & { type: 'variable'; variants: Localized<TextBody> })

export type ScriptType = Script['type']

/** Metadata only, so renaming or reordering never rewrites image bytes. */
export interface GalleryImage extends Sortable {
  title: string
  categoryIds: Id[]
  languages: LocaleCode[]
  mimeType: string
  size: number
}
export interface ImageBlob { id: Id; blob: Blob }

export interface NoteTab extends Sortable { title: string; content: string }
