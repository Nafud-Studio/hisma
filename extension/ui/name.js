/**
 * The product's name, the line that says what it does, and its mark, for the panel and the report.
 *
 * In Arabic the name ends with ى (U+0649), not ي. A test checks it.
 *
 * To change them: edit this file, then _locales/en/messages.json and _locales/ar/messages.json. A
 * test fails if they don't match. The icon is drawn in tools/icon.html.
 */
export const name = { en: 'Hisma', ar: 'حسمى' }
export const line = { en: 'Arabic website checker', ar: 'فاحص المواقع العربية' }

/** A tick with a dot under it, as on an Arabic letter. */
export const mark = `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M9 19.5Q11.5 29 20 29Q30 29 40 10" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
<circle class="mark-dot" cx="21" cy="40" r="4.2"/>
</svg>`
