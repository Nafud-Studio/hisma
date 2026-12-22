import { counts, expected, inCookieMessage } from './expected.js'

const table = document.querySelector('#results')
let passed = 0
const failures = []

/** Every attribute and node of a page, to prove that checking leaves nothing behind. */
const snapshot = (doc) => doc.documentElement.outerHTML + [...doc.fonts].map((face) => face.family).sort()

for (const [name, want] of Object.entries(expected)) {
  const frame = document.createElement('iframe')
  frame.src = `pages/${name}.html`
  document.body.append(frame)
  await new Promise((done) => (frame.onload = done))
  const page = frame.contentDocument
  const script = page.createElement('script')
  script.src = '/extension/core/checker.js'
  page.head.append(script)
  await new Promise((done) => (script.onload = done))
  script.remove()

  let got = []
  let note = ''
  try {
    const before = snapshot(page)
    const { report } = await frame.contentWindow.ArabicChecker.check(page)
    got = report.findings.map((finding) => `${finding.id}:${finding.level}`)
    if (snapshot(page) !== before) note += ' The page was changed.'
    if (JSON.stringify(JSON.parse(JSON.stringify(report))) !== JSON.stringify(report)) note += ' The report is not plain data.'
    const inside = report.findings.flatMap((finding) => finding.places).filter((place) => place.cookies).length
    if (inside !== (inCookieMessage[name] ?? 0)) note += ` ${inside} places in a cookie message, expected ${inCookieMessage[name] ?? 0}.`
    for (const [key, count] of Object.entries(counts[name] ?? {})) {
      const finding = report.findings.find((f) => `${f.id}:${f.level}` === key)
      if (finding?.count !== count) note += ` ${key}: ${finding?.count} places, expected ${count}.`
    }
  } catch (error) {
    note += ` ${error.stack}`
  }
  const ok = !note && JSON.stringify(got.toSorted()) === JSON.stringify(want.toSorted())
  if (ok) passed++
  else failures.push({ name, want, got, note })

  const row = table.insertRow()
  row.insertCell().textContent = ok ? 'Pass' : 'Fail'
  row.cells[0].className = ok ? '' : 'fail'
  const link = document.createElement('a')
  link.href = frame.src
  link.textContent = name
  row.insertCell().append(link)
  row.insertCell().textContent = (got.join(', ') || 'clean') + (ok ? '' : `. Expected: ${want.join(', ') || 'clean'}.${note}`)
  frame.remove()
}

const total = Object.keys(expected).length
document.querySelector('#summary').textContent = `${passed} of ${total} pages pass`
globalThis.testResult = { passed, total, failures }
