/** The interface language: the one chosen last time, or the browser's own. */
const KEY = 'language'

export function currentLanguage() {
  return localStorage.getItem(KEY) ?? (navigator.language.startsWith('ar') ? 'ar' : 'en')
}

export function applyLanguage(lang, title) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.title = title
}

export function saveLanguage(lang) {
  localStorage.setItem(KEY, lang)
}

/** Builds an element:  make('p', { class: 'note' }, 'Text', child)  */
export function make(tag, attributes = {}, ...children) {
  const el = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === false || value === undefined) continue
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value)
    else el.setAttribute(name, value === true ? '' : value)
  }
  el.append(...children.filter(Boolean))
  return el
}
