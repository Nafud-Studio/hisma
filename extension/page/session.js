/**
 * Runs the checker on a page and draws outlines around what it found. The outlines live in one
 * element of their own, above the page. No element of the page is touched, and end() removes it all.
 */
globalThis.ArabicCheckSession = (() => {
  const CSS = `
    :host { all: initial; }
    div {
      position: fixed; left: 0; top: 0; box-sizing: border-box; border-radius: 6px; pointer-events: none;
      outline: 2px solid #e05d44; outline-offset: 2px; box-shadow: 0 0 0 6px rgb(255 255 255 / 0.75);
    }
    div[data-active] { outline-width: 4px; background: rgb(224 93 68 / 0.12); }
    @media (forced-colors: active) { div { outline-color: Highlight; } }
  `

  function start(doc = document) {
    const view = doc.defaultView
    let elements = new Map()
    let host = null
    let boxes = []
    let frame = 0

    async function check() {
      clear()
      const result = await globalThis.ArabicChecker.check(doc)
      elements = result.elements
      return result.report
    }

    /** Outlines these places and scrolls to one of them. False when that one can't be seen now. */
    function highlight(refs, active) {
      clear()
      const target = elements.get(active)
      const isVisible = Boolean(target?.isConnected && target.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
      boxes = refs
        .map((ref) => ({ el: elements.get(ref), active: ref === active }))
        .filter(({ el }) => el?.isConnected)
        .map(({ el, active: isActive }) => {
          const box = doc.createElement('div')
          if (isActive) box.dataset.active = ''
          return { el, box }
        })
      if (!boxes.length) return false

      host = doc.createElement('checker-outlines')
      host.setAttribute('aria-hidden', 'true')
      // A manual popover sits above everything, menus and dialogs included, and takes no clicks.
      host.popover = 'manual'
      for (const [name, value] of Object.entries({ position: 'fixed', inset: '0', width: '100%', height: '100%', margin: '0', padding: '0', border: '0', background: 'none', overflow: 'visible', 'pointer-events': 'none' })) {
        host.style.setProperty(name, value, 'important')
      }
      const shadow = host.attachShadow({ mode: 'closed' })
      const sheet = new view.CSSStyleSheet()
      sheet.replaceSync(CSS)
      shadow.adoptedStyleSheets = [sheet]
      shadow.append(...boxes.map(({ box }) => box))
      doc.documentElement.append(host)
      host.showPopover()
      follow()

      if (isVisible) {
        const calm = view.matchMedia('(prefers-reduced-motion: reduce)').matches
        target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: calm ? 'instant' : 'smooth' })
      }
      return isVisible
    }

    /** Keeps the outlines on their elements while the page scrolls or moves. */
    function follow() {
      const places = boxes.map(({ el }) => el.getBoundingClientRect())
      boxes.forEach(({ box }, i) => {
        const { left, top, width, height } = places[i]
        box.style.display = width && height ? '' : 'none'
        box.style.translate = `${left}px ${top}px`
        box.style.width = `${width}px`
        box.style.height = `${height}px`
      })
      frame = view.requestAnimationFrame(follow)
    }

    function clear() {
      view.cancelAnimationFrame(frame)
      host?.remove()
      host = null
      boxes = []
    }

    function end() {
      clear()
      elements = new Map()
    }

    return { check, highlight, clear, end }
  }

  return { start }
})()
