'use strict';
/* Mesa virtual, parte 5: combate com iniciativa na mesa. Carregue DEPOIS de mesa4.js */
const mcbSort=cb=>{const cur=cb.list[cb.turn]&&cb.list[cb.turn].id;cb.list.sort((a,b)=>b.init-a.init);const i=cb.list.findIndex(x=>x.id===cur);cb.turn=i<0?0:i};
const mcbSheet=(c,o)=>o.ref&&o.ref[0]==='s'?sheets(c).find(x=>x.id===o.ref.slice(1)):null;
const mcbHp=(c,o)=>{const s=mcbSheet(c,o),b=tpl(c).bars[0];if(s&&b){const v=s.bars[b.id]||{cur:b.max};return[v.cur,b.max]}return[10,10]};
const mcbInit=(c,cb,f)=>{const s=mcbSheet(c,f);
  try{return rollFormula(cb.iform||'1d20',s?sheetAttrs(c,s):parseAttrs(db.attrs)).v}catch(e){return rollFormula('1d20',{}).v}};
const mcbFocus=f=>{const o=f&&f.tok&&MS.d.objs.find(x=>x.id===f.tok);if(!o)return;const v=MS.d.view;v.x=MS.cv.clientWidth/2-o.x*v.z;v.y=MS.cv.clientHeight/2-o.y*v.z;msDirty()};

/* faixa com a ordem de iniciativa, sempre visível no topo do mapa */
function mcbStrip(){
  const w=$('.mw',MS.el);let s=$('#cbs',w);
  if(!s){w.insertAdjacentHTML('beforeend','<div id="cbs" style="position:absolute;left:66px;right:6px;top:6px;z-index:1;pointer-events:none"></div>');s=$('#cbs',w)}
  const cb=MS.c.cb,mng=can(MS.c,'combat'),l=cb&&cb.on?cb.list.filter(f=>mng||!f.hid):[];
  s.innerHTML=l.length?`<span class="chip gold">Rodada ${cb.round}</span>`+l.map(f=>`<span class="chip" style="${f===cb.list[cb.turn]?'background:var(--gold);color:#03140a;':'background:#000c;'}${f.hp<=0?'opacity:.5':''}">${esc(f.name)} ${f.init}</span>`).join(''):'';
}

