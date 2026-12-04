'use strict';
/* Etapa 5b (parte 1): maleta em grade. Carregue DEPOIS de itens.js */
document.head.insertAdjacentHTML('beforeend','<style>.bag{position:relative;margin:.6rem auto;background-color:var(--s2);border:1px solid var(--gold);touch-action:none}.bi{position:absolute;border:2px solid var(--gold);background:#0a1a10dd;box-sizing:border-box;touch-action:none;overflow:hidden}.bi.sel{border-color:#fff}.bi.bad{border-color:var(--ember);background:#3a1410dd}.rot{position:absolute;left:50%;top:50%}.rot img{width:100%;height:100%;display:block}.bi b{position:absolute;left:2px;top:0;font-size:10px;text-shadow:0 0 3px #000}</style>');
const lib=c=>c.items||(c.items=[]);
const itemOf=(c,e)=>lib(c).find(i=>i.id===e.itemId);
const bagCfg=c=>c.bag||(c.bag={attr:tpl(c).attrs[0].id,tiers:[{min:0,max:3,w:4,h:3},{min:4,max:6,w:5,h:4},{min:7,max:99,w:6,h:5}]});
const bagSize=(c,s)=>{const b=bagCfg(c),v=s.attrs[b.attr]??0,t=b.tiers.find(t=>v>=t.min&&v<=t.max);return{v,W:t?t.w:0,H:t?t.h:0}};
const dims=(it,e)=>e.r?[it.h,it.w]:[it.w,it.h];
const fits=(c,s,W,H,x,y,w,h,skip)=>{
  if(x<0||y<0||x+w>W||y+h>H)return false;
  return!(s.inv||[]).some(e=>{if(e.id===skip||e.x===null)return false;const it=itemOf(c,e);if(!it)return false;const[a,b]=dims(it,e);return x<e.x+a&&e.x<x+w&&y<e.y+b&&e.y<y+h})};
const place=(c,s,W,H,e)=>{const it=itemOf(c,e);
  for(const r of[0,1]){const[w,h]=dims(it,{r});for(let y=0;y+h<=H;y++)for(let x=0;x+w<=W;x++)if(fits(c,s,W,H,x,y,w,h,e.id)){e.x=x;e.y=y;e.r=r;return true}}
  e.x=null;return false};
const bagNorm=(c,s)=>{const{W,H}=bagSize(c,s);s.inv=(s.inv||[]).filter(e=>itemOf(c,e));
  const old=s.inv.map(e=>[e.x,e.y]);s.inv.forEach(e=>{e.x=null});
  s.inv.forEach((e,i)=>{const[x,y]=old[i];if(x!=null){const[w,h]=dims(itemOf(c,e),e);if(fits(c,s,W,H,x,y,w,h,e.id)){e.x=x;e.y=y}}});
  return{W,H}};

