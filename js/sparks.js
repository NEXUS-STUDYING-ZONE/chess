const cv=$('#fx'),cx=cv.getContext('2d');let P=[],W2=0,H2=0;
const np=r=>({x:Math.random()*W2,y:r?Math.random()*H2:H2+10,v:.2+Math.random()*.6,s:.8+Math.random()*2,g:Math.random()<.3,a:Math.random()*6.28,o:.2+Math.random()*.6});
function rz(){W2=cv.width=innerWidth;H2=cv.height=innerHeight;P=Array.from({length:innerWidth<700?30:70},()=>np(1))}addEventListener('resize',rz);rz();
(function loop(){requestAnimationFrame(loop);cx.clearRect(0,0,W2,H2);if(!st.fx||RM.matches||document.hidden)return;cx.globalCompositeOperation='lighter';for(const p of P){p.y-=p.v;p.x+=Math.sin(p.a+=.01)*.3;if(p.y<-10)Object.assign(p,np());cx.fillStyle=p.g?`rgba(255,200,100,${p.o})`:`rgba(90,160,255,${p.o})`;cx.beginPath();cx.arc(p.x,p.y,p.s,0,6.28);cx.fill()}})();
applyLook();bellUp();nav('home');initAccount();
