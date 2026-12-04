'use strict';
/* Etapa 6a: histórico e informações secretas. Carregue DEPOIS de maleta2.js */
const hookTile=(label,fn)=>{const prev=openCampaign;openCampaign=function(id){
  prev(id);const ov=[...document.querySelectorAll('.overlay')].pop(),c=db.campaigns.find(x=>x.id===id);
  if(!ov||!c)return;
  ov.addEventListener('click',e=>{const b=e.target.closest('.tile[data-act="soon"]');
    if(b&&b.textContent.trim()===label){e.stopPropagation();fn(c)}},true)}};
const logEv=(c,text)=>{(c.log||(c.log=[])).unshift({t:Date.now(),text});c.log.length=Math.min(c.log.length,200)};

hookTile('Histórico',c=>{
  const m=modal(),mng=can(c,'settings');
  const draw=()=>{const l=c.log||[];
    m.sheet.innerHTML=`<h2>Histórico</h2><p class="muted">${esc(c.name)}</p>`+
    (mng?'<textarea id="hn" placeholder="Anotar um acontecimento"></textarea><button class="btn full" id="ha">Adicionar anotação</button>':'')+
    (l.length?l.map(x=>`<div class="member"><div class="muted">${new Date(x.t).toLocaleString('pt-BR')}</div>${esc(x.text)}</div>`).join(''):'<div class="empty">Nada registrado ainda.</div>')+
    (mng&&l.length?'<button class="btn danger full" id="hc" style="margin-top:1rem">Limpar histórico</button>':'')};
  m.sheet.onclick=e=>{
    if(e.target.closest('#ha')){const v=$('#hn',m.sheet).value.trim();if(!v)return toast('Escreva a anotação.');logEv(c,v);save();draw()}
    else if(e.target.closest('#hc')&&confirm('Apagar todo o histórico? Isso não pode ser desfeito.')){c.log=[];save();draw()}};
  draw();
});

hookTile('Informações secretas',c=>{
  const m=modal(),mng=can(c,'secret'),me=meIn(c),L=()=>c.secrets||(c.secrets=[]);
  const vis=s=>mng||(me.id&&(s.access||[]).includes(me.id));
  const draw=()=>{const l=L().filter(vis);
    m.sheet.innerHTML=`<h2>Informações secretas</h2><p class="muted">${esc(c.name)}</p>`+(mng?'<button class="btn full" id="sn">+ Nova informação</button>':'')+
    (l.length?l.map(s=>`<button class="tile" style="width:100%;text-align:left;margin-top:.5rem;padding:.6rem 1rem" data-s="${s.id}"><b>${esc(s.title)}</b>${mng?`<br><span class="muted">${(s.access||[]).length} autorizado(s)</span>`:''}</button>`).join(''):'<div class="empty">Nada por aqui.</div>')};
  m.sheet.onclick=e=>{if(e.target.closest('#sn'))return secForm(c,null,draw);const b=e.target.closest('[data-s]');if(b)secView(c,b.dataset.s,draw,mng)};
  draw();
});

function secView(c,id,refresh,mng){
  const s=(c.secrets||[]).find(x=>x.id===id);if(!s)return;const m=modal();
  m.sheet.innerHTML=`<h2>${esc(s.title)}</h2><p style="white-space:pre-wrap">${esc(s.text)}</p>`+(mng?'<div class="row"><button class="btn ghost" id="se1">Editar</button><button class="btn danger" id="sx1">Excluir</button></div>':'');
  if(!mng)return;
  $('#se1',m.sheet).onclick=()=>{m.close();secForm(c,s,refresh)};
  $('#sx1',m.sheet).onclick=()=>{if(confirm('Excluir esta informação?')){c.secrets=c.secrets.filter(x=>x!==s);save();m.close();refresh()}};
}
function secForm(c,n,refresh){
  const m=modal(),d=n?clone(n):{id:uid(),title:'',text:'',access:[]},ps=c.members.filter(p=>p.role!=='master');
  m.sheet.innerHTML=`<h2>${n?'Editar':'Nova'} informação secreta</h2><label>Título</label><input id="st" maxlength="60" value="${esc(d.title)}"><label>Conteúdo</label><textarea id="sc1">${esc(d.text)}</textarea><h3>Quem pode ver (além de você)</h3>`+
  (ps.length?ps.map(p=>`<label class="ck"><input type="checkbox" data-p="${p.id}" ${d.access.includes(p.id)?'checked':''}><span>${esc(p.name)} (${ROLES[p.role]})</span></label>`).join(''):'<p class="muted">Adicione participantes à campanha.</p>')+
  '<div class="row" style="margin-top:1rem"><button class="btn ghost" id="sq">Cancelar</button><button class="btn" id="ss">Salvar</button></div>';
  $('#sq',m.sheet).onclick=m.close;
  $('#ss',m.sheet).onclick=()=>{const t=$('#st',m.sheet).value.trim();if(t.length<2)return toast('Informe o título.');
    d.title=t;d.text=$('#sc1',m.sheet).value.trim();d.access=[...m.sheet.querySelectorAll('[data-p]')].filter(x=>x.checked).map(x=>x.dataset.p);
    const l=c.secrets||(c.secrets=[]),i=l.findIndex(x=>x.id===d.id);if(i<0)l.push(d);else l[i]=d;save();m.close();refresh();toast('Salvo.')};
}
