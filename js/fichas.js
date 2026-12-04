'use strict';
/* Etapa 2: fichas. Carregue DEPOIS de menus.js */
const STATUS={draft:'Rascunho',pending:'Aguardando aprovação',returned:'Devolvida para correção',rejected:'Rejeitada',approved:'Aprovada'};
const clone=o=>JSON.parse(JSON.stringify(o));
const tpl=c=>c.template||(c.template={attrs:[{id:uid(),name:'Força'},{id:uid(),name:'Agilidade'}],bars:[{id:uid(),name:'Vida',max:20}],texts:[{id:uid(),name:'História'},{id:uid(),name:'Personalidade'}]});
const sheets=c=>c.sheets||(c.sheets=[]);
const ms=()=>db.campaigns.filter(c=>myRole(c)==='master');
const locate=(cid,sid)=>{const c=db.campaigns.find(x=>x.id===cid);return[c,c&&sheets(c).find(s=>s.id===sid)]};
const sheetBtn=(c,s)=>`<button class="tile" style="width:100%;text-align:left;margin-bottom:.5rem;padding:.6rem 1rem" data-sh="${c.id}|${s.id}"><b>${esc(s.name)}</b> <span class="chip gold">${STATUS[s.status]}</span><br><span class="muted">${esc(c.name)}${s.cls?' - '+esc(s.cls):''}</span></button>`;
const bindSheets=()=>document.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{
  const[c,s]=locate(...b.dataset.sh.split('|'));if(!s)return;
  (s.uid===db.user.id&&(s.status==='draft'||s.status==='returned'))?sheetForm(c,s):sheetView(c,s)});

/* ---- formulário do jogador ---- */
function sheetForm(c,s){
  const t=tpl(c),m=modal();
  const d=s?clone(s):{id:uid(),uid:db.user.id,name:'',cls:'',status:'draft',note:'',img:null,attrs:{},bars:{},texts:{}};
  m.sheet.innerHTML=`<h2>${s?'Editar ficha':'Nova ficha'}</h2><p class="muted">${esc(c.name)}</p>
  ${s&&s.note?`<div class="result bad">Mestre: ${esc(s.note)}</div>`:''}
  <div class="crop" id="sc">${coverImg(d.img)||'Imagem do personagem'}</div><input type="file" id="sf" accept="image/*">
  <label>Nome</label><input id="sn" maxlength="40" value="${esc(d.name)}">
  <label>Classe ou categoria</label><input id="sk" maxlength="40" value="${esc(d.cls)}">
  ${t.attrs.map(a=>`<label>${esc(a.name)}</label><input type="number" inputmode="numeric" data-a="${a.id}" value="${d.attrs[a.id]??0}">`).join('')}
  ${t.bars.map(b=>`<label>${esc(b.name)} (atual, máximo ${b.max})</label><input type="number" inputmode="numeric" data-b="${b.id}" value="${(d.bars[b.id]||{}).cur??b.max}">`).join('')}
  ${t.texts.map(x=>`<label>${esc(x.name)}</label><textarea data-t="${x.id}">${esc(d.texts[x.id]||'')}</textarea>`).join('')}
  <div class="row"><button class="btn ghost" id="sd">Salvar rascunho</button><button class="btn" id="se">Enviar para aprovação</button></div>`;
  const cr=$('#sc',m.sheet);let drag=null;
  $('#sf',m.sheet).onchange=async e=>{try{d.img={src:await readImage(e.target.files[0]),x:50,y:50};cr.innerHTML=coverImg(d.img)}catch(err){toast(err.message)}};
  cr.onpointerdown=e=>{if(d.img){drag={x:e.clientX,y:e.clientY};cr.setPointerCapture(e.pointerId)}};
  cr.onpointermove=e=>{if(!drag||!d.img)return;const r=cr.getBoundingClientRect();
    d.img.x=Math.max(0,Math.min(100,d.img.x-(e.clientX-drag.x)/r.width*150));
    d.img.y=Math.max(0,Math.min(100,d.img.y-(e.clientY-drag.y)/r.height*150));
    drag={x:e.clientX,y:e.clientY};$('img',cr).style.objectPosition=`${d.img.x}% ${d.img.y}%`};
  cr.onpointerup=cr.onpointercancel=()=>drag=null;
  const go=send=>{
    const name=$('#sn',m.sheet).value.trim();if(name.length<2)return toast('Informe o nome do personagem.');
    d.name=name;d.cls=$('#sk',m.sheet).value.trim();
    t.attrs.forEach(a=>{const v=parseFloat($(`[data-a="${a.id}"]`,m.sheet).value);d.attrs[a.id]=isNaN(v)?0:v});
    t.bars.forEach(b=>{let v=parseFloat($(`[data-b="${b.id}"]`,m.sheet).value);if(isNaN(v))v=b.max;d.bars[b.id]={cur:Math.max(0,Math.min(b.max,v))}});
    t.texts.forEach(x=>{d.texts[x.id]=$(`[data-t="${x.id}"]`,m.sheet).value.trim()});
    d.status=send?'pending':'draft';if(send)d.note='';
    const l=sheets(c),i=l.findIndex(x=>x.id===d.id);if(i<0)l.push(d);else l[i]=d;
    save();m.close();renderAll();toast(send?'Ficha enviada para aprovação.':'Rascunho salvo.');
  };
  $('#sd',m.sheet).onclick=()=>go(false);$('#se',m.sheet).onclick=()=>go(true);
}

