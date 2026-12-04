'use strict';
/* Etapa 6c: combates. Carregue DEPOIS de regras.js */
const cbOf=c=>c.cb||(c.cb={on:false,round:1,turn:0,list:[]});

hookTile('Combates',c=>{
  const m=modal(),mng=can(c,'combat'),cb=cbOf(c);
  const sort=()=>{const cur=cb.list[cb.turn]&&cb.list[cb.turn].id;cb.list.sort((a,b)=>b.init-a.init);const i=cb.list.findIndex(x=>x.id===cur);cb.turn=i<0?0:i};
  const srcs=()=>[...sheets(c).filter(s=>s.status==='approved').map(s=>{const b=tpl(c).bars[0],v=b?(s.bars[b.id]||{cur:b.max}):null;return{k:'s'+s.id,n:s.name,hp:v?v.cur:10,mx:b?b.max:10}}),...(c.npcs||[]).map(n=>({k:'n'+n.id,n:n.name,hp:10,mx:10}))];
  const draw=()=>{
    const vis=cb.list.filter(f=>mng||!f.hid),cur=cb.list[cb.turn],S=srcs();
    m.sheet.innerHTML=`<h2>Combates</h2><p class="muted">${esc(c.name)}</p><div><span class="chip gold">${cb.on?'Em andamento':'Parado'}</span><span class="chip">Rodada ${cb.round}</span>${cb.on&&cur&&(mng||!cur.hid)?`<span class="chip">Vez: ${esc(cur.name)}</span>`:''}</div>`+
    (mng?`<div class="row" style="margin:.7rem 0;flex-wrap:wrap"><button class="btn sm" data-a="start">${cb.on?'Encerrar combate':'Iniciar combate'}</button>${cb.on?'<button class="btn sm" data-a="next">Próximo turno</button>':''}</div><label>Valor de dano ou cura</label><input id="cv" type="number" inputmode="numeric" value="1">`:'')+
    (vis.length?vis.map(f=>`<div class="member" style="${cb.on&&f===cur?'border:2px solid var(--gold);':''}${f.hp<=0?'opacity:.5':''}"><div class="row"><b>${esc(f.name)}${f.hid?' (oculto)':''}</b><span class="chip">Iniciativa ${f.init}</span></div>
      <div>HP ${f.hp}/${f.max}</div><div style="height:8px;background:var(--bg);border-radius:9px;overflow:hidden;margin:.3rem 0"><div style="height:100%;width:${Math.max(0,Math.min(100,f.hp/f.max*100))}%;background:var(--gold)"></div></div>
      ${mng?`<div class="row" style="flex-wrap:wrap"><button class="btn ghost sm" data-d="${f.id}" data-s="-1">− dano</button><button class="btn sm" data-d="${f.id}" data-s="1">+ cura</button><button class="btn ghost sm" data-h="${f.id}">${f.hid?'Mostrar':'Ocultar'}</button><button class="btn danger sm" data-x="${f.id}">✕</button></div>`:''}</div>`).join(''):'<div class="empty">Nenhum combatente.</div>')+
    (mng?`<h3>Adicionar combatente</h3><select id="cs"><option value="">Personalizado</option>${S.map(x=>`<option value="${x.k}">${esc(x.n)}</option>`).join('')}</select><input id="cn1" placeholder="Nome" maxlength="40">
      <div class="row"><input id="ci" type="number" inputmode="numeric" placeholder="Iniciativa"><button class="btn ghost sm" data-a="roll">Rolar 1d20</button></div>
      <div class="row"><input id="ch" type="number" inputmode="numeric" placeholder="HP atual"><input id="cm" type="number" inputmode="numeric" placeholder="HP máximo"></div><button class="btn full" data-a="add">Adicionar</button>`:'');
  };
  m.sheet.onchange=e=>{if(e.target.id!=='cs')return;const x=srcs().find(y=>y.k===e.target.value);
    if(x){$('#cn1',m.sheet).value=x.n;$('#ch',m.sheet).value=x.hp;$('#cm',m.sheet).value=x.mx}};
  m.sheet.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const D=b.dataset,q=$('#cv',m.sheet),v=q?Math.max(1,parseInt(q.value)||1):1;
    if(D.a==='roll'){$('#ci',m.sheet).value=1+Math.floor(Math.random()*20);return}
    if(D.a==='add'){
      const n=$('#cn1',m.sheet).value.trim(),i=parseFloat($('#ci',m.sheet).value),h=$('#ch',m.sheet).value,mx=parseInt($('#cm',m.sheet).value)||parseInt(h)||0;
      if(!n)return toast('Informe o nome.');if(isNaN(i))return toast('Informe a iniciativa.');if(mx<1)return toast('Informe o HP.');
      cb.list.push({id:uid(),name:n,init:i,hp:h===''?mx:Math.min(parseInt(h)||0,mx),max:mx,hid:false});sort();logEv(c,`Entrou no combate: ${n} (iniciativa ${i})`)}
    else if(D.a==='start'){
      if(cb.on){if(!confirm('Encerrar o combate? A lista será limpa.'))return;logEv(c,`Combate encerrado após ${cb.round} rodada(s).`);Object.assign(cb,{on:false,round:1,turn:0,list:[]})}
      else{cb.on=true;cb.round=1;cb.turn=0;logEv(c,'Combate iniciado.')}}
    else if(D.a==='next'){if(!cb.list.length)return;cb.turn++;if(cb.turn>=cb.list.length){cb.turn=0;cb.round++;logEv(c,'Rodada '+cb.round)}}
    else if(D.d){const f=cb.list.find(x=>x.id===D.d),s=+D.s;f.hp=Math.max(0,Math.min(f.max,f.hp+s*v));logEv(c,`${f.name} ${s<0?'sofreu '+v+' de dano':'recuperou '+v+' de vida'} (${f.hp}/${f.max})`)}
    else if(D.h){const f=cb.list.find(x=>x.id===D.h);f.hid=!f.hid}
    else if(D.x){const f=cb.list.find(x=>x.id===D.x);if(!confirm('Remover '+f.name+' do combate?'))return;
      const i=cb.list.indexOf(f);cb.list.splice(i,1);if(i<cb.turn)cb.turn--;if(cb.turn>=cb.list.length)cb.turn=0}
    else return;
    save();draw();
  };
  draw();
});
