import { createI18n } from 'vue-i18n'
import type { MessageSchema } from './locales/en'

// Adding locales/<code>.ts is enough to add a UI language.
const files = import.meta.glob<MessageSchema>('./locales/*.ts', { eager: true, import: 'default' })
const messages: Record<string, MessageSchema> = Object.fromEntries(
  Object.entries(files).map(([path, dict]) => [path.slice('./locales/'.length, -3), dict]),
)

export const uiLocales = Object.keys(messages)
const STORAGE_KEY = 'ui-locale'
const saved = localStorage.getItem(STORAGE_KEY)
const initial: string = saved && uiLocales.includes(saved) ? saved : 'th'
document.documentElement.lang = initial

export const i18n = createI18n({ legacy: false, locale: initial, fallbackLocale: 'en', messages })

export function setUiLocale(code: string): void {
  if (!uiLocales.includes(code)) return
  i18n.global.locale.value = code
  localStorage.setItem(STORAGE_KEY, code)
  document.documentElement.lang = code
}
