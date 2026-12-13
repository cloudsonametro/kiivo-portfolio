export function mount(host,cfg){const c=cfg||{},ui=document.createElement("div");ui.className="ks-site ks-tdsite";const rows=(c.functions||[]).map(([g,r])=>`<div><b>${g}</b><span>${r}</span></div>`).join("")||"<div><b>to come</b><span></span></div>";const panel=(cls,title,body)=>`<section class="ks-panel ${cls}"><h2>${title}</h2>${body}</section>`;ui.innerHTML=`
    <div class="ks-head">
      <div class="ks-logo"><i class="ks-mark"></i><span class="ks-sub">WORKS &amp; ARTS</span></div>
    </div>
    <div class="ks-nav ks-tdcrumb"><span>COMPUTER ART</span><i>&#9656;</i><span>TOUCHDESIGNER</span><i>&#9656;</i><span class="is-on">${c.title||""}</span></div>
    <div class="ks-tdmain">
      ${panel("ks-tdshow","SHOWCASE",`<div class="ks-tdscreen">${c.video?`<video src="${c.video}"${c.poster?` poster="${c.poster}"`:""} playsinline muted loop autoplay preload="metadata"></video>`:`<div class="ks-tdsoon"><span class="ks-tdtitle">${c.title}</span><p class="ks-tdnote">showcase video not finished yet! coming soon!</p></div>`}</div>`)}
      <div class="ks-tdcol">
        ${panel("ks-tdfx","BASE FUNCTIONS",`<div class="ks-news ks-tdrows">${rows}</div>`)}
        ${panel("ks-tdgh","GITHUB",`<div class="ks-tdghbody">${c.repo?`<a class="ks-link" href="${c.repo}" target="_blank" rel="noopener">GITHUB &#9656;</a>`:`<span class="ks-link is-off" title="the repo goes up soon">GITHUB SOON</span>`}</div>`)}
      </div>
    </div>
    <div class="ks-foot"><span>&copy;2026 &nbsp;KIIVO - ALL RIGHTS RESERVED</span></div>`;host.appendChild(ui);const ro=new ResizeObserver(()=>ui.classList.toggle("is-narrow",ui.clientWidth<620));ro.observe(ui);const v=ui.querySelector("video");if(v){v.addEventListener("click",()=>v.paused?v.play():v.pause());const win=host.closest(".aero-win");if(win)new MutationObserver(()=>{if(win.hidden)v.pause();else v.play().catch(()=>{})}).observe(win,{attributes:true,attributeFilter:["hidden"]})}return{stop(){if(v)v.pause();ro.disconnect()}}}
