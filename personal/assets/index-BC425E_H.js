(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))a(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const d of o.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&a(d)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function a(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();const O=[587.33,659.25,783.99,880,987.77,1174.66];function U(){let s=null,t=null,e=[],a=!1,i=0;const o=()=>{if(s)return s;const c=window.AudioContext??window.webkitAudioContext;if(!c)return null;try{s=new c}catch{s=null}return s},d=()=>{if(!s||!t)return;const c=s.sampleRate*4,l=s.createBuffer(1,c,s.sampleRate),h=l.getChannelData(0);let p=0;for(let y=0;y<c;y+=1){const x=Math.random()*2-1;p=(p+.02*x)/1.02,h[y]=p*3.2}const m=s.createBufferSource();m.buffer=l,m.loop=!0;const f=s.createBiquadFilter();f.type="bandpass",f.frequency.value=520,f.Q.value=.7;const g=s.createGain();g.gain.value=.055;const u=s.createOscillator();u.frequency.value=.07;const w=s.createGain();w.gain.value=.035,u.connect(w).connect(g.gain),m.connect(f).connect(g).connect(t),m.start(),u.start(),e=[m,u]},n=()=>{for(const c of e)try{(c instanceof AudioBufferSourceNode||c instanceof OscillatorNode)&&c.stop(),c.disconnect()}catch{}e=[]},r=c=>{if(!s||!t||!a)return;const l=s.currentTime;if(l-i<.04)return;i=l,({leaf:[4,5],ripple:[2,4],star:[3,5],fireflies:[0,1,2,3]}[c]??[2]).forEach((m,f)=>{const g=O[m%O.length],u=l+f*.09,w=s.createOscillator(),y=s.createOscillator(),x=s.createGain();w.type="sine",w.frequency.value=g,y.type="triangle",y.frequency.value=g*2.01,x.gain.setValueAtTime(1e-4,u),x.gain.exponentialRampToValueAtTime(.12,u+.015),x.gain.exponentialRampToValueAtTime(1e-4,u+1.5);const L=s.createGain();L.gain.value=.025,w.connect(x),y.connect(L).connect(x),x.connect(t),w.start(u),y.start(u),w.stop(u+1.6),y.stop(u+1.6)})};return{toggle(){const c=o();return c?a?(a=!1,t&&t.gain.setTargetAtTime(1e-4,c.currentTime,.15),n(),c.suspend(),!1):(a=!0,c.resume(),t||(t=c.createGain(),t.gain.value=.9,t.connect(c.destination)),t.gain.setTargetAtTime(.9,c.currentTime,.2),d(),r("star"),!0):!1},isEnabled(){return a},chime(c){!s||!a||r(c)},destroy(){n(),a=!1;try{s?.close()}catch{}s=null,t=null}}}const I={intro:"在做小工具，也在森林边收集灵感",github:"https://github.com/ekoooli"},Q=[{id:"ai-daily",place:"图书馆",label:"AI 日报",href:"../ai-daily/site/"},{id:"vue-demos",place:"传送门",label:"Vue 3 Demos",href:"../vue3-demos/"}];function Z(){return[{id:"about",place:"小屋",label:"关于我",href:"#about"},{id:"projects",place:"工作台",label:"作品",href:"#projects"},...Q]}function v(s){return Math.min(1,Math.max(0,s))}function J(s,t,e){return s+(t-s)*e}function C(s,t,e){const a=v((e-s)/(t-s));return a*a*(3-2*a)}function tt(s){const t=s.narrow,e=s.slowUpdate,a=t||e,i=s.devicePixelRatio??1,o=s.reducedMotion;return{narrow:t,slowUpdate:e,reducedMotion:o,lowPower:a,pixelRatio:Math.min(i,a?1.25:1.75),particleCount:o?34:a?42:96,leafCount:a||o?5:11}}function z(s){const t=v(s),e=1-C(.12,.48,t),a=C(.12,.48,t),i=C(.56,.88,t),o=a*(1-i);return{day:e,dusk:o,night:i,nightAmount:J(0,1,C(.18,.9,t))}}const S=["#d99a4e","#c47a3c","#8fae58","#e0b25c","#6f9b4e"],B=26,et=8,st=4,it=90;function at(s){let t=s>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function nt(s,t,e){const a=v((e-s)/(t-s));return a*a*(3-2*a)}function X(s){const t=document.createElement("canvas");t.width=64,t.height=64;const e=t.getContext("2d");if(e){const a=e.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,s),a.addColorStop(.22,s.replace(/[\d.]+\)$/,"0.72)")),a.addColorStop(.55,s.replace(/[\d.]+\)$/,"0.18)")),a.addColorStop(1,s.replace(/[\d.]+\)$/,"0)")),e.fillStyle=a,e.fillRect(0,0,64,64)}return t}class ot{canvas;ctx;layers;tier;root=document.documentElement;width=1;height=1;reducedMotion;progress=0;mix=z(0);time=0;running=!1;destroyed=!1;raf=0;lastFrame=0;pointerX=0;pointerY=0;targetX=0;targetY=0;hasPointer=!1;pointerActivity=0;pxNorm=0;pyNorm=0;lastParallaxX=NaN;lastParallaxY=NaN;random=at(20261215);particles=[];ambientLeaves=[];burstLeaves=[];ripples=[];stars=[];sparks=[];starTimer=0;glowWarm;glowCool;glowWhite;resizeObserver=null;constructor(t,e,a){if(this.canvas=t,this.layers=e,this.tier=a,this.reducedMotion=a.reducedMotion,this.ctx=t.getContext("2d"),this.glowWarm=X("rgba(255,224,160,1)"),this.glowCool=X("rgba(176,226,255,1)"),this.glowWhite=X("rgba(255,255,255,1)"),this.seedParticles(),this.resize(),typeof ResizeObserver<"u"){const i=new ResizeObserver(()=>this.resize());i.observe(t),this.resizeObserver=i}window.addEventListener("resize",this.onWindowResize),window.addEventListener("pointermove",this.onPointerMove,{passive:!0}),t.addEventListener("pointerdown",this.onCanvasPointerDown),document.addEventListener("visibilitychange",this.onVisibility),this.setProgress(0)}seedParticles(){this.particles=[];for(let t=0;t<this.tier.particleCount;t+=1){const e=this.random;this.particles.push({nx:e(),ny:e(),phase:e()*Math.PI*2,speed:.35+e()*.7,size:.55+e()*.9,ringAngle:e()*Math.PI*2,ringRadius:.75+e()*.5,ox:0,oy:0,vx:0,vy:0,cool:e()>.72})}this.ambientLeaves=[];for(let t=0;t<this.tier.leafCount;t+=1){const e=this.random;this.ambientLeaves.push({nx:e(),ny:e(),speed:.018+e()*.026,sway:16+e()*26,phase:e()*Math.PI*2,spin:(e()>.5?1:-1)*(.5+e()*.8),size:7+e()*6,color:Math.floor(e()*S.length)})}}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?.clientWidth??window.innerWidth),a=Math.max(1,t?.clientHeight??window.innerHeight),i=this.tier.pixelRatio;this.width=e,this.height=a,this.canvas.width=Math.round(e*i),this.canvas.height=Math.round(a*i),this.ctx&&this.ctx.setTransform(i,0,0,i,0,0),this.reducedMotion&&this.draw()}onWindowResize=()=>this.resize();onVisibility=()=>{document.hidden?this.stop():this.reducedMotion||this.start()};onPointerMove=t=>{const e=t.clientX,a=t.clientY,i=Math.hypot(e-this.targetX,a-this.targetY);i>.5&&(this.pointerActivity=Math.min(2.4,this.pointerActivity+i*.012)),this.targetX=e,this.targetY=a,this.hasPointer||(this.hasPointer=!0,this.pointerX=e,this.pointerY=a)};onCanvasPointerDown=t=>{if(t.button!==0)return;const e=t.clientX,a=t.clientY;this.targetX=e,this.targetY=a,this.hasPointer=!0,this.pointerActivity=Math.min(2.4,this.pointerActivity+.8),this.burstParticles(e,a,1),a<this.height*.5?this.shootStarAt(e,a):this.rippleAt(e,a,1),this.reducedMotion&&this.draw()};setProgress(t){const e=v(t);if(Math.abs(e-this.progress)<5e-4&&this.mix.day+this.mix.dusk+this.mix.night>0)return;this.progress=e;const a=z(e);this.mix=a,this.layers.day.style.opacity=a.day.toFixed(3),this.layers.dusk.style.opacity=a.dusk.toFixed(3),this.layers.night.style.opacity=a.night.toFixed(3);const i=(1-a.nightAmount)*.36+a.day*.1,o=a.nightAmount*.22;this.layers.tint.style.background=`linear-gradient(180deg, rgba(255,168,104,${i.toFixed(3)}) 0%, rgba(255,132,88,${(i*.35).toFixed(3)}) 46%, rgba(28,44,120,${o.toFixed(3)}) 100%)`,this.root.style.setProperty("--scene-progress",e.toFixed(3)),this.reducedMotion&&this.draw()}setMotionReduced(t){t!==this.tier.reducedMotion&&(this.tier.reducedMotion=t,this.reducedMotion=t,t?(this.stop(),this.draw()):this.start())}triggerLeafBurst(){const t=this.width*.13,e=this.height*.32;for(let a=0;a<B;a+=1){this.burstLeaves.length>=B*2&&this.burstLeaves.shift();const i=-Math.PI*.5+(this.random()-.5)*2.1,o=170+this.random()*330;this.burstLeaves.push({x:t+(this.random()-.5)*110,y:e+(this.random()-.5)*90,vx:Math.cos(i)*o,vy:Math.sin(i)*o-60,rot:this.random()*Math.PI*2,vr:(this.random()-.5)*7,size:8+this.random()*8,life:1.7+this.random()*1.2,maxLife:2.6,color:Math.floor(this.random()*S.length)})}this.burstParticles(t,e,.7),this.reducedMotion&&this.draw()}triggerRipple(){this.rippleAt(this.width*.5,this.height*.7,1.25),this.reducedMotion&&this.draw()}triggerStar(){this.shootStarAt(this.width*(.55+this.random()*.28),this.height*(.12+this.random()*.18)),this.reducedMotion&&this.draw()}triggerFireflies(){const t=this.width*.5,e=this.height*.58;for(let a=0;a<40;a+=1){this.sparks.length>=it&&this.sparks.shift();const i=this.random()*Math.PI*2,o=20+this.random()*95;this.sparks.push({x:t+(this.random()-.5)*this.width*.5,y:e+(this.random()-.5)*this.height*.28,vx:Math.cos(i)*o,vy:Math.sin(i)*o-26,phase:this.random()*Math.PI*2,size:.7+this.random()*.9,life:2.4+this.random()*2.2,maxLife:4.6,cool:this.random()>.78})}this.burstParticles(t,e,.8),this.reducedMotion&&this.draw()}rippleAt(t,e,a=1){this.ripples.length>=et&&this.ripples.shift(),this.ripples.push({x:t,y:e,age:this.reducedMotion?.42:0,maxAge:2.2,strength:Math.min(1.5,a)})}shootStarAt(t,e){this.stars.length>=st&&this.stars.shift();const a=-.9-this.random()*.5,i=620+this.random()*240;this.stars.push({x:Math.min(this.width*.92,Math.max(this.width*.1,t)),y:Math.min(this.height*.55,Math.max(this.height*.06,e)),vx:a*i,vy:i*(.32+this.random()*.16),life:1.1,maxLife:1.1})}burstParticles(t,e,a){for(const i of this.particles){const o=i.nx*this.width+i.ox,d=i.ny*this.height+i.oy,n=o-t,r=d-e,c=Math.hypot(n,r);if(c>260)continue;const l=(1-c/260)*(rt(this.mix)?1:.8)*a,h=Math.atan2(r,n)||this.random()*Math.PI*2,p=(160+this.random()*280)*l;i.vx+=Math.cos(h)*p,i.vy+=Math.sin(h)*p}}start(){if(!(this.running||this.destroyed)){if(this.reducedMotion){this.draw();return}this.running=!0,this.lastFrame=performance.now(),this.raf=requestAnimationFrame(this.frame)}}stop(){this.running=!1,this.raf&&cancelAnimationFrame(this.raf),this.raf=0}frame=t=>{if(!this.running||this.destroyed)return;this.raf=requestAnimationFrame(this.frame);const e=Math.min(.05,Math.max(.001,(t-this.lastFrame)/1e3));this.lastFrame=t,this.time+=e,this.step(e),this.draw()};step(t){if(this.pointerActivity*=Math.exp(-2.6*t),this.hasPointer){const i=Math.min(1,t*7);this.pointerX+=(this.targetX-this.pointerX)*i,this.pointerY+=(this.targetY-this.pointerY)*i}else this.pointerX+=(this.width*.5-this.pointerX)*Math.min(1,t*2),this.pointerY+=(this.height*.45-this.pointerY)*Math.min(1,t*2);const e=this.pointerX/this.width*2-1,a=this.pointerY/this.height*2-1;this.pxNorm+=(e-this.pxNorm)*Math.min(1,t*4),this.pyNorm+=(a-this.pyNorm)*Math.min(1,t*4),(Math.abs(this.pxNorm-this.lastParallaxX)>.002||Math.abs(this.pyNorm-this.lastParallaxY)>.002)&&(this.lastParallaxX=this.pxNorm,this.lastParallaxY=this.pyNorm,this.root.style.setProperty("--parallax-x",this.pxNorm.toFixed(3)),this.root.style.setProperty("--parallax-y",this.pyNorm.toFixed(3)));for(const i of this.ambientLeaves)i.ny+=i.speed*t*(.7+this.mix.nightAmount*.35),i.ny>1.08&&(i.ny-=1.14);for(const i of this.particles){i.ox+=i.vx*t,i.oy+=i.vy*t;const o=Math.exp(-2.8*t);i.vx*=o,i.vy*=o,i.ox*=Math.exp(-1.4*t),i.oy*=Math.exp(-1.4*t)}for(let i=this.burstLeaves.length-1;i>=0;i-=1){const o=this.burstLeaves[i];if(o.life-=t,o.life<=0){this.burstLeaves.splice(i,1);continue}o.vy+=150*t,o.vx*=Math.exp(-.7*t),o.x+=(o.vx+Math.sin(this.time*2.2+o.rot)*26)*t,o.y+=o.vy*t,o.rot+=o.vr*t}for(let i=this.ripples.length-1;i>=0;i-=1)this.ripples[i].age+=t,this.ripples[i].age>=this.ripples[i].maxAge&&this.ripples.splice(i,1);for(let i=this.stars.length-1;i>=0;i-=1){const o=this.stars[i];o.life-=t,o.x+=o.vx*t,o.y+=o.vy*t,o.life<=0&&this.stars.splice(i,1)}for(let i=this.sparks.length-1;i>=0;i-=1){const o=this.sparks[i];if(o.life-=t,o.life<=0){this.sparks.splice(i,1);continue}o.vx*=Math.exp(-.55*t),o.vy=o.vy*Math.exp(-.55*t)-5*t,o.x+=(o.vx+Math.sin(this.time*1.4+o.phase)*24)*t,o.y+=o.vy*t}this.starTimer+=t,this.mix.nightAmount>.55&&this.starTimer>7.5&&(this.starTimer=0,this.random()>.35&&(this.starTimer=2+this.random()*6,this.shootStarAt(this.width*(.2+this.random()*.6),this.height*(.08+this.random()*.2))))}drawLeaf(t,e,a,i,o,d){const n=this.ctx;n&&(n.save(),n.translate(t,e),n.rotate(i),n.globalAlpha=d,n.fillStyle=o,n.beginPath(),n.moveTo(0,-a),n.bezierCurveTo(a*.72,-a*.4,a*.62,a*.42,0,a),n.bezierCurveTo(-a*.62,a*.42,-a*.72,-a*.4,0,-a),n.fill(),n.globalAlpha=d*.55,n.strokeStyle="#fff4d4",n.lineWidth=.8,n.beginPath(),n.moveTo(0,-a*.85),n.lineTo(0,a*.88),n.stroke(),n.restore())}draw(){const t=this.ctx;if(!t)return;const e=this.width,a=this.height,i=this.mix.nightAmount;if(t.clearRect(0,0,e,a),this.ripples.length){t.save(),t.globalCompositeOperation="lighter";for(const n of this.ripples){const r=n.age/n.maxAge,c=1-Math.pow(1-r,2.2),l=(1-r)*(1-r)*.65*n.strength,h=Math.min(e,a)*.16*n.strength,p=i>.55?"190, 224, 255":"255, 244, 220";for(let m=0;m<3;m+=1){const f=v(c-m*.11);if(f<=0)continue;const g=14+f*h;t.strokeStyle=`rgba(${p}, ${l*(1-m*.28)})`,t.lineWidth=Math.max(.8,2.2-m*.45),t.beginPath(),t.ellipse(n.x,n.y,g,g*.4,0,0,Math.PI*2),t.stroke()}}t.restore()}t.save();for(const n of this.ambientLeaves){const r=n.nx*e+Math.sin(this.time*.6+n.phase)*n.sway+this.pointerActivity*12,c=n.ny*a*.95-a*.02,l=(.55+(1-i)*.25)*(.75+.25*Math.sin(this.time*.8+n.phase));this.drawLeaf(r,c,n.size,this.time*n.spin+n.phase,S[n.color],l)}for(const n of this.burstLeaves){const r=v(n.life/.7)*.95;this.drawLeaf(n.x,n.y,n.size,n.rot,S[n.color],r)}if(t.restore(),this.sparks.length){t.save(),t.globalCompositeOperation="lighter";for(const n of this.sparks){const r=n.life/n.maxLife,c=.65+.35*Math.sin(this.time*3.4+n.phase),l=v(n.life/.9)*v((n.maxLife-n.life)/.35)*c,h=15*n.size*(1+(1-r)*.4),p=n.cool?this.glowCool:this.glowWarm;t.globalAlpha=Math.min(.95,l),t.drawImage(p,n.x-h,n.y-h,h*2,h*2)}t.restore()}t.save(),t.globalCompositeOperation="lighter";const o=Math.min(270,Math.max(190,Math.min(e,a)*.26)),d=Math.min(92,Math.max(58,Math.min(e,a)*.085))+Math.sin(this.time*1.7)*4;for(const n of this.particles){const r=n.nx*e+Math.sin(this.time*n.speed+n.phase)*38,c=n.ny*a+Math.cos(this.time*n.speed*.8+n.phase*1.3)*26-i*12*n.speed;let l=r,h=c;if(this.hasPointer){const y=l-this.pointerX,x=h-this.pointerY,L=Math.hypot(y,x),Y=nt(o,46,L)*.94;if(Y>.01){const N=n.ringAngle+this.time*(1.15+n.speed*.35),K=this.pointerX+Math.cos(N)*d*n.ringRadius,_=this.pointerY+Math.sin(N)*d*n.ringRadius*.68+Math.sin(this.time*2+n.phase)*5;l=l+(K-l)*Y,h=h+(_-h)*Y}}l+=n.ox,h+=n.oy;const p=.55+.45*Math.sin(this.time*(1.1+n.speed*1.8)+n.phase*5),m=.42*p,f=.92*p,g=m+(f-m)*i,u=(2.6+n.size*4.2)*(1+i*.35)*(1+this.pointerActivity*.08),w=n.cool&&i>.35?this.glowCool:n.cool?this.glowWhite:this.glowWarm;t.globalAlpha=Math.min(.95,g),t.drawImage(w,l-u,h-u,u*2,u*2)}if(t.restore(),this.stars.length){t.save(),t.globalCompositeOperation="lighter";for(const n of this.stars){const r=n.life/n.maxLife,c=n.x-n.vx*.17,l=n.y-n.vy*.17,h=t.createLinearGradient(n.x,n.y,c,l);h.addColorStop(0,`rgba(255, 250, 235, ${.95*r})`),h.addColorStop(.35,`rgba(255, 232, 190, ${.42*r})`),h.addColorStop(1,"rgba(255, 232, 190, 0)"),t.strokeStyle=h,t.lineWidth=2.2,t.lineCap="round",t.beginPath(),t.moveTo(n.x,n.y),t.lineTo(c,l),t.stroke(),t.globalAlpha=r,t.drawImage(this.glowWhite,n.x-22,n.y-22,44,44)}t.restore()}}destroy(){this.destroyed=!0,this.stop(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("pointermove",this.onPointerMove),this.canvas.removeEventListener("pointerdown",this.onCanvasPointerDown),document.removeEventListener("visibilitychange",this.onVisibility),this.resizeObserver?.disconnect()}}function rt(s){return s.day+s.dusk>.05}function H(s){const t=Math.max(0,Math.min(1,s));return t<.24?"黄昏":t<.5?"日落":t<.76?"暮色":"星夜"}function ct(s,t,e,a=.22){const i=s.left+s.width/2,o=s.top+s.height/2;return{x:(t-i)*a,y:(e-o)*a}}function lt(s,t,e,a=7){const i=Math.max(-1,Math.min(1,(t-s.left)/Math.max(1,s.width)*2-1));return{rx:-Math.max(-1,Math.min(1,(e-s.top)/Math.max(1,s.height)*2-1))*a,ry:i*a}}function j(s,t,e){s.style.setProperty("--tx",`${t.toFixed(2)}px`),s.style.setProperty("--ty",`${e.toFixed(2)}px`)}function ht(s){const t=[],e=(r,c,l,h)=>{r.addEventListener(c,l,h),t.push(()=>r.removeEventListener(c,l,h))};s.reducedMotion||e(window,"pointerdown",r=>{const c=r;if(c.button!==0)return;const l=document.createElement("span");l.className="click-ripple",l.style.left=`${c.clientX}px`,l.style.top=`${c.clientY}px`,document.body.appendChild(l),window.setTimeout(()=>l.remove(),650)},{passive:!0});const a=Array.from(document.querySelectorAll("[data-magnetic]"));for(const r of a)e(r,"pointermove",c=>{if(s.reducedMotion)return;const l=c,h=r.getBoundingClientRect(),p=ct(h,l.clientX,l.clientY,r.dataset.magnetic==="strong"?.32:.2);j(r,p.x,p.y)}),e(r,"pointerleave",()=>j(r,0,0));const i=Array.from(document.querySelectorAll("[data-tilt]"));for(const r of i)e(r,"pointermove",c=>{if(s.reducedMotion)return;const l=c,h=r.getBoundingClientRect(),p=lt(h,l.clientX,l.clientY,6);r.style.setProperty("--rx",`${p.rx.toFixed(2)}deg`),r.style.setProperty("--ry",`${p.ry.toFixed(2)}deg`),r.style.setProperty("--glow-x",`${((l.clientX-h.left)/h.width*100).toFixed(1)}%`),r.style.setProperty("--glow-y",`${((l.clientY-h.top)/h.height*100).toFixed(1)}%`)}),e(r,"pointerleave",()=>{r.style.setProperty("--rx","0deg"),r.style.setProperty("--ry","0deg")});const o=Array.from(document.querySelectorAll("[data-toy]"));for(const r of o)e(r,"click",()=>{const c=r.dataset.toy;c&&s.onToyButton(c)});const d=document.querySelector("[data-sound]");d&&e(d,"click",()=>{const r=s.onSoundToggle();d.setAttribute("aria-pressed",String(r)),d.classList.toggle("is-on",r);const c=d.querySelector("[data-sound-label]");c&&(c.textContent=r?"关闭声音":"打开声音")});const n=Array.from(document.querySelectorAll("[data-reveal]"));if(typeof IntersectionObserver=="function"&&!s.reducedMotion){const r=new IntersectionObserver(c=>{for(const l of c)l.isIntersecting&&(l.target.classList.add("is-visible"),r.unobserve(l.target))},{threshold:.18,rootMargin:"0px 0px -8% 0px"});for(const c of n)r.observe(c);t.push(()=>r.disconnect())}else for(const r of n)r.classList.add("is-visible");return()=>{for(const r of t)r()}}const dt=Z(),b={leaf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C11 4 5 9 5 16c0 1.7.5 3 1.2 4C10 12 15 8 20 6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M5 16c0-5 4-9 11-10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".55"/></svg>',ripple:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4.2" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="4.5" ry="2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/></svg>',star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8L11 3Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.5 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" fill="currentColor" opacity=".7"/></svg>',fireflies:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="9" r="2" fill="currentColor" opacity=".85"/><circle cx="16" cy="6" r="1.4" fill="currentColor" opacity=".7"/><circle cx="14" cy="14" r="2.3" fill="currentColor" opacity=".9"/><circle cx="19" cy="17" r="1.3" fill="currentColor" opacity=".65"/><circle cx="8" cy="18" r="1.5" fill="currentColor" opacity=".7"/></svg>',sound:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18V6L7.4 9.5H4Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'},W=["Crayon’s Forest","Golden hour to starry night","AI 日报 · 每日一期","Vue 3 Demos","反重力粒子 · 湖面涟漪 · 流星","Scroll · Move · Click"];function pt(){return dt.map(({id:s,href:t,label:e,place:a})=>`
    <a class="hotspot" data-hotspot="${s}" href="${t}" aria-label="${a} · ${e}">
      <span class="hotspot-dot" aria-hidden="true"></span>
      <span class="hotspot-copy"><small>${a}</small><strong>${e}</strong></span>
    </a>`).join("")}function ut(){return[...W,...W].map(t=>`<span class="ticker-item">${t}<i aria-hidden="true">✦</i></span>`).join("")}const $=s=>`./scene/${s}-1100.webp 1100w, ./scene/${s}-1800.webp 1800w`;document.querySelector("#app").innerHTML=`
  <div class="intro-veil" aria-hidden="true">
    <div class="intro-inner">
      <span class="intro-mark">✦</span>
      <span class="intro-name">Crayon’s Forest</span>
      <span class="intro-line"></span>
    </div>
  </div>

  <div class="page-veil" aria-hidden="true">
    <span class="page-veil-mark">✦</span>
    <span class="page-veil-name">Crayon’s Forest</span>
  </div>

  <div class="world" aria-hidden="false">
    <div class="scene-layer scene-day">
      <img src="./scene/lake-1800.webp" srcset="${$("lake")}" sizes="100vw" alt="" fetchpriority="high" decoding="async" />
    </div>
    <div class="scene-layer scene-dusk">
      <img src="./scene/dusk-1800.webp" srcset="${$("dusk")}" sizes="100vw" alt="" loading="lazy" decoding="async" />
    </div>
    <div class="scene-layer scene-night">
      <img src="./scene/night-1800.webp" srcset="${$("night")}" sizes="100vw" alt="" loading="lazy" decoding="async" />
    </div>
    <div class="scene-tint" aria-hidden="true"></div>
    <canvas class="fx-canvas" aria-label="可交互的粒子与流星画面"></canvas>
    <div class="scene-grade" aria-hidden="true"></div>
    <nav class="hotspots" aria-label="森林地图">${pt()}</nav>
    <div class="grain" aria-hidden="true"></div>
  </div>

  <header class="site-header">
    <a class="brand" href="#top" data-magnetic="strong">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 2.5 18 11h-3.6l4 6.5H5.6l4-6.5H6L12 2.5Z" fill="currentColor"/><rect x="11" y="17.5" width="2" height="4" rx="1" fill="currentColor" opacity=".7"/></svg>
      </span>
      <span>Crayon’s Forest</span>
    </a>
    <nav class="site-nav" aria-label="主导航">
      <a href="#about" data-magnetic><i>01</i>关于</a>
      <a href="#projects" data-magnetic><i>02</i>作品</a>
      <a href="../ai-daily/site/" data-magnetic><i>03</i>AI 日报</a>
      <a href="../vue3-demos/" data-magnetic><i>04</i>Vue 3 Demos</a>
    </nav>
  </header>

  <nav class="chapter-rail" aria-label="章节导航">
    <a href="#top" data-chapter="0"><span>序章</span><i></i></a>
    <a href="#about" data-chapter="1"><span>小屋</span><i></i></a>
    <a href="#projects" data-chapter="2"><span>作品</span><i></i></a>
    <a href="#play" data-chapter="3"><span>游乐场</span><i></i></a>
  </nav>

  <main>
    <section class="hero" id="top">
      <div class="hero-inner">
        <p class="hero-kicker" data-reveal><span class="kicker-dot" aria-hidden="true"></span>Interactive forest · 黄昏到星夜</p>
        <h1 class="hero-title">
          <span class="title-line"><span class="title-word">Crayon’s</span></span>
          <em class="title-line em-line"><span class="title-word">Forest</span></em>
        </h1>
        <p class="hero-lede" data-reveal>在做小工具，也在森林边收集灵感。</p>
        <div class="hero-actions" data-reveal>
          <a class="btn btn-solid" href="#projects" data-magnetic>看看作品 ${b.arrow}</a>
          <a class="btn btn-ghost" href="#play" data-magnetic>去场景里玩</a>
        </div>
      </div>
      <div class="scroll-cue" aria-hidden="true"><span>向下滚动，走进黄昏</span><i></i></div>
    </section>

    <section class="panel about" id="about" data-reveal>
      <div class="panel-inner about-grid">
        <div class="section-head">
          <p class="eyebrow"><span>01</span> 小屋 · About</p>
          <h2>森林边的小屋</h2>
          <p class="about-lede">在做小工具，也在森林边收集灵感。</p>
        </div>
        <div class="section-body">
          <p class="about-note">这是一片会回应的黄昏：背景随滚动与时间滑块在湖面、暮色和星空之间流动，鼠标会卷起一圈星环般的粒子。点击画面的上半部放一颗流星，下半部荡开湖面涟漪，也可以摇落树叶、撒一把萤火。</p>
          <ul class="about-facts">
            <li><span>01</span><strong>流动场景</strong><em>精选影像 · 昼夜交叉淡入 · 指针视差</em></li>
            <li><span>02</span><strong>可玩的角落</strong><em>反重力粒子 · 湖面涟漪 · 摇树叶 · 放流星</em></li>
            <li><span>03</span><strong>两个据点</strong><em>AI 日报图书馆 · Vue 3 Demos 传送门</em></li>
          </ul>
          <a class="link-arrow" href="${I.github}" data-magnetic>GitHub ${b.arrow}</a>
        </div>
      </div>
    </section>

    <section class="panel projects" id="projects" data-reveal>
      <div class="panel-inner">
        <div class="section-head row">
          <div>
            <p class="eyebrow"><span>02</span> 工作台 · Projects</p>
            <h2>从森林出发的两个入口</h2>
          </div>
          <p class="section-note">推门进去看看，或者回到场景里找它们。</p>
        </div>
        <div class="project-grid">
          <a class="project-card card-ai" href="../ai-daily/site/" data-tilt data-magnetic="strong">
            <div class="card-art">
              <img src="./shots/ai-daily.jpg" alt="AI 日报归档页预览" loading="lazy" />
              <span class="card-tag">Library · 每日更新</span>
            </div>
            <div class="card-body">
              <div class="card-row"><small>图书馆</small><span>01</span></div>
              <h3>AI 日报</h3>
              <p>自动汇集 50+ 信源的每日 AI 日报，每天一期，带原文链接。</p>
              <span class="card-cta">进入图书馆 ${b.arrow}</span>
            </div>
          </a>
          <a class="project-card card-vue" href="../vue3-demos/" data-tilt data-magnetic="strong">
            <div class="card-art">
              <img src="./shots/vue3-demos.jpg" alt="Vue 3 Demos 首页预览" loading="lazy" />
              <span class="card-tag">Portal · 交互实验</span>
            </div>
            <div class="card-body">
              <div class="card-row"><small>传送门</small><span>02</span></div>
              <h3>Vue 3 Demos</h3>
              <p>一组 Vue 3 交互演示，推开门看看组件能做到什么。</p>
              <span class="card-cta">穿过传送门 ${b.arrow}</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="panel playground" id="play" data-reveal>
      <div class="panel-inner play-grid">
        <div class="section-head">
          <p class="eyebrow"><span>03</span> 游乐场 · Playground</p>
          <h2>在森林里玩一会儿</h2>
          <p class="play-note">移动鼠标，粒子会绕成星环；点击画面上半部的天空放流星，下半部的湖面荡开涟漪。也可以拖动时间滑块，把森林从黄昏拨到星夜。</p>
        </div>
        <div class="toy-panel">
          <div class="toy-row">
            <button type="button" class="toy-btn" data-toy="leaf" data-magnetic>${b.leaf}<span>摇一摇树叶</span></button>
            <button type="button" class="toy-btn" data-toy="ripple" data-magnetic>${b.ripple}<span>点一下湖面</span></button>
            <button type="button" class="toy-btn" data-toy="star" data-magnetic>${b.star}<span>放一颗流星</span></button>
            <button type="button" class="toy-btn" data-toy="fireflies" data-magnetic>${b.fireflies}<span>撒一把萤火</span></button>
          </div>
          <div class="time-travel">
            <div class="time-row">
              <label for="time-range">时间旅行</label>
              <span data-time-label>黄昏</span>
            </div>
            <input id="time-range" class="time-range" type="range" min="0" max="1000" step="1" value="0" data-time-range />
            <div class="time-ticks" aria-hidden="true"><span>黄昏</span><span>日落</span><span>暮色</span><span>星夜</span></div>
          </div>
          <div class="sound-row">
            <button type="button" class="sound-btn" data-sound aria-pressed="false" data-magnetic>
              ${b.sound}<span data-sound-label>打开声音</span>
            </button>
            <span class="sound-hint">合成风声 + 五声音阶提示音，默认静音</span>
          </div>
        </div>
      </div>
    </section>

    <div class="ticker" aria-hidden="true">
      <div class="ticker-track">${ut()}</div>
    </div>

    <footer class="site-footer" data-reveal>
      <div class="footer-brand">
        <span>Crayon’s Forest</span>
        <small>${I.intro}</small>
      </div>
      <div class="footer-links">
        <a href="#top" data-magnetic>回到森林顶部 ↑</a>
        <a href="${I.github}" data-magnetic>GitHub ${b.arrow}</a>
      </div>
    </footer>
  </main>
`;const A=matchMedia("(prefers-reduced-motion: reduce)"),mt=matchMedia("(max-width: 48rem)"),ft=matchMedia("(update: slow)"),gt=tt({narrow:mt.matches,slowUpdate:ft.matches||(navigator.hardwareConcurrency??8)<4,reducedMotion:A.matches,devicePixelRatio:window.devicePixelRatio||1}),yt=U();let M=null;try{M=new ot(document.querySelector(".fx-canvas"),{day:document.querySelector(".scene-day"),dusk:document.querySelector(".scene-dusk"),night:document.querySelector(".scene-night"),tint:document.querySelector(".scene-tint")},gt),M.start()}catch(s){document.documentElement.classList.add("no-fx");for(const t of document.querySelectorAll("[data-toy]"))t.disabled=!0;console.warn("Canvas effects unavailable, falling back to static backdrop",s)}const T=document.querySelector("[data-time-range]"),E=document.querySelector("[data-time-label]"),vt=Array.from(document.querySelectorAll("[data-chapter]")),wt=["top","about","projects","play"].map(s=>document.getElementById(s));let F=null,V=-1;function D(s){Math.abs(s-V)<5e-4||(V=s,M?.setProgress(s),document.documentElement.style.setProperty("--night",s.toFixed(3)))}function R(){const s=Math.max(1,document.documentElement.scrollHeight-window.innerHeight),t=v(window.scrollY/s),e=F??(A.matches?0:t);D(e),document.querySelector(".world")?.classList.toggle("is-scrolled",window.scrollY>window.innerHeight*.58),document.documentElement.classList.toggle("is-scrolled",window.scrollY>24);const a=v(window.scrollY/Math.max(1,window.innerHeight*.72));if(document.documentElement.style.setProperty("--hero-scroll",window.scrollY.toFixed(1)),document.documentElement.style.setProperty("--hero-fade",a.toFixed(3)),T&&E&&F===null){const d=A.matches?0:t;T.value=String(Math.round(d*1e3)),E.textContent=H(d)}const i=window.scrollY+window.innerHeight*.42;let o=0;wt.forEach((d,n)=>{d&&d.offsetTop<=i&&(o=n)}),vt.forEach((d,n)=>d.classList.toggle("is-active",n===o))}T?.addEventListener("input",()=>{const s=v(Number(T.value)/1e3);F=s,D(s),E&&(E.textContent=H(s))});window.addEventListener("scroll",()=>{F=null,R()},{passive:!0});window.addEventListener("resize",R,{passive:!0});A.addEventListener("change",s=>{M?.setMotionReduced(s.matches),R()});ht({reducedMotion:A.matches,onToyButton:s=>{M&&(s==="leaf"?M.triggerLeafBurst():s==="ripple"?M.triggerRipple():s==="star"?M.triggerStar():s==="fireflies"&&M.triggerFireflies())},onSoundToggle:()=>yt.toggle()});const q=document.querySelector(".page-veil");document.addEventListener("click",s=>{if(s.defaultPrevented||s.button!==0||s.metaKey||s.ctrlKey||s.shiftKey||s.altKey)return;const t=s.target?.closest?.("a[href]");if(!t)return;const e=t.getAttribute("href")??"";!e||e.startsWith("#")||/^(https?:|mailto:|tel:)/.test(e)||t.target||A.matches||!q||(s.preventDefault(),q.style.setProperty("--veil-x",`${s.clientX}px`),q.style.setProperty("--veil-y",`${s.clientY}px`),document.documentElement.classList.add("is-leaving"),window.setTimeout(()=>{window.location.href=t.href},520))});window.addEventListener("pageshow",()=>{document.documentElement.classList.remove("is-leaving")});R();let G=!1;function P(){G||(G=!0,requestAnimationFrame(()=>{document.documentElement.classList.add("is-loaded"),document.querySelector(".intro-veil")?.setAttribute("aria-hidden","true")}))}const k=new Image;k.srcset=$("lake");k.sizes="100vw";k.src="./scene/lake-1800.webp";typeof k.decode=="function"?k.decode().then(P).catch(P):(k.onload=P,k.onerror=P);window.setTimeout(P,1400);
