/**
 * Checks a page for Arabic problems. It only reads: nothing on the page is changed.
 *
 *   const { report, elements } = await ArabicChecker.check(document)
 *
 *   report     plain data, ready for JSON. It holds ids and measurements, never wording:
 *              the words for each id are in ui/strings.js
 *   elements   Map of a place's `ref` to its element, for highlighting
 *
 * Nothing here knows about the extension, so the same file can run on any website.
 *
 * Two levels, and what earns each one:
 *   problem   measured on the rendered page, and wrong for a reader
 *   check     measured too, but a designer may have meant it
 */
globalThis.ArabicChecker = (() => {
  /** What you can safely change. MAINTENANCE.md explains each one, under "The checks". */
  const SETTINGS = {
    /** Checks to turn off, by the names in CHECKS below. For example: ['lines-touch', 'text-small'] */
    off: [],
    /** Words that make a block something to read, not a label. Labels are captions, dates, badges and buttons. */
    readingWords: 12,
    /** Reading text under this many pixels is a problem. */
    tinyText: 10,
    /** Reading text under this many pixels is worth checking. A little under 12, so 12 never counts. */
    smallText: 11.75,
    /** Labels under this many pixels are a problem. Between this and smallText they are normal on most websites. */
    tinyLabels: 9.5,
    /** Unless small text adds up to this part of the page's Arabic. 0.25 is a quarter. */
    smallShare: 0.25,
    /** Space between Arabic letters, as a part of the letter size. In Safari, gaps show from about 0.08. */
    letterSpacing: 0.07,
    /** Words a sentence needs before its language is judged. */
    sentenceWords: 8,
    /** How far two lines of Arabic may overlap, as a part of the letter size. */
    lineOverlap: 0.25,
  }

  /** Every check, in the order results are shown. */
  const CHECKS = [
    'dir-page', 'order-number', 'order-address', 'arrow-side', 'text-cut', 'font-fallback', 'dir-section', 'order-text', 'align-left', 'text-small',
    'small-share', 'language-mismatch', 'lang-page', 'letter-spacing', 'lines-touch', 'spacing-side', 'lang-section', 'lang-english', 'untranslated', 'alternate-same',
  ]

  const LIMIT = { blocks: 6000, places: 50 }

  /** Blank font whose letters are five times wider than normal. See tools/make-probe-font.mjs */
  const PROBE_FONT = 'AAEAAAAKAIAAAwAgT1MvMlZkcnQAAACsAAAAYGNtYXAADyj+AAABDAAAAFhnbHlmAAAAAAAAAWQAAAACaGVhZF8WQOUAAAFoAAAANmhoZWEDIhLCAAABoAAAACRobXR4E4gAAAAAAcQAAAGAbG9jYQAAAAAAAANEAAABgG1heHAAwAABAAAExAAAACBuYW1lAkYWjAAABOQAAABWcG9zdAADAAAAAAU8AAAAIAAEE4gBkAAFAAACigJYAAAASwKKAlgAAAFeADIBLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABOQUZEAEAAQQbTAyD/OAAAAyAAyAAAAAEAAAAAAfQCvAAAACAAAQAAAAEAAwAKAAAADAAMAAAAAABMAAAAAAAAAAUAAABBAAAAWgAAAAEAAABhAAAAegAAABsAAAYhAAAGOgAAADUAAAZBAAAGSgAAAE8AAAZuAAAG0wAAAFkAAAAAAAEAAAABAAAHHoMlXw889QADA+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAIAAAAAAAAAAQAAAyD/OAAAE4gAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAETiAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAL8AAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAUAQgADAAEECQABABQAAAADAAEECQACABQAAAADAAEECQADABQAAAADAAEECQAEABQAAAADAAEECQAGABQAAABDAGgAZQBjAGsAUAByAG8AYgBlAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='
  const PROBE = 'CheckProbe'

  const ARABIC = /[\p{Script=Arabic}&&\p{L}]/gv
  const LATIN = /\p{Script=Latin}/gu
  const LETTER = /\p{L}/gu
  const LAST_LETTER = /\p{L}(?=\P{L}*$)/u
  const JOINED = /[\p{Script=Arabic}&&\p{L}]{2}/v

  /** Languages written in Arabic letters. A page in Persian or Urdu is not a mislabelled Arabic page. */
  const ARABIC_LANGS = new Set(
    'ar arb arz ary arq ars apc ajp acm afb ayl aeb fa pes prs ur ps pbt ckb sd ug ks pnb azb bal lrc mzn glk skr'.split(' '),
  )

  /** Device fonts that include Arabic. They may be missing here and present on the visitor's device. */
  const ARABIC_FONTS = new Set(
    ('arial,arial unicode ms,tahoma,times new roman,courier new,segoe ui,microsoft sans serif,dubai,sakkal majalla,' +
      'simplified arabic,traditional arabic,arabic typesetting,andalus,aldhabi,urdu typesetting,geeza pro,al bayan,' +
      'al nile,al tarikh,baghdad,beirut,damascus,decotype naskh,diwan kufi,diwan thuluth,farah,farisi,kufistandardgk,' +
      'mishafi,muna,nadeem,sana,sf arabic,sf arabic rounded,.sf arabic,waseem,droid arabic naskh,droid arabic kufi,' +
      'droid sans arabic,noto sans arabic,noto naskh arabic,noto kufi arabic,noto sans arabic ui,dejavu sans').split(','),
  )
  const SYSTEM_FONTS = new Set(['system-ui', '-apple-system', 'blinkmacsystemfont', 'ui-sans-serif', 'ui-serif', 'ui-rounded', 'ui-monospace'])
  const GENERIC_FONTS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'math', 'emoji', 'fangsong'])

  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA', 'SELECT', 'IFRAME', 'OBJECT', 'CANVAS', 'VIDEO', 'AUDIO', 'HEAD', 'MATH'])
  const CODE = 'code, pre, kbd, samp, address'

  const count = (text, pattern) => text.match(pattern)?.length ?? 0
  const words = (text) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length
  const tidy = (text) => text.replace(/[\s\uFFFC]+/g, ' ').trim()
  /** Small words that hold an English sentence together. Names, addresses and product titles have few. */
  const LINKING_WORDS = new Set(
    ('a an the and or but if so of in on at by for from with about into after before to as is are was were be been has have had ' +
      'do does did can could will would should may must not no we our us you your they their it its he she his her i my this that ' +
      'these those there here who which what when where how all any every each more most some other than then also only').split(' '),
  )
  /**
   * Is this English a sentence, not a name, an address, an email or a product? Sentences are mostly in
   * small letters and held together by linking words. Length alone says nothing: addresses can be long.
   */
  function isSentence(text) {
    const clean = text.replace(/\S+@\S+|(https?:\/\/|www\.)\S+|\p{N}+\s+(to|and|or)\s+\p{N}+/giu, ' ')
    const all = clean.match(/[A-Za-z][A-Za-z'’]*/g) ?? []
    const linking = new Set(all.map((word) => word.toLowerCase()).filter((word) => LINKING_WORDS.has(word)))
    const small = all.filter((word) => /^[a-z]/.test(word)).length
    return (small >= all.length / 2 && linking.size >= 2) || linking.size >= 4
  }
  /**
   * Arrows that always point right. Browsers turn › » ❯ around in Arabic text by themselves, so those are
   * right already, and ‹ ❮ end up pointing right. ▶ is left out: it means "play" and never turns.
   */
  const FIXED_ARROWS = '→⟶⇒⇨➔➙➛➜➝➞➟➠➡➢➣➤⮕'
  const TURNED_ARROWS = '‹❮'
  const LAST_ARROW = new RegExp(`([${FIXED_ARROWS}${TURNED_ARROWS}›❯])\\uFE0F?$`, 'u')
  /** Going back does point right in Arabic. */
  const BACKWARDS = /(^|[^\p{L}])(ال|لل)?(سابق|سابقة|رجوع|عودة|خلف|وراء|يمين|يمنى)(?!\p{L})|(^|[^\p{L}])(ارجع|عد|إلغاء)(?!\p{L})/u

  const COOKIES = /ملفات? (تعريف )?الارتباط|(ال)?كوكيز|\bcookies?\b/i

  const STREET =
    'street|st|road|rd|avenue|ave|court|ct|circuit|cct|drive|dr|lane|ln|place|pl|boulevard|blvd|highway|hwy|way|parade|' +
    'crescent|cres|terrace|close|square|grove|esplanade|quay|walk|mews'
  /** "48 Example Court", "21 to 23 Sample Circuit", "210 إلى 216 Example Street". */
  const ADDRESS = new RegExp(
    `(?<![\\p{L}\\p{N}/.,-])(\\d{1,5}[A-Za-z]?(?:/\\d{1,5}[A-Za-z]?)?)(?:\\s*(?:to|and|-|–|&|إلى|و|حتى)\\s*(\\d{1,5}[A-Za-z]?))?\\s+((?:[A-Za-z][\\w'’.]*\\s+){1,3}?(?:${STREET}))(?![\\p{L}\\p{N}])`,
    'dgiu',
  )
  const px = (value) => Number.parseFloat(value) || 0
  const primary = (lang) => (lang ?? '').trim().toLowerCase().split(/[-_]/)[0]
  const isArabicLang = (lang) => ARABIC_LANGS.has(primary(lang))
  const pause = () => globalThis.scheduler?.yield?.() ?? new Promise((done) => setTimeout(done))

  /** The element above this one as the reader sees it, through slots and open shadow roots. */
  const up = (node) => node.assignedSlot ?? node.parentElement ?? node.getRootNode().host ?? null

  async function check(doc = document) {
    const view = doc.defaultView
    const root = doc.documentElement

    await Promise.race([doc.fonts.ready, new Promise((done) => setTimeout(done, 3000))])

    /* ── Reading the page ─────────────────────────────────────────────────── */

    const styles = new Map()
    const css = (el) => {
      let style = styles.get(el)
      if (!style) styles.set(el, (style = view.getComputedStyle(el)))
      return style
    }

    const shown = new Map()
    function isShown(el) {
      let result = shown.get(el)
      if (result === undefined) {
        result = el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !isTucked(el)
        shown.set(el, result)
      }
      return result
    }
    /** Text kept for screen readers only: a box one pixel wide, or clipped to nothing. */
    function isTucked(el) {
      for (let node = el, i = 0; node && node !== doc.body && i < 4; node = up(node), i++) {
        const style = css(node)
        if (/inset\((50|100)%/.test(style.clipPath) || /^rect\((0|1)px,? (0|1)px,? (0|1)px,? (0|1)px\)$/.test(style.clip)) return true
        if (style.overflowX !== 'visible' && style.display !== 'inline') {
          const box = node.getBoundingClientRect()
          if (box.width <= 2 || box.height <= 2) return true
        }
      }
      return false
    }

    const scroller = doc.scrollingElement ?? root
    const spare = Math.max(0, scroller.scrollWidth - scroller.clientWidth)
    const isRtlPage = css(root).direction === 'rtl' || (doc.body && css(doc.body).direction === 'rtl')
    /** Pushed off the side of the page, as with text-indent: -9999px or a closed side menu. */
    function isOffPage(rect) {
      const left = rect.left + view.scrollX
      const right = rect.right + view.scrollX
      if (right < -1500) return true
      return isRtlPage ? right <= -spare || left >= scroller.clientWidth : right <= 0 || left >= scroller.clientWidth + spare
    }

    /**
     * A block is one run of text the browser lays out together: a paragraph, a button, a table cell.
     * `text` joins its text nodes, and `at` finds the node and offset behind any position in it.
     */
    const blocks = new Map()
    const limits = { frames: 0, hidden: 0, fonts: true, capped: false }
    const media = []

    function blockOf(el) {
      let node = el
      while (node && /^(inline|contents)$/.test(css(node).display)) node = up(node)
      return node ?? root
    }
    function record(el) {
      let block = blocks.get(el)
      if (!block) blocks.set(el, (block = { el, text: '', parts: [] }))
      return block
    }

    function read(container) {
      const walker = doc.createTreeWalker(container, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, (node) =>
        SKIP.has(node.nodeName.toUpperCase()) ? (node.nodeName === 'IFRAME' ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) : NodeFilter.FILTER_ACCEPT,
      )
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (blocks.size > LIMIT.blocks) {
          limits.capped = true
          return
        }
        if (node.nodeType === 3) {
          const parent = up(node)
          if (!parent || !node.data.trim()) {
            if (parent && node.data && blocks.has(blockOf(parent))) append(parent, node)
            continue
          }
          if (parent.closest('svg')) continue
          if (!isShown(parent)) {
            if (JOINED.test(node.data)) limits.hidden++
            continue
          }
          append(parent, node)
          continue
        }
        if (node.nodeName === 'IFRAME') {
          const box = node.getBoundingClientRect()
          if (box.width >= 200 && box.height >= 100 && isShown(node)) limits.frames++
          continue
        }
        if (node.shadowRoot) read(node.shadowRoot)
        if (node.nodeName === 'BR') mark(node, '\n')
        else if (/^(IMG|svg|INPUT|BUTTON|I)$/.test(node.nodeName)) {
          media.push(node)
          if (node.nodeName !== 'I') mark(node, '\uFFFC')
        } else if (css(node).display.startsWith('inline-')) mark(node, '\uFFFC')
      }
    }
    function append(parent, node) {
      const block = record(blockOf(parent))
      block.parts.push({ node, parent, start: block.text.length })
      block.text += node.data
    }
    /** Keeps a line break, or an icon in the middle of text, in the block's text. */
    function mark(node, sign) {
      const parent = up(node)
      const block = parent && blocks.get(blockOf(parent))
      if (block) block.text += sign
    }
    if (doc.body) read(doc.body)
    await pause()

    /* ── Measuring ────────────────────────────────────────────────────────── */

    const range = doc.createRange()
    function charRect(block, index) {
      const part = block.parts.findLast((p) => p.start <= index)
      const offset = index - (part?.start ?? 0)
      if (!part || offset >= part.node.length) return null
      range.setStart(part.node, offset)
      range.setEnd(part.node, offset + 1)
      // Safari can add an empty rectangle where the direction changes, so take the widest.
      let widest = null
      for (const rect of range.getClientRects()) if (rect.height > 0 && rect.width > (widest?.width ?? -1)) widest = rect
      return widest
    }
    const sameLine = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5 * Math.min(a.height, b.height)

    /** The block's lines as rendered, top to bottom. */
    function linesOf(block) {
      if (block.lines) return block.lines
      const lines = []
      for (const part of block.parts) {
        if (!part.node.data.trim()) continue
        range.selectNodeContents(part.node)
        for (const rect of range.getClientRects()) {
          if (rect.width < 1) continue
          const line = lines.find((l) => sameLine(l, rect))
          if (line) {
            line.left = Math.min(line.left, rect.left)
            line.right = Math.max(line.right, rect.right)
            line.top = Math.min(line.top, rect.top)
            line.bottom = Math.max(line.bottom, rect.bottom)
            line.height = line.bottom - line.top
          } else {
            lines.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, height: rect.height })
          }
        }
      }
      return (block.lines = lines.sort((a, b) => a.top - b.top))
    }

    const canvas = doc.createElement('canvas').getContext('2d')
    /** How far the letters themselves reach above and below the baseline, in pixels. */
    function inkOf(text, el) {
      const style = css(el)
      canvas.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const m = canvas.measureText(tidy(text))
      return { up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent, boxUp: m.fontBoundingBoxAscent, boxDown: m.fontBoundingBoxDescent }
    }

    const all = []
    for (const block of blocks.values()) {
      if (!block.parts.some((part) => part.node.data.trim())) continue
      const lines = linesOf(block)
      if (!lines.length || lines.every(isOffPage)) continue
      block.ar = count(block.text, ARABIC)
      block.la = count(block.text, LATIN)
      block.letters = count(block.text, LETTER)
      if (!block.letters && !/\d/.test(block.text)) continue
      block.words = words(block.text)
      block.share = block.letters ? block.ar / block.letters : 0
      block.dir = css(block.el).direction
      all.push(block)
      if (all.length % 400 === 0) await pause()
    }
    const arabic = all.filter((block) => block.ar >= 2)
    // The page is judged by its own text. A long cookie message must not speak for a page with few words.
    let cookieMessages = null
    const isOwn = (block) => !isInCookieMessage(block.el)
    const own = all.some(isOwn) ? all.filter(isOwn) : all
    const totalArabic = own.reduce((sum, block) => sum + block.ar, 0)
    const totalLatin = own.reduce((sum, block) => sum + block.la, 0)
    const totalLetters = own.reduce((sum, block) => sum + block.letters, 0)
    const mainlyArabic = totalArabic >= 40 && totalArabic / totalLetters >= 0.5
    const pageLang = root.getAttribute('lang')?.trim() ?? ''

    const langs = new Map()
    function langOf(el) {
      if (!el) return ''
      if (!langs.has(el)) langs.set(el, el.getAttribute('lang')?.trim() || langOf(up(el)))
      return langs.get(el)
    }

    /* ── Collecting results ───────────────────────────────────────────────── */

    const found = new Map()
    const elements = new Map()
    const refs = new Map()
    const numbers = new Map()
    const numberOf = (el) => numbers.get(el) ?? numbers.set(el, numbers.size + 1).get(el)
    function add(id, level, el, details = {}, data = {}) {
      if (SETTINGS.off.includes(id)) return
      const key = `${id}:${level}`
      let finding = found.get(key)
      if (!finding) found.set(key, (finding = { id, level, count: 0, data: {}, places: [], seen: new Set() }))
      Object.assign(finding.data, data)
      if (!el) return
      // Two numbers in one paragraph are two places, though they share an element.
      const place = details.at === undefined ? el : `${numberOf(el)}@${details.at}`
      if (finding.seen.has(place)) return
      finding.seen.add(place)
      finding.count++
      if (finding.places.length >= LIMIT.places) return
      if (!refs.has(place)) {
        refs.set(place, refs.size + 1)
        elements.set(refs.get(place), el)
      }
      const inCookies = isInCookieMessage(el) ? { cookies: true } : {}
      finding.places.push({ ...inCookies, ref: refs.get(place), text: sample(details.text ?? blocks.get(el)?.text ?? el.textContent), where: describe(el), ...details.more })
    }
    /**
     * Is this inside a message asking about cookies? Those often come from another service. All three must
     * be true: it floats over the page, it has a sentence about cookies, and it has something to choose.
     */
    function isInCookieMessage(el) {
      cookieMessages ??= findCookieMessages()
      for (let node = el; node; node = up(node)) if (cookieMessages.has(node)) return true
      return false
    }
    function findCookieMessages() {
      const messages = new Set()
      for (const block of all) {
        if (block.words < 6 || !COOKIES.test(block.text)) continue
        // Only the nearest floating box: a fixed header can hold the message and much else.
        let box = block.el
        while (box && box !== doc.body && box !== root && !isFloating(box)) box = up(box)
        if (!box || box === doc.body || box === root) continue
        if (box.textContent.length <= 6000 && box.querySelector('button, a, input, [role="button"]')) messages.add(box)
      }
      return messages
    }
    function isFloating(el) {
      return /^(fixed|sticky)$/.test(css(el).position) || el.localName === 'dialog' || /^(alert)?dialog$/.test(el.getAttribute('role') ?? '')
    }
    const sample = (text) => {
      const clean = tidy(text ?? '')
      return clean.length > 90 ? `${clean.slice(0, 88).trimEnd()}…` : clean
    }
    /** A short address for developers, such as  main > p.intro  */
    function describe(el) {
      const name = (node) => {
        const id = node.id && /^[\w-]{1,30}$/.test(node.id) ? `#${node.id}` : ''
        const classes = id ? '' : [...node.classList].filter((c) => /^[\w-]{1,24}$/.test(c)).slice(0, 2).map((c) => `.${c}`).join('')
        return node.localName + id + classes
      }
      const path = [name(el)]
      for (let node = up(el); node && node !== doc.body && node !== root && path.length < 3; node = up(node)) {
        path.unshift(name(node))
        if (node.id) break
      }
      return path.join(' > ')
    }

    /** What an element looks like in the page's code: itself and the two around it. */
    const looks = new Map()
    function lookOf(el) {
      if (!looks.has(el)) looks.set(el, [el, up(el), up(el) && up(up(el))].map((node) => (node ? `${node.localName}.${node.getAttribute('class') ?? ''}` : '')).join('>'))
      return looks.get(el)
    }
    /**
     * Text must be long enough to judge, but a list must not be reported at random, the long lines and not
     * the short ones. So once one block is certain, the blocks built the same way come with it.
     */
    function withSameLook(candidates, isLongEnough) {
      const certain = new Set(candidates.filter(isLongEnough).map((block) => lookOf(block.el)))
      return candidates.filter((block) => certain.has(lookOf(block.el)))
    }

    /* ── 1. Language of the page and its sections ─────────────────────────── */

    const unlabelled = arabic.filter((block) => !isArabicLang(langOf(block.el)))
    const unlabelledLetters = unlabelled.filter(isOwn).reduce((sum, block) => sum + block.ar, 0)
    if (mainlyArabic && !isArabicLang(pageLang) && unlabelledLetters / totalArabic >= 0.5) {
      add('lang-page', 'problem', null, {}, { lang: pageLang })
    } else {
      // Point at the whole section, not at each paragraph inside it.
      const totals = new Map()
      for (const block of all) {
        for (let el = block.el; el; el = up(el)) {
          const sum = totals.get(el) ?? { ar: 0, letters: 0 }
          sum.ar += block.ar
          sum.letters += block.letters
          totals.set(el, sum)
        }
      }
      // Long enough to be a sentence, not the Arabic name of a person, a shop or a street.
      for (const block of withSameLook(unlabelled.filter((b) => b.share >= 0.8), (b) => b.words >= SETTINGS.sentenceWords)) {
        let el = block.el
        for (let above = up(el); above && above !== doc.body && above !== root; above = up(el)) {
          const sum = totals.get(above)
          if (!sum || sum.ar / sum.letters < 0.8 || langOf(above) !== langOf(el)) break
          el = above
        }
        add('lang-section', 'check', el, {}, { lang: langOf(el) })
      }
    }

    if (primary(pageLang) === 'ar' && totalLatin >= 200 && totalArabic / totalLetters <= 0.1) {
      add('language-mismatch', 'problem', null, {}, { lang: pageLang })
    } else if (primary(pageLang) === 'ar' && mainlyArabic) {
      const sentences = all.filter(
        (block) =>
          block.la / block.letters >= 0.95 && block.words >= 3 && isArabicLang(langOf(block.el)) && isSentence(block.text) &&
          !block.el.closest(CODE) && !/©|\bcopyright\b|all rights reserved/i.test(block.text),
      )
      // Someone who set this text apart knows it is English: it isn't waiting for a translation.
      const isLong = (block) => block.words >= SETTINGS.sentenceWords
      for (const block of withSameLook(sentences.filter((b) => !isSetApart(b)), isLong)) add('untranslated', 'check', block.el)
      for (const block of withSameLook(sentences.filter(isSetApart), isLong)) add('lang-english', 'check', block.el)
    }

    function isSetApart(block) {
      return block.parts.every(({ node, parent }) => {
        if (!node.data.trim()) return true
        const el = parent.closest('bdi, bdo, [dir]')
        return Boolean(el) && el !== root && el !== doc.body && (el.localName === 'bdi' || /^(ltr|auto)$/i.test(el.dir))
      })
    }

    const alternates = [...doc.querySelectorAll('link[rel~="alternate"][hreflang][href]')]
    const addressOf = (lang) => alternates.find((link) => primary(link.hreflang) === lang)?.href.split('#')[0]
    if (addressOf('ar') && addressOf('ar') === addressOf('en')) add('alternate-same', 'check', null, {}, { href: addressOf('ar') })

    /* ── 2. Direction ─────────────────────────────────────────────────────── */

    /** Arabic text laid out left to right, unless the browser or an inner element sorts it out. */
    const leftToRight = arabic.filter(
      (block) =>
        block.dir === 'ltr' && block.share >= 0.6 && css(block.el).unicodeBidi !== 'plaintext' &&
        block.parts.some((part) => JOINED.test(part.node.data) && css(part.parent).direction === 'ltr'),
    )
    const wrongDirection = new Set()
    const leftToRightLetters = leftToRight.filter(isOwn).reduce((sum, block) => sum + block.ar, 0)
    if (mainlyArabic && css(root).direction === 'ltr' && leftToRightLetters / totalArabic >= 0.5) {
      add('dir-page', 'problem', null, {}, { dir: root.getAttribute('dir') ?? '' })
      for (const block of leftToRight) wrongDirection.add(block)
    } else {
      const onTheLeft = leftToRight.filter((b) => b.words >= 2 && /^(start|left|justify|-webkit-auto|-webkit-left)$/.test(css(b.el).textAlign))
      for (const block of withSameLook(onTheLeft, (b) => b.words >= 4 && linesOf(b).length >= 2)) {
        add('dir-section', 'problem', block.el)
        wrongDirection.add(block)
      }
    }
    await pause()

    /* ── 3. Letter-spacing ────────────────────────────────────────────────── */

    for (const block of arabic) {
      for (const { node, parent } of block.parts) {
        if (!JOINED.test(node.data)) continue
        const style = css(parent)
        const spacing = px(style.letterSpacing)
        const size = px(style.fontSize)
        // Chrome ignores this in joined words and Safari doesn't, so the break can't be measured here. In
        // Safari, gaps open from about 0.08 of the letter size, depending on the font.
        if (spacing / size < SETTINGS.letterSpacing) continue
        add('letter-spacing', 'check', parent, { text: node.data, more: { spacing: round(spacing) } })
      }
    }

    /* ── 4. Fonts without Arabic letters ──────────────────────────────────── */

    await checkFonts()
    async function checkFonts() {
      const groups = new Map()
      for (const block of arabic) {
        for (const { node, parent } of block.parts) {
          if (!JOINED.test(node.data) || parent.closest('code, pre, kbd, samp')) continue
          const style = css(parent)
          const key = `${style.fontStyle} ${style.fontWeight} 100px |${style.fontFamily}`
          const group = groups.get(key) ?? { letters: new Set(), total: 0, places: new Map(), family: style.fontFamily }
          for (const letter of node.data.match(/[\u0621-\u063A\u0641-\u064A]/g) ?? []) {
            group.total++
            if (group.letters.size < 14) group.letters.add(letter)
          }
          group.places.set(parent, node.data)
          groups.set(key, group)
        }
      }
      if (!groups.size) return

      let probe
      try {
        probe = new view.FontFace(PROBE, Uint8Array.from(atob(PROBE_FONT), (c) => c.charCodeAt(0)).buffer)
        await probe.load()
        doc.fonts.add(probe)
        canvas.font = `100px ${PROBE}`
        if (canvas.measureText('ب').width < 480) throw new Error('not measurable')
      } catch {
        limits.fonts = false
        if (probe) doc.fonts.delete(probe)
        return
      }
      const isMissing = (letter) => canvas.measureText(letter).width >= 480

      const affected = []
      for (const [key, group] of groups) {
        if (group.total < 10 || !group.letters.size) continue
        const families = splitFamilies(group.family)
        const named = families.filter((name) => !GENERIC_FONTS.has(name.toLowerCase()) && !SYSTEM_FONTS.has(name.toLowerCase()))
        if (!named.length || families.some((name) => SYSTEM_FONTS.has(name.toLowerCase()) || ARABIC_FONTS.has(name.toLowerCase()))) continue
        const prefix = key.slice(0, key.indexOf('|'))
        canvas.font = `${prefix}${named.map((name) => JSON.stringify(name)).join(', ')}, ${PROBE}`
        if (!canvas.font.includes(PROBE)) continue
        const missing = [...group.letters].filter(isMissing).length
        if (missing / group.letters.size < 0.6) continue

        const faces = [...doc.fonts].filter((face) => splitFamilies(face.family)[0]?.toLowerCase() === named[0].toLowerCase())
        let reason = 'no-arabic'
        if (faces.length) {
          if (faces.every((face) => face.status === 'error')) reason = 'not-loaded'
        } else {
          canvas.font = `${prefix}${JSON.stringify(named[0])}, ${PROBE}`
          if (isMissing('n')) reason = 'not-loaded'
        }
        affected.push({ ...group, font: named[0], reason, web: faces.length > 0 })
      }
      doc.fonts.delete(probe)

      const share = affected.reduce((sum, group) => sum + group.total, 0) / totalArabic
      for (const group of affected) {
        const certain = mainlyArabic && share >= 0.5 && group.web && group.reason === 'no-arabic'
        for (const [el, text] of group.places) {
          add('font-fallback', certain ? 'problem' : 'check', el, { text, more: { font: group.font, reason: group.reason } })
        }
      }
    }
    await pause()

    /* ── 5. Arabic aligned to the left ────────────────────────────────────── */

    const alignedLeft = arabic.filter((block) => {
      if (block.dir !== 'rtl' || block.share < 0.6 || !/^(left|-webkit-left)$/.test(css(block.el).textAlign)) return false
      // It must show: more than one line, or a clear gap on the right.
      const lines = linesOf(block)
      if (lines.length >= 2) return true
      const box = block.el.getBoundingClientRect()
      const inner = box.right - px(css(block.el).paddingRight) - px(css(block.el).borderRightWidth)
      const slack = inner - lines[0].right
      return slack >= 24 && slack >= 0.15 * box.width
    })
    const paragraphs = new Set(withSameLook(alignedLeft, (block) => linesOf(block).length >= 2 && block.words >= 10))
    for (const block of paragraphs) add('align-left', 'problem', block.el)
    for (const block of withSameLook(alignedLeft, (b) => b.words >= 4)) if (!paragraphs.has(block)) add('align-left', 'check', block.el)

    /* ── 6. Spacing left on the wrong side ────────────────────────────────── */

    for (const el of new Set(media)) {
      if (el.nodeName === 'BUTTON' || !el.parentElement || css(el.parentElement).direction !== 'rtl' || !isShown(el)) continue
      const box = el.getBoundingClientRect()
      if (box.width < 6 || box.width > 64 || box.height > 64) continue
      const [before, after] = [beside(el, 'previousSibling'), beside(el, 'nextSibling')]
      if (after && !before && isInsideOut(el, after)) add('spacing-side', 'check', el.parentElement, { more: { side: 'icon' } })
      else if (before && !after && isInsideOut(before, el)) add('spacing-side', 'check', el.parentElement, { more: { side: 'icon' } })
    }
    /** The nearest sibling that shows something. */
    function beside(el, step) {
      for (let node = el[step]; node; node = node[step]) {
        if (node.nodeType === 3 && node.data.trim()) return node
        if (node.nodeType === 1 && isShown(node) && node.getBoundingClientRect().width > 0) return node
      }
      return null
    }
    /** Right to left, `first` sits to the right of `second`. They touch, and the gap is on the outside. */
    function isInsideOut(first, second) {
      const label = first.nodeType === 1 && media.includes(first) ? second : first
      if (!JOINED.test(label.textContent)) return false
      const boxOf = (node) => {
        if (node.nodeType === 1) return node.getBoundingClientRect()
        range.selectNodeContents(node)
        return range.getBoundingClientRect()
      }
      const [a, b] = [boxOf(first), boxOf(second)]
      if (!sameLine(a, b) || a.left < b.left || Math.abs(a.left - b.right) >= 2) return false
      // Only the icon's own margin counts: the label's may be there for something else beside it.
      const style = css(label === second ? first : second)
      const [left, right] = [px(style.marginLeft), px(style.marginRight)]
      return label === second ? right >= 4 && Math.abs(left) < 2 : left >= 4 && Math.abs(right) < 2
    }
    for (const block of arabic) {
      if (block.dir !== 'rtl') continue
      const list = block.el.closest('ul, ol')
      if (list && css(block.el).display === 'list-item' && css(list).direction === 'rtl') {
        const style = css(list)
        const marked = css(block.el).listStyleType !== 'none' && css(block.el).listStylePosition === 'outside'
        if (marked && px(style.paddingLeft) >= 16 && px(style.paddingRight) < 2 && px(style.marginRight) < 8 && px(css(block.el).marginRight) < 8) {
          add('spacing-side', 'check', list, { more: { side: 'list' } })
        }
      }
      const quote = block.el.closest('blockquote')
      if (quote && css(quote).direction === 'rtl') {
        const style = css(quote)
        if (px(style.borderLeftWidth) >= 2 && px(style.borderRightWidth) === 0 && px(style.borderTopWidth) === 0) {
          add('spacing-side', 'check', quote, { more: { side: 'quote' } })
        }
      }
    }
    await pause()

    /* ── 7. Numbers, symbols and punctuation in the wrong order ───────────── */

    const misplaced = []
    for (const block of all) {
      checkNumbers(block)
      if (!wrongDirection.has(block)) checkPunctuation(block)
    }
    reportPunctuation()
    checkAddresses()
    checkArrows()

    function checkNumbers(block) {
      for (const match of block.text.matchAll(/(?<![\p{L}\p{N}])\+?\(?\p{Nd}{1,15}\)?(?:[ \u00A0.\-]\(?\p{Nd}{2,9}\)?){0,5}(?!\p{N})/gu)) {
        const written = match[0]
        const digits = written.match(/\p{Nd}/gu)
        const plain = digits.map((d) => (d > '9' ? String((d.codePointAt(0) - (d >= '۰' ? 0x6f0 : 0x660))) : d)).join('')
        if (plain.length < 9 || plain.length > 15 || !looksLikePhone(written, plain)) continue
        if (/\p{Nd}{1,2}[-.]\p{Nd}{1,2}[-.]\p{Nd}{4}|\p{Nd}{4}[-.]\p{Nd}{1,2}[-.]\p{Nd}{1,2}/u.test(written)) continue

        const glyphs = []
        for (let i = 0; i < written.length; i++) {
          const rect = charRect(block, match.index + i)
          if (rect && written[i].trim()) glyphs.push({ char: written[i], rect, index: i })
          else if (rect && rect.width > 0) glyphs.push({ char: ' ', rect, index: i })
        }
        const solid = glyphs.filter((glyph) => glyph.char !== ' ')
        if (solid.length < 9 || !solid.every((glyph) => sameLine(glyph.rect, solid[0].rect))) continue
        const firstDigit = solid.find((glyph) => /\p{Nd}/u.test(glyph.char))
        const last = solid.findLast((glyph) => /\p{Nd}/u.test(glyph.char))
        const reversed = /\p{Nd}\P{Nd}+\p{Nd}/u.test(written) && firstDigit.rect.left > last.rect.left + 1
        const plusAside = written.startsWith('+') && solid[0].rect.left > firstDigit.rect.left + 1
        if (!reversed && !plusAside) continue
        const appears = glyphs.sort((a, b) => a.rect.left - b.rect.left).map((glyph) => glyph.char).join('').trim()
        const arabicDigits = digits[0] > '9'
        add('order-number', arabicDigits && !plusAside ? 'check' : 'problem', innermost(block, match.index), { at: match.index, text: written, more: { written: written.trim(), appears } })
      }
    }
    function looksLikePhone(written, plain) {
      return /^(\+|00)/.test(written) || /^\+|^00/.test(plain) || /^\(?0/.test(plain) || /^966/.test(plain) || /^920\d{6}$/.test(plain) || /^800\d{7}$/.test(plain)
    }
    function innermost(block, index) {
      return block.parts.findLast((part) => part.start <= index)?.parent ?? block.el
    }

    function checkPunctuation(block) {
      let start = 0
      for (const line of block.text.split('\n')) {
        const from = start
        start += line.length + 1
        const letters = count(line, LETTER)
        if (!letters) continue
        if (block.dir === 'rtl') checkSymbols(block, line, from)
        const text = line.trimEnd()
        if (words(line) < 2 || !/[.!:…]$/.test(text) || /\uFFFC/.test(text)) continue
        const reading = count(line, ARABIC) / letters >= 0.6 ? 'rtl' : count(line, LATIN) / letters >= 0.9 ? 'ltr' : null
        if (!reading || reading === block.dir) continue
        const letter = text.search(LAST_LETTER)
        const [sign, before] = [charRect(block, from + text.length - 1), charRect(block, from + letter)]
        if (!sign || !before || !sameLine(sign, before)) continue
        const isWrong = reading === 'rtl' ? sign.left > before.left + 1 : sign.left < before.left - 1
        if (!isWrong) continue
        misplaced.push({ el: block.el, line, sign: text.at(-1), words: words(line), reading })
      }
    }
    function reportPunctuation() {
      const sentences = new Set(withSameLook(misplaced, (m) => m.words >= (m.reading === 'ltr' ? 6 : 3)))
      for (const { el, line, sign } of sentences) add('order-text', 'problem', el, { text: line, more: { sign } })
      for (const found of withSameLook(misplaced, (m) => m.words >= 3)) {
        if (!sentences.has(found)) add('order-text', 'check', found.el, { text: found.line, more: { sign: found.sign } })
      }
    }
    /** A number that belongs before an English street name, shown after it. */
    function checkAddresses() {
      const alone = []
      for (const block of all) {
        if (block.dir !== 'rtl' || block.la < 4) continue
        if (block.la / block.letters >= 0.95) {
          // The whole line is English. Its first number must be on the left.
          const start = block.text.search(/\S/)
          const first = block.text.slice(start).match(/^\d[\d/]*[A-Za-z]?(?=[\s–-])/)
          const letter = first ? block.text.slice(start + first[0].length).search(/\p{L}{2}/u) : -1
          if (letter < 0) continue
          const [digit, next] = [charRect(block, start), charRect(block, start + first[0].length + letter)]
          if (!digit || !next || !sameLine(digit, next) || digit.left <= next.left + 1) continue
          alone.push({ el: block.el, block, start })
          continue
        }
        for (const match of block.text.matchAll(ADDRESS)) {
          const street = charRect(block, match.index + match[0].length - match[3].length)
          // Either number of "210 إلى 216" counts: a line can end between them.
          const numbersAt = [match.indices[1], match.indices[2]].filter(Boolean).map(([at]) => charRect(block, at))
          if (!street || !numbersAt.some((digit) => digit && sameLine(street, digit) && digit.left > street.left + 1)) continue
          // A few words before it, from the same sentence, so people can find it.
          const before = block.text.slice(Math.max(0, match.index - 24), match.index).replace(/^.*[.،؛:(]/su, '').replace(/^\S*\s/u, (word) => (match.index > 24 ? '' : word))
          add('order-address', 'check', innermost(block, match.index), { at: match.index, text: before + match[0] })
        }
      }
      for (const { el, block } of withSameLook(alone, ({ block: b }) => new RegExp(ADDRESS).test(b.text))) {
        add('order-address', 'problem', el, { text: block.text, more: asShown(block) })
      }
    }
    /** One short line as it is written and as it appears, for showing side by side. */
    function asShown(block) {
      const written = block.text.trim()
      const start = block.text.indexOf(written)
      if (written.length > 70 || /\n/.test(written)) return {}
      const glyphs = [...written].map((char, i) => ({ char: char.trim() ? char : ' ', rect: charRect(block, start + i) })).filter((g) => g.rect)
      if (glyphs.length < written.length - 1 || !glyphs.every((g) => sameLine(g.rect, glyphs[0].rect))) return {}
      return { written, appears: glyphs.sort((a, b) => a.rect.left - b.rect.left).map((g) => g.char).join('').trim() }
    }

    /** An arrow at the end of an Arabic link or button, pointing back at its own text. */
    function checkArrows() {
      const links = new Set()
      for (const block of arabic) {
        for (const { node, parent } of block.parts) {
          const link = JOINED.test(node.data) && parent.closest('a[href], button, summary, [role="button"], [role="link"]')
          if (link) links.add(link)
        }
      }
      for (const link of links) {
        if (css(link).direction !== 'rtl' || /reverse/.test(css(link).flexDirection)) continue
        const nodes = []
        const walker = doc.createTreeWalker(link, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.data.trim() && isShown(up(node))) nodes.push(node)
        const text = tidy(nodes.map((node) => node.data).join(' '))
        if (BACKWARDS.test(text)) continue

        const last = nodes.at(-1)
        const arrow = last.data.trimEnd().match(LAST_ARROW)
        if (arrow) {
          if (!pointsRight(arrow[1], css(up(last)).direction) || isFlipped(up(last), link)) continue
          const label = nodes.findLast((node) => JOINED.test(node.data))
          const [sign, letter] = [rectIn(last, arrow.index), rectIn(label, label.data.search(JOINED))]
          // At the far left, after the text. On the right it would point away from it.
          if (sign && letter && sameLine(sign, letter) && sign.left < letter.left) add('arrow-side', 'problem', link, { text })
          continue
        }
        for (const el of [link, link.lastElementChild]) {
          if (!el || !isShown(el)) continue
          const style = view.getComputedStyle(el, '::after')
          const drawn = style.content.match(/^"([^"]*)"/)?.[1].trim().match(LAST_ARROW)
          if (!drawn || style.position === 'absolute' || style.display === 'none') continue
          if (pointsRight(drawn[1], style.direction) && !turns(style) && !isFlipped(el, link)) add('arrow-side', 'problem', link, { text: `${text} ${drawn[1]}` })
        }
      }
    }
    function pointsRight(arrow, direction) {
      return FIXED_ARROWS.includes(arrow) || (direction === 'rtl' ? TURNED_ARROWS.includes(arrow) : /[›❯]/.test(arrow))
    }
    /** Already turned around by the website's own styles. */
    function isFlipped(el, top) {
      for (let node = el; node; node = up(node)) {
        if (turns(css(node))) return true
        if (node === top) return false
      }
      return false
    }
    function turns(style) {
      const matrix = style.transform.match(/^matrix(?:3d)?\((-?[\d.e-]+)/)
      return (matrix && Number(matrix[1]) < -0.5) || /^-/.test(style.scale) || /^-?(1[3-9]\d|2[0-2]\d)(\.\d+)?deg/.test(style.rotate)
    }
    function rectIn(node, offset) {
      range.setStart(node, offset)
      range.setEnd(node, offset + 1)
      return [...range.getClientRects()].reduce((best, rect) => (rect.width > (best?.width ?? 0) ? rect : best), null)
    }
    function checkSymbols(block, line, from) {
      for (const match of line.matchAll(/(?<![\w+#])[A-Za-z]\w*([+#]{1,2})(?![\w+#])/g)) {
        const end = from + match.index + match[0].length
        const [letter, sign] = [charRect(block, end - match[1].length - 1), charRect(block, end - 1)]
        if (letter && sign && sameLine(letter, sign) && sign.left < letter.left - 1) {
          add('order-text', 'check', innermost(block, from + match.index), { text: line, more: { sign: match[0] } })
        }
      }
    }
    await pause()

    /* ── 8. Arabic cut off, or lines that touch ───────────────────────────── */

    for (const block of arabic) {
      const lines = linesOf(block)
      const part = block.parts.find((p) => JOINED.test(p.node.data))
      if (!part) continue
      const size = px(css(part.parent).fontSize)
      checkCut(block, lines, part.parent, size)
      if (lines.length >= 2 && block.share >= 0.6) {
        if (lines.slice(1, 4).some((line, i) => overlap(lines[i], line) >= size * SETTINGS.lineOverlap)) add('lines-touch', 'check', block.el)
        /** How far the letters of one line could reach into the next. The tallest and the deepest letter are
         *  seldom one above the other, so a slight overlap means nothing. */
        function overlap(line, next) {
          const pitch = next.top - line.top
          if (pitch <= 0 || pitch >= size * 1.3) return 0
          return inkOf(textOnLine(block, line), part.parent).down + inkOf(textOnLine(block, next), part.parent).up - pitch
        }
      }
    }

    function checkCut(block, lines, textEl, size) {
      let clip = null
      for (let el = block.el, i = 0; el && el !== doc.body && el !== root && i < 4; el = up(el), i++) {
        if (/^(auto|scroll)$/.test(css(el).overflowY) || /^(auto|scroll)$/.test(css(el).overflowX)) return
        if (/^(hidden|clip)$/.test(css(el).overflowY)) {
          clip = el
          break
        }
      }
      if (!clip) return
      const style = css(clip)
      // Shortened, faded or moving on purpose.
      if (style.maxHeight !== 'none' || style.webkitLineClamp !== 'none' || style.maskImage !== 'none') return
      if (css(block.el).webkitLineClamp !== 'none' || css(block.el).textOverflow === 'ellipsis' || style.textOverflow === 'ellipsis') return
      for (let el = block.el; el && el !== up(clip); el = up(el)) if (el.getAnimations().length) return

      const outer = clip.getBoundingClientRect()
      const box = {
        top: outer.top + px(style.borderTopWidth),
        bottom: outer.bottom - px(style.borderBottomWidth),
        left: outer.left + px(style.borderLeftWidth),
        right: outer.right - px(style.borderRightWidth),
      }
      if (box.bottom - box.top < size * 0.6) return
      const limit = Math.max(1.5, size * 0.05)
      const baseline = (line, ink) => line.top + (line.height - ink.boxUp - ink.boxDown) / 2 + ink.boxUp

      const first = lines[0]
      const last = lines.at(-1)
      const lastInk = inkOf(textOnLine(block, last), textEl)
      const lastBase = baseline(last, lastInk)
      const firstInk = lines.length === 1 ? lastInk : inkOf(textOnLine(block, first), textEl)
      const firstBase = baseline(first, firstInk)
      const below = lastBase <= box.bottom + 1 && lastBase > box.top && lastBase + lastInk.down - box.bottom >= limit
      const above = firstBase >= box.top && firstBase <= box.bottom && box.top - (firstBase - firstInk.up) >= limit
      if (below || above) {
        add('text-cut', 'problem', block.el, { more: { kind: below ? 'below' : 'above' } })
        return
      }
      if (clip !== block.el && clip !== up(block.el)) return
      if (lines.length >= 2 && firstBase < box.bottom && lastBase > box.bottom + 2) {
        add('text-cut', 'check', block.el, { more: { kind: 'lines' } })
      } else if (lines.length === 1 && clip === block.el && css(block.el).whiteSpace.startsWith('nowrap') && firstBase < box.bottom) {
        if (box.left - first.left > 3 || first.right - box.right > 3) add('text-cut', 'check', block.el, { more: { kind: 'side' } })
      }
    }
    /** The words on one rendered line. Long blocks are read only near the start and the end. */
    function textOnLine(block, line) {
      let text = ''
      for (let i = 0; i < block.text.length; i++) {
        if (i === 400 && block.text.length > 800) i = block.text.length - 400
        const rect = charRect(block, i)
        if (rect ? sameLine(rect, line) : text) text += block.text[i]
      }
      return text.trim() ? text : block.text
    }

    /* ── 9. Text too small ────────────────────────────────────────────────── */

    /** Every piece of Arabic with its size. One line can hold two, such as a product name and its details. */
    const pieces = arabic.flatMap((block) =>
      block.parts
        .map((part) => ({ el: part.parent, block, text: part.node.data, ar: count(part.node.data, ARABIC), size: px(css(part.parent).fontSize) }))
        .filter((piece) => piece.ar >= 2 && piece.size > 0 && !piece.el.closest('sup, sub')),
    )
    /** The size most of a block's Arabic is in. */
    const sizes = new Map()
    for (const { block, size, ar } of pieces) {
      const bySize = sizes.get(block) ?? sizes.set(block, new Map()).get(block)
      bySize.set(size, (bySize.get(size) ?? 0) + ar)
    }
    const sizeOf = (block) => [...(sizes.get(block) ?? [[Infinity, 0]])].reduce((best, next) => (next[1] > best[1] ? next : best))[0]

    const small = arabic.filter((block) => block.share >= 0.5 && sizeOf(block) < SETTINGS.smallText)
    const isLabel = (el) => Boolean(el.closest('figcaption, caption, footer, nav, button, time, small, label, [role="button"]'))
    const addSmall = (id, level, el, size, text) => add(id, level, el, { text, more: { size: round(size) } })
    const reading = new Set(withSameLook(small.filter((b) => !isLabel(b.el)), (b) => b.words >= SETTINGS.readingWords))
    const labels = small.filter((block) => !reading.has(block))
    const tiny = [
      ...[...reading].filter((b) => sizeOf(b) < SETTINGS.tinyText),
      ...withSameLook(labels.filter((b) => sizeOf(b) < SETTINGS.tinyLabels), (b) => b.ar >= 12 && b.words >= 3),
    ]
    for (const block of tiny) addSmall('text-small', 'problem', block.el, sizeOf(block))

    // Legal lines at the bottom are small everywhere, and so are cookie messages.
    const smallPieces = pieces.filter((piece) => piece.size < SETTINGS.smallText && isOwn(piece.block) && !piece.el.closest('footer'))
    const share = smallPieces.reduce((sum, piece) => sum + piece.ar, 0) / totalArabic
    if (share >= SETTINGS.smallShare) {
      // One result for the whole page, rather than one for paragraphs and another for labels.
      for (const { el, block, size, text } of smallPieces) if (!tiny.includes(block)) addSmall('small-share', 'check', el, size, text)
      const finding = found.get('small-share:check')
      if (finding) finding.data.share = Math.round(share * 100)
    } else {
      for (const block of reading) if (!tiny.includes(block)) addSmall('text-small', 'check', block.el, sizeOf(block))
    }

    /* ── Report ───────────────────────────────────────────────────────────── */

    const order = (finding) => (finding.level === 'problem' ? 0 : 100) + CHECKS.indexOf(finding.id)
    const findings = [...found.values()]
      .sort((a, b) => order(a) - order(b))
      .map(({ seen, ...finding }) => finding)

    return {
      elements,
      report: {
        url: doc.location.href,
        title: tidy(doc.title),
        checkedAt: new Date().toISOString(),
        page: {
          lang: pageLang,
          dir: css(root).direction,
          language: totalArabic < 2 ? 'other' : mainlyArabic ? 'arabic' : totalArabic / totalLetters >= 0.15 ? 'mixed' : 'other',
          arabicLetters: totalArabic,
          arabicVersion: !mainlyArabic && hasArabicVersion(),
        },
        /** The checks that ran, so one that is turned off is never shown as passed. */
        checks: CHECKS.filter((id) => !SETTINGS.off.includes(id)),
        findings,
        limits,
      },
    }

    function hasArabicVersion() {
      const here = doc.location.href.split('#')[0]
      const declared = addressOf('ar')
      if (declared && declared !== here) return true
      return [...doc.querySelectorAll('a, button')].some((el) => /^(ال)?عربي(ة)?$|^arabic$|^ar$|^ع$/i.test(tidy(el.textContent)))
    }
  }

  const round = (value) => Math.round(value * 10) / 10

  function splitFamilies(list) {
    return (list.match(/"[^"]*"|'[^']*'|[^,]+/g) ?? []).map((name) => name.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
  }

  return { check, CHECKS }
})()
