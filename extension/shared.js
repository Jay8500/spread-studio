// Shared by the popup and the background worker.
export const STUDIO = 'https://studio.spreadapps.in';

/**
 * Screenshot the visible part of the current tab, keep it in this browser's extension storage,
 * and open the Spread Studio editor. The image never goes to any server — the editor page
 * picks it up from the extension (content.js) inside the same browser.
 */
export async function screenshotToStudio() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const dataUrl = await chrome.tabs.captureVisibleTab(tab?.windowId, { format: 'png' });
  await chrome.storage.local.set({ shot: { dataUrl, title: tab?.title ?? '', at: Date.now() } });
  await chrome.tabs.create({ url: `${STUDIO}/screenshot?from=extension`, index: (tab?.index ?? 0) + 1 });
}
