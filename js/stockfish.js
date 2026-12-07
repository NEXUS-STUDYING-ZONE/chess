function toFEN(b,w,n){let s='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=b[r*8+c];if(!p)e++;else{if(e){s+=e;e=0}s+=p}}if(e)s+=e;if(r<7)s+='/'}return s+' '+(w?'w':'b')+' '+(b.cr||'-')+' '+(b.ep>=0?sqn(b.ep):'-')+' 0 '+(n||1)}
function uciToMv(b,w,u){return legal(b,w).find(m=>sqn(m.f)+sqn(m.t)==u.slice(0,4)&&(!m.p||m.p==(u[4]||'q')))}
function sfWorker(){const E=window.NX_EMBED;if(!E)return new Worker('engine/stockfish-19-lite-single.js');const pre='(()=>{const b=atob("'+E.wasm+'"),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);self.fetch=()=>Promise.resolve(new Response(u,{headers:{"Content-Type":"application/wasm"}}))})();\n',js=new TextDecoder().decode(Uint8Array.from(atob(E.js),c=>c.charCodeAt(0)));return new Worker(URL.createObjectURL(new Blob([pre+js],{type:'text/javascript'})))}
function mkSF(){let w=null,ready=null,q=Promise.resolve(),cb=null,bad=0;
const init=()=>ready||(ready=new Promise(res=>{try{w=sfWorker()}catch(e){bad=1;return res(false)}
const t=setTimeout(()=>{bad=1;res(false)},15000);let ok=0;w.onerror=()=>{bad=1;clearTimeout(t);res(false)};
w.onmessage=e=>{const l=String(e.data);if(l=='uciok')w.postMessage('isready');else if(l=='readyok'&&!ok){ok=1;clearTimeout(t);w.onmessage=m=>cb&&cb(String(m.data));res(true)}};w.postMessage('uci')}));
const run=(fen,o={})=>{const job=()=>new Promise(res=>{const L=[];cb=l=>{if(l.startsWith('info')&&l.includes(' pv ')&&/score (cp|mate)/.test(l)){const mp=+((/multipv (\d+)/.exec(l)||[,1])[1]),cp=/score cp (-?\d+)/.exec(l),mt=/score mate (-?\d+)/.exec(l),pv=/ pv (.+)$/.exec(l)[1].split(' ');L[mp-1]={s:mt?(+mt[1]>0?1:-1)*(30000-Math.abs(+mt[1])):+cp[1],m:pv[0],pv}}else if(l.startsWith('bestmove')){cb=null;res({lines:L.filter(Boolean),best:l.split(' ')[1]})}};
w.postMessage('setoption name Skill Level value '+(o.skill==null?20:o.skill));w.postMessage('setoption name MultiPV value '+(o.pv||1));w.postMessage('position fen '+fen);w.postMessage('go depth '+(o.depth||12)+(o.ms?' movetime '+o.ms:''))});const p=q.then(job);q=p.catch(()=>{});return p};
return{init,run,stop(){w&&w.postMessage('stop')}}}
const SFA=mkSF(),SFP=mkSF();
