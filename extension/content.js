// Runs only on studio.spreadapps.in. Hands the screenshot taken by the extension to the editor page,
// inside this browser (window.postMessage). It is removed from extension storage once the page confirms.
(() => {
  const send = async () => {
    const { shot } = await chrome.storage.local.get('shot');
    if (!shot?.dataUrl) return;
    if (Date.now() - (shot.at ?? 0) > 10 * 60_000) { await chrome.storage.local.remove('shot'); return; } // stale
    window.postMessage({ type: 'spread-studio:image', dataUrl: shot.dataUrl, title: shot.title }, location.origin);
  };
  window.addEventListener('message', (e) => {
    if (e.source !== window || e.origin !== location.origin) return;
    if (e.data?.type === 'spread-studio:ready') send();
    if (e.data?.type === 'spread-studio:got') chrome.storage.local.remove('shot');
  });
  if (location.pathname.startsWith('/screenshot')) send();
})();
