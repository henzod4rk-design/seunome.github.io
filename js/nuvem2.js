'use strict';
/* Nuvem, parte 2: sincronização com o Firestore. Carregue DEPOIS de nuvem.js */
const CL={subs:{},last:{},keys:{},err:{},t:0};
const CL_ST=['rg','bag','cb','log','template'];
const CL_COL={sheet:'sheets',npc:'npcs',item:'items',map:'maps',sec:'secrets'};
const clOn=()=>NV.ok&&!!NV.user&&typeof firebase.firestore==='function';
const clDb=()=>firebase.firestore();
const clRef=cid=>clDb().collection('campaigns').doc(cid);
const clSig=v=>v.j+JSON.stringify(v.f);
const clBoss=c=>!!c.cloud&&c.cloud.owner===db.user.id;
const save0=save;                                   // salvar só no aparelho
save=function(){save0();clSchedule()};              // salvar e mandar para a nuvem

/* a campanha vira "pedaços": cada ficha, NPC, item, mapa e segredo é um documento; o resto são estados */
function clKeys(c){
  const o={},put=(k,v,x)=>{o[k]={j:JSON.stringify(v),f:{kind:'state',owner:'',vis:false,access:[],...x}}};
  CL_ST.forEach(k=>{if(c[k]!==undefined)put(k,c[k])});
  if(c.mesa){const{view,map,...r}=c.mesa;put('mesa',r);if(map)put('mesamap',map)}   // a câmera (view) é de cada um
  (c.sheets||[]).forEach(s=>put('sheet~'+s.id,s,{kind:'sheet',owner:s.uid||''}));
  (c.npcs||[]).forEach(n=>put('npc~'+n.id,n,{kind:'npc',vis:!!n.visible}));
  (c.items||[]).forEach(i=>put('item~'+i.id,i,{kind:'item'}));
  (c.maps||[]).forEach(m=>put('map~'+m.id,m,{kind:'map',vis:!!m.vis}));
  (c.secrets||[]).forEach(s=>put('sec~'+s.id,s,{kind:'secret',access:c.members.filter(m=>m.uid&&(s.access||[]).includes(m.id)).map(m=>m.uid)}));
  return o}
function clApply(c,key,val){
  const[t,id]=key.split('~');
  if(id!==undefined){const a=CL_COL[t],l=c[a]||(c[a]=[]),i=l.findIndex(x=>x.id===val.id);i<0?l.push(val):l[i]=val}
  else if(key==='mesa')Object.assign(msData(c),val);
  else if(key==='mesamap')msData(c).map=val;
  else if(key==='cb')Object.assign(cbOf(c),val);
  else c[key]=val}
function clRemove(c,key){
  const[t,id]=key.split('~');
  if(id!==undefined){const a=CL_COL[t];c[a]=(c[a]||[]).filter(x=>x.id!==id)}
  else if(key==='mesamap')msData(c).map=null;
  else if(key!=='mesa'&&key!=='cb')delete c[key]}

/* ---- enviar ---- */
function clSchedule(){if(!clOn())return;clearTimeout(CL.t);CL.t=setTimeout(()=>db.campaigns.forEach(c=>{if(c.cloud&&!c.cloud.off)clPush(c)}),700)}
function clPush(c){
  if(!clOn()||!c.cloud||c.cloud.off)return;
  const cid=c.id,me=db.user.id,boss=clBoss(c),K=clKeys(c),L=CL.keys[cid]||(CL.keys[cid]=new Set());
  const bad=(k,e)=>{CL.err[cid]=e.code||e.message;delete CL.last[cid+'|'+k]},col=clRef(cid).collection('chunks');
  for(const k in K){const v=K[k];
    if(!boss&&!(v.f.kind==='sheet'&&v.f.owner===me||k==='mesa'||k==='cb'||k==='log'))continue;
    const s=clSig(v);if(CL.last[cid+'|'+k]===s)continue;
    CL.last[cid+'|'+k]=s;L.add(k);col.doc(k).set({...v.f,j:v.j,by:me,t:Date.now()}).catch(e=>bad(k,e))}
  [...L].forEach(k=>{if(!K[k]&&(boss||k.startsWith('sheet~'))){L.delete(k);delete CL.last[cid+'|'+k];col.doc(k).delete().catch(e=>bad(k,e))}});
  if(boss)clMeta(c)}
