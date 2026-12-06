import { screenshotToStudio } from './shared.js';

// Keyboard shortcut (Alt + Shift + S by default; change it at chrome://extensions/shortcuts).
chrome.commands.onCommand.addListener((command) => {
  if (command === 'take-screenshot') screenshotToStudio().catch(() => undefined);
});
