'use strict';
/* Etapa 5b (parte 2): configuração e entrada da maleta. Carregue DEPOIS de maleta.js */
function bagConf(c){
  const b=clone(bagCfg(c)),t=tpl(c),m=modal();
  const draw=()=>{m.sheet.innerHTML=`<h2>Configurar maleta</h2><p class="muted">O valor do atributo escolhido define o tamanho da maleta de cada jogador.</p>
  <label>Atributo da ficha</label><select id="ba">${t.attrs.map(a=>`<option value="${a.id}" ${b.attr===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
  <h3>Faixas</h3><div class="row muted"><span>De</span><span>Até</span><span>Larg.</span><span>Alt.</span><span style="flex:none;width:52px"></span></div>`+
  b.tiers.map((x,i)=>`<div class="row">${['min','max','w','h'].map(f=>`<input type="number" inputmode="numeric" data-i="${i}" data-f="${f}" value="${x[f]}">`).join('')}<button class="btn danger sm" data-rm="${i}">✕</button></div>`).join('')+
  `<button class="btn ghost sm" data-add="1">Adicionar faixa</button><div class="row" style="margin-top:1.2rem"><button class="btn ghost" id="bc">Cancelar</button><button class="btn" id="bs">Salvar</button></div>`};
  m.sheet.oninput=e=>{const d=e.target.dataset;if(d.f)b.tiers[+d.i][d.f]=parseInt(e.target.value)||0};
  m.sheet.onchange=e=>{if(e.target.id==='ba')b.attr=e.target.value};
  m.sheet.onclick=e=>{const x=e.target.closest('button');if(!x)return;
    if(x.dataset.add){b.tiers.push({min:0,max:0,w:4,h:3});draw()}
    else if(x.dataset.rm!==undefined){b.tiers.splice(+x.dataset.rm,1);draw()}
    else if(x.id==='bc')m.close();
    else if(x.id==='bs'){const T=b.tiers;
      if(!T.length)return toast('Crie pelo menos uma faixa.');
      if(T.some(q=>q.min>q.max))return toast('Em cada faixa, “De” não pode passar de “Até”.');
      if(T.some(q=>q.w<1||q.w>10||q.h<1||q.h>8))return toast('Largura de 1 a 10 e altura de 1 a 8.');
      const S=[...T].sort((p,q)=>p.min-q.min);
      for(let i=1;i<S.length;i++)if(S[i].min<=S[i-1].max)return toast('As faixas não podem se sobrepor.');
      b.tiers=S;c.bag=b;save();m.close();toast('Maleta configurada.')}};
  draw();
}

function invOpen(c){
  const m=modal(),mng=can(c,'items');
  const l=sheets(c).filter(s=>s.status==='approved'&&(mng||s.uid===db.user.id));
  m.sheet.innerHTML=`<h2>Inventário</h2><p class="muted">${esc(c.name)}</p>`+
  (can(c,'settings')?'<button class="btn ghost full" id="bk">Configurar maleta</button>':'')+
  (l.length?l.map(s=>{const z=bagSize(c,s);return`<button class="tile" style="width:100%;text-align:left;margin-top:.5rem;padding:.6rem 1rem" data-s="${s.id}"><b>${esc(s.name)}</b> <span class="chip gold">Maleta ${z.W}×${z.H}</span></button>`}).join('')
    :'<div class="empty">Nenhuma ficha aprovada ainda. A maleta aparece depois que o mestre aprova a ficha.</div>');
  m.sheet.onclick=e=>{if(e.target.closest('#bk'))return bagConf(c);const b=e.target.closest('[data-s]');if(b)bagView(c,sheets(c).find(x=>x.id===b.dataset.s))};
}

const oldOpen3=openCampaign;
openCampaign=function(id){
  oldOpen3(id);
  const ov=[...document.querySelectorAll('.overlay')].pop(),c=db.campaigns.find(x=>x.id===id);
  if(!ov||!c)return;
  ov.addEventListener('click',e=>{
    const b=e.target.closest('.tile[data-act="soon"]');
    if(b&&b.textContent.trim()==='Inventário'){e.stopPropagation();invOpen(c)}
  },true);
};