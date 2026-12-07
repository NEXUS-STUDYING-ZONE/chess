let cur='home',GP=null,GZ=null,gid=0,VW=null;let GO=null;const cg=()=>cur=='puzzle'?GZ:cur=='online'?GO:GP;
function newGame(cfg){const w=cfg.mode=='ai'?(cfg.col=='r'?Math.random()<.5:cfg.col=='w'):true,tc=cfg.tc*6e4;const X={id:++gid,mode:cfg.mode,lv:st.lv,pw:w,b:fen(START,'KQkq'),w:true,sel:null,lg:[],over:0,last:[],hist:[],mv:[],san:[],hm:0,reps:{},tc,ck:{w:tc,b:tc},tk:Date.now(),claim:0};X.reps[key(X.b,true)]=1;GP=X;nav('play');if(X.mode=='ai'&&!w)aiTurn(X)}
function newPuz(i){const p=PZ[i];GZ={id:++gid,mode:'puz',pi:i,left:p[2],pw:true,b:fen(p[1],''),w:true,sel:null,lg:[],over:0,last:[],hist:[],mv:[],san:[],hm:0,reps:{},tc:0,ck:{w:0,b:0}};nav('puzzle')}
const flipOf=X=>(X.mode=='ai'||X.mode=='online')&&!X.pw;
function drawG(X){if(cg()!==X||!$('#bh .board'))return;const ks=X.over?-1:chk(X.b,X.w)?X.b.indexOf(X.w?'K':'k'):-1;paint($('#bh .board'),X.b,{flip:flipOf(X),sel:X.sel,lg:X.lg,last:X.last,ks,anim:X.anim,hint:X.hint||[]});X.anim=0;
const c=capt(X.b),top=flipOf(X)?'w':'b';const a=$('#c1'),z=$('#c2');if(a){const mine=flipOf(X)?'b':'w';a.textContent=mine=='w'?c.b:c.w;a.className='cp '+(mine=='w'?'pw':'pb');z.textContent=mine=='w'?c.w:c.b;z.className='cp '+(mine=='w'?'pb':'pw')}
const m=$('#ml');if(m){m.innerHTML=X.san.reduce((a,x,i)=>i%2?a:a+`<div class="mr"><b>${i/2+1}.</b><span>${x}</span><span>${X.san[i+1]||''}</span></div>`,'');m.scrollTop=m.scrollHeight}clocks(X);const cl=$('#cl');if(cl)cl.disabled=!X.claim}
function msg(X,t){X.msg=t;if(cg()===X&&$('#gm'))$('#gm').textContent=t}
const fmt=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1e3);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function clocks(X){if(!X.tc||cg()!==X||!$('#k1'))return;const top=flipOf(X)?'w':'b',bot=top=='w'?'b':'w';$('#k1').textContent=fmt(X.ck[top]);$('#k2').textContent=fmt(X.ck[bot]);$('#k1').classList.toggle('lo',X.ck[top]<2e4);$('#k2').classList.toggle('lo',X.ck[bot]<2e4);$('#k1').classList.toggle('act',!X.over&&X.w==(top=='w'));$('#k2').classList.toggle('act',!X.over&&X.w==(bot=='w'))}
function gameHTML(X){const z=X.mode=='puz',ai=X.mode=='ai';const top=z?'Checkmate':ai?'Computer ('+LN[X.lv-1]+')':'Black',bot=z?esc(st.n):ai?esc(st.n):'White';
return`<h2>${z?'Puzzle '+(X.pi+1)+' · '+PZ[X.pi][0]:ai?'Play vs Computer':'Local 2 Players'}</h2><p class="sub">${z?'White to move. Mate in '+PZ[X.pi][2]+'.':ai?'You play '+(X.pw?'White':'Black')+'.':'Take turns on the same board.'}</p>
<div class="gwrap"><div id="bh"></div><aside class="panel side"><div class="pr"><b>${top}</b><span class="cp pw" id="c1"></span>${X.tc?'<span class="clk" id="k1"></span>':''}</div><div class="msg" id="gm" aria-live="polite">${X.msg||''}</div><div class="pr"><b>${bot}</b><span class="cp pw" id="c2"></span>${X.tc?'<span class="clk" id="k2"></span>':''}</div><div class="mvl" id="ml"></div>
<div class="btns"><button class="btn s" data-v="g:undo"${z?' hidden':''}>Undo</button><button class="btn s" data-v="g:hint">Hint</button>${z?`<button class="btn s" data-v="g:next">Skip</button>`:`<button class="btn s" data-v="g:draw">${ai?'Offer draw':'Agree draw'}</button><button class="btn s" id="cl" data-v="g:claim">Claim draw</button>${ai?'<button class="btn s" data-v="g:resign">Resign</button>':''}`}<button class="btn s" data-v="g:new">New game</button></div></aside></div>`}
function mountG(X){mkBoard($('#bh'),i=>click(X,i));drawG(X);if(X.msg==null)msg(X,X.mode=='puz'?'Find the checkmate.':(X.w?'White':'Black')+' to move.');else if($('#gm'))$('#gm').textContent=X.msg}
function click(X,i){if(X.over||X.th||X.busy)return;if(X.mode=='ai'&&X.w!==X.pw)return;if(X.mode=='online'&&(!X.d||X.d.p.length<2||X.me!==(X.w?'w':'b')))return;X.hint=[];const ms=X.lg.filter(x=>x.t==i);if(X.sel!=null&&ms.length){if(ms.length>1)return askPromo(ms,m=>doMove(X,m));return doMove(X,ms[0])}const p=X.b[i];if(p&&isW(p)==X.w){X.sel=i;X.lg=legal(X.b,X.w).filter(x=>x.f==i)}else{X.sel=null;X.lg=[]}drawG(X)}
function askPromo(ms,cb){$('#pmb').innerHTML=ms.map(m=>`<button class="btn" data-pm="${m.p}">${pcHTML(cg().w?m.p.toUpperCase():m.p)}</button>`).join('');$('#pm').classList.add('on');askPromo.cb=cb;askPromo.ms=ms}
function doMove(X,m){X.mode=='puz'?puzMove(X,m):X.mode=='online'?onlineMove(X,m):play(X,m)}
function play(X,m){const L=legal(X.b,X.w),p=X.b[m.f],cp=X.b[m.t]||m.e;X.hist.push({b:X.b,w:X.w,last:X.last,hm:X.hm,reps:{...X.reps},n:X.mv.length,ck:{...X.ck},claim:X.claim});
X.san.push(san(X.b,m,L));X.mv.push(sqn(m.f)+sqn(m.t)+(m.p||''));X.b=mk(X.b,m);X.last=[m.f,m.t];X.sel=null;X.lg=[];X.hint=[];X.w=!X.w;X.anim=1;X.hm=(p.toLowerCase()=='p'||cp)?0:X.hm+1;
const k=key(X.b,X.w);X.reps[k]=(X.reps[k]||0)+1;const L2=legal(X.b,X.w),c=chk(X.b,X.w);X.claim=0;X.tk=Date.now();
if(!L2.length){c?fin(X,X.w?'b':'w','Checkmate'):fin(X,'d','Stalemate');return}
if(dead(X.b)){fin(X,'d','Draw by insufficient material');return}
if(X.reps[k]>=5){fin(X,'d','Draw by fivefold repetition');return}if(X.hm>=150){fin(X,'d','Draw by the 75-move rule');return}
X.claim=X.reps[k]>=3||X.hm>=100;snd(cp?'cap':c?'chk':'mv');msg(X,(X.w?'White':'Black')+' to move'+(c?' — check!':'.')+(X.claim?' You can claim a draw.':''));drawG(X);
if(X.mode=='ai'&&X.w!==X.pw)aiTurn(X)}
function aiTurn(X){X.th=1;msg(X,'Computer is thinking…');const fin=m=>{if(X.over||GP!==X)return;X.th=0;play(X,m)};setTimeout(async()=>{if(X.over||GP!==X)return;let r=null;try{if(await SFP.init()){const k=(X.lv||2)-1,o=await SFP.run(toFEN(X.b,X.w,Math.floor(X.mv.length/2)+1),{depth:[4,9,13][k],ms:[150,500,1000][k],skill:[1,9,17][k]});r=o.best&&uciToMv(X.b,X.w,o.best)}}catch(e){}if(X.over||GP!==X)return;fin(r||best(X.b,X.w,X.lv,X.lv==1?60:0).m)},450)}
function puzMove(X,m){const nb=mk(X.b,m),R=legal(nb,false);let ok=false,mate=false;if(!R.length)ok=mate=chk(nb,false);else if(X.left>1)ok=R.every(r=>mateIn(mk(nb,r),true,X.left-1));
const L=legal(X.b,true);X.hist.push({b:X.b,w:true,last:X.last,n:X.mv.length});X.san.push(san(X.b,m,L));X.mv.push(sqn(m.f)+sqn(m.t)+(m.p||''));X.b=nb;X.last=[m.f,m.t];X.sel=null;X.lg=[];X.hint=[];X.anim=1;X.w=false;drawG(X);
if(!ok){snd('lose');msg(X,'Not the right move. Try again.');X.busy=1;setTimeout(()=>{if(GZ!==X)return;const s=X.hist.pop();X.b=s.b;X.w=true;X.last=[];X.san.length=X.mv.length=s.n;X.busy=0;drawG(X)},900);return}
if(mate){snd('chk');puzDone(X);return}
X.left--;msg(X,'Good. Keep going.');X.busy=1;setTimeout(()=>{if(GZ!==X)return;const r=R[0],L2=legal(X.b,false);X.san.push(san(X.b,r,L2));X.mv.push(sqn(r.f)+sqn(r.t)+(r.p||''));X.b=mk(X.b,r);X.last=[r.f,r.t];X.w=true;X.anim=1;X.busy=0;snd('mv');drawG(X);msg(X,'White to move. Mate in '+X.left+'.')},550)}
function puzDone(X){X.over=1;msg(X,'Checkmate! Puzzle solved.');let xp=0,ex='';if(!st.sol.includes(X.pi)){st.sol.push(X.pi);xp+=PZ[X.pi][2]==1?25:40;st.r+=PZ[X.pi][2]==1?6:10;st.rh.push([Date.now(),st.r]);st.rh=st.rh.slice(-30)}
if(X.pi==dIdx()&&st.ld!=today()){st.sk=st.ld==today()-1?st.sk+1:1;st.ld=today();xp+=50;ex=` Daily bonus +50 XP · streak ${st.sk}.`}
addXp(xp);save();checkAch();snd('win');const n=(X.pi+1)%PZ.length;setTimeout(()=>result('Solved!','Checkmate in '+PZ[X.pi][2]+'.'+(xp?` +${xp} XP.`:' (already solved)')+ex,[['Next puzzle','pz:'+n],['All puzzles','puzzles'],['Home','home']]),600)}
function addXp(n){if(!n)return;const a=lvl();st.xp+=n;if(lvl()>a)notify('Level up! You are now '+LV[lvl()]+'.')}
function fin(X,res,why){X.over=1;X.th=0;drawG(X);const pwin=X.mode=='ai'?(res=='d'?0:(res=='w')==X.pw?1:-1):null;let txt=why,o,r,extra='';
if(res!='d')txt=why+(X.mode=='ai'?(pwin==1?'. You win!':'. The computer wins.'):'. '+(res=='w'?'White':'Black')+' wins.');else txt=why+'.';
if(X.mode=='ai'){o='Computer ('+LN[X.lv-1]+')';const sc=pwin==1?1:pwin==0?.5:0,ex=1/(1+Math.pow(10,(OPR[X.lv-1]-st.r)/400)),d=Math.round(24*(sc-ex));st.r=Math.max(100,st.r+d);st.d=d;st.rh.push([Date.now(),st.r]);st.rh=st.rh.slice(-30);const xp=pwin==1?[30,40,60][X.lv-1]:pwin==0?15:10;addXp(xp);r=pwin==1?'Win':pwin==0?'Draw':'Loss';if(pwin==1){st.w++;if(X.lv==3)st.hard++}else if(pwin==0)st.dr++;else st.l++;extra=` ELO ${d>=0?'+':''}${d} · +${xp} XP.`}
else{o='Local game';r=res=='w'?'White wins':res=='b'?'Black wins':'Draw'}
st.gs.unshift({o,res:r,t:Date.now(),m:Math.ceil(X.mv.length/2),mv:X.mv.join(' '),pc:X.pw?'w':'b'});st.gs.length=Math.min(st.gs.length,30);save();checkAch();msg(X,txt);snd(pwin==-1?'lose':'win');
setTimeout(()=>result(pwin==1?'Victory!':pwin==-1?'Defeat':res=='d'?'Draw':'Game over',txt+extra,[['Play again','g:new'],['Analyze','an:g:0'],['Home','home']]),600)}
function result(t,m,btns){$('#rst').textContent=t;$('#rsm').textContent=m;$('#rsb').innerHTML=btns.map(b=>`<button class="btn" data-v="${b[1]}">${b[0]}</button>`).join('');$('#rs').classList.add('on')}
function gAct(a){const X=cg();if(!X)return;
if(a=='new'){X.mode=='puz'?newPuz(X.pi):newGame(st.cfg.mode=='local'&&X.mode=='ai'?{...st.cfg,mode:X.mode}:{...st.cfg,mode:X.mode});return}
if(X.over){if(a!='hint')return}
if(a=='undo'){if(X.th||!X.hist.length)return;const n=X.mode=='ai'?Math.min(2,X.hist.length):1;let s;for(let i=0;i<n;i++)s=X.hist.pop();Object.assign(X,{b:s.b,w:s.w,last:s.last,hm:s.hm,reps:s.reps,ck:s.ck,claim:s.claim,sel:null,lg:[],hint:[]});X.san.length=X.mv.length=s.n;msg(X,'Move undone. '+(X.w?'White':'Black')+' to move.');drawG(X);if(X.mode=='ai'&&X.w!==X.pw)aiTurn(X)}
else if(a=='hint'){if(X.th||X.busy||X.over)return;if(X.mode=='puz'){const m=legal(X.b,true).find(m=>{const nb=mk(X.b,m),R=legal(nb,false);return!R.length?chk(nb,false):X.left>1&&R.every(r=>mateIn(mk(nb,r),true,X.left-1))});X.hint=m?[m.f]:[];msg(X,'Hint: move the highlighted piece.')}else if(X.mode=='ai'&&X.w!==X.pw)return;else{const r=best(X.b,X.w,2);X.hint=[r.m.f,r.m.t];msg(X,'Hint: try '+san(X.b,r.m,legal(X.b,X.w))+'.')}drawG(X)}
else if(a=='draw'){if(X.mode=='ai'){if(X.th)return;const s=(X.pw?-1:1)*ev(X.b);s<=30?fin(X,'d','Draw by agreement'):toast('The computer declined the draw.')}else fin(X,'d','Draw by agreement')}
else if(a=='claim'){X.claim?fin(X,'d',X.hm>=100?'Draw claimed (50-move rule)':'Draw claimed (threefold repetition)'):toast('No claim available yet.')}
else if(a=='resign'){if(X.mode=='ai')fin(X,X.pw?'b':'w','You resigned')}
else if(a=='next'){newPuz(((X.pi+1)%PZ.length))}}
function tick(){const X=GP;if(X&&X.tc&&!X.over&&cur=='play'&&X.mv.length>0&&!$('#rs').classList.contains('on')){const n=Date.now(),s=X.w?'w':'b';X.ck[s]-=n-X.tk;X.tk=n;clocks(X);if(X.ck[s]<=0){X.ck[s]=0;clocks(X);const lose=s=='w'?'b':'w';fin(X,lose,'Time out')}}else if(X)X.tk=Date.now()}setInterval(tick,250);
