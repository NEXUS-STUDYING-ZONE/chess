function palItems(){return[...NAV.map(n=>[n[1],n[0]]),['Play vs Computer','ai'],['Local 2 Players','local'],['Daily Puzzle','daily'],['Online game with a friend','lobby'],['Toggle light / dark','toggle'],...PZ.map((p,i)=>['Puzzle: '+p[0],'pz:'+i]),...OP.map((o,i)=>['Opening: '+o[0],'op:'+i]),...TH.map((t,i)=>['Board theme: '+t[0],'th:'+i])]}
function pl(q){const L=palItems().filter(x=>x[0].toLowerCase().includes(q.toLowerCase())).slice(0,40);$('#pr').innerHTML=L.map(x=>`<button data-v="${x[1]}">${x[0]}</button>`).join('')||'<p style="color:var(--mu)">No results</p>'}
function openPal(){$('#pal').classList.add('on');$('#pi').value='';pl('');$('#pi').focus()}
$('#pi').oninput=e=>pl(e.target.value);
$('#pi').onkeydown=e=>{const B=$$('#pr button'),i=B.indexOf(document.activeElement);if(e.key=='Enter'){(i>=0?B[i]:B[0])?.click()}else if(e.key=='ArrowDown'){e.preventDefault();(B[i+1]||B[0])?.focus()}else if(e.key=='ArrowUp'){e.preventDefault();(i>0?B[i-1]:$('#pi')).focus()}};
$('#pr').onkeydown=e=>{const B=$$('#pr button'),i=B.indexOf(document.activeElement);if(e.key=='ArrowDown'){e.preventDefault();B[i+1]?.focus()}else if(e.key=='ArrowUp'){e.preventDefault();i>0?B[i-1].focus():$('#pi').focus()}};
document.addEventListener('click',e=>{const pm=e.target.closest('[data-pm]');if(pm){$('#pm').classList.remove('on');const m=askPromo.ms.find(x=>x.p==pm.dataset.pm);askPromo.cb(m);return}
if(e.target.classList.contains('ov')){e.target.classList.remove('on');return}
if(!e.target.closest('#np')&&!e.target.closest('#bell'))$('#np').classList.remove('on');
const b=e.target.closest('[data-v]');if(!b)return;$('#pal').classList.remove('on');$('#rs').classList.remove('on');go(b.dataset.v)});
const ch0=$('#view');document.addEventListener('click',e=>{const s=e.target.closest('#ch');if(s&&VW&&VW.sn.length){const r=s.getBoundingClientRect();VW.idx=Math.round((e.clientX-r.left)/r.width*VW.sn.length);vPaint()}});
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key.toLowerCase()=='k'){e.preventDefault();openPal();return}if(e.key=='Escape'){$$('.ov').forEach(o=>o.classList.remove('on'));$('#np').classList.remove('on')}
if(!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){if(cur=='analysis'&&AN){if(e.key=='ArrowRight')anAct('go','1');if(e.key=='ArrowLeft')anAct('go','-1');if(e.key=='ArrowUp')anAct('go','s');if(e.key=='ArrowDown')anAct('go','e')}else if(cur=='viewer'&&VW){if(e.key=='ArrowRight')vGo('1');if(e.key=='ArrowLeft')vGo('-1')}}});
