'use strict';
/* Etapa 4: painel da campanha (Personagens, Criaturas e NPCs). Carregue DEPOIS de criador.js */
const meIn=c=>c.members.find(x=>x.uid===db.user.id)||{};
const can=(c,k)=>{const p=meIn(c);return p.role==='master'||(p.role==='vice'&&!!(p.perms&&p.perms[k]))};

const oldOpen=openCampaign;
openCampaign=function(id){
  oldOpen(id);
  const ov=[...document.querySelectorAll('.overlay')].pop(),c=db.campaigns.find(x=>x.id===id);
  if(!ov||!c)return;
  ov.addEventListener('click',e=>{
    const b=e.target.closest('.tile[data-act="soon"]');if(!b)return;
    const t=b.textContent.trim();
    if(t==='Personagens'){e.stopPropagation();pcChars(c)}
    else if(t==='Criaturas e NPCs'){e.stopPropagation();pcNpcs(c)}
  },true);
};

/* ---- Personagens: todos aparecem, fichas só do dono e do mestre ---- */
function pcChars(c){
  const m=modal(),all=can(c,'chars');
  m.sheet.innerHTML=`<h2>Personagens</h2><p class="muted">${esc(c.name)}</p>
  <p class="muted">${all?'Você vê as fichas de todos.':'Cada jogador vê só a própria ficha.'}</p>`+
  c.members.map(p=>{
    const ss=sheets(c).filter(s=>p.uid&&s.uid===p.uid),vis=ss.filter(s=>all||s.uid===db.user.id),hid=ss.length-vis.length;
    return`<div class="member"><b>${esc(p.name)}</b> <span class="chip gold">${ROLES[p.role]}</span>
    ${vis.map(s=>sheetBtn(c,s)).join('')}${hid?'<div class="muted">Ficha privada</div>':''}${ss.length?'':'<div class="muted">Sem ficha</div>'}</div>`}).join('');
  bindSheets();
}

/* ---- Criaturas e NPCs ---- */
function pcNpcs(c){
  const m=modal(),mng=can(c,'npcs'),list=()=>c.npcs||(c.npcs=[]);
  const draw=()=>{
    const l=list().filter(n=>mng||n.visible);
    m.sheet.innerHTML=`<h2>Criaturas e NPCs</h2><p class="muted">${esc(c.name)}</p>`+
    (mng?'<button class="btn full" id="nn">+ Novo NPC ou criatura</button><p class="muted">Os ocultos só aparecem para você.</p>':'')+
    (l.length?l.map(n=>`<div class="card" style="cursor:default"><div class="cover" data-v="${n.id}">${coverImg(n.img)}</div><div class="body"><h2>${esc(n.name)}</h2>
      <span class="chip gold">${n.kind==='cri'?'Criatura':'NPC'}</span><span class="chip">${n.visible?'Visível':'Oculto'}</span>
      <div class="row" style="margin-top:.6rem"><button class="btn ghost sm" data-v="${n.id}">Abrir</button>${mng?`<button class="btn sm" data-t="${n.id}">${n.visible?'Ocultar':'Mostrar'}</button>`:''}</div></div></div>`).join('')
    :`<div class="empty">${mng?'Nenhum NPC ou criatura ainda.':'O mestre ainda não mostrou nenhum NPC ou criatura.'}</div>`);
  };
  m.sheet.onclick=e=>{
    if(e.target.closest('#nn'))return npcForm(c,null,draw);
    const v=e.target.closest('[data-v]'),t=e.target.closest('[data-t]');
    if(t){const n=list().find(x=>x.id===t.dataset.t);n.visible=!n.visible;save();draw();toast(n.visible?'Os jogadores já podem ver.':'Oculto dos jogadores.')}
    else if(v)npcView(c,v.dataset.v,draw);
  };
  draw();
}

function npcView(c,id,refresh){
  const n=(c.npcs||[]).find(x=>x.id===id),mng=can(c,'npcs');
  if(!n||(!mng&&!n.visible))return;
  const m=modal(),blk=(t,v)=>v?`<h3>${t}</h3><p class="muted" style="white-space:pre-wrap">${esc(v)}</p>`:'';
  m.sheet.innerHTML=`<div class="cover" style="border-radius:12px;margin-bottom:.8rem">${coverImg(n.img)}</div><h2>${esc(n.name)}</h2>
  <span class="chip gold">${n.kind==='cri'?'Criatura':'NPC'}</span><span class="chip">${n.visible?'Visível':'Oculto'}</span>
  ${blk('Atributos',n.attrs)}${blk('Habilidades',n.abil)}${blk('Informações públicas',n.pub)}${mng?blk('Informações secretas (só o mestre)',n.secret):''}
  ${mng?'<div class="row" style="margin-top:1rem"><button class="btn ghost" id="ne">Editar</button><button class="btn danger" id="nx">Excluir</button></div>':''}`;
  if(!mng)return;
  $('#ne',m.sheet).onclick=()=>{m.close();npcForm(c,n,refresh)};
  $('#nx',m.sheet).onclick=()=>{if(confirm('Excluir “'+n.name+'”? Isso não pode ser desfeito.')){c.npcs=c.npcs.filter(x=>x.id!==n.id);save();m.close();refresh();toast('Excluído.')}};
}

function npcForm(c,n,refresh){
  const m=modal(),d=n?clone(n):{id:uid(),name:'',kind:'npc',img:null,attrs:'',abil:'',pub:'',secret:'',visible:false};
  m.sheet.innerHTML=`<h2>${n?'Editar':'Novo'} NPC ou criatura</h2>
  <label>Nome</label><input id="f1" maxlength="50" value="${esc(d.name)}">
  <label>Tipo</label><select id="f2"><option value="npc" ${d.kind==='npc'?'selected':''}>NPC</option><option value="cri" ${d.kind==='cri'?'selected':''}>Criatura</option></select>
  <div class="crop" id="f3">${coverImg(d.img)||'Imagem (opcional)'}</div><input type="file" id="f4" accept="image/*">
  <label>Atributos</label><textarea id="f5" placeholder="Ex.: Força 8, Vida 40">${esc(d.attrs)}</textarea>
  <label>Habilidades</label><textarea id="f6">${esc(d.abil)}</textarea>
  <label>Informações públicas</label><textarea id="f7">${esc(d.pub)}</textarea>
  <label>Informações secretas (só o mestre vê)</label><textarea id="f8">${esc(d.secret)}</textarea>
  <label class="nt" style="margin:.4rem 0 1rem"><input type="checkbox" id="f9" ${d.visible?'checked':''}>Visível para os jogadores</label>
  <div class="row"><button class="btn ghost" id="fx">Cancelar</button><button class="btn" id="fs">Salvar</button></div>`;
  const g=i=>$('#'+i,m.sheet);
  g('f4').onchange=async e=>{try{d.img={src:await readImage(e.target.files[0]),x:50,y:50};g('f3').innerHTML=coverImg(d.img)}catch(err){toast(err.message)}};
  g('fx').onclick=m.close;
  g('fs').onclick=()=>{
    const name=g('f1').value.trim();if(name.length<2)return toast('Informe o nome.');
    Object.assign(d,{name,kind:g('f2').value,attrs:g('f5').value.trim(),abil:g('f6').value.trim(),pub:g('f7').value.trim(),secret:g('f8').value.trim(),visible:g('f9').checked});
    const l=c.npcs||(c.npcs=[]),i=l.findIndex(x=>x.id===d.id);if(i<0)l.push(d);else l[i]=d;
    save();m.close();refresh();toast('Salvo.');
  };
}