function clMeta(c,strict){
  const ids=[...new Set(c.members.map(m=>m.uid).filter(Boolean))],roles={},names={};
  c.members.forEach(m=>{if(m.uid){roles[m.uid]=m.role;names[m.uid]=m.name}});
  const f={name:c.name,desc:c.desc||'',cover:c.cover?JSON.stringify(c.cover):'',ownerUid:db.user.id,code:c.cloud.code,memberIds:ids,roles,names,mj:JSON.stringify(c.members)},s=JSON.stringify(f);
  if(CL.last[c.id+'|meta']===s)return Promise.resolve();
  CL.last[c.id+'|meta']=s;
  return clRef(c.id).set(f).catch(e=>{CL.err[c.id]=e.code||e.message;delete CL.last[c.id+'|meta'];if(strict)throw e})}

/* ---- receber ---- */
function clMetaIn(c,d){
  const me=db.user.id,mem=u=>({id:'u'+u,uid:u,name:(d.names||{})[u]||'Jogador',role:(d.roles||{})[u]||'player',perms:{}});
  c.name=d.name;c.desc=d.desc||'';c.cover=d.cover?JSON.parse(d.cover):null;c.cloud.code=d.code;c.cloud.owner=d.ownerUid;
  if(d.ownerUid!==me||!c.members.length){
    let ms=[];try{ms=JSON.parse(d.mj||'[]')}catch(e){}
    d.memberIds.forEach(u=>{if(!ms.some(m=>m.uid===u))ms.push(mem(u))});
    ms.forEach(m=>{if(m.uid&&d.roles[m.uid])m.role=d.roles[m.uid]});
    c.members=ms}
  else{let n=0;d.memberIds.forEach(u=>{if(!c.members.some(m=>m.uid===u)){c.members.push(mem(u));n++}});if(n)clSchedule()}
  save0();renderAll()}
function clChunks(c,s){
  const cid=c.id,K=clKeys(c),L=CL.keys[cid]||(CL.keys[cid]=new Set());let ch=0;
  s.docChanges().forEach(x=>{const key=x.doc.id,d=x.doc.data();
    if(x.type==='removed'){clRemove(c,key);L.delete(key);delete CL.last[cid+'|'+key];ch=1;return}
    if(x.doc.metadata.hasPendingWrites)return;
    L.add(key);
    if(K[key]&&K[key].j===d.j){CL.last[cid+'|'+key]=clSig(K[key]);return}
    clApply(c,key,JSON.parse(d.j));const k2=clKeys(c)[key];if(k2)CL.last[cid+'|'+key]=clSig(k2);ch=1});
  if(ch){save0();renderAll();if(typeof MS!=='undefined'&&MS&&MS.c===c){MS.d=msData(c);msDirty();if(typeof mcbBar==='function')mcbBar()}}}
function clChunksFor(c){
  const S=CL.subs[c.id];if(!S)return;
  const boss=clBoss(c),mode=boss?'b':'p';if(S.mode===mode)return;
  (S.chunks||[]).forEach(f=>f());S.mode=mode;
  const col=clRef(c.id).collection('chunks'),me=db.user.id,
    Q=boss?[col]:[col.where('kind','in',['state','item']),col.where('kind','==','sheet').where('owner','==',me),col.where('kind','==','npc').where('vis','==',true),col.where('kind','==','map').where('vis','==',true),col.where('access','array-contains',me)];
  S.chunks=Q.map(q=>q.onSnapshot(s=>clChunks(c,s),e=>{CL.err[c.id]=e.code||e.message;renderAll()}))}
function clStart(c){
  if(!clOn()||CL.subs[c.id]||!c.cloud||c.cloud.off)return;
  const cid=c.id,S=CL.subs[cid]={};
  S.meta=clRef(cid).onSnapshot(s=>{
    if(!s.exists){CL.err[cid]='Esta campanha foi apagada da nuvem.';renderAll();return}
    CL.err[cid]='';
    if(s.metadata.hasPendingWrites){clChunksFor(c);return}
    clMetaIn(c,s.data());clChunksFor(c)},
   e=>{CL.err[cid]=e.code==='permission-denied'?'Sem acesso. Você foi removido ou a campanha não existe mais.':(e.code||e.message);renderAll()})}
function clStopOne(cid){const S=CL.subs[cid];if(S){S.meta&&S.meta();(S.chunks||[]).forEach(f=>f());delete CL.subs[cid]}}
const clStop=()=>Object.keys(CL.subs).forEach(clStopOne);
const clAll=()=>db.campaigns.forEach(c=>clStart(c));
if(NV.ok)firebase.auth().onAuthStateChanged(u=>{u?clAll():clStop()});
