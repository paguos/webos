/**
 * Opens a URL in the appropriate way based on the runtime environment
 * @param {string} url - The URL to open
 * @param {boolean} inNewTab - Whether to open in a new tab (extension only, defaults to false)
 */
export function openUrl(url, inNewTab = false) {
  // Electron: Open in system default browser
  if (window.electronAPI?.shell?.openExternal) {
    window.electronAPI.shell.openExternal(url)
    return
  }

  // Chrome Extension: Replace current tab by default (new tab page UX)
  if (typeof chrome !== 'undefined' && chrome.tabs) {
    // Chrome blocks file:// links unless the user enabled
    // "Allow access to file URLs" for the extension.
    if (isFileUrl(url) && chrome.extension?.isAllowedFileSchemeAccess) {
      chrome.extension.isAllowedFileSchemeAccess((allowed) => {
        if (allowed) {
          openInTab(url, inNewTab)
        } else {
          promptEnableFileAccess()
        }
      })
      return
    }
    openInTab(url, inNewTab)
    return
  }

  // Web: Standard window.open
  // (browsers block file:// links from http(s) pages; use the extension or Electron app)
  window.open(url, '_blank')
}

function isFileUrl(url) {
  return typeof url === 'string' && url.toLowerCase().startsWith('file://')
}

function openInTab(url, inNewTab) {
  if (inNewTab) {
    chrome.tabs.create({ url })
  } else {
    // Replace current tab (new tab page)
    chrome.tabs.update({ url })
  }
}

function promptEnableFileAccess() {
  window.alert(
    'Chrome blocks local file links by default.\n\n' +
    'On the page that opens next, turn on "Allow access to file URLs" for webOS, then click the link again.'
  )
  chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` })
}

/**
 * Check if running in Chrome Extension context
 */
export function isChromeExtension() {
  return typeof chrome !== 'undefined' &&
         chrome.tabs &&
         chrome.storage
}

/**
 * Check if running in Electron
 */
export function isElectron() {
  return window.electronAPI?.isElectron
}

/**
 * Get current runtime environment
 */
export function getRuntimeEnvironment() {
  if (isElectron()) return 'electron'
  if (isChromeExtension()) return 'extension'
  return 'web'
}
