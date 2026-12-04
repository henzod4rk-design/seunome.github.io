'use strict';
/* Mesa virtual, parte 3/4: interface (barras e painéis). Carregue DEPOIS de mesa2.js */
document.head.insertAdjacentHTML('beforeend','<style>#mesa{position:fixed;inset:0;z-index:8;background:#000;display:flex;flex-direction:column;user-select:none}.mt{display:flex;gap:6px;overflow-x:auto;padding:calc(6px + env(safe-area-inset-top)) 6px 6px;background:var(--s1);border-bottom:1px solid var(--line);flex:none}.mt button{flex:none;min-height:40px;min-width:44px;padding:0 10px;background:var(--s2);border:1px solid var(--line);border-radius:10px;color:var(--tx);font:inherit;font-size:.82rem}.mt button.on{background:var(--gold);color:#03140a;border-color:var(--gold)}.mt input[type=color]{flex:none;width:44px;height:40px;min-height:0;margin:0;padding:2px}#mesa .mw{position:relative;flex:1;min-height:0}#mcv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}.ml{position:absolute;left:6px;top:8px;display:flex;flex-direction:column;gap:6px;z-index:2}.ml button{width:54px;min-height:48px;background:#0d120fe6;border:1px solid var(--line);border-radius:10px;color:var(--tx);font:inherit;font-size:.72rem}.ml button.on{border-color:var(--gold);color:var(--gold)}.mp{position:absolute;left:66px;right:0;top:0;bottom:0;background:#0d120ff2;border-left:1px solid var(--line);z-index:3;display:flex;flex-direction:column;padding:10px;user-select:text}.mp[hidden]{display:none}.mp .mh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.mp .mb{flex:1;overflow-y:auto;min-height:0}</style>');
const MS_TOOLS=[['pan','Mão'],['mov','Mover'],['sel','Seleção'],['pen','Lápis'],['era','Borracha'],['rect','Retângulo'],['ell','Círculo'],['line','Linha'],['rul','Régua']];
const MS_ACTS=[['tok','+ Token'],['map','Mapa'],['grid','Grade'],['snap','Encaixe'],['zo','Zoom −'],['zi','Zoom +'],['un','Desfazer'],['re','Refazer'],['del','Apagar']];

function msUi(){
  const e=MS.el;
  e.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===MS.tool));
  $('[data-a="grid"]',e).classList.toggle('on',MS.d.grid);$('[data-a="snap"]',e).classList.toggle('on',MS.d.snap);
  e.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===MS.panel));
}
function msOpen(c){
  const d=msData(c),el=document.createElement('div');el.id='mesa';
  el.innerHTML=`<div class="mt">${MS_TOOLS.map(([k,t])=>`<button data-t="${k}">${t}</button>`).join('')}<input type="color" id="mcol" value="#2fbf71">${MS_ACTS.map(([k,t])=>`<button data-a="${k}">${t}</button>`).join('')}</div>
  <div class="mw"><canvas id="mcv"></canvas><div class="ml">${[['chat','Chat'],['ficha','Ficha'],['notas','Notas'],['sair','Sair']].map(([k,t])=>`<button data-p="${k}">${t}</button>`).join('')}</div><div class="mp" id="mp" hidden></div></div>`;
  document.body.appendChild(el);
  MS={c,d,el,cv:$('#mcv',el),dpr:window.devicePixelRatio||1,tool:'pan',col:'#2fbf71',sel:null,tmp:null,ruler:null,undo:[],redo:[],q:0,panel:null,ro:myRole(c)==='spec'};
  MS.rs=()=>{const r=MS.cv.getBoundingClientRect();MS.cv.width=Math.round(r.width*MS.dpr);MS.cv.height=Math.round(r.height*MS.dpr);msDirty()};
  window.addEventListener('resize',MS.rs);MS.rs();msBind(MS.cv);
  $('#mcol',el).oninput=e=>{MS.col=e.target.value};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.t)msTool(D.t);else if(D.a)msAct(D.a);else if(D.p)msPanel(D.p)});
  msUi();
}
function msClose(){
  const c=MS.c;save();window.removeEventListener('resize',MS.rs);cancelAnimationFrame(MS.q);MS.el.remove();MS=null;openCampaign(c.id);
}
function msTool(t){
  if(MS.ro&&t!=='pan'&&t!=='rul')return toast('Espectadores só visualizam a mesa.');
  MS.tool=t;if(t!=='rul')MS.ruler=null;if(t!=='sel'&&t!=='mov')MS.sel=null;msUi();msDirty();
}
function msAct(a){
  const cv=MS.cv,cx=cv.clientWidth/2,cy=cv.clientHeight/2;
  if(a==='zo')return msZoom(.8,cx,cy);if(a==='zi')return msZoom(1.25,cx,cy);
  if(MS.ro)return toast('Espectadores só visualizam a mesa.');
  if(a==='tok')msTokModal();else if(a==='map')msMapModal();
  else if(a==='grid'||a==='snap'){MS.d[a]=!MS.d[a];save();msUi();msDirty()}
  else if(a==='un')msUndo();else if(a==='re')msRedo();
  else if(a==='del'){if(!MS.sel)return toast('Selecione um objeto primeiro.');msPush();MS.d.objs=MS.d.objs.filter(o=>o.id!==MS.sel);MS.sel=null;save();msDirty()}
}

