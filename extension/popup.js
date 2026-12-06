import { STUDIO, screenshotToStudio } from './shared.js';

const err = document.getElementById('err');
const open = (path) => chrome.tabs.create({ url: STUDIO + path }).then(() => window.close());

document.getElementById('shot').addEventListener('click', async () => {
  try {
    await screenshotToStudio();
    window.close();
  } catch {
    err.textContent = "Chrome doesn't allow screenshots of this page (for example the Chrome Web Store or chrome:// pages). Try it on a normal website.";
    err.style.display = 'block';
  }
});
document.getElementById('record').addEventListener('click', () => open('/record'));
document.getElementById('short').addEventListener('click', () => open('/short'));
