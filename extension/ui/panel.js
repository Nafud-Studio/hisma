import * as bridge from './bridge.js'
import { applyLanguage, currentLanguage, make, saveLanguage } from './language.js'
import { mark } from './name.js'
import { cleanGroups, coverage, drawing, inOrder } from './shared.js'
import { cookieNote, countOf, factFor, pageFact, pick, ui, wordsFor } from './strings.js'

const $ = (id) => document.getElementById(id)
const SHOWN_FIRST = 6

let lang = currentLanguage()
/** checking · done · blocked · access · changed · failed */
let state = 'checking'
let report = null
let open = null
let active = null
let expanded = new Set()
let unseen = null
let run = 0

const t = (key, values) => pick(ui[key], lang, values)
const keyOf = (finding) => `${finding.id}:${finding.level}`

/* ── Checking ─────────────────────────────────────────────────────────────── */

async function check({ fromIcon = false } = {}) {
  const mine = ++run
  set('checking')
  say(t('checking'))
  const started = performance.now()
  try {
    await bridge.connect(() => set('changed'))
  } catch {
    // Straight after a click on the icon there is access, so a refusal means Chrome protects the page.
    if (mine === run) set(fromIcon ? 'blocked' : 'access')
    return
  }
  try {
    const result = await bridge.check()
    // Long enough to see that something happened when checking again.
    await new Promise((done) => setTimeout(done, Math.max(0, 450 - (performance.now() - started))))
    if (mine !== run) return
    report = result
    open = active = unseen = null
    expanded = new Set()
    set(result ? 'done' : 'blocked')
  } catch {
    if (mine === run && state === 'checking') set('failed')
  }
}

function set(next) {
  state = next
  if (next !== 'done') report = null
  render()
  if (next !== 'checking') say(document.querySelector('h1')?.textContent ?? '')
}

/** Read out by screen readers, without moving anyone's place. */
function say(text) {
  $('status').textContent = text
}

/* ── Showing ──────────────────────────────────────────────────────────────── */

function render() {
  applyLanguage(lang, t('name'))
  document.documentElement.dataset.state = state
  $('name').textContent = t('name')
  $('line').textContent = t('line')
  const other = lang === 'ar' ? 'en' : 'ar'
  $('language').textContent = t('otherLanguage')
  $('language').lang = other
  $('again').textContent = t('again')
  $('again').hidden = state === 'access' || state === 'blocked'
  $('again').classList.toggle('primary', state !== 'done')
  $('report').textContent = t('report')
  $('report').hidden = state !== 'done' || report.page.language === 'other'

  // Drawing the page again must not lose the keyboard's place.
  const focused = document.activeElement?.dataset?.key
  $('main').replaceChildren(...(state === 'done' ? results() : [message()]))
  if (focused) document.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true })
}

function message() {
  const titles = { checking: 'checking', blocked: 'blocked', access: 'access', changed: 'changed', failed: 'failed' }
  const bodies = { blocked: 'blockedBody', access: 'accessBody', changed: 'changedBody', failed: 'failedBody' }
  return make('div', { class: 'summary' }, make('h1', {}, t(titles[state])), bodies[state] && make('p', {}, t(bodies[state])))
}

function results() {
  const { findings, page } = report
  const problems = findings.filter((finding) => finding.level === 'problem')
  const checks = findings.filter((finding) => finding.level === 'check')
  const address = make('p', { class: 'address' }, make('bdi', { dir: 'ltr' }, readable(report.url)))

  if (page.language === 'other' && !findings.length) {
    return [make('div', { class: 'summary' }, make('h1', {}, t('noArabic')), make('p', {}, t(page.arabicVersion ? 'hasArabicVersion' : 'noArabicBody')), address)]
  }

  const title = problems.length ? countOf('problems', problems.length, lang) : t('noProblems')
  const body = problems.length
    ? checks.length > 0 && countOf('checks', checks.length, lang)
    : checks.length > 0 ? countOf('checks', checks.length, lang) : t('noProblemsBody')
  const clean = cleanGroups(report)

  return [
    make('div', { class: 'summary' }, make('h1', {}, title), body && make('p', {}, body), address),
    problems.length > 0 && list('problems', 'problemsHint', problems),
    checks.length > 0 && list('checks', 'checksHint', checks),
    clean.length > 0 &&
      make('section', {}, make('h2', {}, t('clean')), make('ul', { class: 'groups' }, ...clean.map((group) => make('li', {}, group.name[lang])))),
    make('section', { class: 'coverage' }, make('h2', {}, t('coverage')), ...coverage(report, t).map((line) => make('p', {}, line)), make('p', {}, t('privacy'))),
  ].filter(Boolean)
}