/* painéis laterais: não mexem no mapa, só ficam por cima dele */
function msPanel(n){
  if(n==='sair')return msClose();
  const mp=$('#mp',MS.el),c=MS.c,d=MS.d;
  if(!n||MS.panel===n){MS.panel=null;mp.hidden=true;return msUi()}
  MS.panel=n;mp.hidden=false;msUi();
  const head=t=>`<div class="mh"><b>${t}</b><button class="btn ghost sm" id="mx">Fechar</button></div>`;
  if(n==='chat'){
    mp.innerHTML=head('Chat')+'<div class="mb" id="mb"></div><div class="row" style="margin-top:8px"><input id="mi" maxlength="200" placeholder="Mensagem ou /r 1d20+forca" style="margin:0"><button class="btn sm" id="ms1">Enviar</button></div>';
    const list=()=>{$('#mb',mp).innerHTML=d.chat.slice(-80).map(m=>`<div class="member"><b>${esc(m.who)}</b> <span class="muted">${new Date(m.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span><br>${esc(m.text)}</div>`).join('')||'<div class="empty">Sem mensagens.</div>';$('#mb',mp).scrollTop=1e9};
    const send=()=>{let t=$('#mi',mp).value.trim();if(!t)return;
      if(t.startsWith('/r ')){try{const r=rollFormula(t.slice(3),parseAttrs(db.attrs));t='Rolou '+t.slice(3)+': '+r.v+' ('+r.calc+')'}catch(err){return toast(err.message)}}
      d.chat.push({t:Date.now(),who:db.user.name,text:t});if(d.chat.length>300)d.chat.splice(0,d.chat.length-300);
      save();$('#mi',mp).value='';list()};
    $('#ms1',mp).onclick=send;$('#mi',mp).onkeydown=e=>{if(e.key==='Enter')send()};list();
  }else if(n==='ficha'){
    const all=can(c,'chars'),l=sheets(c).filter(s=>all||s.uid===db.user.id);
    mp.innerHTML=head('Ficha do personagem')+'<div class="mb">'+(l.length?l.map(s=>sheetBtn(c,s)).join(''):'<div class="empty">Nenhuma ficha. Crie uma em Player.</div>')+'</div>';
    bindSheets();
  }else{
    mp.innerHTML=head('Anotações')+`<textarea id="mn1" class="mb" style="margin:0;flex:1" placeholder="Anotações da campanha">${esc(d.notes)}</textarea>`;
    let tm;$('#mn1',mp).oninput=e=>{d.notes=e.target.value;clearTimeout(tm);tm=setTimeout(save,400)};
  }
  $('#mx',mp).onclick=()=>msPanel(null);
}