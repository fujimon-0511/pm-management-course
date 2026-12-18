// 使い方: node tools/build-pdf.js <デッキ名|all>  → docs/pdf/<デッキ名>.pdf
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const root=path.join(__dirname,'..');
const edge=process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const decks=process.argv[2]&&process.argv[2]!=='all'?[process.argv[2]]:fs.readdirSync(path.join(root,'src'));
for(const d of decks){
  const s=path.join(root,'src',d);
  const j=JSON.parse(fs.readFileSync(path.join(s,'deck.json'),'utf8'));
  const css=fs.readFileSync(path.join(s,'deck.css'),'utf8');
  const slides=j.order.map(id=>fs.readFileSync(path.join(s,'slides',id+'.html'),'utf8')).join('\n');
  const html=`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>${j.title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>${css}
@page{size:1920px 1080px;margin:0}
html,body{margin:0;padding:0}
section{box-sizing:border-box;width:1920px;height:1080px;overflow:hidden;position:relative;page-break-after:always;break-after:page}
aside{display:none}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
</style></head><body>
${slides}
</body></html>`;
  const tmp=path.join(os.tmpdir(),'print-'+d+'.html');fs.writeFileSync(tmp,html);
  const pdf=path.join(root,'docs','pdf',d+'.pdf');
  const out=process.env.OUT||pdf;
  cp.execFileSync(edge,['--headless=new','--disable-gpu','--no-pdf-header-footer','--virtual-time-budget=8000','--print-to-pdf='+out,'file:///'+tmp.replace(/\\/g,'/')],{stdio:'ignore'});
  const pages=(fs.readFileSync(out,'latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;
  console.log(d,'slides='+j.order.length,'pages='+pages,pages===j.order.length?'OK':'MISMATCH');
  if(pages!==j.order.length)process.exitCode=1;
}