function list(title, hint, findings) {
  return make('section', {}, make('h2', {}, t(title)), make('p', { class: 'hint' }, t(hint)), make('ul', {}, ...findings.map(item)))
}

function item(finding) {
  const key = keyOf(finding)
  const isOpen = open === key
  const text = wordsFor(finding, lang)
  return make(
    'li',
    { 'data-level': finding.level },
    make(
      'h3',
      {},
      make(
        'button',
        { type: 'button', class: 'row', 'data-key': key, 'aria-expanded': String(isOpen), 'aria-controls': `about-${key}`, onclick: () => toggle(finding) },
        make('span', { class: 'mark', 'aria-hidden': 'true' }),
        make('span', { class: 'label' }, text.title),
        make('span', { class: 'leader', 'aria-hidden': 'true' }),
        make('span', { class: 'count' }, countOf('places', finding.count, lang)),
      ),
    ),
    make('div', { class: 'details', id: `about-${key}`, hidden: !isOpen }, ...(isOpen ? details(finding, text) : [])),
  )
}

function details(finding, text) {
  const key = keyOf(finding)
  const all = expanded.has(key)
  const places = all ? finding.places : finding.places.slice(0, SHOWN_FIRST)
  const fact = pageFact(finding, lang)
  const block = (title, ...children) => make('div', {}, make('h4', {}, title), ...children)
  return [
    block(t('why'), make('p', {}, text.why), fact && make('p', { class: 'fact' }, fact)),
    finding.places.length
      ? block(
          t('where'),
          make('ul', { class: 'places' }, ...places.map((place, index) => make('li', {}, placeButton(finding, place, index)))),
          finding.places.length > places.length &&
            make('button', { type: 'button', class: 'more', 'data-key': `${key}:all`, onclick: () => showAll(key) }, t('showAll', { n: finding.places.length })),
          all && finding.count > finding.places.length && make('p', { class: 'hint' }, t('onlyFirst', { n: finding.places.length })),
        )
      : block(t('where'), make('p', {}, t('wholePage'))),
    block(t('fix'), cookieNote(finding, lang) && make('p', { class: 'fact' }, cookieNote(finding, lang)), make('p', {}, text.fix)),
    block(t('code'), make('code', { class: 'code', dir: 'ltr', lang: 'en' }, text.code)),
  ]
}

function placeButton(finding, place, index) {
  const isActive = active === place.ref
  const fact = factFor(place, lang)
  const content = place.written
    ? [
        make('span', { class: 'compare' },
          make('span', {}, t('written')), make('bdi', { dir: 'ltr' }, place.written),
          make('span', {}, t('appears')), make('bdi', { dir: 'ltr' }, inOrder(place.appears))),
      ]
    : [make('span', { class: 'quote', dir: 'auto' }, place.text || place.where), fact && make('span', { class: 'meta' }, fact)]
  return make(
    'div',
    {},
    make('button', { type: 'button', class: 'place', 'data-key': `${keyOf(finding)}:${index}`, 'aria-current': String(isActive), onclick: () => choose(finding, place.ref) }, ...content),
    isActive && unseen === place.ref && make('p', { class: 'place-note' }, t('notVisible')),
  )
}

const readable = (url) => {
  try {
    return decodeURI(url).replace(/^https?:\/\//, '').replace(/\/$/, '')
  } catch {
    return url
  }
}

/* ── Choosing ─────────────────────────────────────────────────────────────── */

function toggle(finding) {
  const key = keyOf(finding)
  if (open === key) {
    open = active = null
    render()
    void bridge.clear().catch(() => {})
    return
  }
  open = key
  active = null
  if (finding.places.length) choose(finding, finding.places[0].ref)
  else {
    render()
    void bridge.clear().catch(() => {})
  }
}

async function choose(finding, ref) {
  active = ref
  unseen = null
  render()
  try {
    const isVisible = await bridge.highlight(finding.places.map((place) => place.ref), ref)
    if (active !== ref || isVisible) return
    unseen = ref
    render()
    say(t('notVisible'))
  } catch {
    // The page went away. The panel already says so.
  }
}

function showAll(key) {
  const shown = SHOWN_FIRST
  expanded.add(key)
  render()
  document.querySelector(`[data-key="${CSS.escape(`${key}:${shown}`)}"]`)?.focus()
}

/* ── Start ────────────────────────────────────────────────────────────────── */

$('language').addEventListener('click', () => {
  lang = lang === 'ar' ? 'en' : 'ar'
  saveLanguage(lang)
  render()
})
$('again').addEventListener('click', () => check())
$('report').addEventListener('click', () => bridge.openReport(report, lang))
bridge.onIconClick(() => {
  if (state !== 'checking') check({ fromIcon: true })
})
addEventListener('pagehide', () => bridge.disconnect())

$('mark').append(drawing(mark))
render()
check({ fromIcon: true })
