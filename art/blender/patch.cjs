// A small tool for the one who edits: replace exact text in a file, whatever its line endings.
// node art/blender/patch.cjs <file> <<< JSON [[old, new], ...]
const fs = require('fs');
const file = process.argv[2];
let s = fs.readFileSync(file, 'utf8');
const crlf = s.includes('\r\n');
s = s.replace(/\r\n/g, '\n');
const pairs = JSON.parse(fs.readFileSync(0, 'utf8'));
for (const [a, b] of pairs) {
  if (!s.includes(a)) { console.error('missing: ' + a.slice(0, 80)); process.exit(1); }
  s = s.split(a).join(b);
}
fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
