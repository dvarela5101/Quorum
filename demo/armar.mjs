import fs from 'node:fs';
const d='/tmp/demo/', w='/home/user/quorum/web/src/';
let css=fs.readFileSync(w+'tokens.css','utf8')+fs.readFileSync(w+'quorum.css','utf8');
css=css.replace(':root,\n[data-tema="oscuro"] {', ':root,\n[data-tema="oscuro"],\n:root[data-theme=dark]:not([data-tema]) {')
       .replace(':root:not([data-tema="oscuro"]) {', ':root:not([data-tema="oscuro"]):not([data-theme=dark]) {')
       .replace('[data-tema="claro"] {', '[data-tema="claro"],\n:root[data-theme=light]:not([data-tema]) {');
const app=fs.readFileSync(d+'app.js','utf8').replace('__ICONOS__', fs.readFileSync(d+'iconos.json','utf8'));
const html=fs.readFileSync(d+'plantilla.html','utf8').split('__CSS__').join(css).split('__DOMINIO__').join(fs.readFileSync(d+'dominio.js','utf8').replace(/<\/script/gi,'<\\/script')).split('__APP__').join(app);
fs.mkdirSync('/tmp/demo/out',{recursive:true});
fs.writeFileSync('/tmp/demo/out/index.html',html);
console.log(html.length);
