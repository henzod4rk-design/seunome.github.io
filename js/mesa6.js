'use strict';
/* Mesa virtual, parte 6: barra de baixo (dados e turno) e iniciativa pedida pelo mestre. Carregue DEPOIS de mesa5.js */
const mcbNeeds=(c,f)=>!!mcbSheet(c,f);                                   // personagem de jogador: ele gira a própria
const mcbMine=(c,f)=>{const s=mcbSheet(c,f);return !!s&&s.uid===db.user.id};
const mcbSay=(a,b)=>{const el=$('#cbr',MS.el);if(!el)return;
  el.innerHTML=`<div style="display:inline-block;background:#000e;border:1px solid var(--gold);border-radius:12px;padding:6px 12px;margin-bottom:6px"><b style="font-size:1.3rem;color:var(--gold)">${esc(a)}</b>${b?` <span class="muted">${esc(b)}</span>`:''}</div>`;
  clearTimeout(MS.rt);MS.rt=setTimeout(()=>{el.innerHTML=''},6000)};
const mcbChat=(who,text)=>{MS.d.chat.push({t:Date.now(),who,text});if(MS.d.chat.length>300)MS.d.chat.splice(0,MS.d.chat.length-300)};

/* rolar dados com a aba fechada ou aberta */
function mcbDice(){
  const i=$('#cdf',MS.el),f=i.value.trim()||'1d20';i.value=f;MS.d.dice=f;
  try{const r=rollFormula(f,parseAttrs(db.attrs));mcbChat(db.user.name,'Rolou '+f+': '+r.v+' ('+r.calc+')');save();mcbSay(String(r.v),f+' = '+r.calc)}
  catch(e){toast(e.message)}
}

/* iniciativa: o mestre pede, cada jogador gira a sua, e o combate começa quando todos girarem */
function mcbBegin(){
  const c=MS.c,cb=cbOf(c),have=new Set(cb.list.map(x=>x.tok));
  MS.d.objs.filter(o=>o.t==='tok'&&!have.has(o.id)).forEach(o=>{const h=mcbHp(c,o);cb.list.push({id:uid(),name:o.name,tok:o.id,ref:o.ref||'',init:0,hp:h[0],max:h[1],hid:false})});
  if(!cb.list.length)return toast('Coloque tokens no mapa primeiro.');
  Object.assign(cb,{on:false,round:1,turn:0,rolling:true});
  cb.list.forEach(f=>{f.rolled=false;f.init=0;if(!mcbNeeds(c,f)){f.init=mcbInit(c,cb,f);f.rolled=true}});
  logEv(c,'Iniciativa pedida. Aguardando os jogadores.');mcbCheck();
}
function mcbRoll(pred){
  const c=MS.c,cb=cbOf(c),t=[];
  cb.list.filter(f=>cb.rolling&&!f.rolled&&pred(f)).forEach(f=>{f.init=mcbInit(c,cb,f);f.rolled=true;t.push(f.name+' '+f.init);logEv(c,f.name+' girou iniciativa: '+f.init);mcbChat(f.name,'Girou iniciativa: '+f.init)});
  if(t.length)mcbSay('Iniciativa',t.join(' | '));mcbCheck();
}
function mcbCheck(){
  const c=MS.c,cb=cbOf(c);
  if(cb.rolling&&!cb.list.some(f=>!f.rolled)){
    cb.rolling=false;cb.on=true;mcbSort(cb);cb.turn=0;cb.round=1;
    logEv(c,'Combate iniciado. Ordem: '+cb.list.map(f=>f.name+' '+f.init).join(', '));mcbFocus(cb.list[0]);toast('Iniciativa completa. Combate iniciado!')}
  save();mcbBar();if(MS.panel==='combate')mcbPanel();
}

