/** Links a page to the panel. When the panel closes, the link drops and the page is left as it was. */
globalThis.arabicCheckLink?.end()
globalThis.arabicCheckLink = (() => {
  const session = globalThis.ArabicCheckSession.start(document)
  let port = null

  async function answer({ id, type, refs, active }) {
    try {
      let result = null
      if (type === 'check') result = document.contentType === 'application/pdf' ? null : await session.check()
      if (type === 'highlight') result = session.highlight(refs, active)
      if (type === 'clear') session.clear()
      port?.postMessage({ id, result })
    } catch (error) {
      port?.postMessage({ id, error: String(error) })
    }
  }

  function accept(next) {
    if (next.name !== 'checker-panel') return
    port = next
    port.onMessage.addListener(answer)
    port.onDisconnect.addListener(end)
  }

  function end() {
    session.end()
    port = null
    chrome.runtime.onConnect.removeListener(accept)
  }

  chrome.runtime.onConnect.addListener(accept)
  return { end }
})()
