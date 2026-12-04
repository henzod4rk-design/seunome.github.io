'use strict';
/* Etapa 6b: regras e rolagens. Carregue DEPOIS de hist_seg.js */
const rgCfg=c=>c.rg||(c.rg={cats:[{id:uid(),name:'Arma leve',min:5,max:25},{id:uid(),name:'Arma média',min:20,max:60},{id:uid(),name:'Arma pesada',min:40,max:120}],forms:[],msg:{lo:'Abaixo do mínimo: a arma ficou inutilizável.',hi:'Acima do máximo: a arma quebrou.',ok:'Dentro dos limites: ataque válido.'}});

hookTile('Regras',c=>{
  const m=modal(),mng=can(c,'rules'),g=rgCfg(c),all=can(c,'chars');
  const ap=sheets(c).filter(s=>s.status==='approved'&&(all||s.uid===db.user.id)),lims={};
  g.cats.forEach(x=>lims['c'+x.id]={n:x.name,min:x.min,max:x.max});
  lib(c).filter(i=>i.cat==='arma'&&(i.min!==''||i.max!=='')).forEach(i=>lims['i'+i.id]={n:'Item: '+i.name,min:i.min,max:i.max});
  const rg=l=>(l.min===''?'?':l.min)+' a '+(l.max===''?'?':l.max);
  m.sheet.innerHTML=`<h2>Regras e rolagens</h2><p class="muted">${esc(c.name)}</p>${mng?'<button class="btn ghost full" id="re">Editar regras</button>':''}
  <h3>Rolar ataque</h3><label>Fórmula</label><input id="rf1" autocapitalize="off" placeholder="1d20*forca-1d10" value="${esc(db.lastFormula||'')}">
  ${g.forms.length?'<div>'+g.forms.map((f,i)=>`<button class="chip gold" style="font:inherit" data-f="${i}">${esc(f.name)}</button>`).join('')+'</div>':''}
  <label>Atributos de</label><select id="ra1"><option value="">Manuais (Player, Dados e perfil)</option>${ap.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('')}</select>
  <label>Limite de dano</label><select id="rl"><option value="">Sem limite</option>${Object.entries(lims).map(([k,l])=>`<option value="${k}">${esc(l.n)} (${rg(l)})</option>`).join('')}</select>
  <button class="btn full" id="rb1">Rolar</button><div id="rr1"></div>`;
  m.sheet.onclick=e=>{
    if(e.target.closest('#re')){m.close();return rgEdit(c)}
    const f=e.target.closest('[data-f]');if(f){$('#rf1',m.sheet).value=g.forms[+f.dataset.f].formula;return}
    if(!e.target.closest('#rb1'))return;
    const fm=$('#rf1',m.sheet).value,si=$('#ra1',m.sheet).value,l=lims[$('#rl',m.sheet).value],who=si===''?db.user.name:ap[+si].name;
    try{const r=rollFormula(fm,si===''?parseAttrs(db.attrs):sheetAttrs(c,ap[+si]));
      const[txt,bad]=!l?['',0]:(l.min!==''&&r.v<l.min)?[g.msg.lo,1]:(l.max!==''&&r.v>l.max)?[g.msg.hi,1]:[g.msg.ok,0];
      $('#rr1',m.sheet).innerHTML=`<div class="result ${bad?'bad':''}">${r.log.map(x=>`<div>${esc(x)}</div>`).join('')}<div class="muted">Cálculo: ${esc(r.calc)}</div><div class="big">${r.v}</div>${txt?`<b>${esc(txt)}</b>`:''}</div>`;
      db.lastFormula=fm;logEv(c,`${who} rolou ${fm} = ${r.v}${txt?' ('+txt+')':''}`);save();
    }catch(err){$('#rr1',m.sheet).innerHTML=`<div class="result bad">${esc(err.message)}</div>`}
  };
});

function rgEdit(c){
  const g=clone(rgCfg(c)),m=modal();
  const draw=()=>{m.sheet.innerHTML=`<h2>Regras da campanha</h2><h3>Categorias de arma</h3><div class="row muted"><span>Nome</span><span>Mín.</span><span>Máx.</span><span style="flex:none;width:52px"></span></div>`+
  g.cats.map((x,i)=>`<div class="row"><input data-g="cats" data-i="${i}" data-f="name" value="${esc(x.name)}"><input type="number" inputmode="numeric" data-g="cats" data-i="${i}" data-f="min" value="${x.min}"><input type="number" inputmode="numeric" data-g="cats" data-i="${i}" data-f="max" value="${x.max}"><button class="btn danger sm" data-rm="cats.${i}">✕</button></div>`).join('')+
  `<button class="btn ghost sm" data-add="cats">Adicionar categoria</button><h3>Fórmulas salvas</h3>`+
  g.forms.map((x,i)=>`<div class="row"><input data-g="forms" data-i="${i}" data-f="name" placeholder="Nome" value="${esc(x.name)}"><input data-g="forms" data-i="${i}" data-f="formula" placeholder="1d20+forca" autocapitalize="off" value="${esc(x.formula)}"><button class="btn danger sm" data-rm="forms.${i}">✕</button></div>`).join('')+
  `<button class="btn ghost sm" data-add="forms">Adicionar fórmula</button><h3>Consequências do resultado</h3>
  <label>Abaixo do mínimo</label><input data-g="msg" data-f="lo" value="${esc(g.msg.lo)}"><label>Acima do máximo</label><input data-g="msg" data-f="hi" value="${esc(g.msg.hi)}"><label>Dentro dos limites</label><input data-g="msg" data-f="ok" value="${esc(g.msg.ok)}">
  <div class="row" style="margin-top:1.2rem"><button class="btn ghost" id="rx">Cancelar</button><button class="btn" id="rs">Salvar</button></div>`};
  m.sheet.oninput=e=>{const d=e.target.dataset;if(!d.g)return;const v=e.target.value;
    if(d.g==='msg')g.msg[d.f]=v;else g[d.g][+d.i][d.f]=(d.f==='min'||d.f==='max')?(v===''?NaN:parseFloat(v)):v};
  m.sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.add){g[D.add].push(D.add==='cats'?{id:uid(),name:'',min:0,max:10}:{name:'',formula:''});draw()}
    else if(D.rm){const[k,i]=D.rm.split('.');g[k].splice(+i,1);draw()}
    else if(b.id==='rx')m.close();
    else if(b.id==='rs'){
      if(g.cats.some(x=>!x.name.trim()||isNaN(x.min)||isNaN(x.max)))return toast('Preencha nome, mínimo e máximo das categorias.');
      if(g.cats.some(x=>x.min>x.max))return toast('O mínimo não pode passar do máximo.');
      for(const f of g.forms){if(!f.name.trim()||!f.formula.trim())return toast('Preencha nome e fórmula.');
        const at={};(f.formula.toLowerCase().match(/[a-zà-ú_]+/g)||[]).forEach(w=>at[w]=1);
        try{rollFormula(f.formula,at)}catch(err){return toast(f.name+': '+err.message)}}
      if(!g.msg.lo.trim()||!g.msg.hi.trim()||!g.msg.ok.trim())return toast('Preencha as três consequências.');
      c.rg=g;save();m.close();toast('Regras salvas. Abra Regras de novo para usar.')}};
  draw();
}
