/**
 * Stands in for the few browser features the extension uses, so its real pages can run in the test
 * page. The server adds this to the extension's pages. It is never part of the extension itself.
 */
{
  const event = () => {
    const listeners = new Set()
    return {
      addListener: (f) => listeners.add(f),
      removeListener: (f) => listeners.delete(f),
      fire: (...values) => [...listeners].forEach((f) => f(...values)),
    }
  }
  const page = () => parent.document.getElementById('page')
  const later = (f) => setTimeout(f)
  const copy = (value) => JSON.parse(JSON.stringify(value))

  function link() {
    const ends = [0, 1].map(() => ({ name: 'checker-panel', onMessage: event(), onDisconnect: event() }))
    let isOpen = true
    ends.forEach((end, i) => {
      const other = ends[1 - i]
      end.postMessage = (message) => {
        if (!isOpen) throw new Error('Attempting to use a disconnected port object')
        const sent = copy(message)
        later(() => isOpen && other.onMessage.fire(sent))
      }
      end.disconnect = () => {
        if (!isOpen) return
        isOpen = false
        // At once: a panel that is closing can't run anything later.
        other.onDisconnect.fire()
      }
    })
    return ends
  }

  const onMessage = event()
  globalThis.chrome = {
    runtime: { onMessage, getURL: (path) => `/extension/${path}` },
    scripting: {
      async executeScript({ files }) {
        const { contentWindow: view, contentDocument: doc } = page()
        if (!doc || page().dataset.blocked) throw new Error('Cannot access contents of the page.')
        view.chrome = { runtime: { onConnect: (view.checkerConnect ??= event()) } }
        for (const file of files) {
          const script = doc.createElement('script')
          script.src = `/extension/${file}`
          doc.head.append(script)
          await new Promise((done) => (script.onload = done))
          script.remove()
        }
      },
    },
    tabs: {
      connect() {
        const [here, there] = link()
        page().contentWindow.checkerConnect.fire(there)
        page().contentWindow.addEventListener('pagehide', () => there.disconnect())
        return here
      },
      create: async ({ url }) => parent.postMessage({ open: url }, location.origin),
    },
  }
  addEventListener('message', ({ data }) => {
    if (data === 'icon') onMessage.fire({ type: 'icon-clicked', tabId: 1 })
  })
}