function mcbPanel(){
  const mp=$('#mp',MS.el),c=MS.c,cb=cbOf(c),mng=can(c,'combat');
  MS.panel='combate';mp.hidden=false;msUi();
  const draw=()=>{const l=cb.list.filter(f=>mng||!f.hid),cur=cb.list[cb.turn];
    mp.innerHTML=`<div class="mh"><b>Combate</b><button class="btn ghost sm" data-c="close">Fechar</button></div><div class="mb"><div><span class="chip gold">${cb.on?'Em andamento':'Parado'}</span><span class="chip">Rodada ${cb.round}</span>${cb.on&&cur&&(mng||!cur.hid)?`<span class="chip">Vez: ${esc(cur.name)}</span>`:''}</div>`+
    (mng?`<div class="row" style="margin:.6rem 0;flex-wrap:wrap"><button class="btn sm" data-c="start">${cb.on?'Encerrar':'Iniciar'}</button>${cb.on?'<button class="btn sm" data-c="next">Próximo turno</button>':''}<button class="btn ghost sm" data-c="toks">+ Tokens do mapa</button><button class="btn ghost sm" data-c="all">Rolar todos</button></div><label>Fórmula de iniciativa</label><input id="cif" autocapitalize="off" value="${esc(cb.iform||'1d20')}"><label>Valor de dano ou cura</label><input id="cv" type="number" inputmode="numeric" value="1">`:'')+
    (l.length?l.map(f=>`<div class="member" style="${cb.on&&f===cur?'border:2px solid var(--gold);':''}${f.hp<=0?'opacity:.5':''}"><div class="row"><b>${esc(f.name)}${f.hid?' (oculto)':''}</b>${mng?`<input type="number" inputmode="numeric" data-ini="${f.id}" value="${f.init}" style="max-width:70px;margin:0">`:`<span class="chip">Iniciativa ${f.init}</span>`}</div><div>HP ${f.hp}/${f.max}</div>${mng?`<div class="row" style="flex-wrap:wrap;margin-top:.3rem"><button class="btn ghost sm" data-d="${f.id}" data-s="-1">− dano</button><button class="btn sm" data-d="${f.id}" data-s="1">+ cura</button><button class="btn ghost sm" data-r="${f.id}">Rolar</button><button class="btn ghost sm" data-h="${f.id}">${f.hid?'Mostrar':'Ocultar'}</button><button class="btn danger sm" data-x="${f.id}">✕</button></div>`:''}</div>`).join(''):'<div class="empty">Ninguém no combate. Coloque tokens no mapa e use “+ Tokens do mapa”.</div>')+'</div>';
    mcbStrip();msDirty()};
  mp.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,q=$('#cv',mp),v=q?Math.max(1,parseInt(q.value)||1):1,f=id=>cb.list.find(x=>x.id===id);
    if(D.c==='close')return msPanel(null);
    if(D.c==='start'){
      if(cb.on){if(!confirm('Encerrar o combate? A lista será limpa.'))return;logEv(c,`Combate encerrado após ${cb.round} rodada(s).`);Object.assign(cb,{on:false,round:1,turn:0,list:[]})}
      else{cb.on=true;cb.round=1;cb.turn=0;logEv(c,'Combate iniciado.');mcbFocus(cb.list[0])}}
    else if(D.c==='next'){if(!cb.list.length)return;cb.turn++;if(cb.turn>=cb.list.length){cb.turn=0;cb.round++;logEv(c,'Rodada '+cb.round)}mcbFocus(cb.list[cb.turn])}
    else if(D.c==='toks'){const have=new Set(cb.list.map(x=>x.tok)),T=MS.d.objs.filter(o=>o.t==='tok'&&!have.has(o.id));
      if(!T.length)return toast('Todos os tokens do mapa já estão no combate.');
      T.forEach(o=>{const h=mcbHp(c,o),x={id:uid(),name:o.name,tok:o.id,ref:o.ref||'',init:0,hp:h[0],max:h[1],hid:false};x.init=mcbInit(c,cb,x);cb.list.push(x)});
      mcbSort(cb);logEv(c,T.length+' token(s) entraram no combate.')}
    else if(D.c==='all'){cb.list.forEach(x=>{x.init=mcbInit(c,cb,x)});mcbSort(cb)}
    else if(D.r){const x=f(D.r);x.init=mcbInit(c,cb,x);mcbSort(cb)}
    else if(D.d){const x=f(D.d),s=+D.s;x.hp=Math.max(0,Math.min(x.max,x.hp+s*v));logEv(c,`${x.name} ${s<0?'sofreu '+v+' de dano':'recuperou '+v+' de vida'} (${x.hp}/${x.max})`)}
    else if(D.h){const x=f(D.h);x.hid=!x.hid}
    else if(D.x){const x=f(D.x);if(!confirm('Remover '+x.name+' do combate?'))return;const i=cb.list.indexOf(x);cb.list.splice(i,1);if(i<cb.turn)cb.turn--;if(cb.turn>=cb.list.length)cb.turn=0}
    else return;
    save();draw()};
  mp.onchange=e=>{const t=e.target;
    if(t.id==='cif'){const s=t.value.trim()||'1d20',at={};(s.toLowerCase().match(/[a-zà-ú_]+/g)||[]).forEach(w=>at[w]=1);
      try{rollFormula(s,at);cb.iform=s;save();toast('Fórmula salva.')}catch(err){toast(err.message);t.value=cb.iform||'1d20'}}
    else if(t.dataset.ini){const x=cb.list.find(y=>y.id===t.dataset.ini);x.init=parseFloat(t.value)||0;mcbSort(cb);save();draw()}};
  draw();
}

/* encaixa no que já existe: botão na barra lateral, painel, barra de vida e anel no token da vez */
const msOpen0=msOpen,msPanel0=msPanel,msPaint0=msPaint;
msOpen=function(c){msOpen0(c);$('[data-p="sair"]',MS.el).insertAdjacentHTML('beforebegin','<button data-p="combate">Combate</button>');mcbStrip()};
msPanel=function(n){
  if(n!=='combate'){const mp=$('#mp',MS.el);mp.onclick=null;mp.onchange=null;return msPanel0(n)}
  if(MS.panel==='combate')return msPanel(null);
  mcbPanel()};
msPaint=function(){
  msPaint0();const cb=MS.c.cb;if(!cb||!cb.list.length)return;
  const g=MS.cv.getContext('2d'),mng=can(MS.c,'combat'),cur=cb.on&&cb.list[cb.turn];
  cb.list.forEach(f=>{const o=f.tok&&MS.d.objs.find(x=>x.id===f.tok);if(!o||(f.hid&&!mng))return;
    const r=CELL*.45*(o.sz||1),p=Math.max(0,f.hp/f.max);
    g.fillStyle='#000a';g.fillRect(o.x-r,o.y-r-10,2*r,6);g.fillStyle=p>.5?'#2fbf71':p>.25?'#e5b83b':'#e5533f';g.fillRect(o.x-r,o.y-r-10,2*r*p,6);
    if(f===cur){g.beginPath();g.arc(o.x,o.y,r+6,0,7);g.strokeStyle='#ffd34d';g.lineWidth=4;g.stroke()}})};