/* ---- visualização e avaliação ---- */
function sheetView(c,s){
  const t=tpl(c),m=modal(),mine=s.uid===db.user.id,boss=myRole(c)==='master';
  const draw=()=>{m.sheet.innerHTML=`<div class="cover" style="border-radius:12px;margin-bottom:.8rem">${coverImg(s.img)}</div>
  <h2>${esc(s.name)}</h2><span class="chip gold">${STATUS[s.status]}</span><span class="chip">${esc(s.cls||'Sem classe')}</span>
  ${s.note?`<div class="result bad">${esc(s.note)}</div>`:''}
  <div style="margin:.6rem 0">${t.attrs.map(a=>`<span class="chip">${esc(a.name)}: <b>${s.attrs[a.id]??0}</b></span>`).join('')}</div>
  ${t.bars.map(b=>{const v=s.bars[b.id]||{cur:b.max},pc=Math.max(0,Math.min(100,v.cur/(b.max||1)*100));
    return`<div style="margin:.6rem 0"><div class="row"><b>${esc(b.name)} ${v.cur}/${b.max}</b>${s.status==='approved'&&(mine||boss)?`<button class="btn ghost sm" data-bar="${b.id}" data-d="-1">−</button><button class="btn sm" data-bar="${b.id}" data-d="1">+</button>`:''}</div>
    <div style="height:10px;background:var(--s2);border-radius:9px;overflow:hidden"><div style="height:100%;width:${pc}%;background:var(--gold)"></div></div></div>`}).join('')}
  ${t.texts.map(x=>`<h3>${esc(x.name)}</h3><p class="muted" style="white-space:pre-wrap">${esc(s.texts[x.id]||'-')}</p>`).join('')}
  ${boss&&s.status==='pending'?`<h3>Avaliação</h3><textarea id="nt" placeholder="Motivo (obrigatório para devolver)"></textarea>
  <div class="row"><button class="btn" data-r="approved">Aprovar</button><button class="btn ghost" data-r="returned">Devolver</button><button class="btn danger" data-r="rejected">Rejeitar</button></div>`:''}
  ${mine?`<button class="btn danger full" data-r="del" style="margin-top:1rem">Excluir ficha</button>`:''}`};
  m.sheet.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.bar){const bar=t.bars.find(x=>x.id===b.dataset.bar),v=s.bars[bar.id]||(s.bars[bar.id]={cur:bar.max});
      v.cur=Math.max(0,Math.min(bar.max,v.cur+ +b.dataset.d));save();draw();return}
    const r=b.dataset.r;if(!r)return;
    if(r==='del'){if(confirm('Excluir esta ficha? Isso não pode ser desfeito.')){c.sheets=c.sheets.filter(x=>x.id!==s.id);save();m.close();renderAll();toast('Ficha excluída.')}return}
    const nt=$('#nt',m.sheet),note=nt?nt.value.trim():'';
    if(r==='returned'&&!note)return toast('Escreva o motivo para devolver.');
    if(r==='rejected'&&!confirm('Rejeitar esta ficha?'))return;
    s.status=r;s.note=r==='approved'?'':note;save();m.close();renderAll();toast(STATUS[r]+'.');
  };
  draw();
}

