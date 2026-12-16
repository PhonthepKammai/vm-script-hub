import type { ChecklistBody, Id, LocaleCode, Localized } from './models'

const VARIABLE = /\$([A-Za-z_]\w*)/g

export function pickVariant<T>(variants: Localized<T>, preferred: LocaleCode): T | undefined {
  return variants[preferred] ?? variants.en ?? Object.values<T | undefined>(variants)[0]
}

export function findVariables(text: string): string[] {
  return [...new Set(Array.from(text.matchAll(VARIABLE), (m) => m[1] ?? ''))]
}

/** Empty values keep the $placeholder, so a missed field stays visible. */
export function fillVariables(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(VARIABLE, (raw: string, name: string) => values[name] || raw)
}

export function buildChecklist(body: ChecklistBody, unchecked: ReadonlySet<Id>): string {
  const lines = body.items.filter((i) => !unchecked.has(i.id)).map((i, n) => `${n + 1}. ${i.text}`)
  return [body.intro, lines.join('\n'), body.outro].filter(Boolean).join('\n')
}
