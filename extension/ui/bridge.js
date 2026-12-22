/** Everything the panel needs from the browser. Nothing else in the interface talks to it. */
export const tabId = Number(new URLSearchParams(location.search).get('tab'))

const FILES = ['core/checker.js', 'page/session.js', 'page/connect.js']

let port = null
let waiting = new Map()
let nextId = 0

/** Puts the checker on the page. Throws when the browser doesn't allow it there. */
export async function connect(onLost) {
  disconnect()
  await chrome.scripting.executeScript({ target: { tabId }, files: FILES })
  const link = chrome.tabs.connect(tabId, { name: 'checker-panel', frameId: 0 })
  port = link
  link.onMessage.addListener(({ id, result, error }) => {
    const reply = waiting.get(id)
    waiting.delete(id)
    if (error) reply?.reject(new Error(error))
    else reply?.resolve(result)
  })
  link.onDisconnect.addListener(() => {
    void chrome.runtime.lastError
    if (port !== link) return
    drop()
    onLost()
  })
}

/** Leaves the page as it was. */
export function disconnect() {
  const link = port
  drop()
  link?.disconnect()
}

function drop() {
  port = null
  for (const reply of waiting.values()) reply.reject(new Error('disconnected'))
  waiting = new Map()
}

function ask(message) {
  if (!port) return Promise.reject(new Error('disconnected'))
  return new Promise((resolve, reject) => {
    const id = ++nextId
    waiting.set(id, { resolve, reject })
    port.postMessage({ id, ...message })
  })
}

export const check = () => ask({ type: 'check' })
export const highlight = (refs, active) => ask({ type: 'highlight', refs, active })
export const clear = () => ask({ type: 'clear' })

/** Calls back when the icon is clicked again for this tab. */
export function onIconClick(run) {
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'icon-clicked' && message.tabId === tabId) run()
  })
}

/** Opens the report in a tab, and hands it over when that tab asks. It is never saved to disk. */
const channel = new BroadcastChannel('checker-report')
let handover = null
channel.onmessage = ({ data }) => {
  if (data.type === 'ready' && data.key === handover?.key) channel.postMessage({ type: 'report', ...handover })
}
export async function openReport(report, lang) {
  handover = { key: crypto.randomUUID(), report, lang }
  await chrome.tabs.create({ url: chrome.runtime.getURL(`ui/report.html#${handover.key}`), openerTabId: tabId })
}
