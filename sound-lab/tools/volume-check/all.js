window.runAll = async (ids) => { const all = {};
for (const id of ids) {
  const f = document.createElement('iframe'); f.src = 'run.html?g=' + id; document.body.appendChild(f);
  let r; for (let i=0;i<400;i++){ await new Promise(r=>setTimeout(r,200)); r = f.contentWindow && f.contentWindow.__result; if (r) break; }
  all[id] = r || {timeout:true}; f.remove();
}
window.__all = all; document.title = 'DONE';
const lines=[]; for (const id of ids){ const r=all[id]; if(!r.res){lines.push(id+' '+JSON.stringify(r)); continue;}
 lines.push(`${id}: maxpeak ${Math.max(...r.res.map(x=>x.peak))} errs ${r.errors.length?JSON.stringify(r.errors):0} | ` + r.res.map(x=>`${x.name} ${x.loud}/${x.peak}`).join('; '));
}
window.__lines = lines.join('\n'); };
