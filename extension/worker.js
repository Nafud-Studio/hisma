/**
 * The only thing that starts a check is a click on the icon. That click also gives access to this
 * one tab, until it moves to another website.
 */
chrome.action.onClicked.addListener(async (tab) => {
  // Both calls must happen in the click itself, so neither waits for the other.
  const ready = chrome.sidePanel.setOptions({ tabId: tab.id, path: `ui/panel.html?tab=${tab.id}`, enabled: true })
  const opened = chrome.sidePanel.open({ tabId: tab.id })
  try {
    await Promise.all([ready, opened])
  } catch (error) {
    console.error('The panel did not open.', error)
  }
  try {
    // The panel may have been open already. If it has only just opened, nobody is listening yet, and it
    // checks by itself.
    await chrome.runtime.sendMessage({ type: 'icon-clicked', tabId: tab.id })
  } catch {}
})
