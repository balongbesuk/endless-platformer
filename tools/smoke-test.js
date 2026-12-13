// Tes asap: sintaks semua JS + aset yang dirujuk config/index ada di disk
const fs = require('fs'), path = require('path'), vm = require('vm');
let fail = 0;
for (const f of fs.readdirSync('js').filter(f => f.endsWith('.js'))) {
  try { new vm.Script(fs.readFileSync(path.join('js', f), 'utf8')); }
  catch (e) { console.error('SINTAKS', f, e.message); fail++; }
}
const refs = new Set();
for (const f of ['index.html', 'js/config.js', 'sw.js']) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/(?:assets|icon-)[\w\-./]+\.png/g)) refs.add(m[0]);
  for (const m of s.matchAll(/assets\/player\/\$\{skin\.id\}/g)) {}
}
for (const skin of ['scout','ninja','knight','retro','petani'])
  for (const a of ['Idle','Run','Jump','Fall','Hit']) refs.add(`assets/player/${skin}/${a}.png`);
for (const r of refs) if (!fs.existsSync(r)) { console.error('ASET HILANG', r); fail++; }
console.log(fail ? `GAGAL ${fail}` : `OK ${refs.size} aset, sintaks bersih`);
process.exit(fail ? 1 : 0);
