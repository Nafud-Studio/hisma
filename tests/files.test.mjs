import { existsSync } from 'node:fs'
/** Checks the files themselves:  node --test tests/ */
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { line, mark, name as product } from '../extension/ui/name.js'
import { countOf, findingKeys, groups, ui, wordsFor } from '../extension/ui/strings.js'

const root = fileURLToPath(new URL('../extension/', import.meta.url))
const read = (path) => readFile(join(root, path), 'utf8')
const manifest = JSON.parse(await read('manifest.json'))
const files = (await readdir(root, { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && f.name !== '.DS_Store').map((f) => join(f.parentPath, f.name))
const code = files.filter((f) => /\.(js|html|css|json)$/.test(f))

const box = vm.createContext({})
vm.runInContext(await read('core/checker.js'), box)
const ids = [...box.ArabicChecker.CHECKS]

test('asks for three permissions and no websites', () => {
  assert.equal(manifest.manifest_version, 3)
  assert.deepEqual(manifest.permissions, ['activeTab', 'scripting', 'sidePanel'])
  for (const key of ['host_permissions', 'optional_permissions', 'optional_host_permissions', 'content_scripts', 'externally_connectable']) assert.equal(manifest[key], undefined, key)
})

test('every icon exists at its real size', async () => {
  for (const [size, path] of Object.entries({ ...manifest.icons, ...manifest.action.default_icon })) {
    const png = await readFile(join(root, path))
    assert.equal(png.toString('latin1', 1, 4), 'PNG')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [Number(size), Number(size)], path)
  }
})

test('every file that pages and code refer to exists', async () => {
  const paths = [manifest.background.service_worker, ...(await read('ui/bridge.js')).match(/(core|page)\/[\w-]+\.js/g)]
  for (const page of ['panel', 'report']) for (const [, path] of (await read(`ui/${page}.html`)).matchAll(/(?:src|href)="([^"]+)"/g)) paths.push(`ui/${path}`)
  for (const [, path] of (await read('ui/theme.css')).matchAll(/url\('\.\.\/([^']+)'\)/g)) paths.push(path)
  for (const path of paths) await readFile(join(root, path))
})

test('sends nothing anywhere and runs no outside code', async () => {
  for (const file of code) {
    const text = await readFile(file, 'utf8')
    assert.doesNotMatch(text, /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\beval\(|new Function|importScripts/, file)
    const addresses = (text.match(/https?:\/\/[^\s"'`)<>\\]+/g) ?? []).filter((url) => !/^https?:\/\/(www\.w3\.org\/2000\/svg|example\.com)/.test(url))
    assert.deepEqual(addresses, [], file)
  }
  assert.match(manifest.content_security_policy.extension_pages, /default-src 'none'.*connect-src 'none'/)
})

test('store name and description fit, in both languages', async () => {
  for (const lang of ['en', 'ar']) {
    const { name, description } = JSON.parse(await read(`_locales/${lang}/messages.json`))
    assert.ok(name.message.length <= 75)
    assert.ok(description.message.length <= 132, `${lang}: ${description.message.length}`)
  }
})

test('the name is spelled right: حسمى ends with ى, not ي', async () => {
  assert.equal(product.en, 'Hisma')
  assert.deepEqual([...product.ar].map((letter) => letter.codePointAt(0).toString(16)), ['62d', '633', '645', '649'])
  // The two guides may be left out of a public copy, so only the ones present are read.
  const docs = ['../README.md', '../CHROMEWEBSTORE.md', '../MAINTENANCE.md'].map((path) => join(root, path)).filter((path) => existsSync(path))
  for (const file of [...code, ...docs]) {
    const text = await readFile(file, 'utf8')
    assert.doesNotMatch(text, /حسم(?!ى)[\p{L}]?(?!\p{L})/u, `wrong spelling in ${file}`)
    assert.doesNotMatch(text, /\b(Hesma|Hisma[ah]|Hismaa)\b/i, `wrong spelling in ${file}`)
  }
})

test('the name is the same everywhere, and the old working names are gone', async () => {
  for (const lang of ['en', 'ar']) {
    const messages = JSON.parse(await read(`_locales/${lang}/messages.json`))
    assert.equal(messages.name.message, `${product[lang]}: ${line[lang]}`)
    assert.equal(messages.shortName.message, product[lang])
    assert.ok(messages.action.message.startsWith(product[lang]))
    assert.ok(product[lang].length <= 12, 'short names over 12 characters may be cut')
  }
  assert.match(mark, /^<svg /)
  for (const file of code) assert.doesNotMatch((await readFile(file, 'utf8')) + file.slice(root.length), /nafud|نفود|maymanah|ميمنة|arabic check\b|فاحص العربية/i, file)
})

test('every text exists in both languages', () => {
  for (const [key, text] of [...Object.entries(ui), ...groups.map((g) => [g.ids[0], g.name])]) {
    assert.ok(text.en?.trim() && text.ar?.trim(), key)
    if (key !== 'otherLanguage') assert.match(text.ar, /\p{Script=Arabic}/u, key)
  }
})

test('every check has words, a group and nothing left over', () => {
  for (const id of ids) {
    assert.equal(groups.filter((group) => group.ids.includes(id)).length, 1, id)
    for (const level of ['problem', 'check']) {
      if (!findingKeys.includes(id) && !findingKeys.includes(`${id}:${level}`)) continue
      for (const lang of ['en', 'ar']) {
        const text = wordsFor({ id, level, places: [{ font: 'Poppins' }] }, lang)
        for (const part of ['title', 'why', 'fix', 'code']) assert.ok(text[part]?.trim(), `${id} ${level} ${lang} ${part}`)
        assert.doesNotMatch(Object.values(text).join(), /\{(n|font)\}/)
      }
    }
  }
  for (const key of findingKeys) assert.ok(ids.includes(key.split(':')[0]), key)
  for (const id of groups.flatMap((group) => group.ids)) assert.ok(ids.includes(id), id)
})

test('counts in Arabic follow its plural forms', () => {
  assert.deepEqual([1, 2, 3, 10, 11, 99, 100].map((n) => countOf('problems', n, 'ar')), ['مشكلة واحدة', 'مشكلتان', '3 مشكلات', '10 مشكلات', '11 مشكلة', '99 مشكلة', '100 مشكلة'])
})

test('a click on the icon opens the panel for that tab, without waiting', async () => {
  const calls = []
  let click
  const chrome = {
    action: { onClicked: { addListener: (f) => (click = f) } },
    sidePanel: {
      setOptions: (options) => (calls.push(['setOptions', options]), Promise.resolve()),
      open: (options) => (calls.push(['open', options]), Promise.resolve()),
    },
    runtime: { sendMessage: (message) => (calls.push(['sendMessage', message]), Promise.reject(new Error('nobody is listening'))) },
  }
  vm.runInNewContext(await read('worker.js'), { chrome, console })
  const done = click({ id: 7 })
  assert.deepEqual(calls.map(([name]) => name), ['setOptions', 'open'], 'both happen inside the click')
  await done
  assert.equal(JSON.stringify(calls), JSON.stringify([
    ['setOptions', { tabId: 7, path: 'ui/panel.html?tab=7', enabled: true }],
    ['open', { tabId: 7 }],
    ['sendMessage', { type: 'icon-clicked', tabId: 7 }],
  ]))
})
