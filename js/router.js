function nav(p,keep,soft){const sy=scrollY,same=cur==p;cur=p;$('#view').classList.toggle('enter',!same);const hl=p=='puzzle'?'puzzles':p=='viewer'?'academy':p=='online'?'play':p;if(!soft){document.body.dataset.p=p;$('.ban').classList.toggle('s',p!='home')}$('#view').innerHTML=PAGES[p]();$$('#sb [data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k==hl));const mg=$('#sb .mg');if(mg){const inM=MORE.some(m=>m[0]==hl&&hl!='import');mg.classList.toggle('open',innerWidth>760&&(inM||mg.classList.contains('open')));$('#sb .mo').classList.toggle('on',inM)}$('#np').classList.remove('on');if(!soft&&!same)scrollTo(0,0);if(same)scrollTo(0,sy);
if(p=='play'&&GP&&!GP.over)mountG(GP);if(p=='puzzle'&&GZ)mountG(GZ);if(p=='online'&&GO){mountG(GO);paintMeta(GO)}if(p=='academy')exMount();if(p=='viewer'&&VW)viewMount();if(p=='analysis')anMount();
const fi=$('#avf');if(fi)fi.onchange=()=>{upAv(fi.files[0]);fi.value=''};const nme=$('#pname');if(nme)nme.onchange=()=>{st.n=nme.value.trim()||'Player';save();renderAcct();toast('Name saved')};const gs=$('#gsel');if(gs)gs.onchange=()=>{const L=st.gs.filter(x=>x.mv),x=L[+gs.value];VW=Object.assign(parseMv(x.mv),{key:'an',title:x.o,gi:+gs.value});nav('analysis',1)};fit()}
function applyLook(){document.documentElement.dataset.t=st.mode;reskin();const t=TH[st.th]||TH[0],r=document.documentElement.style;r.setProperty('--ld',t[1]);r.setProperty('--dk',t[2]);r.setProperty('--pl',t[3]||t[1]);r.setProperty('--pd',t[4]||t[2]);r.setProperty('--sqs',t[5]||'none');r.setProperty('--blue',ACC[st.ac||0][1])}
function go(v){snd('ui');if(v!='reset')go.rs=0;const[a,b,c]=v.split(':');
if(a=='an')return anAct(b,c);if(a=='import')return anAct('imp');if(a=='more'){const g=$('#sb .mg'),o=g.classList.toggle('open');$('#sb .mo').setAttribute('aria-expanded',o);return}if(innerWidth<=760)$('#sb .mg').classList.remove('open');if(a=='o')return onlineAct(b);if(a=='og')return openOnline(b);if(a=='oc')return createOnline();if(a=='oj')return joinOnline(($('#jcode')||{}).value);if(a=='lobby'){if(GO&&GO.unsub)GO.unsub();GO=null;st.cfg.mode='online';save();return nav('play')}if(a=='avu'){const f=$('#avf');return f&&f.click()}if(a=='avx'){st.av='';save();renderAcct();return nav('profile',1,1)}if(a=='g')return gAct(b);if(a=='v')return vGo(b);if(a=='vi'){VW.idx=+b;return vPaint()}
if(a=='cf'){st.cfg[b]=b=='tc'?+c:c;save();return nav('play')}
if(a=='lv'){st.lv=+b;save();return nav(cur)}
if(a=='pz')return newPuz(+b);
if(a=='op'){const o=OP[+b];return openViewer(Object.assign(parseMv(o[1]),{title:o[0],desc:o[2]}),'op')}
if(a=='rev')return anAct('g',st.gs.filter(y=>y.mv).indexOf(st.gs[+b]));
if(a=='ex'){ex.p=b;return nav('academy')}
if(a=='hf'){st.hf=b;return nav('history')}
if(a=='th'){st.th=+b;applyLook();save();return nav('themes')}
if(a=='ps'){st.ps=+b;save();return nav('themes',1,1)}
if(a=='mode'){st.mode=b;applyLook();save();return nav(cur,1,1)}
if(a=='toggle'){st.mode=st.mode=='dark'?'light':'dark';applyLook();save();return nav(cur,1,1)}
if(a=='sound'){st.snd=st.snd?0:1;save();toast('Sound '+(st.snd?'on':'off'));return nav('settings')}
if(a=='fx'){st.fx=st.fx?0:1;save();return nav('settings')}
if(a=='hn'){st.hn=st.hn?0:1;save();return nav('settings')}
if(a=='co'){st.co=st.co?0:1;save();return nav('settings')}
if(a=='reset'){if(go.rs){st=fresh();if(ME&&ME.n)st.n=ME.n;save();applyLook();go.rs=0;GP=GZ=VW=null;bellUp();toast('Progress reset');return nav('settings')}go.rs=1;return nav('settings')}
if(a=='search')return openPal();
if(a=='bell'){const p=$('#np');if(p.classList.toggle('on')){p.innerHTML='<b>Notifications</b>'+(st.nt.map(n=>`<p class="${n.u?'u':''}">${n.x}<time>${ago(n.t)}</time></p>`).join('')||'<p>Nothing yet</p>');st.nt.forEach(n=>n.u=0);save();bellUp()}return}
if(a=='ai'||a=='local'){newGame({...st.cfg,mode:a});return}
if(a=='start')return newGame(st.cfg);
if(a=='daily')return newPuz(dIdx());
if(PAGES[a])return nav(a)}
