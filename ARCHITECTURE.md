# Phase 1: Architecture

## Folder structure
```
src/
├─ main.ts · App.vue · router/index.ts
├─ core/                      # framework-free, no Vue imports
│  ├─ domain/types.ts         # all models
│  ├─ db/database.ts          # Dexie schema + seed
│  ├─ languages/registry.ts   # built-in langs, UI dictionary discovery
│  ├─ services/               # script, image, category, note, language, backup (Phase 2-4)
│  ├─ clipboard/              # text + image copy, PNG fallback (Phase 3-4)
│  └─ utils/                  # $variable parser, checklist builder, reorder helper
├─ i18n/
│  ├─ index.ts                # vue-i18n setup, lazy locale loading
│  └─ locales/{en,th}.ts      # add cn.ts, jp.ts… later
├─ stores/                    # Pinia; thin wrappers over services
├─ composables/               # useCopy, useSortable, useLanguage…
├─ components/{layout,ui,scripts,gallery,notepad,settings}/
└─ views/{ScriptsView,GalleryView,NotepadView,SettingsView}.vue
```

## Layering
View/Component → Pinia store → service → Dexie. Components never touch Dexie
or the clipboard API directly. `core/` has no Vue dependency, so it is unit-testable.

## Key decisions
- **Two language layers.** Content languages live in the Dexie `languages` table
  (any code can be added). UI dictionaries are files in `i18n/locales/`. A language
  without a dictionary works for scripts and images; the UI falls back to EN.
- **Scripts:** discriminated union on `type`. Each language is a variant with its own
  title and content, so a script can be plain, checklist or variable in every language.
- **Multi-category:** `categoryIds: string[]` with multi-entry index `*categoryIds`.
  Category sets are separate for scripts and images (`kind`).
- **Images:** metadata (`images`) is split from `imageBlobs`, so lists load only the
  small thumbnail. `title` is independent of `fileName`.
- **Ordering:** integer `order`, rewritten for the affected range after each drop.
- **Search:** done in memory over the loaded list (local data is small); only
  categories, languages and order are indexed.
- **Notes:** one row per tab, debounced auto-save. Drawer and full page share one
  Pinia store, so both stay in sync.
- **Backup:** `BackupFileV1` with `schemaVersion`. Image blobs are exported as data URLs.

## Dexie v1 schema
| table | indexes |
|---|---|
| languages | code, order |
| categories | id, kind, order |
| scripts | id, type, order, *categoryIds, updatedAt |
| images | id, title, order, *categoryIds, *languages, updatedAt |
| imageBlobs | id |
| notes | id, order |
| settings | key |