/* painéis ficam acima da barra; o de combate ocupa só a parte de baixo, deixando o token da vez visível */
function mcbFit(){
  const mp=$('#mp',MS.el),bar=$('#cbb',MS.el).offsetHeight;mp.style.bottom=bar+'px';
  if(MS.panel==='combate'){mp.style.top='auto';mp.style.height=Math.max(140,$('.mw',MS.el).clientHeight*.42-bar)+'px'}else{mp.style.top='';mp.style.height=''}
}
/* parte de cima da barra: aviso de iniciativa e botão de turno, conforme o estado */
function mcbBar(){
  if(!$('#cbb',MS.el))return;
  const c=MS.c,cb=cbOf(c),mng=can(c,'combat'),pend=cb.rolling?cb.list.filter(f=>!f.rolled):[],mine=pend.filter(f=>mcbMine(c,f));
  $('#cbx',MS.el).innerHTML=!mng?'':cb.on?'<button class="btn sm" data-b="next">Próximo turno</button>':cb.rolling?`<button class="btn ghost sm" data-b="pend">Rolar pendentes (${pend.length})</button><button class="btn danger sm" data-b="cancel">Cancelar</button>`:'<button class="btn sm" data-b="init">Iniciativa</button>';
  $('#cbi',MS.el).innerHTML=mine.length?`<div class="member" style="margin:0 0 6px;text-align:center"><b>Iniciativa!</b> <span class="muted">${esc(mine.map(f=>f.name).join(', '))}</span><button class="btn full" data-b="mine" style="margin-top:6px">Girar iniciativa</button></div>`:pend.length?`<div class="muted" style="text-align:center;margin-bottom:6px">Aguardando: ${esc(pend.map(f=>f.name).join(', '))}</div>`:'';
  mcbFit();mcbStrip();msDirty();
}
function mcbMkBar(){
  const w=$('.mw',MS.el);
  w.insertAdjacentHTML('beforeend',`<div id="cbb" style="position:absolute;left:0;right:0;bottom:0;z-index:4;background:#0d120ff2;border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom))"><div id="cbr" style="position:absolute;left:0;right:0;bottom:100%;text-align:center;pointer-events:none"></div><div id="cbi"></div>
  <div id="cbd" hidden style="margin-bottom:6px"><input id="cdf" autocapitalize="off" placeholder="Ex.: 2d6+3" value="${esc(MS.d.dice||'1d20')}" style="margin:0 0 6px"><div>${[4,6,8,10,12,20].map(n=>`<button class="chip gold" style="font:inherit;color:var(--gold)" data-q="${n}">d${n}</button>`).join('')}<button class="chip" style="font:inherit;color:var(--tx)" data-q="0">Limpar</button></div></div>
  <div style="display:flex;gap:6px;align-items:center"><button class="btn ghost sm" id="cdt">Dados ▾</button><button class="btn sm" id="cdr" style="flex:1">Rolar</button><span id="cbx" style="display:flex;gap:6px"></span></div></div>`);
  $('#cbb',w).onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=MS.c,cb=cbOf(c),D=b.dataset;
    if(b.id==='cdt'){const d=$('#cbd',w);d.hidden=!d.hidden;b.textContent=d.hidden?'Dados ▾':'Dados ▴';return mcbBar()}
    if(b.id==='cdr')return mcbDice();
    if(D.q!==undefined){const i=$('#cdf',w);i.value=D.q==='0'?'':(i.value.trim()?i.value.trim()+'+':'')+'1d'+D.q;return}
    if(D.b==='next'){if(!cb.list.length)return;cb.turn++;if(cb.turn>=cb.list.length){cb.turn=0;cb.round++;logEv(c,'Rodada '+cb.round)}mcbFocus(cb.list[cb.turn]);save();mcbBar();if(MS.panel==='combate')mcbPanel()}
    else if(D.b==='init')mcbBegin();
    else if(D.b==='mine')mcbRoll(f=>mcbMine(c,f));
    else if(D.b==='pend')mcbRoll(()=>true);
    else if(D.b==='cancel'){cb.rolling=false;cb.list.forEach(f=>{delete f.rolled});logEv(c,'Iniciativa cancelada.');save();mcbBar();if(MS.panel==='combate')mcbPanel()}};
  mcbBar();
}

/* encaixe nas partes anteriores */
const mcbStrip0=mcbStrip,mcbPanel0=mcbPanel,msPanel2=msPanel,msOpen2=msOpen;
mcbStrip=function(){
  mcbStrip0();const s=$('#cbs',MS.el),cb=MS.c.cb,mng=can(MS.c,'combat'),l=cb&&(cb.on||cb.rolling)?cb.list.filter(f=>mng||!f.hid):[];
  s.innerHTML=l.length?`<span class="chip gold">${cb.rolling?'Iniciativa':'Rodada '+cb.round}</span>`+l.map(f=>`<span class="chip" style="${cb.on&&f===cb.list[cb.turn]?'background:var(--gold);color:#03140a;':'background:#000c;'}${f.hp<=0?'opacity:.5':''}">${esc(f.name)} ${cb.rolling&&!f.rolled?'…':f.init}</span>`).join(''):''};
mcbPanel=function(){mcbPanel0();mcbFit()};
msPanel=function(n){const r=msPanel2(n);mcbBar();return r};
msOpen=function(c){msOpen2(c);mcbMkBar()};