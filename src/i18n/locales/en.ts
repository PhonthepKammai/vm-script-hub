const en = {
  app: { title: 'Script Hub', theme: 'Light or dark', loadError: 'Could not open local storage. Reload the page.', comingSoon: 'This page arrives in a later phase.' },
  nav: { scripts: 'Scripts', gallery: 'Images', notes: 'Notes', settings: 'Settings' },
  action: { copy: 'Copy', clear: 'Clear', edit: 'Edit', remove: 'Delete', search: 'Search', add: 'Add' },
  notes: { untitled: 'Note', add: 'New note', name: 'Note name', placeholder: 'Jot down customer details' },
  settings: { languages: 'Languages', categories: 'Categories', newCategory: 'New category', code: 'Code', label: 'Name', badge: 'Badge', backup: 'Backup', export: 'Export JSON', import: 'Import JSON' },
  confirm: { clear: 'Clear this note?', remove: 'Delete this item?', replace: 'Replace all current data with this backup?' },
  scripts: { new: 'New', title: 'Title', plain: 'Plain text', checklist: 'Checklist', variable: 'With $variables', all: 'All', anyLanguage: 'All languages', empty: 'No scripts yet. Press New to add one.', noMatch: 'No scripts match these filters.', reset: 'Reset variables', drag: 'Drag to reorder', intro: 'Opening text', items: 'One item per line', outro: 'Closing text', body: 'Script text', save: 'Save', cancel: 'Cancel', discard: 'Discard unsaved changes?', required: 'Add a title and text in at least one language.' },
  toast: { copied: 'Copied', copyFailed: 'Could not copy. Select the text and copy it manually.', failed: 'That did not work. Check the input or file and try again.' },
}
export type MessageSchema = typeof en
export default en
