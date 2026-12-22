/** Uses the real panel and report the way a person would, with the browser's part played by a stand-in. */
const $ = (id) => document.getElementById(id)
const page = () => $('page').contentDocument
const panel = () => $('panel').contentDocument
const paper = () => $('paper').contentDocument
const outlines = () => page().querySelector('checker-outlines')
const texts = (doc, selector) => [...doc.querySelectorAll(selector)].map((el) => el.textContent.trim())

async function until(what, test) {
  for (let i = 0; i < 100; i++) {
    try {
      if (test()) return
    } catch {}
    await new Promise((done) => setTimeout(done, 50))
  }
  throw new Error(`Waited too long for: ${what}`)
}
function same(got, want, what) {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`)
}
async function load(frame, src) {
  const loaded = new Promise((done) => $(frame).addEventListener('load', done, { once: true }))
  $(frame).src = src
  await loaded
}
async function openPanel(name, lang = 'en') {
  localStorage.setItem('language', lang)
  delete $('page').dataset.blocked
  await load('page', `pages/${name}.html`)
  await load('panel', '/extension/ui/panel.html?tab=1')
  await until('the check to end', () => panel().documentElement.dataset.state === 'done')
}
const state = () => panel().documentElement.dataset.state
const heading = () => panel().querySelector('h1').textContent

const tests = {
  async 'Shows the results in English'() {
    await openPanel('site-bad')
    same(heading(), '5 problems', 'Heading')
    same([panel().documentElement.lang, panel().documentElement.dir], ['en', 'ltr'], 'Language')
    same(panel().querySelectorAll('[data-level="problem"] .row').length, 5, 'Problems listed')
    same(panel().querySelectorAll('[data-level="check"] .row').length, 3, 'Checks listed')
  },
  async 'Switches to Arabic and keeps the choice'() {
    panel().getElementById('language').click()
    same(heading(), '5 مشكلات', 'Heading')
    same([panel().documentElement.lang, panel().documentElement.dir], ['ar', 'rtl'], 'Language')
    same(localStorage.getItem('language'), 'ar', 'Saved language')
  },
  async 'Opens a result and outlines it on the page'() {
    const row = panel().querySelector('.row')
    row.focus()
    row.click()
    await until('outlines', outlines)
    same(panel().querySelector('.row').getAttribute('aria-expanded'), 'true', 'Expanded')
    same(panel().activeElement.className, 'row', 'Focus stays on the row')
    same(texts(panel(), '.compare bdi').map((text) => text.replace(/[\u202C\u202D]/g, '')), ['+966 50 123 4567', '4567 123 50 966+'], 'Number')
  },
  async 'Removes the outlines when the result closes'() {
    panel().querySelector('.row').click()
    await until('no outlines', () => !outlines())
  },
  async 'Leaves the page as it was when the panel closes'() {
    await load('page', 'pages/site-bad.html')
    const before = page().documentElement.outerHTML
    await load('panel', '/extension/ui/panel.html?tab=1')
    await until('the check to end', () => state() === 'done')
    panel().querySelector('.row').click()
    await until('outlines', outlines)
    await load('panel', 'about:blank')
    await until('no outlines', () => !outlines())
    same(page().documentElement.outerHTML === before, true, 'Page unchanged')
  },
  async 'Says when the page has changed, and checks again'() {
    await openPanel('site-bad')
    await load('page', 'pages/site-good.html')
    await until('the changed message', () => state() === 'changed')
    panel().getElementById('again').click()
    await until('the new result', () => state() === 'done')
    same(heading(), 'No problems found', 'Heading')
  },
  async 'Asks for a click after moving to another website'() {
    $('page').dataset.blocked = 'yes'
    panel().getElementById('again').click()
    await until('the message', () => state() === 'access')
    same([panel().getElementById('again').hidden, panel().getElementById('report').hidden], [true, true], 'Buttons hidden')
  },
  async 'Checks again when the icon is clicked'() {
    delete $('page').dataset.blocked
    $('panel').contentWindow.postMessage('icon', location.origin)
    await until('the result', () => state() === 'done')
  },
  async 'Explains a page that Chrome protects'() {
    $('page').dataset.blocked = 'yes'
    await load('panel', '/extension/ui/panel.html?tab=1')
    await until('the message', () => state() === 'blocked')
    delete $('page').dataset.blocked
  },
  async 'Points to the Arabic version of an English page'() {
    await openPanel('english-good')
    same(heading(), 'No Arabic on this page', 'Heading')
    same(panel().querySelector('.summary p').textContent.startsWith('This website has an Arabic version'), true, 'Hint')
    same(panel().getElementById('report').hidden, true, 'No report')
  },
  async 'Opens the report, in the panel’s language'() {
    await openPanel('site-bad', 'ar')
    const asked = new Promise((done) => addEventListener('message', ({ data }) => data.open && done(data.open), { once: true }))
    panel().getElementById('report').click()
    await load('paper', await asked)
    await until('the report', () => paper().querySelector('.finding'))
    same(paper().documentElement.dir, 'rtl', 'Direction')
    same(paper().querySelectorAll('.finding').length, 8, 'Results')
    same(paper().querySelector('.facts').textContent.includes('/tests/pages/site-bad.html'), true, 'Address')
  },
  async 'Keeps the report after a reload'() {
    const loaded = new Promise((done) => $('paper').addEventListener('load', done, { once: true }))
    $('paper').contentWindow.location.reload()
    await loaded
    await until('the report', () => paper().querySelectorAll('.finding').length === 8)
    paper().getElementById('language').click()
    same(paper().querySelector('h1').textContent, 'Arabic display report', 'English report')
  },
  async 'Says so when a report is gone'() {
    await load('paper', 'about:blank')
    await load('paper', '/extension/ui/report.html#missing')
    await until('the message', () => paper().querySelector('h1')?.textContent === 'This report is no longer available' || paper().querySelector('h1')?.textContent === 'لم يعد هذا التقرير متاحًا')
  },
}

const failures = []
for (const [name, test] of Object.entries(tests)) {
  const line = document.createElement('li')
  try {
    await test()
    line.textContent = `Pass: ${name}`
  } catch (error) {
    failures.push(`${name}: ${error.message}`)
    line.className = 'fail'
    line.textContent = `Fail: ${name}. ${error.message}`
  }
  $('results').append(line)
}
const total = Object.keys(tests).length
$('summary').textContent = `${total - failures.length} of ${total} interface tests pass`
globalThis.testResult = { passed: total - failures.length, total, failures }
