import fs from 'node:fs';
const dir='/home/user/quorum/web/node_modules/lucide-react/dist/esm/icons/';
const out={};
for (const n of ['house','hammer','wrench','inbox','sun-moon','send','triangle-alert','clock','check','camera','message-circle','fast-forward','users']) {
  const src=fs.readFileSync(dir+n+'.js','utf8');
  const arr=src.match(/const __iconNode = (\[[\s\S]*?\]);\n/)[1];
  const nodes=eval(arr);
  out[n]=nodes.map(([t,a])=>'<'+t+' '+Object.entries(a).filter(([k])=>k!=='key').map(([k,v])=>`${k}="${v}"`).join(' ')+'/>').join('');
}
fs.writeFileSync('iconos.json',JSON.stringify(out));
