const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..', 'families');
let changed = 0;
const adapters = {
  'collaboration-orchestra':'objText(selected())','daily-mystery':'objText()','decision-theatre':'objText()',
  'digital-portals':'exportData().obj','digital-window-to-space':'obj(m,$("exportPart").value)',
  'future-archive':'exportData().obj','future-self-station':'obj(m,$("exportPart").value)',
  'game-wall':'obj(m,$("exportPart").value)','heritage-wall':'obj(generate(params()))',
  'holographic-professor':'obj(m,$("exportPart").value)','human-orchestra':'objText(selected())',
  'idea-generator':'objText()','infinite-art-factory':'obj(m,$("exportPart").value)',
  'kinetic-exhibit':'objText()','knowledge-exchange':'objText()','knowledge-tree':'obj()',
  'magnetic-lab':'magneticOBJ(model,$("exportPart").value)','modular-seating':'objText()',
  'neural-garden':'obj()','one-minute-museum':'exportData().obj','prism-wall':'objText()',
  'reception-desk':'exportData().obj','smart-book-wall':'objText(selected())',
  'smart-garden':'objText()','sound-of-knowledge':'objText(selected())','wave-wall':'seatOBJ(g,seatName(g))'
};
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const file = path.join(root, entry.name, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('assets/export-formats.js')) {
    if (!adapters[entry.name] || !html.includes('<script>window.bimExportOBJ=')) continue;
    html=html.replace(/<script>window\.bimExportOBJ=.*?<\/script>\s*/s,'');
    html=html.replace(/<script src="\.\.\/\.\.\/assets\/export-formats\.js"><\/script>\s*/,'');
  }
  const marker = 'function render(){mesh=geometry';
  if (html.includes(marker)) {
    const bridge = 'window.bimExportParts=()=>{const selection=$("exportPart").value;return {id:d.id,selection,parts:selection==="all"?mesh:mesh.filter(part=>part.name===selection),colors:Object.fromEntries(["main","support","accent"].map(key=>[key,$(key).value]))}};';
    html = html.replace(marker, bridge + marker);
  } else {
    const expression = adapters[entry.name];
    if (!expression) throw Error('Missing export adapter: ' + entry.name);
    const bridge = 'window.bimExportOBJ=()=>'+expression+';';
    if (/\$\(["']obj["']\)\.onclick/.test(html)) html=html.replace(/\$\(["']obj["']\)\.onclick/,bridge+'$&');
    else if (html.includes('const stem=')) html=html.replace('const stem=',bridge+'const stem=');
    else if (html.includes('function exportZip(')) html=html.replace('function exportZip(',bridge+'function exportZip(');
    else throw Error('Cannot inject export adapter: '+entry.name);
  }
  html += '<script src="../../assets/export-formats.js"></script>\n';
  fs.writeFileSync(file, html);
  changed++;
}
console.log(`Export formats added to ${changed} standard generators`);
