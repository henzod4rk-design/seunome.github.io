'use strict';
/* Mesa virtual, parte 8: cenas (mapa, tokens, desenhos e névoa guardados para trocar com um toque). Carregue DEPOIS de mesa7.js */
function scCapture(c,s){                                  // grava a mesa atual dentro da cena
  const m=msData(c);
  if(m.map){const L=mapasDe(c);let x=L.find(y=>y.src===m.map.src);
    if(!x){x={id:uid(),name:s.name,src:m.map.src,w:m.map.w,vis:false,markers:[]};L.push(x)}   // o mapa vai para a biblioteca, oculto
    s.mapId=x.id;s.mapW=m.map.w}else{s.mapId=null;s.mapW=0}
  Object.assign(s,{objs:clone(m.objs),fog:m.fog?clone(m.fog):null,grid:m.grid,snap:m.snap})}
function scGo(c,s){                                       // troca de cena (a atual é salva antes)
  const cb=c.cb;
  if(cb&&(cb.on||cb.rolling||(cb.list||[]).length)){
    if(!confirm('Trocar de cena encerra o combate atual. Continuar?'))return;
    Object.assign(cbOf(c),{on:false,rolling:false,round:1,turn:0,list:[]})}
  const m=msData(c),cur=(c.scenes||[]).find(x=>x.id===m.scene);if(cur&&cur!==s)scCapture(c,cur);
  const mp=s.mapId&&mapasDe(c).find(x=>x.id===s.mapId);
  m.map=mp?{src:mp.src,w:s.mapW||mp.w}:null;m.objs=clone(s.objs||[]);m.fog=s.fog?clone(s.fog):null;
  m.grid=s.grid!==false;m.snap=s.snap!==false;m.scene=s.id;m.view={x:20,y:20,z:1};
  if(MS&&MS.c===c){MS.sel=null;MS.ruler=null;MS.undo=[];MS.redo=[];MS.fgRect=null}
  mcbChat('Mesa','Cena: '+s.name);save();mcbBar();msDirty();toast('Cena “'+s.name+'” ativada.')}
function scAsk(titulo,def,fn){
  const m=modal();
  m.sheet.innerHTML=`<h2>${titulo}</h2><label>Nome da cena</label><input id="scn" maxlength="40" value="${esc(def)}"><div class="row"><button class="btn ghost" id="scx">Cancelar</button><button class="btn" id="scs">Salvar</button></div>`;
  $('#scx',m.sheet).onclick=m.close;
  $('#scs',m.sheet).onclick=()=>{const n=$('#scn',m.sheet).value.trim();if(n.length<2)return toast('Informe o nome da cena.');m.close();fn(n)}}
function scMenu(){
  const c=MS.c,m=modal(),L=()=>c.scenes||(c.scenes=[]);
  const draw=()=>{const cur=MS.d.scene;
    m.sheet.innerHTML=`<h2>Cenas</h2><p class="muted">Cada cena guarda mapa, tokens, desenhos e névoa. Ao trocar de cena, a atual é salva sozinha. Só o mestre vê esta lista.</p>
    <div class="row" style="flex-wrap:wrap"><button class="btn sm" data-a="new">+ Nova cena (da mesa atual)</button><button class="btn ghost sm" data-a="blank">+ Cena vazia</button></div>`+
    (L().length?L().map(s=>`<div class="member"><b>${esc(s.name)}</b>${s.id===cur?' <span class="chip gold">Ativa</span>':''}<div class="row" style="flex-wrap:wrap;margin-top:.4rem">${s.id===cur?'':`<button class="btn sm" data-go="${s.id}">Ativar</button>`}<button class="btn ghost sm" data-up="${s.id}">Gravar a mesa aqui</button><button class="btn ghost sm" data-rn="${s.id}">Renomear</button><button class="btn danger sm" data-dl="${s.id}">Excluir</button></div></div>`).join(''):'<div class="empty">Nenhuma cena ainda. Monte a mesa e toque em “Nova cena”.</div>')+
    '<button class="btn full" data-a="x" style="margin-top:1rem">Fechar</button>'};
  m.sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,s=id=>L().find(x=>x.id===id);
    if(D.a==='x')return m.close();
    if(D.a==='new')return scAsk('Nova cena','Cena '+(L().length+1),n=>{const x={id:uid(),name:n};scCapture(c,x);L().push(x);MS.d.scene=x.id;save();scMenu()});
    if(D.a==='blank')return scAsk('Cena vazia','Cena '+(L().length+1),n=>{L().push({id:uid(),name:n,mapId:null,mapW:0,objs:[],fog:null,grid:true,snap:true});save();scMenu()});
    if(D.go){scGo(c,s(D.go))}
    else if(D.up){scCapture(c,s(D.up));MS.d.scene=D.up;save();toast('Mesa gravada na cena.')}
    else if(D.rn){const x=s(D.rn);return scAsk('Renomear cena',x.name,n=>{x.name=n;save();scMenu()})}
    else if(D.dl){const x=s(D.dl);if(!confirm('Excluir a cena “'+x.name+'”?'))return;c.scenes=L().filter(y=>y!==x);if(MS.d.scene===x.id)MS.d.scene=null;save()}
    else return;
    draw()};
  draw()}

const msOpen8=msOpen,msPanel8=msPanel;
msOpen=function(c){msOpen8(c);if(myRole(c)==='master')$('[data-p="sair"]',MS.el).insertAdjacentHTML('beforebegin','<button data-p="cen">Cenas</button>')};
msPanel=function(n){if(n==='cen')return scMenu();return msPanel8(n)};
