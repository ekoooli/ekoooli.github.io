(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))o(t);new MutationObserver(t=>{for(const r of t)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&o(a)}).observe(document,{childList:!0,subtree:!0});function i(t){const r={};return t.integrity&&(r.integrity=t.integrity),t.referrerPolicy&&(r.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?r.credentials="include":t.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(t){if(t.ep)return;t.ep=!0;const r=i(t);fetch(t.href,r)}})();const H={title:"Crayon’s Forest",intro:"在做小工具，也在森林边收集灵感",github:"https://github.com/ekoooli"},R=[{id:"ai-daily",place:"图书馆",label:"AI 日报",href:"../ai-daily/site/"},{id:"vue-demos",place:"传送门",label:"Vue 3 Demos",href:"../vue3-demos/"}];function C(){return[{id:"about",place:"小屋",label:"关于我",href:"#about"},{id:"projects",place:"工作台",label:"作品",href:"#projects"},...R]}const P=28;function T({narrow:e,slowUpdate:n}){return e||n?0:P}function D(e,n={}){const i=e.getContext("2d"),o=Math.max(0,Math.min(P,Math.floor(n.count??P))),t=n.reducedMotion===void 0?window.matchMedia("(prefers-reduced-motion: reduce)"):null;let r=n.reducedMotion??t?.matches??!1;const a=n.requestFrame??window.requestAnimationFrame.bind(window),h=Array.from({length:o},()=>({x:Math.random(),y:Math.random(),phase:Math.random()*Math.PI*2,speed:.002+Math.random()*.004}));let d=0,c=!1,w=!1,p=.5,M=.5;const y=m=>{if(o===0)return;const l=e.getBoundingClientRect();p=Math.min(1,Math.max(0,(m.clientX-l.left)/Math.max(l.width,1))),M=Math.min(1,Math.max(0,(m.clientY-l.top)/Math.max(l.height,1)))},g=m=>{if(w||document.hidden||r){i?.clearRect(0,0,e.width,e.height),c=!1;return}c=!0;const l=e.getBoundingClientRect(),v=window.devicePixelRatio||1;(e.width!==Math.round(l.width*v)||e.height!==Math.round(l.height*v))&&(e.width=Math.round(l.width*v),e.height=Math.round(l.height*v)),i&&(i.clearRect(0,0,e.width,e.height),i.save(),i.scale(v,v),h.forEach(u=>{u.x+=(p-u.x)*.0015,u.y+=(M-u.y)*.0015;const I=.35+(Math.sin(m*u.speed+u.phase)+1)*.3;i.beginPath(),i.fillStyle=`rgba(255, 224, 137, ${I})`,i.shadowColor="#ffe089",i.shadowBlur=9,i.arc(u.x*l.width,u.y*l.height,1.5+I,0,Math.PI*2),i.fill()}),i.restore()),d=a(g)},f=()=>{if(o===0||w||r||document.hidden){d&&typeof window.cancelAnimationFrame=="function"&&window.cancelAnimationFrame(d),d=0,c=!1;return}c||(d=a(g))},b=()=>f(),s=m=>{r=m.matches,r?(d&&typeof window.cancelAnimationFrame=="function"&&window.cancelAnimationFrame(d),d=0,c=!1):f()};return o>0&&!r&&!document.hidden&&(d=a(g)),t?.addEventListener("change",s),window.addEventListener("pointermove",y,{passive:!0}),document.addEventListener("visibilitychange",b),{count:o,pointerPosition:()=>({x:p,y:M}),isRunning:()=>c,destroy(){w=!0,d&&typeof window.cancelAnimationFrame=="function"&&window.cancelAnimationFrame(d),window.removeEventListener("pointermove",y),document.removeEventListener("visibilitychange",b),t?.removeEventListener("change",s),c=!1}}}const Q=1100,$=16,F=160,V=120,E=(e,n)=>Math.max(-n,Math.min(n,e));function X(){return`
    <canvas class="fireflies" aria-hidden="true"></canvas>
    <button type="button" class="leaf" aria-label="摇一摇树叶"><span aria-hidden="true"></span></button>
    <button type="button" class="pond" aria-label="点一下池塘"><span aria-hidden="true"></span></button>
    <div class="windmill" role="button" tabindex="0" aria-label="拖动风车"></div>
    <button type="button" class="windmill-reset" aria-label="把风车放回原处"><span aria-hidden="true">↺</span></button>`}function B(e){const n=[],i=(t,r)=>{if(!t)return;let a=0;const h=()=>{t.classList.remove(r),t.offsetWidth,t.classList.add(r),globalThis.clearTimeout(a),a=globalThis.setTimeout(()=>t.classList.remove(r),Q)};t.addEventListener("click",h),n.push(()=>{t.removeEventListener("click",h),globalThis.clearTimeout(a),t.classList.remove(r)})};i(e.leaf,"is-bursting"),i(e.pond,"is-rippling");const o=e.windmill;if(o){let t=0,r=0,a=null,h=0,d=0,c=0,w=0;const p=()=>{o.style.setProperty("--windmill-x",`${t}px`),o.style.setProperty("--windmill-y",`${r}px`)},M=s=>{const l={ArrowLeft:[-$,0],ArrowRight:[$,0],ArrowUp:[0,-$],ArrowDown:[0,$]}[s.key];l&&(s.preventDefault(),t=E(t+l[0],F),r=E(r+l[1],V),p())},y=s=>{a=s.pointerId,h=s.clientX,d=s.clientY,c=t,w=r,o.classList.add("is-dragging"),o.setPointerCapture?.(s.pointerId),window.addEventListener("pointermove",g),window.addEventListener("pointerup",f),window.addEventListener("pointercancel",f)},g=s=>{s.pointerId===a&&(t=E(c+s.clientX-h,F),r=E(w+s.clientY-d,V),p())},f=s=>{s.pointerId===a&&(a=null,o.classList.remove("is-dragging"),window.removeEventListener("pointermove",g),window.removeEventListener("pointerup",f),window.removeEventListener("pointercancel",f))},b=()=>{t=0,r=0,p()};o.addEventListener("keydown",M),o.addEventListener("pointerdown",y),e.reset?.addEventListener("click",b),n.push(()=>{o.removeEventListener("keydown",M),o.removeEventListener("pointerdown",y),e.reset?.removeEventListener("click",b),a!==null&&f(new PointerEvent("pointercancel",{pointerId:a})),o.classList.remove("is-dragging")})}return()=>n.forEach(t=>t())}const Y=[{name:"sky",depth:-240},{name:"ridges",depth:-160},{name:"islands",depth:-100},{name:"forest",depth:-60},{name:"lake",depth:-30},{name:"cottage",depth:0},{name:"workbench",depth:10},{name:"plants",depth:60}];function _(e,n,i){return i||n<=0?0:Math.min(1,Math.max(0,e/n))}function k(e,n,i){return Array.from({length:e},(o,t)=>{const r=i*(.55+t*17%23/42),a=t*1e3/(e-1),h=n-Math.abs(a-500)*.12;return`<path transform="translate(${a} ${h}) scale(${r.toFixed(2)})" d="M0 -95L-13 -56L-7 -58L-22 -30L-13 -34L-30 5H30L14 -34L22 -30L8 -58L13 -56Z"/>`}).join("")}function x(e){return`<svg viewBox="0 0 1000 600" preserveAspectRatio="none">${e}</svg>`}const O={sky:'<div class="starfield"></div>',ridges:x(`
    <path fill="#806b82" d="M0 170L96 218L170 180L300 273L390 210L456 274L525 246L585 280L754 147L816 207L900 159L1000 220V400H0Z"/>
    <path fill="#ffcd9c" d="M754 147L686 201L731 181L740 192L755 169L788 180Z"/>
    <path fill="#455c70" d="M0 210L156 268L230 239L413 310L540 280L611 298L838 220L900 254L1000 222V400H0Z"/>`),islands:`<svg viewBox="0 0 150 110">
    <path fill="#394952" d="M8 55L38 85L47 78L65 106L80 81L103 90L141 55Z"/>
    <path fill="#59766a" d="M8 55L57 65L65 106L38 74Z"/>
    <ellipse cx="74" cy="54" rx="67" ry="12" fill="#9caa62"/>
    <path fill="#275248" d="M25 52L39 12L54 52M47 55L57 30L68 55M94 50L111 0L128 50Z"/>
    <path fill="#adebe3" d="M78 56L87 55L84 110Z"/></svg>`,forest:x(`
    <g fill="#386762">${k(65,360,.8)}</g>
    <g fill="#204b46">${k(48,378,1.1)}</g>
    <path fill="#204b46" d="M0 310Q500 425 1000 310V600H0Z"/>`),lake:x(`
    <defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#87b6ae"/><stop offset="1" stop-color="#144558"/></linearGradient></defs>
    <path fill="url(#water)" d="M0 360H1000V600H0Z"/>
    <path stroke="#ffe3a4" stroke-width="3" opacity=".8" d="M465 367h80M443 375h66M493 384h67M449 398h86M472 410h47M494 426h86M434 445h77M466 464h40"/>
    <path fill="#487055" d="M0 342Q430 360 385 418Q183 470 340 600H0ZM1000 358Q536 376 623 458Q806 513 579 600H1000Z"/>
    <path fill="#243f38" d="M0 399Q200 438 375 413Q240 479 405 600H0ZM1000 419Q876 471 620 447Q765 535 501 600H1000Z"/>`),cottage:`<svg viewBox="0 0 200 150">
    <path fill="#503938" d="M137 65V17H155V81Z"/>
    <path fill="#a66243" d="M20 80L78 25L180 80V138H20Z"/>
    <path fill="#633e33" d="M126 75H180V138H126Z"/>
    <path fill="#304743" d="M2 83L75 6L149 22L198 88L122 85L75 30L22 88Z"/>
    <path fill="#778345" d="M75 6L149 22L190 76L125 69Z"/>
    <path fill="none" stroke="#ffc378" stroke-width="6" d="M6 83L75 12L131 83"/>
    <path fill="#482f2b" d="M59 138V101A15 15 0 0 1 89 101V138Z"/>
    <g class="lamplight" fill="#ffe09b"><circle cx="75" cy="60" r="10"/><path d="M29 91h20v24H29ZM139 94h28v22H139Z"/></g>
    <path stroke="#75412c" stroke-width="3" d="M39 91v24M29 103h20M153 94v22M139 105h28"/>
    <path stroke="#cf9158" stroke-width="6" d="M52 138h42M45 145h56"/></svg>`,workbench:`<svg viewBox="0 0 180 120">
    <path stroke="#50342a" stroke-width="13" d="M31 66L20 116M148 66L159 116M26 95H154"/>
    <path fill="#c68850" d="M18 46H162L179 65H1Z"/><path fill="#774535" d="M1 65H179V77H1Z"/>
    <path fill="#ffe3a6" d="M45 57L55 36L85 42L119 36L111 57L83 61Z"/>
    <path stroke="#a57146" d="M85 42L83 61"/>
    <path fill="#383430" d="M130 54V21H124L141 2L158 21H152V54Z"/>
    <path class="lamplight" fill="#ffda85" d="M134 22H148V47H134Z"/></svg>`,plants:x(`<g fill="#102f30">${k(32,640,1.55)}</g>`)};function K(){const e=Y.map(({name:i,depth:o})=>`
    <div class="layer layer-${i}" style="--z:${o}px;--scale:${1-o/1e3};--shift:${o/8}px">${O[i]}</div>`).join(""),n=C().map(({id:i,href:o,label:t,place:r})=>`<a class="map-pin pin-${i}" href="${o}"><span>${r}</span> ${t}</a>`).join("");return`<div class="landscape" aria-hidden="true">${e}</div>
    <nav aria-label="森林地图" class="map-links">${n}</nav>
    <p class="map-hint">拖动风车 · 点击树叶或池塘 · 方向键移动风车</p>`}function G(e){e.insertAdjacentHTML("afterbegin",K());const n=matchMedia("(prefers-reduced-motion: reduce)");function i(){const t=Math.min(e.clientHeight*.4,document.documentElement.scrollHeight-innerHeight);e.style.setProperty("--night",String(_(scrollY,t,n.matches)))}function o(){e.classList.toggle("scene-paused",document.hidden),window.removeEventListener("scroll",i),!document.hidden&&!n.matches&&window.addEventListener("scroll",i,{passive:!0}),i()}document.addEventListener("visibilitychange",o),n.addEventListener("change",o),window.addEventListener("resize",i),o()}const j=C(),[Z,A,...q]=j,N=q.map(({label:e,href:n})=>`<a href="${n}">${e}</a>`).join("");document.querySelector("#app").innerHTML=`
  <header>
    <h1>${H.title}</h1>
    <nav aria-label="主导航">
      ${j.map(({label:e,href:n})=>`<a href="${n}">${e}</a>`).join("")}
    </nav>
  </header>
  <main>
    <div class="scene"></div>
    <div class="locations">
      <section id="${Z.id}" tabindex="-1">
        <small>${Z.place}</small>
        <h2>${Z.label}</h2>
        <p>${H.intro}</p>
      </section>
      <section id="${A.id}" tabindex="-1">
        <small>${A.place}</small>
        <h2>${A.label}</h2>
        <nav aria-label="作品">${N}</nav>
      </section>
      ${q.map(({id:e,place:n,label:i,href:o})=>`
        <a class="destination" id="${e}" href="${o}">
          <small>${n}</small>
          <h2>${i} <span aria-hidden="true">↗</span></h2>
        </a>`).join("")}
    </div>
  </main>
  <footer><a href="${H.github}">GitHub</a></footer>
`;const L=document.querySelector(".scene");G(L);L.insertAdjacentHTML("beforeend",X());const S=T({narrow:matchMedia("(max-width: 48rem)").matches,slowUpdate:matchMedia("(update: slow)").matches});if(S>0){const e=L.querySelector(".fireflies"),n=()=>D(e,{count:S});typeof window.requestIdleCallback=="function"?window.requestIdleCallback(n,{timeout:2e3}):setTimeout(n,800)}B({leaf:L.querySelector(".leaf"),pond:L.querySelector(".pond"),windmill:L.querySelector(".windmill"),reset:L.querySelector(".windmill-reset")});