/* ---- modelo de ficha (mestre) ---- */
function tplModal(cid){
  const c=db.campaigns.find(x=>x.id===cid);if(!c)return;
  const t=clone(tpl(c)),m=modal(),L={attrs:'Atributos (1 a 6)',bars:'Barras de recurso',texts:'Campos de texto'};
  const row=(g,i,x)=>`<div class="row"><input data-g="${g}" data-i="${i}" data-f="name" value="${esc(x.name)}" placeholder="Nome">${g==='bars'?`<input data-g="bars" data-i="${i}" data-f="max" type="number" inputmode="numeric" value="${x.max}" style="max-width:90px">`:''}<button class="btn danger sm" data-rm="${g}.${i}">✕</button></div>`;
  const draw=()=>{m.sheet.innerHTML=`<h2>Modelo de ficha</h2><p class="muted">${esc(c.name)}</p>`+
    Object.keys(L).map(g=>`<h3>${L[g]}</h3>${t[g].map((x,i)=>row(g,i,x)).join('')}<button class="btn ghost sm" data-add="${g}">Adicionar</button>`).join('')+
    `<div class="row" style="margin-top:1.2rem"><button class="btn ghost" id="tc">Cancelar</button><button class="btn" id="ts">Salvar modelo</button></div>`};
  m.sheet.oninput=e=>{const d=e.target.dataset;if(d.g)t[d.g][+d.i][d.f]=d.f==='max'?parseFloat(e.target.value)||0:e.target.value};
  m.sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='tc')return m.close();
    if(b.dataset.add){const g=b.dataset.add;if(g==='attrs'&&t.attrs.length>=6)return toast('Máximo de 6 atributos.');
      t[g].push(g==='bars'?{id:uid(),name:'',max:10}:{id:uid(),name:''});draw()}
    if(b.dataset.rm){const[g,i]=b.dataset.rm.split('.');if(g==='attrs'&&t.attrs.length<=1)return toast('Mantenha pelo menos 1 atributo.');t[g].splice(+i,1);draw()}
    if(b.id==='ts'){
      for(const g of Object.keys(L))for(const x of t[g]){x.name=x.name.trim();if(!x.name)return toast('Preencha todos os nomes.')}
      if(t.bars.some(x=>x.max<1))return toast('O máximo de cada barra deve ser 1 ou mais.');
      c.template=t;save();m.close();toast('Modelo salvo.')}
  };
  draw();
}

/* ---- ligar nos menus ---- */
M[1].items.forEach(i=>{if(i[0]==='fichas'||i[0]==='criar')i[3]=1});
M[1].screens.fichas=()=>{const g=db.campaigns.map(c=>[c,sheets(c).filter(s=>s.uid===db.user.id)]).filter(x=>x[1].length);
  return'<h2>Minhas fichas</h2>'+(g.length?g.map(([c,l])=>`<h3>${esc(c.name)}</h3>`+l.map(s=>sheetBtn(c,s)).join('')).join(''):'<div class="empty">Nenhuma ficha ainda. Volte e toque em “Criar ficha”.</div>')};
M[1].bind={fichas:bindSheets};
RUN['1.criar']=()=>{
  const l=db.campaigns.filter(c=>myRole(c)&&myRole(c)!=='spec');
  if(!l.length)return toast('Crie ou entre em uma campanha primeiro (página Seções).');
  const m=modal();m.sheet.innerHTML='<h2>Criar ficha em qual campanha?</h2>'+l.map(c=>`<button class="tile" style="width:100%;margin-bottom:.5rem" data-c="${c.id}">${esc(c.name)}</button>`).join('');
  m.sheet.onclick=e=>{const b=e.target.closest('[data-c]');if(b){m.close();sheetForm(db.campaigns.find(x=>x.id===b.dataset.c),null)}};
};
M[2].items.splice(1,0,['modelos','Modelos de ficha','Atributos, barras e campos de cada campanha',1],['aprov','Fichas dos jogadores','Aprovar, devolver ou rejeitar',1]);
M[2].screens.modelos=()=>'<h2>Modelos de ficha</h2>'+(ms().length?ms().map(c=>`<button class="tile" style="width:100%;margin-bottom:.5rem" data-tpl="${c.id}">${esc(c.name)}</button>`).join(''):'<div class="empty">Você ainda não é mestre de nenhuma campanha.</div>');
M[2].bind.modelos=()=>document.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>tplModal(b.dataset.tpl));
M[2].screens.aprov=()=>{const l=ms().flatMap(c=>sheets(c).filter(s=>s.status!=='draft').map(s=>sheetBtn(c,s)));
  return'<h2>Fichas dos jogadores</h2>'+(l.length?l.join(''):'<div class="empty">Nenhuma ficha enviada ainda.</div>')};
M[2].bind.aprov=bindSheets;
renderAll();