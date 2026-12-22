import { applyLanguage, currentLanguage, make } from './language.js'
import { mark } from './name.js'
import { cleanGroups, coverage, drawing, inOrder } from './shared.js'
import { cookieNote, countOf, factFor, pageFact, pick, ui, wordsFor } from './strings.js'

const $ = (id) => document.getElementById(id)
const EXAMPLES = 3
const key = location.hash.slice(1)

let lang = currentLanguage()
let report = null
const t = (name, values) => pick(ui[name], lang, values)

function keep() {
  sessionStorage.setItem(key, JSON.stringify({ report, lang }))
}

/* ── Showing ──────────────────────────────────────────────────────────────── */

const split = () => ['problem', 'check'].map((level) => report.findings.filter((finding) => finding.level === level))
const resultLine = () => {
  const [problems, checks] = split()
  return [problems.length ? countOf('problems', problems.length, lang) : t('noProblems'), checks.length && countOf('checks', checks.length, lang)].filter(Boolean).join(lang === 'ar' ? ' و' : ', ')
}
const dateLine = () =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(report.checkedAt))
const address = () => {
  try {
    return decodeURI(report.url)
  } catch {
    return report.url
  }
}

function render() {
  applyLanguage(lang, t('reportTitle'))
  $('tools').hidden = !report
  if (!report) {
    $('main').replaceChildren(make('h1', {}, t('reportEmpty')), make('p', {}, t('reportEmptyBody')))
    return
  }
  $('tools').setAttribute('aria-label', t('reportTitle'))
  $('print').textContent = t('print')
  $('copy').textContent = t('copy')
  $('language').textContent = t('otherLanguage')
  $('language').lang = lang === 'ar' ? 'en' : 'ar'

  const heading = make('header', { class: 'heading' }, make('h1', {}, t('reportTitle')), make('p', { class: 'by' }, make('span', { class: 'words' }, make('span', {}, t('name')), ' ', make('small', {}, t('line'))), drawing(mark)))

  const [problems, checks] = split()
  const clean = cleanGroups(report)
  $('main').replaceChildren(
    ...[
      heading,
      make('dl', { class: 'facts' },
        report.title && make('dt', {}, t('reportPage')), report.title && make('dd', {}, make('bdi', {}, report.title)),
        make('dt', {}, t('reportAddress')), make('dd', {}, make('bdi', { dir: 'ltr' }, address())),
        make('dt', {}, t('reportDate')), make('dd', {}, dateLine()),
        make('dt', {}, t('reportResult')), make('dd', {}, make('strong', {}, resultLine()))),
      ...section('problems', 'problemsHint', problems),
      ...section('checks', 'checksHint', checks),
      clean.length > 0 && make('h2', {}, t('clean')),
      clean.length > 0 && make('ul', { class: 'groups' }, ...clean.map((group) => make('li', {}, group.name[lang]))),
      make('footer', { class: 'notes' }, make('p', {}, coverage(report, t).join(' ')), make('p', {}, t('reportFooter'))),
    ].filter(Boolean),
  )
}

function section(title, hint, findings) {
  return findings.length ? [make('h2', {}, t(title)), make('p', { class: 'hint' }, t(hint)), ...findings.map(finding)] : []
}

function finding(item) {
  const text = wordsFor(item, lang)
  const fact = pageFact(item, lang)
  const rest = item.count - Math.min(item.places.length, EXAMPLES)
  return make('article', { class: 'finding' },
    make('h3', {}, make('span', {}, text.title), make('span', { class: 'leader', 'aria-hidden': 'true' }), make('span', { class: 'count' }, countOf('places', item.count, lang))),
    make('p', {}, text.why, fact && ` ${fact}`),
    item.places.length > 0 && make('ul', { class: 'examples' }, ...item.places.slice(0, EXAMPLES).map((place) => make('li', {}, ...example(place))), rest > 0 && make('li', {}, t('more', { n: rest }))),
    cookieNote(item, lang) && make('p', {}, cookieNote(item, lang)),
    make('div', { class: 'fix' }, make('p', {}, make('b', {}, `${t('fix')}: `), text.fix), make('code', { class: 'code', dir: 'ltr', lang: 'en' }, text.code)))
}

function example(place) {
  if (place.written) return [`${t('written')}: `, make('bdi', { dir: 'ltr' }, place.written), ` · ${t('appears')}: `, make('bdi', { dir: 'ltr' }, inOrder(place.appears))]
  const fact = factFor(place, lang)
  return [make('bdi', {}, place.text || place.where), fact && ` (${fact})`]
}

/** The same report as plain text, for an email or a message. */
function asText() {
  const lines = [t('reportTitle'), '']
  if (report.title) lines.push(`${t('reportPage')}: ${report.title}`)
  lines.push(`${t('reportAddress')}: ${address()}`, `${t('reportDate')}: ${dateLine()}`, `${t('reportResult')}: ${resultLine()}`)
  const [problems, checks] = split()
  for (const [title, findings] of [['problems', problems], ['checks', checks]]) {
    if (!findings.length) continue
    lines.push('', `${t(title)}`)
    findings.forEach((item, index) => {
      const text = wordsFor(item, lang)
      const fact = pageFact(item, lang)
      lines.push('', `${index + 1}. ${text.title} (${countOf('places', item.count, lang)})`, text.why, ...(fact ? [fact] : []))
      for (const place of item.places.slice(0, EXAMPLES)) {
        lines.push(`- ${place.written ? `${t('written')}: \u2066${place.written}\u2069` : place.text || place.where}`)
      }
      if (cookieNote(item, lang)) lines.push(cookieNote(item, lang))
      lines.push(`${t('fix')}: ${text.fix}`)
    })
  }
  lines.push('', ...coverage(report, t), t('reportFooter'))
  return lines.join('\n')
}

/* ── Buttons ──────────────────────────────────────────────────────────────── */

let timer = 0
$('print').addEventListener('click', () => print())
$('copy').addEventListener('click', async () => {
  let done = 'copied'
  try {
    await navigator.clipboard.writeText(asText())
  } catch {
    done = 'copyFailed'
  }
  clearTimeout(timer)
  $('status').textContent = t(done)
  timer = setTimeout(() => ($('status').textContent = ''), 4000)
})
$('language').addEventListener('click', () => {
  lang = lang === 'ar' ? 'en' : 'ar'
  keep()
  render()
})

/* ── Getting the report: from the panel the first time, from this tab after a reload ── */

const saved = sessionStorage.getItem(key)
if (saved) {
  ;({ report, lang } = JSON.parse(saved))
  render()
} else {
  const channel = new BroadcastChannel('checker-report')
  const giveUp = setTimeout(render, 2000)
  channel.onmessage = ({ data }) => {
    if (data.type !== 'report' || data.key !== key) return
    clearTimeout(giveUp)
    channel.close()
    ;({ report, lang } = data)
    keep()
    render()
  }
  channel.postMessage({ type: 'ready', key })
}
