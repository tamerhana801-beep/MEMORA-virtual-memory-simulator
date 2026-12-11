/* UI controller: configuration, animation, visualization and CSV. */
const $ = id => document.getElementById(id);
const presets = {classic:'7 0 1 2 0 3 0 4 2 3 0 3 2',local:'1 2 1 2 3 1 2 1 3 2 4 2',pressure:'0 1 2 3 4 0 1 2 3 4 0 1'};
let sim, timer = null;
function stop() { if (timer !== null) clearInterval(timer); timer = null; $('play').textContent = '▶ Play'; }
function load() {
  try {
    const raw = $('refs').value.trim();
    if (!raw || !/^\d+(?:[\s,]+\d+)*$/.test(raw)) throw new Error('Use whole page numbers separated by spaces or commas.');
    const next = new Simulator(raw.split(/[\s,]+/).map(Number), Number($('frames').value), $('algorithm').value);
    stop(); sim = next; $('error').textContent = ''; render(); compare();
  } catch (e) { $('error').textContent = e.message + ' Previous experiment remains active.'; }
}
function render() {
  const n = sim.history.length, last = sim.history[n-1];
  $('count').textContent = n; $('total').textContent = 'of ' + sim.references.length + ' references';
  $('hits').textContent = sim.hits; $('faults').textContent = sim.faults;
  $('rate').textContent = n ? (100*sim.faults/n).toFixed(1)+'%' : '0%';
  $('status').textContent = sim.done ? 'COMPLETE' : timer !== null ? 'RUNNING' : n ? 'PAUSED' : 'READY';
  $('policy').textContent = sim.algorithm + ' POLICY';
  $('progress').style.width = (100*n/sim.references.length)+'%';
  $('stream').innerHTML = sim.references.map((p,i)=>`<span class="chip ${i<n?(sim.history[i].hit?'done-hit':'done-fault'):''} ${i===n-1?'current':''}" title="Reference ${i+1}">${p}</span>`).join('');
  if (last) { const chip=$('stream').children[n-1]; const stream=$('stream'); if(chip.offsetLeft+chip.offsetWidth>stream.scrollLeft+stream.clientWidth+stream.offsetLeft) stream.scrollLeft=chip.offsetLeft-stream.offsetLeft; }
  $('occupancy').textContent = sim.frames.filter(p=>p!==null).length+'/'+sim.frames.length;
  $('ram').innerHTML = sim.frames.map((p,i)=>`<div class="frame ${p===null?'':'filled'} ${last&&last.frame===i?(last.hit?'hit':'fault'):''}"><small>FRAME ${i}</small><strong>${p===null?'—':'P'+p}</strong></div>`).join('');
  const pages=[...new Set(sim.references)].sort((a,b)=>a-b);
  $('disk').innerHTML=pages.filter(p=>!sim.frames.includes(p)).map(p=>`<span class="page">P${p}</span>`).join('')||'<small>All referenced pages are resident.</small>';
  $('pageTable').innerHTML=pages.map(p=>{const f=sim.frames.indexOf(p);return `<tr><td>P${p}</td><td>${f===-1?'—':f}</td><td class="${f===-1?'bad':'good'}">${f===-1?'0 · No':'1 · Yes'}</td></tr>`;}).join('');
  $('history').innerHTML=sim.history.slice().reverse().map(e=>`<tr><td>${e.step}</td><td>P${e.page}</td><td class="${e.hit?'good':'bad'}">${e.hit?'HIT':'FAULT'}</td><td>${e.evicted===null?'—':'P'+e.evicted}</td><td>${e.frames.map(p=>p===null?'—':p).join(' / ')}</td></tr>`).join('')||'<tr><td colspan="5">No requests executed yet.</td></tr>';
  if (!last) {
    $('eventTitle').textContent='Awaiting first reference'; $('eventText').textContent='Click Step to request the first page.'; $('state').textContent='Process: Ready';
  } else {
    $('eventTitle').textContent=`Page ${last.page} / ${last.hit?'HIT':'PAGE FAULT'}`;
    $('eventText').textContent=last.hit?`Page ${last.page} is already in frame ${last.frame}. No page load or eviction is needed.`:last.evicted===null?`Page ${last.page} is missing. Load it into free frame ${last.frame}; no eviction needed.`:`RAM is full. ${sim.algorithm} chooses page ${last.evicted} (${sim.algorithm==='FIFO'?'earliest loaded':'least recently accessed'}). Replace it with page ${last.page} in frame ${last.frame}.`;
    $('state').textContent=last.hit?'Process: Running → memory access completes':'Illustrative process states: Running → Waiting (I/O) → Ready → Running';
  }
  $('step').disabled=sim.done||timer!==null; $('finish').disabled=sim.done||timer!==null; $('play').disabled=sim.done; $('export').disabled=n===0;
}
function compare() {
  const results=['FIFO','LRU'].map(a=>new Simulator(sim.references,sim.frames.length,a).runAll());
  $('comparison').innerHTML=results.map(r=>`<div class="compare-row"><div class="compare-label"><b>${r.algorithm}</b><span>${r.faults} faults · ${r.hits} hits</span></div><div class="bar"><div style="width:${100*r.faults/r.references.length}%"></div></div></div>`).join('');
  $('compareNote').textContent=results[0].faults===results[1].faults?'Both policies tie for this workload.':`${results[0].faults<results[1].faults?'FIFO':'LRU'} has fewer page faults for this workload. Not a universal winner.`;
}
$('apply').onclick=load;
$('step').onclick=()=>{sim.step();render();};
$('play').onclick=()=>{if(timer!==null){stop();render();return;} if(sim.done)return; timer=setInterval(()=>{sim.step();if(sim.done)stop();render();},Number($('speed').value));$('play').textContent='Ⅱ Pause';render();};
$('speed').onchange=()=>{if(timer!==null){stop();$('play').click();}};
$('finish').onclick=()=>{stop();sim.runAll();render();};
$('reset').onclick=()=>{stop();sim=new Simulator(sim.references,sim.frames.length,sim.algorithm);render();};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{$('refs').value=presets[b.dataset.preset];load();});
$('export').onclick=()=>{const csv=['algorithm,step,page,result,frame,evicted,ram',...sim.history.map(e=>[sim.algorithm,e.step,e.page,e.hit?'hit':'fault',e.frame,e.evicted??'',e.frames.map(p=>p??'-').join(' ')].join(','))].join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='memora-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
load();
