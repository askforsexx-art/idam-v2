// Syntax-check every compiled JS file in lib/ and WAProto (Phase-1 replacement
// for the old `eslint src` script, which pointed at a src/ tree this repo does not ship).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) files.push(p);
  }
}
walk(path.join(root, 'lib'));
files.push(path.join(root, 'WAProto', 'index.js'));

let failed = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { failed++; console.error('FAIL', path.relative(root, f)); console.error(String(e.stderr || e.message)); }
}
console.log(`check-lib: ${files.length - failed}/${files.length} files OK`);
process.exit(failed ? 1 : 0);
