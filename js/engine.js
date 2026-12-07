function fen(s,cr){const b=[];for(const c of s.replace(/\//g,''))/\d/.test(c)?b.push(...Array(+c).fill('')):b.push(c);b.cr=cr||'';b.ep=-1;return b}
const isW=p=>p<'a',N8=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],K8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function gen(b,w,att){const L=[];for(let i=0;i<64;i++){const p=b[i];if(!p||isW(p)!==w)continue;const t=p.toLowerCase(),r=i>>3,c=i&7;
const add=(rr,cc)=>{if(rr<0||rr>7||cc<0||cc>7)return 0;const j=rr*8+cc,q=b[j];if(q&&isW(q)===w)return 0;L.push({f:i,t:j});return q?0:1};
const ap=(j,e)=>{if(j<8||j>55)for(const q of'qrbn')L.push({f:i,t:j,p:q});else L.push(e?{f:i,t:j,e:1}:{f:i,t:j})};
if(t=='p'){const d=w?-1:1;if(!att&&!b[(r+d)*8+c]){ap((r+d)*8+c);if(r==(w?6:1)&&!b[(r+2*d)*8+c])L.push({f:i,t:(r+2*d)*8+c})}
for(const dc of[-1,1]){const cc=c+dc,rr=r+d;if(cc<0||cc>7||rr<0||rr>7)continue;const j=rr*8+cc,q=b[j];if(att)L.push({f:i,t:j});else if(q&&isW(q)!==w)ap(j);else if(!q&&b.ep===j)ap(j,1)}}
else if(t=='n')N8.forEach(([a,e])=>add(r+a,c+e));
else if(t=='k'){K8.forEach(([a,e])=>add(r+a,c+e));if(!att){const cr=b.cr||'',e=w?60:4;if(i==e){const R=w?'R':'r';if(cr.includes(w?'K':'k')&&!b[e+1]&&!b[e+2]&&b[e+3]==R)L.push({f:i,t:e+2,c:1,ps:e+1});if(cr.includes(w?'Q':'q')&&!b[e-1]&&!b[e-2]&&!b[e-3]&&b[e-4]==R)L.push({f:i,t:e-2,c:1,ps:e-1})}}}
else{const D=t=='r'?K8.slice(0,4):t=='b'?K8.slice(4):K8;for(const[a,e]of D){let k=1;while(add(r+a*k,c+e*k))k++}}}return L}
function mk(b,m){const n=b.slice(),p=n[m.f];let cr=b.cr||'';n.ep=-1;n[m.t]=p;n[m.f]='';if(m.p)n[m.t]=isW(p)?m.p.toUpperCase():m.p;
if(m.e)n[m.t+(p=='P'?8:-8)]='';if(m.c){const a=m.t>m.f?m.f+3:m.f-4,z=m.t>m.f?m.f+1:m.f-1;n[z]=n[a];n[a]=''}
if((p=='P'&&m.f-m.t==16)||(p=='p'&&m.t-m.f==16))n.ep=(m.f+m.t)>>1;
if(p=='K')cr=cr.replace(/[KQ]/g,'');if(p=='k')cr=cr.replace(/[kq]/g,'');
for(const s of[m.f,m.t]){if(s==63)cr=cr.replace('K','');if(s==56)cr=cr.replace('Q','');if(s==7)cr=cr.replace('k','');if(s==0)cr=cr.replace('q','')}
n.cr=cr;return n}
const chk=(b,w)=>gen(b,!w,1).some(m=>b[m.t]==(w?'K':'k'));
const legal=(b,w)=>gen(b,w).filter(m=>{if(m.c&&(chk(b,w)||chk(mk(b,{f:m.f,t:m.ps}),w)))return 0;return!chk(mk(b,m),w)});
function mateIn(b,w,n){if(n<1)return false;for(const m of legal(b,w)){const nb=mk(b,m),R=legal(nb,!w);if(!R.length){if(chk(nb,!w))return true}else if(n>1&&R.every(r=>mateIn(mk(nb,r),w,n-1)))return true}return false}
function ev(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const t=p.toLowerCase(),r=i>>3,c=i&7;let v=V[t];if(t!='r'&&t!='k')v+=((3.5-Math.abs(r-3.5))+(3.5-Math.abs(c-3.5)))*5;if(t=='p')v+=(isW(p)?6-r:r-1)*6;s+=isW(p)?v:-v}return s}
function nm(b,w,d,a,be){const L=legal(b,w);if(!L.length)return chk(b,w)?-99999-d:0;if(!d)return(w?1:-1)*ev(b);L.sort((x,y)=>(b[y.t]?1:0)-(b[x.t]?1:0));let best=-1e9;for(const m of L){const s=-nm(mk(b,m),!w,d-1,-be,-a);if(s>best)best=s;if(best>a)a=best;if(a>=be)break}return best}
function best(b,w,d,noise){const L=legal(b,w);let bs=-1e9,bm=[];for(const m of L){const s=-nm(mk(b,m),!w,d-1,-1e9,1e9)+(noise?Math.random()*noise:0);if(s>bs+.001){bs=s;bm=[m]}else if(Math.abs(s-bs)<=.001)bm.push(m)}return{m:bm[Math.floor(Math.random()*bm.length)],s:bs}}
function san(b,m,L){const p=b[m.f],t=p.toUpperCase(),w=isW(p),nb=mk(b,m),sf=chk(nb,!w)?(legal(nb,!w).length?'+':'#'):'';if(m.c)return(m.t>m.f?'O-O':'O-O-O')+sf;let s='';const cap=b[m.t]||m.e;
if(t=='P'){if(cap)s+='abcdefgh'[m.f&7]}else{s+=t;const o=L.filter(x=>x!==m&&b[x.f]==p&&x.t==m.t&&x.f!=m.f);if(o.length){const a=o.every(x=>(x.f&7)!=(m.f&7)),r=o.every(x=>(x.f>>3)!=(m.f>>3));s+=a?'abcdefgh'[m.f&7]:r?8-(m.f>>3):sqn(m.f)}}
return s+(cap?'x':'')+sqn(m.t)+(m.p?'='+m.p.toUpperCase():'')+sf}
function dead(b){const P=[];for(let i=0;i<64;i++)if(b[i]&&b[i].toLowerCase()!='k')P.push([b[i].toLowerCase(),((i>>3)+(i&7))%2]);if(!P.length)return true;if(P.length==1&&'bn'.includes(P[0][0]))return true;return P.every(x=>x[0]=='b'&&x[1]==P[0][1])}
const key=(b,w)=>b.map(x=>x||'.').join('')+(w?'w':'b')+b.cr+(b.ep>=0?b.ep:'');
function capt(b){const c={};for(const p of b)if(p)c[p]=(c[p]||0)+1;const F={p:8,n:2,b:2,r:2,q:1};let a='',z='';for(const k in F){const W=k.toUpperCase();a+=G[W].repeat(Math.max(0,F[k]-(c[k]||0)));z+=G[W].repeat(Math.max(0,F[k]-(c[W]||0)))}return{w:a,b:z}}