function bagView(c,s){
  const m=modal(),mng=can(c,'items'),mv=mng||s.uid===db.user.id;
  let sel=null,cs=40,W=0,H=0,dg=null;s.inv=s.inv||[];
  const draw=()=>{
    ({W,H}=bagNorm(c,s));save();
    const z=bagSize(c,s),at=tpl(c).attrs.find(x=>x.id===bagCfg(c).attr);
    cs=W?Math.max(24,Math.min(52,Math.floor((Math.min(innerWidth,540)-48)/W))):40;
    const inv=s.inv,pl=inv.filter(e=>e.x!==null),out=inv.filter(e=>e.x===null),se=inv.find(e=>e.id===sel),si=se&&itemOf(c,se);
    m.sheet.innerHTML=`<h2>${esc(s.name)}</h2><span class="chip gold">Maleta ${W}×${H}</span><span class="chip">${esc(at?at.name:'?')}: ${z.v}</span>`+
    (W?`<div class="bag" style="width:${W*cs}px;height:${H*cs}px;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:${cs}px ${cs}px">`+pl.map(e=>{const it=itemOf(c,e),[w,h]=dims(it,e);
      return`<div class="bi${e.id===sel?' sel':''}" data-e="${e.id}" style="left:${e.x*cs}px;top:${e.y*cs}px;width:${w*cs}px;height:${h*cs}px"><div class="rot" style="width:${it.w*cs}px;height:${it.h*cs}px;transform:translate(-50%,-50%)${e.r?' rotate(90deg)':''}">${itemImg(it)}</div><b>${esc(it.name.slice(0,10))}</b></div>`}).join('')+'</div>'
      :`<div class="empty">Nenhuma faixa cobre o valor ${z.v}. Peça ao mestre para ajustar a maleta.</div>`)+
    (si?`<div class="member"><b>${esc(si.name)}</b> <span class="chip">${si.w}×${si.h}</span>${dano(si)}<p class="muted">${esc(si.desc||'')}</p><div class="row">${mv?'<button class="btn ghost sm" data-a="rot">Girar</button>':''}${mng?'<button class="btn danger sm" data-a="rm">Remover</button>':''}</div></div>`:(pl.length?'<p class="muted">Toque em um item para ver detalhes. Arraste para mover.</p>':''))+
    (out.length?'<h3>Fora da maleta</h3>'+out.map(e=>`<div class="member row"><span>${esc(itemOf(c,e).name)}</span>${mv?`<button class="btn ghost sm" data-a="fit" data-e="${e.id}">Encaixar</button>`:''}${mng?`<button class="btn danger sm" data-a="rm" data-e="${e.id}">Remover</button>`:''}</div>`).join(''):'')+
    (mng?`<h3>Dar item</h3>${lib(c).length?`<select id="bl">${lib(c).map(i=>`<option value="${i.id}">${esc(i.name)} (${i.w}×${i.h})</option>`).join('')}</select><button class="btn full" data-a="add">Adicionar à maleta</button>`:'<p class="muted">Crie itens em Itens primeiro.</p>'}`:'');
  };
  m.sheet.onclick=e=>{
    const b=e.target.closest('[data-a]');if(!b)return;
    const a=b.dataset.a,en=s.inv.find(x=>x.id===(b.dataset.e||sel));
    if(a==='add'){const n={id:uid(),itemId:$('#bl',m.sheet).value,x:null,y:null,r:0};s.inv.push(n);if(!place(c,s,W,H,n))toast('Não coube: ficou fora da maleta.')}
    else if(!en)return;
    else if(a==='fit'){if(!place(c,s,W,H,en))return toast('Sem espaço na maleta.')}
    else if(a==='rot'){const[w,h]=dims(itemOf(c,en),{r:en.r?0:1});if(!fits(c,s,W,H,en.x,en.y,w,h,en.id))return toast('Não cabe girado nesta posição.');en.r=en.r?0:1}
    else if(a==='rm'){if(!confirm('Remover este item da maleta?'))return;s.inv=s.inv.filter(x=>x!==en);sel=null}
    save();draw();
  };
  m.sheet.onpointerdown=e=>{const el=e.target.closest('.bi');if(!el)return;
    dg={el,en:s.inv.find(x=>x.id===el.dataset.e),sx:e.clientX,sy:e.clientY,moved:false};el.setPointerCapture(e.pointerId)};
  m.sheet.onpointermove=e=>{if(!dg)return;const dx=e.clientX-dg.sx,dy=e.clientY-dg.sy;
    if(!dg.moved&&(!mv||Math.hypot(dx,dy)<6))return;dg.moved=true;
    const[w,h]=dims(itemOf(c,dg.en),dg.en);
    dg.nx=Math.max(0,Math.min(W-w,Math.round(dg.en.x+dx/cs)));dg.ny=Math.max(0,Math.min(H-h,Math.round(dg.en.y+dy/cs)));
    dg.ok=fits(c,s,W,H,dg.nx,dg.ny,w,h,dg.en.id);
    dg.el.style.left=dg.nx*cs+'px';dg.el.style.top=dg.ny*cs+'px';dg.el.classList.toggle('bad',!dg.ok)};
  m.sheet.onpointerup=m.sheet.onpointercancel=()=>{if(!dg)return;const d=dg;dg=null;
    if(!d.moved)sel=d.en.id;else if(d.ok){d.en.x=d.nx;d.en.y=d.ny;save()}
    draw()};
  draw();
}