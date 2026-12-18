// 使い方: node tools/build-viewer.js <デッキ名|all>   例: lessons-00-03
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const tpl=fs.readFileSync(path.join(__dirname,'viewer-template.html'),'utf8');
const decks=process.argv[2]&&process.argv[2]!=='all'?[process.argv[2]]:fs.readdirSync(path.join(root,'src'));
for(const d of decks){
  const s=path.join(root,'src',d);
  const j=JSON.parse(fs.readFileSync(path.join(s,'deck.json'),'utf8'));
  const css=fs.readFileSync(path.join(s,'deck.css'),'utf8');
  const slides=j.order.map(id=>fs.readFileSync(path.join(s,'slides',id+'.html'),'utf8').replace(/\n$/,'')).join('\n');
  const out=tpl.replace('{{TITLE}}',()=>j.title).replace('{{CSS}}',()=>css+'\n').replace('{{SLIDES}}',()=>slides);
  const dst=process.env.OUT||path.join(root,'docs',d,'index.html');
  fs.writeFileSync(dst,out);console.log('built',dst,j.order.length+' slides');
}
