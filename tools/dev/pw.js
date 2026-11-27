// Loads Playwright for the QA scripts in this folder.
// Set BNB_PLAYWRIGHT to a folder containing the "playwright" package, or install it globally.
const candidates = [process.env.BNB_PLAYWRIGHT, process.env.HOME + '/.claude/skills/playwright-skill/node_modules/playwright', 'playwright'].filter(Boolean);
let pw = null;
for (const c of candidates) { try { pw = require(c); break; } catch (e) { /* try the next one */ } }
if (!pw) { console.error('Playwright not found. Run: npm i -g playwright  (or set BNB_PLAYWRIGHT)'); process.exit(1); }
module.exports = pw;
