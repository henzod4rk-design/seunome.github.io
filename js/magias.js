'use strict';
/* Etapa 3a: magias e habilidades. Carregue DEPOIS de fichas.js */
const spells=()=>db.spells||(db.spells=[]);
const norm=n=>n.toLowerCase().replace(/\s+/g,'');
const sheetAttrs=(c,s)=>{const o={};tpl(c).attrs.forEach(a=>o[norm(a.name)]=s.attrs[a.id]??0);return o};
const myApproved=()=>db.campaigns.flatMap(c=>sheets(c).filter(s=>s.uid===db.user.id&&s.status==='approved').map(s=>[c,s]));
const spChip=s=>`<span class="chip gold">${s.type==='hab'?'Habilidade':'Magia'}</span>${s.cost?`<span class="chip">${esc(s.cost)}</span>`:''}`;

function spList(q){
  const k=(q||'').toLowerCase();
  const l=spells().filter(s=>!k||(s.name+' '+(s.desc||'')).toLowerCase().includes(k)).sort((a,b)=>a.name.localeCompare(b.name));
  $('#splist').innerHTML=l.length?l.map(s=>`<button class="tile" style="width:100%;text-align:left;margin-bottom:.5rem;padding:.6rem 1rem" data-sp="${s.id}"><b>${esc(s.name)}</b> ${spChip(s)}<br><span class="muted">${esc((s.desc||'').slice(0,80))}</span></button>`).join(''):'<div class="empty">Nada por aqui ainda.</div>';
  document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>spView(b.dataset.sp));
}

function spView(id){
  const s=spells().find(x=>x.id===id);if(!s)return;
  const m=modal(),ap=myApproved();
  m.sheet.innerHTML=`<h2>${esc(s.name)}</h2>${spChip(s)}
  <p class="muted" style="white-space:pre-wrap">${esc(s.desc||'Sem descrição.')}</p>
  ${s.formula?`<h3>Rolagem: ${esc(s.formula)}</h3><label>Usar atributos de</label><select id="sa"><option value="">Atributos manuais (Player, Dados e perfil)</option>${ap.map(([c,x],i)=>`<option value="${i}">${esc(x.name)} (${esc(c.name)})</option>`).join('')}</select><button class="btn full" id="sr">Rolar</button><div id="srr"></div>`:''}
  <div class="row" style="margin-top:1rem"><button class="btn ghost" id="se">Editar</button><button class="btn danger" id="sx">Excluir</button></div>`;
  if(s.formula)$('#sr',m.sheet).onclick=()=>{
    const v=$('#sa',m.sheet).value,at=v===''?parseAttrs(db.attrs):sheetAttrs(...ap[+v]);
    try{const r=rollFormula(s.formula,at);
      $('#srr',m.sheet).innerHTML=`<div class="result">${r.log.map(l=>`<div>${esc(l)}</div>`).join('')}<div class="muted">Cálculo: ${esc(r.calc)}</div><div class="big">${r.v}</div></div>`;
      db.rolls=[{f:s.name+': '+s.formula,v:r.v},...(db.rolls||[])].slice(0,20);save();
    }catch(e){$('#srr',m.sheet).innerHTML=`<div class="result bad">${esc(e.message)}</div>`}
  };
  $('#se',m.sheet).onclick=()=>{m.close();spForm(s)};
  $('#sx',m.sheet).onclick=()=>{if(confirm('Excluir “'+s.name+'”? Isso não pode ser desfeito.')){db.spells=spells().filter(x=>x.id!==s.id);save();m.close();renderAll();toast('Excluída.')}};
}

function spForm(s){
  const m=modal(),d=s||{id:uid(),name:'',type:'magia',cost:'',formula:'',desc:''};
  m.sheet.innerHTML=`<h2>${s?'Editar':'Nova'} magia ou habilidade</h2>
  <label>Nome</label><input id="mn" maxlength="50" value="${esc(d.name)}">
  <label>Tipo</label><select id="mt"><option value="magia" ${d.type==='magia'?'selected':''}>Magia</option><option value="hab" ${d.type==='hab'?'selected':''}>Habilidade</option></select>
  <label>Custo (opcional)</label><input id="mc" maxlength="30" placeholder="Ex.: 5 mana" value="${esc(d.cost)}">
  <label>Fórmula de rolagem (opcional)</label><input id="mf" maxlength="80" placeholder="Ex.: 2d6+inteligencia" autocapitalize="off" value="${esc(d.formula)}">
  <label>Descrição e efeitos</label><textarea id="md">${esc(d.desc)}</textarea>
  <div class="row"><button class="btn ghost" id="mx">Cancelar</button><button class="btn" id="ms">Salvar</button></div>`;
  $('#mx',m.sheet).onclick=m.close;
  $('#ms',m.sheet).onclick=()=>{
    const n=$('#mn',m.sheet).value.trim();if(n.length<2)return toast('Informe o nome.');
    const f=$('#mf',m.sheet).value.trim();
    if(f){const at={};(f.toLowerCase().match(/[a-zà-ú_]+/g)||[]).forEach(w=>at[w]=1);
      try{rollFormula(f,at)}catch(e){return toast(e.message)}}
    Object.assign(d,{name:n,type:$('#mt',m.sheet).value,cost:$('#mc',m.sheet).value.trim(),formula:f,desc:$('#md',m.sheet).value.trim()});
    const l=spells(),i=l.findIndex(x=>x.id===d.id);if(i<0)l.push(d);else l[i]=d;
    save();m.close();renderAll();toast('Salvo.');
  };
}

M[1].items.forEach(i=>{if(i[0]==='magias')i[3]=1});
M[1].screens.magias=()=>'<h2>Magias e habilidades</h2><button class="btn full" id="spn">+ Nova magia ou habilidade</button><input id="spq" placeholder="Buscar" style="margin-top:.8rem"><div id="splist"></div>';
M[1].bind.magias=()=>{$('#spn').onclick=()=>spForm(null);$('#spq').oninput=e=>spList(e.target.value);spList('')};
renderAll();