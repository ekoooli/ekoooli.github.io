(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))a(i);new MutationObserver(i=>{for(const n of i)if(n.type==="childList")for(const s of n.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&a(s)}).observe(document,{childList:!0,subtree:!0});function e(i){const n={};return i.integrity&&(n.integrity=i.integrity),i.referrerPolicy&&(n.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?n.credentials="include":i.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function a(i){if(i.ep)return;i.ep=!0;const n=e(i);fetch(i.href,n)}})();const Y=[587.33,659.25,783.99,880,987.77,1174.66];function j(){let o=null,t=null,e=[],a=!1,i=0;const n=()=>{if(o)return o;const r=window.AudioContext??window.webkitAudioContext;if(!r)return null;try{o=new r}catch{o=null}return o},s=()=>{if(!o||!t)return;const r=o.sampleRate*4,c=o.createBuffer(1,r,o.sampleRate),d=c.getChannelData(0);let p=0;for(let m=0;m<r;m+=1){const g=Math.random()*2-1;p=(p+.02*g)/1.02,d[m]=p*3.2}const u=o.createBufferSource();u.buffer=c,u.loop=!0;const w=o.createBiquadFilter();w.type="bandpass",w.frequency.value=520,w.Q.value=.7;const M=o.createGain();M.gain.value=.055;const f=o.createOscillator();f.frequency.value=.07;const v=o.createGain();v.gain.value=.035,f.connect(v).connect(M.gain),u.connect(w).connect(M).connect(t),u.start(),f.start(),e=[u,f]},h=()=>{for(const r of e)try{(r instanceof AudioBufferSourceNode||r instanceof OscillatorNode)&&r.stop(),r.disconnect()}catch{}e=[]},l=r=>{if(!o||!t||!a)return;const c=o.currentTime;if(c-i<.04)return;i=c,({leaf:[4,5],ripple:[2,4],star:[3,5],fireflies:[0,1,2,3]}[r]??[2]).forEach((u,w)=>{const M=Y[u%Y.length],f=c+w*.09,v=o.createOscillator(),m=o.createOscillator(),g=o.createGain();v.type="sine",v.frequency.value=M,m.type="triangle",m.frequency.value=M*2.01,g.gain.setValueAtTime(1e-4,f),g.gain.exponentialRampToValueAtTime(.12,f+.015),g.gain.exponentialRampToValueAtTime(1e-4,f+1.5);const A=o.createGain();A.gain.value=.025,v.connect(g),m.connect(A).connect(g),g.connect(t),v.start(f),m.start(f),v.stop(f+1.6),m.stop(f+1.6)})};return{toggle(){const r=n();return r?a?(a=!1,t&&t.gain.setTargetAtTime(1e-4,r.currentTime,.15),h(),r.suspend(),!1):(a=!0,r.resume(),t||(t=r.createGain(),t.gain.value=.9,t.connect(r.destination)),t.gain.setTargetAtTime(.9,r.currentTime,.2),s(),l("star"),!0):!1},isEnabled(){return a},chime(r){!o||!a||l(r)},destroy(){h(),a=!1;try{o?.close()}catch{}o=null,t=null}}}const $={intro:"在做小工具，也在星海边收集灵感",github:"https://github.com/ekoooli"},V=[{id:"ai-daily",place:"图书馆",label:"AI 日报",href:"../ai-daily/site/"},{id:"vue-demos",place:"传送门",label:"Vue 3 Demos",href:"../vue3-demos/"}];function D(){return[{id:"about",place:"观测站",label:"关于我",href:"#about"},{id:"projects",place:"工作台",label:"作品",href:"#projects"},...V]}function b(o){return Math.min(1,Math.max(0,o))}function G(o){const t=o.narrow,e=o.slowUpdate,a=t||e,i=o.devicePixelRatio??1,n=o.reducedMotion;return{narrow:t,slowUpdate:e,reducedMotion:n,lowPower:a,pixelRatio:Math.min(i,a?1.25:1.75),particleCount:n?48:a?68:136,leafCount:a||n?4:9}}const k=["#d99a4e","#c47a3c","#8fae58","#e0b25c","#6f9b4e"],I=["#e8ecff","#b9a8ff","#9fe6ff","#ffd58f","#ffffff"],O=26,H=8,U=5,_=90,K=220;function Q(o){let t=o>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Z(o,t,e){const a=b((e-o)/(t-o));return a*a*(3-2*a)}function P(o){const t=document.createElement("canvas");t.width=64,t.height=64;const e=t.getContext("2d");if(e){const a=e.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,o),a.addColorStop(.22,o.replace(/[\d.]+\)$/,"0.72)")),a.addColorStop(.55,o.replace(/[\d.]+\)$/,"0.18)")),a.addColorStop(1,o.replace(/[\d.]+\)$/,"0)")),e.fillStyle=a,e.fillRect(0,0,64,64)}return t}class J{canvas;ctx;tier;root=document.documentElement;width=1;height=1;reducedMotion;time=0;running=!1;destroyed=!1;raf=0;lastFrame=0;pointerX=0;pointerY=0;targetX=0;targetY=0;lastMoveX=0;lastMoveY=0;hasPointer=!1;dragging=!1;pointerActivity=0;pxNorm=0;pyNorm=0;lastParallaxX=NaN;lastParallaxY=NaN;random=Q(20261215);particles=[];ambientLeaves=[];burstLeaves=[];ripples=[];stars=[];sparks=[];dust=[];starTimer=0;glowWarm;glowCool;glowWhite;glowViolet;dustSprites;resizeObserver=null;constructor(t,e){if(this.canvas=t,this.tier=e,this.reducedMotion=e.reducedMotion,this.ctx=t.getContext("2d"),this.glowWarm=P("rgba(255,213,143,1)"),this.glowCool=P("rgba(159,230,255,1)"),this.glowWhite=P("rgba(255,255,255,1)"),this.glowViolet=P("rgba(185,168,255,1)"),this.dustSprites=[this.glowWhite,this.glowViolet,this.glowCool,this.glowWarm,this.glowWhite],this.seedParticles(),this.resize(),typeof ResizeObserver<"u"){const a=new ResizeObserver(()=>this.resize());a.observe(t),this.resizeObserver=a}window.addEventListener("resize",this.onWindowResize),window.addEventListener("pointermove",this.onPointerMove,{passive:!0}),window.addEventListener("pointerup",this.onPointerUp,{passive:!0}),window.addEventListener("pointercancel",this.onPointerUp,{passive:!0}),t.addEventListener("pointerdown",this.onCanvasPointerDown),document.addEventListener("visibilitychange",this.onVisibility),this.draw()}seedParticles(){this.particles=[];for(let t=0;t<this.tier.particleCount;t+=1){const e=this.random;this.particles.push({nx:e(),ny:e(),phase:e()*Math.PI*2,speed:.3+e()*.75,size:.45+e()*1.25,ringAngle:e()*Math.PI*2,ringRadius:.68+e()*.62,ox:0,oy:0,vx:0,vy:0,cool:e()>.45})}this.ambientLeaves=[];for(let t=0;t<this.tier.leafCount;t+=1){const e=this.random;this.ambientLeaves.push({nx:e(),ny:e(),speed:.018+e()*.026,sway:16+e()*28,phase:e()*Math.PI*2,spin:(e()>.5?1:-1)*(.5+e()*.8),size:6+e()*6,color:Math.floor(e()*k.length)})}}resize(){const t=this.canvas.parentElement,e=Math.max(1,t?.clientWidth??window.innerWidth),a=Math.max(1,t?.clientHeight??window.innerHeight),i=this.tier.pixelRatio;this.width=e,this.height=a,this.canvas.width=Math.round(e*i),this.canvas.height=Math.round(a*i),this.ctx&&this.ctx.setTransform(i,0,0,i,0,0),this.reducedMotion&&this.draw()}onWindowResize=()=>this.resize();onVisibility=()=>{document.hidden?this.stop():this.reducedMotion||this.start()};emitDust(t,e,a,i,n,s=1){if(!this.reducedMotion)for(let h=0;h<n;h+=1){this.dust.length>=K&&this.dust.shift();const l=this.random,r=5+l()*17,c=l()*Math.PI*2,d=(12+l()*92)*s,p=.65+l()*1.75;this.dust.push({x:t+(l()-.5)*r,y:e+(l()-.5)*r,vx:a*(.1+l()*.35)+Math.cos(c)*d,vy:i*(.1+l()*.35)+Math.sin(c)*d,life:p,maxLife:p,size:(1+l()*2.6)*(.8+s*.5),seed:l()*1e3,color:Math.floor(l()*I.length),twinkle:1.6+l()*4.2})}}onPointerMove=t=>{const e=t.clientX,a=t.clientY,i=e-this.lastMoveX,n=a-this.lastMoveY,s=Math.hypot(i,n);if(this.lastMoveX=e,this.lastMoveY=a,s>.5&&(this.pointerActivity=Math.min(2.6,this.pointerActivity+s*.014)),this.targetX=e,this.targetY=a,!this.hasPointer){this.hasPointer=!0,this.pointerX=e,this.pointerY=a,this.lastMoveX=e,this.lastMoveY=a;return}if(s>1.5){const h=.016666666666666666,l=1.4,r=Math.min(this.dragging?6:3,1+Math.floor(s/(this.dragging?14:38))),c=this.dragging?1.55:1.05;for(let d=0;d<r;d+=1){const p=r===1?1:d/(r-1);this.emitDust(e-i*(1-p),a-n*(1-p),i/h*l*.12,n/h*l*.12,1,c)}}};onPointerUp=()=>{this.dragging&&(this.dragging=!1,this.canvas.style.cursor="")};onCanvasPointerDown=t=>{if(t.button!==0)return;const e=t.clientX,a=t.clientY;this.targetX=e,this.targetY=a,this.hasPointer=!0,this.dragging=!0,this.pointerActivity=Math.min(2.6,this.pointerActivity+.8),this.canvas.style.cursor="grabbing",this.burstParticles(e,a,1),this.emitDust(e,a,0,0,22,1.4),a<this.height*.52?this.shootStarAt(e,a):this.rippleAt(e,a,1),this.reducedMotion&&this.draw()};setMotionReduced(t){t!==this.tier.reducedMotion&&(this.tier.reducedMotion=t,this.reducedMotion=t,t?(this.stop(),this.draw()):this.start())}triggerLeafBurst(){const t=this.width*.13,e=this.height*.3;for(let a=0;a<O;a+=1){this.burstLeaves.length>=O*2&&this.burstLeaves.shift();const i=-Math.PI*.5+(this.random()-.5)*2.1,n=170+this.random()*330;this.burstLeaves.push({x:t+(this.random()-.5)*110,y:e+(this.random()-.5)*90,vx:Math.cos(i)*n,vy:Math.sin(i)*n-60,rot:this.random()*Math.PI*2,vr:(this.random()-.5)*7,size:8+this.random()*8,life:1.7+this.random()*1.2,maxLife:2.6,color:Math.floor(this.random()*k.length)})}this.burstParticles(t,e,.7),this.reducedMotion&&this.draw()}triggerRipple(){this.rippleAt(this.width*.5,this.height*.7,1.25),this.reducedMotion&&this.draw()}triggerStar(){this.shootStarAt(this.width*(.5+this.random()*.32),this.height*(.1+this.random()*.2)),this.reducedMotion&&this.draw()}triggerFireflies(){const t=this.width*.5,e=this.height*.56;for(let a=0;a<42;a+=1){this.sparks.length>=_&&this.sparks.shift();const i=this.random()*Math.PI*2,n=20+this.random()*95;this.sparks.push({x:t+(this.random()-.5)*this.width*.5,y:e+(this.random()-.5)*this.height*.28,vx:Math.cos(i)*n,vy:Math.sin(i)*n-26,phase:this.random()*Math.PI*2,size:.7+this.random()*.9,life:2.4+this.random()*2.2,maxLife:4.6,cool:this.random()>.55})}this.burstParticles(t,e,.8),this.emitDust(t,e,0,0,16,1.1),this.reducedMotion&&this.draw()}rippleAt(t,e,a=1){this.ripples.length>=H&&this.ripples.shift(),this.ripples.push({x:t,y:e,age:this.reducedMotion?.42:0,maxAge:2.2,strength:Math.min(1.5,a)})}shootStarAt(t,e){this.stars.length>=U&&this.stars.shift();const a=-.9-this.random()*.5,i=640+this.random()*260;this.stars.push({x:Math.min(this.width*.92,Math.max(this.width*.12,t)),y:Math.min(this.height*.55,Math.max(this.height*.06,e)),vx:a*i,vy:i*(.3+this.random()*.18),life:1.1,maxLife:1.1})}burstParticles(t,e,a){for(const i of this.particles){const n=i.nx*this.width+i.ox,s=i.ny*this.height+i.oy,h=n-t,l=s-e,r=Math.hypot(h,l);if(r>280)continue;const c=(1-r/280)*a,d=Math.atan2(l,h)||this.random()*Math.PI*2,p=(160+this.random()*300)*c;i.vx+=Math.cos(d)*p,i.vy+=Math.sin(d)*p}}start(){if(!(this.running||this.destroyed)){if(this.reducedMotion){this.draw();return}this.running=!0,this.lastFrame=performance.now(),this.raf=requestAnimationFrame(this.frame)}}stop(){this.running=!1,this.raf&&cancelAnimationFrame(this.raf),this.raf=0}frame=t=>{if(!this.running||this.destroyed)return;this.raf=requestAnimationFrame(this.frame);const e=Math.min(.05,Math.max(.001,(t-this.lastFrame)/1e3));this.lastFrame=t,this.time+=e,this.step(e),this.draw()};step(t){if(this.pointerActivity*=Math.exp(-2.6*t),this.hasPointer){const i=Math.min(1,t*7);this.pointerX+=(this.targetX-this.pointerX)*i,this.pointerY+=(this.targetY-this.pointerY)*i}else this.pointerX+=(this.width*.5-this.pointerX)*Math.min(1,t*2),this.pointerY+=(this.height*.45-this.pointerY)*Math.min(1,t*2);const e=this.pointerX/this.width*2-1,a=this.pointerY/this.height*2-1;this.pxNorm+=(e-this.pxNorm)*Math.min(1,t*4),this.pyNorm+=(a-this.pyNorm)*Math.min(1,t*4),(Math.abs(this.pxNorm-this.lastParallaxX)>.002||Math.abs(this.pyNorm-this.lastParallaxY)>.002)&&(this.lastParallaxX=this.pxNorm,this.lastParallaxY=this.pyNorm,this.root.style.setProperty("--parallax-x",this.pxNorm.toFixed(3)),this.root.style.setProperty("--parallax-y",this.pyNorm.toFixed(3))),this.dragging&&this.emitDust(this.pointerX,this.pointerY,Math.sin(this.time*7)*30,Math.cos(this.time*5.4)*30,3,1.4);for(const i of this.ambientLeaves)i.ny+=i.speed*t*.82,i.ny>1.08&&(i.ny-=1.14);for(const i of this.particles){i.ox+=i.vx*t,i.oy+=i.vy*t;const n=Math.exp(-2.8*t);i.vx*=n,i.vy*=n,i.ox*=Math.exp(-1.4*t),i.oy*=Math.exp(-1.4*t)}for(let i=this.dust.length-1;i>=0;i-=1){const n=this.dust[i];if(n.life-=t,n.life<=0){this.dust.splice(i,1);continue}const s=Math.sin(this.time*.9+n.seed)*26+Math.cos(this.time*1.7+n.seed*.6)*16,h=Math.cos(this.time*1.1+n.seed*1.3)*24+Math.sin(this.time*2.1+n.seed*.4)*14;n.vx+=(s-n.vx*.9)*t*1.4,n.vy+=(h-n.vy*.9-10)*t*1.4,n.x+=n.vx*t,n.y+=n.vy*t}for(let i=this.burstLeaves.length-1;i>=0;i-=1){const n=this.burstLeaves[i];if(n.life-=t,n.life<=0){this.burstLeaves.splice(i,1);continue}n.vy+=150*t,n.vx*=Math.exp(-.7*t),n.x+=(n.vx+Math.sin(this.time*2.2+n.rot)*26)*t,n.y+=n.vy*t,n.rot+=n.vr*t}for(let i=this.ripples.length-1;i>=0;i-=1)this.ripples[i].age+=t,this.ripples[i].age>=this.ripples[i].maxAge&&this.ripples.splice(i,1);for(let i=this.stars.length-1;i>=0;i-=1){const n=this.stars[i];n.life-=t,n.x+=n.vx*t,n.y+=n.vy*t,n.life<=0&&this.stars.splice(i,1)}for(let i=this.sparks.length-1;i>=0;i-=1){const n=this.sparks[i];if(n.life-=t,n.life<=0){this.sparks.splice(i,1);continue}n.vx*=Math.exp(-.55*t),n.vy=n.vy*Math.exp(-.55*t)-5*t,n.x+=(n.vx+Math.sin(this.time*1.4+n.phase)*24)*t,n.y+=n.vy*t}this.starTimer+=t,this.starTimer>5.5&&(this.starTimer=0,this.random()>.3&&(this.starTimer=1.5+this.random()*4.5,this.shootStarAt(this.width*(.18+this.random()*.64),this.height*(.07+this.random()*.2))))}drawLeaf(t,e,a,i,n,s){const h=this.ctx;h&&(h.save(),h.translate(t,e),h.rotate(i),h.globalAlpha=s,h.fillStyle=n,h.beginPath(),h.moveTo(0,-a),h.bezierCurveTo(a*.72,-a*.4,a*.62,a*.42,0,a),h.bezierCurveTo(-a*.62,a*.42,-a*.72,-a*.4,0,-a),h.fill(),h.globalAlpha=s*.55,h.strokeStyle="#fff4d4",h.lineWidth=.8,h.beginPath(),h.moveTo(0,-a*.85),h.lineTo(0,a*.88),h.stroke(),h.restore())}draw(){const t=this.ctx;if(!t)return;const e=this.width,a=this.height;if(t.clearRect(0,0,e,a),this.ripples.length){t.save(),t.globalCompositeOperation="lighter";for(const s of this.ripples){const h=s.age/s.maxAge,l=1-Math.pow(1-h,2.2),r=(1-h)*(1-h)*.7*s.strength,c=Math.min(e,a)*.17*s.strength;for(let d=0;d<3;d+=1){const p=b(l-d*.11);if(p<=0)continue;const u=14+p*c;t.strokeStyle=`rgba(190, 214, 255, ${r*(1-d*.28)})`,t.lineWidth=Math.max(.8,2.1-d*.45),t.beginPath(),t.ellipse(s.x,s.y,u,u*.4,0,0,Math.PI*2),t.stroke()}}t.restore()}t.save();for(const s of this.ambientLeaves){const h=s.nx*e+Math.sin(this.time*.6+s.phase)*s.sway+this.pointerActivity*12,l=s.ny*a*.95-a*.02,r=.42+.22*Math.sin(this.time*.8+s.phase);this.drawLeaf(h,l,s.size,this.time*s.spin+s.phase,k[s.color],r)}for(const s of this.burstLeaves){const h=b(s.life/.7)*.9;this.drawLeaf(s.x,s.y,s.size,s.rot,k[s.color],h)}if(t.restore(),this.sparks.length){t.save(),t.globalCompositeOperation="lighter";for(const s of this.sparks){const h=s.life/s.maxLife,l=.65+.35*Math.sin(this.time*3.4+s.phase),r=b(s.life/.9)*b((s.maxLife-s.life)/.35)*l,c=15*s.size*(1+(1-h)*.4),d=s.cool?this.glowCool:this.glowWarm;t.globalAlpha=Math.min(.95,r),t.drawImage(d,s.x-c,s.y-c,c*2,c*2)}t.restore()}t.save(),t.globalCompositeOperation="lighter";const i=Math.min(270,Math.max(190,Math.min(e,a)*.26)),n=Math.min(92,Math.max(58,Math.min(e,a)*.085))+Math.sin(this.time*1.7)*4;for(const s of this.particles){const h=s.nx*e+Math.sin(this.time*s.speed+s.phase)*38,l=s.ny*a+Math.cos(this.time*s.speed*.8+s.phase*1.3)*26;let r=h,c=l;if(this.hasPointer){const M=r-this.pointerX,f=c-this.pointerY,v=Math.hypot(M,f),m=Z(i,46,v)*(this.dragging?.88:.94);if(m>.01){const g=s.ringAngle+this.time*(1.15+s.speed*.35)*(this.dragging?1.35:1),A=this.pointerX+Math.cos(g)*n*s.ringRadius,z=this.pointerY+Math.sin(g)*n*s.ringRadius*.68+Math.sin(this.time*2+s.phase)*5;r=r+(A-r)*m,c=c+(z-c)*m}}r+=s.ox,c+=s.oy;const p=.88*(.55+.45*Math.sin(this.time*(1.1+s.speed*1.8)+s.phase*5)),u=(2.4+s.size*4.3)*(1+this.pointerActivity*.09),w=s.cool?s.size>1.35?this.glowWhite:this.glowCool:this.glowWarm;t.globalAlpha=Math.min(.95,p),t.drawImage(w,r-u,c-u,u*2,u*2),s.size>1.35&&(t.globalAlpha=Math.min(.5,p*.5),t.strokeStyle="#eef1ff",t.lineWidth=.8,t.beginPath(),t.moveTo(r-u*1.9,c),t.lineTo(r+u*1.9,c),t.moveTo(r,c-u*1.9),t.lineTo(r,c+u*1.9),t.stroke())}if(t.restore(),this.dust.length){t.save(),t.globalCompositeOperation="lighter";for(const s of this.dust){const h=s.life/s.maxLife,l=b((s.maxLife-s.life)/.12),r=b(s.life/.45),c=.72+.28*Math.sin(this.time*s.twinkle+s.seed),d=l*r*c,p=s.size*(1.4+(1-h)*1.6)*(.8+.2*c);t.globalAlpha=Math.min(.98,d*.95),t.drawImage(this.dustSprites[s.color],s.x-p,s.y-p,p*2,p*2),t.globalAlpha=Math.min(.9,d*.7);const u=p*.42;t.drawImage(this.glowWhite,s.x-u,s.y-u,u*2,u*2),s.size>2.3&&(t.globalAlpha=Math.min(.55,d*.5),t.strokeStyle=I[s.color],t.lineWidth=.7,t.beginPath(),t.moveTo(s.x-p*1.7,s.y),t.lineTo(s.x+p*1.7,s.y),t.moveTo(s.x,s.y-p*1.7),t.lineTo(s.x,s.y+p*1.7),t.stroke())}t.restore()}if(this.stars.length){t.save(),t.globalCompositeOperation="lighter";for(const s of this.stars){const h=s.life/s.maxLife,l=s.x-s.vx*.17,r=s.y-s.vy*.17,c=t.createLinearGradient(s.x,s.y,l,r);c.addColorStop(0,`rgba(255, 250, 245, ${.95*h})`),c.addColorStop(.35,`rgba(196, 214, 255, ${.45*h})`),c.addColorStop(1,"rgba(196, 214, 255, 0)"),t.strokeStyle=c,t.lineWidth=2.2,t.lineCap="round",t.beginPath(),t.moveTo(s.x,s.y),t.lineTo(l,r),t.stroke(),t.globalAlpha=h,t.drawImage(this.glowWhite,s.x-22,s.y-22,44,44)}t.restore()}}destroy(){this.destroyed=!0,this.stop(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp),this.canvas.removeEventListener("pointerdown",this.onCanvasPointerDown),document.removeEventListener("visibilitychange",this.onVisibility),this.resizeObserver?.disconnect()}}function tt(o,t,e,a=.22){const i=o.left+o.width/2,n=o.top+o.height/2;return{x:(t-i)*a,y:(e-n)*a}}function et(o,t,e,a=7){const i=Math.max(-1,Math.min(1,(t-o.left)/Math.max(1,o.width)*2-1));return{rx:-Math.max(-1,Math.min(1,(e-o.top)/Math.max(1,o.height)*2-1))*a,ry:i*a}}function F(o,t,e){o.style.setProperty("--tx",`${t.toFixed(2)}px`),o.style.setProperty("--ty",`${e.toFixed(2)}px`)}function st(o){const t=[],e=(l,r,c,d)=>{l.addEventListener(r,c,d),t.push(()=>l.removeEventListener(r,c,d))};o.reducedMotion||e(window,"pointerdown",l=>{const r=l;if(r.button!==0)return;const c=document.createElement("span");c.className="click-ripple",c.style.left=`${r.clientX}px`,c.style.top=`${r.clientY}px`,document.body.appendChild(c),window.setTimeout(()=>c.remove(),650)},{passive:!0});const a=Array.from(document.querySelectorAll("[data-magnetic]"));for(const l of a)e(l,"pointermove",r=>{if(o.reducedMotion)return;const c=r,d=l.getBoundingClientRect(),p=tt(d,c.clientX,c.clientY,l.dataset.magnetic==="strong"?.32:.2);F(l,p.x,p.y)}),e(l,"pointerleave",()=>F(l,0,0));const i=Array.from(document.querySelectorAll("[data-tilt]"));for(const l of i)e(l,"pointermove",r=>{if(o.reducedMotion)return;const c=r,d=l.getBoundingClientRect(),p=et(d,c.clientX,c.clientY,6);l.style.setProperty("--rx",`${p.rx.toFixed(2)}deg`),l.style.setProperty("--ry",`${p.ry.toFixed(2)}deg`),l.style.setProperty("--glow-x",`${((c.clientX-d.left)/d.width*100).toFixed(1)}%`),l.style.setProperty("--glow-y",`${((c.clientY-d.top)/d.height*100).toFixed(1)}%`)}),e(l,"pointerleave",()=>{l.style.setProperty("--rx","0deg"),l.style.setProperty("--ry","0deg")});const n=Array.from(document.querySelectorAll("[data-toy]"));for(const l of n)e(l,"click",()=>{const r=l.dataset.toy;r&&o.onToyButton(r)});const s=document.querySelector("[data-sound]");s&&e(s,"click",()=>{const l=o.onSoundToggle();s.setAttribute("aria-pressed",String(l)),s.classList.toggle("is-on",l);const r=s.querySelector("[data-sound-label]");r&&(r.textContent=l?"关闭声音":"打开声音")});const h=Array.from(document.querySelectorAll("[data-reveal]"));if(typeof IntersectionObserver=="function"&&!o.reducedMotion){const l=new IntersectionObserver(r=>{for(const c of r)c.isIntersecting&&(c.target.classList.add("is-visible"),l.unobserve(c.target))},{threshold:.18,rootMargin:"0px 0px -8% 0px"});for(const r of h)l.observe(r);t.push(()=>l.disconnect())}else for(const l of h)l.classList.add("is-visible");return()=>{for(const l of t)l()}}const it=D(),y={leaf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C11 4 5 9 5 16c0 1.7.5 3 1.2 4C10 12 15 8 20 6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M5 16c0-5 4-9 11-10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".55"/></svg>',ripple:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4.2" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="4.5" ry="2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/></svg>',star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8L11 3Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.5 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" fill="currentColor" opacity=".7"/></svg>',fireflies:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="9" r="2" fill="currentColor" opacity=".85"/><circle cx="16" cy="6" r="1.4" fill="currentColor" opacity=".7"/><circle cx="14" cy="14" r="2.3" fill="currentColor" opacity=".9"/><circle cx="19" cy="17" r="1.3" fill="currentColor" opacity=".65"/><circle cx="8" cy="18" r="1.5" fill="currentColor" opacity=".7"/></svg>',sound:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18V6L7.4 9.5H4Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'},N=["Crayon’s Cosmos","Starry night · 星空主题","AI 日报 · 每日一期","Vue 3 Demos","星尘拖尾 · 银河粒子环 · 流星","Scroll · Move · Drag"],at={about:`
    <path class="ribbon-glow violet" pathLength="1" d="M -4 24 C 16 2 32 0 46 12 S 68 28 84 10 S 97 2 104 12" />
    <path class="ribbon-line violet" pathLength="1" d="M -4 24 C 16 2 32 0 46 12 S 68 28 84 10 S 97 2 104 12" />
    <path class="ribbon-glow ice" pathLength="1" d="M 104 78 C 88 100 70 104 56 90 S 32 74 16 92 S 2 100 -4 88" />
    <path class="ribbon-line ice" pathLength="1" d="M 104 78 C 88 100 70 104 56 90 S 32 74 16 92 S 2 100 -4 88" />
    <path class="ribbon-spark gold" d="M 22 9v5M19.5 11.5h5" />
    <path class="ribbon-spark ice" d="M 78 91v4M76 93h4" />
    <path class="ribbon-spark violet" d="M 90 18v4M88 20h4" />
  `,projects:`
    <path class="ribbon-glow gold" pathLength="1" d="M -4 74 C 18 26 34 94 56 46 S 82 8 104 30" />
    <path class="ribbon-line gold" pathLength="1" d="M -4 74 C 18 26 34 94 56 46 S 82 8 104 30" />
    <path class="ribbon-glow violet" pathLength="1" d="M 104 80 C 82 36 66 98 44 52 S 18 18 -4 44" />
    <path class="ribbon-line violet" pathLength="1" d="M 104 80 C 82 36 66 98 44 52 S 18 18 -4 44" />
    <path class="ribbon-spark ice" d="M 16 36v5M13.5 38.5h5" />
    <path class="ribbon-spark gold" d="M 59 22v4M57 24h4" />
    <path class="ribbon-spark violet" d="M 86 84v4M84 86h4" />
  `,play:`
    <path class="ribbon-glow ice" pathLength="1" d="M 106 20 C 80 -2 44 10 46 32 C 48 52 82 42 86 62 C 90 84 54 98 18 80 S -4 66 10 52" />
    <path class="ribbon-line ice" pathLength="1" d="M 106 20 C 80 -2 44 10 46 32 C 48 52 82 42 86 62 C 90 84 54 98 18 80 S -4 66 10 52" />
    <path class="ribbon-glow violet" pathLength="1" d="M -6 80 C 20 102 56 90 54 68 C 52 48 18 58 14 38 C 10 16 46 2 80 20 S 104 34 90 48" />
    <path class="ribbon-line violet" pathLength="1" d="M -6 80 C 20 102 56 90 54 68 C 52 48 18 58 14 38 C 10 16 46 2 80 20 S 104 34 90 48" />
    <path class="ribbon-spark gold" d="M 24 30v5M21.5 32.5h5" />
    <path class="ribbon-spark ice" d="M 86 12v4M84 14h4" />
    <path class="ribbon-spark violet" d="M 76 84v4M74 86h4" />
  `};function E(o){return`<div class="ribbon-stage" aria-hidden="true"><svg class="ribbon-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${at[o]}</svg></div>`}function ot(){return it.map(({id:o,href:t,label:e,place:a})=>`
    <a class="hotspot" data-hotspot="${o}" href="${t}" aria-label="${a} · ${e}">
      <span class="hotspot-dot" aria-hidden="true"></span>
      <span class="hotspot-copy"><small>${a}</small><strong>${e}</strong></span>
    </a>`).join("")}function nt(){return[...N,...N].map(t=>`<span class="ticker-item">${t}<i aria-hidden="true">✦</i></span>`).join("")}const B=o=>`./scene/${o}-1100.webp 1100w, ./scene/${o}-1800.webp 1800w`;document.querySelector("#app").innerHTML=`
  <div class="intro-veil" aria-hidden="true">
    <div class="intro-inner">
      <span class="intro-mark">✦</span>
      <span class="intro-name">Crayon’s Cosmos</span>
      <span class="intro-line"></span>
    </div>
  </div>

  <div class="page-veil" aria-hidden="true">
    <span class="page-veil-mark">✦</span>
    <span class="page-veil-name">Crayon’s Cosmos</span>
  </div>

  <div class="world" aria-hidden="false">
    <div class="scene-layer scene-starry">
      <img src="./scene/night-1800.webp" srcset="${B("night")}" sizes="100vw" alt="" fetchpriority="high" decoding="async" />
    </div>
    <canvas class="fx-canvas" aria-label="可交互的星空粒子与流星画面"></canvas>
    <div class="scene-grade" aria-hidden="true"></div>
    <nav class="hotspots" aria-label="星空地图">${ot()}</nav>
    <div class="grain" aria-hidden="true"></div>
  </div>

  <header class="site-header">
    <a class="brand" href="#top" data-magnetic="strong">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 2.5 18 11h-3.6l4 6.5H5.6l4-6.5H6L12 2.5Z" fill="currentColor"/><rect x="11" y="17.5" width="2" height="4" rx="1" fill="currentColor" opacity=".7"/></svg>
      </span>
      <span>Crayon’s Cosmos</span>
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
    <a href="#about" data-chapter="1"><span>观测站</span><i></i></a>
    <a href="#projects" data-chapter="2"><span>作品</span><i></i></a>
    <a href="#play" data-chapter="3"><span>游乐场</span><i></i></a>
  </nav>

  <main>
    <section class="hero" id="top">
      <div class="hero-inner">
        <p class="hero-kicker" data-reveal><span class="kicker-dot" aria-hidden="true"></span>Interactive starry night · 星夜漫游</p>
        <h1 class="hero-title">
          <span class="title-line"><span class="title-word">Crayon’s</span></span>
          <em class="title-line em-line"><span class="title-word">Cosmos</span></em>
        </h1>
        <p class="hero-lede" data-reveal>在做小工具，也在星海边收集灵感。</p>
        <div class="hero-actions" data-reveal>
          <a class="btn btn-solid" href="#projects" data-magnetic>看看作品 ${y.arrow}</a>
          <a class="btn btn-ghost" href="#play" data-magnetic>去场景里玩</a>
        </div>
      </div>
      <div class="scroll-cue" aria-hidden="true"><span>向下滚动，漫游星海</span><i></i></div>
    </section>

    <section class="panel about" id="about" data-reveal>
      <div class="panel-inner about-grid" data-ribbon>
        ${E("about")}
        <div class="section-head">
          <p class="eyebrow"><span>01</span> 观测站 · About</p>
          <h2>星海边的观测站</h2>
          <p class="about-lede">在做小工具，也在星海边收集灵感。</p>
        </div>
        <div class="section-body">
          <p class="about-note">这是一片会回应的星空：银河横过雪山与湖面，鼠标划过会带起一串不规则的星尘，拖拽时星尘顺着轨迹散开、打旋。点击画面上半部放一颗流星，下半部荡开湖面涟漪，也可以摇落树叶、撒一把萤火。</p>
          <ul class="about-facts">
            <li><span>01</span><strong>星夜场景</strong><em>银河雪山 · 指针视差 · 自动流星</em></li>
            <li><span>02</span><strong>可玩的角落</strong><em>星尘拖尾 · 银河粒子环 · 湖面涟漪 · 摇树叶</em></li>
            <li><span>03</span><strong>两个据点</strong><em>AI 日报图书馆 · Vue 3 Demos 传送门</em></li>
          </ul>
          <a class="link-arrow" href="${$.github}" data-magnetic>GitHub ${y.arrow}</a>
        </div>
      </div>
    </section>

    <section class="panel projects" id="projects" data-reveal>
      <div class="panel-inner" data-ribbon>
        ${E("projects")}
        <div class="section-head row">
          <div>
            <p class="eyebrow"><span>02</span> 工作台 · Projects</p>
            <h2>从星海出发的两个入口</h2>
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
              <span class="card-cta">进入图书馆 ${y.arrow}</span>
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
              <span class="card-cta">穿过传送门 ${y.arrow}</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="panel playground" id="play" data-reveal>
      <div class="panel-inner play-grid" data-ribbon>
        ${E("play")}
        <div class="section-head">
          <p class="eyebrow"><span>03</span> 游乐场 · Playground</p>
          <h2>在星空里玩一会儿</h2>
          <p class="play-note">移动或按住拖动鼠标，会撒出不规则的星尘拖尾，粒子也会绕成星环；点击画面上半部的夜空放流星，下半部的湖面荡开涟漪。</p>
        </div>
        <div class="toy-panel">
          <div class="toy-row">
            <button type="button" class="toy-btn" data-toy="leaf" data-magnetic>${y.leaf}<span>摇一摇树叶</span></button>
            <button type="button" class="toy-btn" data-toy="ripple" data-magnetic>${y.ripple}<span>点一下湖面</span></button>
            <button type="button" class="toy-btn" data-toy="star" data-magnetic>${y.star}<span>放一颗流星</span></button>
            <button type="button" class="toy-btn" data-toy="fireflies" data-magnetic>${y.fireflies}<span>撒一把萤火</span></button>
          </div>
          <div class="sound-row">
            <button type="button" class="sound-btn" data-sound aria-pressed="false" data-magnetic>
              ${y.sound}<span data-sound-label>打开声音</span>
            </button>
            <span class="sound-hint">合成风声 + 五声音阶提示音，默认静音</span>
          </div>
        </div>
      </div>
    </section>

    <div class="ticker" aria-hidden="true">
      <div class="ticker-track">${nt()}</div>
    </div>

    <footer class="site-footer" data-reveal>
      <div class="footer-brand">
        <span>Crayon’s Cosmos</span>
        <small>${$.intro}</small>
      </div>
      <div class="footer-links">
        <a href="#top" data-magnetic>回到星海顶部 ↑</a>
        <a href="${$.github}" data-magnetic>GitHub ${y.arrow}</a>
      </div>
    </footer>
  </main>
`;const S=matchMedia("(prefers-reduced-motion: reduce)"),rt=matchMedia("(max-width: 48rem)"),lt=matchMedia("(update: slow)"),ct=G({narrow:rt.matches,slowUpdate:lt.matches||(navigator.hardwareConcurrency??8)<4,reducedMotion:S.matches,devicePixelRatio:window.devicePixelRatio||1}),ht=j();let x=null;try{x=new J(document.querySelector(".fx-canvas"),ct),x.start()}catch(o){document.documentElement.classList.add("no-fx");for(const t of document.querySelectorAll("[data-toy]"))t.disabled=!0;console.warn("Canvas effects unavailable, falling back to static backdrop",o)}const dt=Array.from(document.querySelectorAll("[data-chapter]")),pt=["top","about","projects","play"].map(o=>document.getElementById(o)),ut=Array.from(document.querySelectorAll("[data-ribbon]"));let X=0;function W(){X=0;const o=window.innerHeight;for(const t of ut){if(S.matches){t.style.setProperty("--p","1");continue}const e=t.getBoundingClientRect(),a=o*.5,i=o*.55;let n=1;e.top>a?n=b(1-(e.top-a)/i):e.bottom<a&&(n=b(e.bottom/i)),t.style.setProperty("--p",n.toFixed(3))}}function ft(){X||(X=requestAnimationFrame(W))}function T(){ft(),document.querySelector(".world")?.classList.toggle("is-scrolled",window.scrollY>window.innerHeight*.58),document.documentElement.classList.toggle("is-scrolled",window.scrollY>24);const o=b(window.scrollY/Math.max(1,window.innerHeight*.72));document.documentElement.style.setProperty("--hero-scroll",window.scrollY.toFixed(1)),document.documentElement.style.setProperty("--hero-fade",o.toFixed(3));const t=window.scrollY+window.innerHeight*.42;let e=0;pt.forEach((a,i)=>{a&&a.offsetTop<=t&&(e=i)}),dt.forEach((a,i)=>a.classList.toggle("is-active",i===e))}window.addEventListener("scroll",T,{passive:!0});window.addEventListener("resize",T,{passive:!0});S.addEventListener("change",o=>{x?.setMotionReduced(o.matches),T()});st({reducedMotion:S.matches,onToyButton:o=>{x&&(o==="leaf"?x.triggerLeafBurst():o==="ripple"?x.triggerRipple():o==="star"?x.triggerStar():o==="fireflies"&&x.triggerFireflies())},onSoundToggle:()=>ht.toggle()});const R=document.querySelector(".page-veil");document.addEventListener("click",o=>{if(o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey)return;const t=o.target?.closest?.("a[href]");if(!t)return;const e=t.getAttribute("href")??"";!e||e.startsWith("#")||/^(https?:|mailto:|tel:)/.test(e)||t.target||S.matches||!R||(o.preventDefault(),R.style.setProperty("--veil-x",`${o.clientX}px`),R.style.setProperty("--veil-y",`${o.clientY}px`),document.documentElement.classList.add("is-leaving"),window.setTimeout(()=>{window.location.href=t.href},520))});window.addEventListener("pageshow",()=>{document.documentElement.classList.remove("is-leaving")});T();W();let q=!1;function L(){q||(q=!0,requestAnimationFrame(()=>{document.documentElement.classList.add("is-loaded"),document.querySelector(".intro-veil")?.setAttribute("aria-hidden","true")}))}const C=new Image;C.srcset=B("night");C.sizes="100vw";C.src="./scene/night-1800.webp";typeof C.decode=="function"?C.decode().then(L).catch(L):(C.onload=L,C.onerror=L);window.setTimeout(L,1400);
