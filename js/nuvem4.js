'use strict';
/* Amigos, parte 1: código de amigo, pedidos e convites (dados). Carregue DEPOIS de nuvem3.js */
const FR={code:'',in:[],out:[],inv:[],subs:[],ready:{},err:''};
const frDb=()=>firebase.firestore();
const frOn=()=>NV.ok&&!!NV.user&&typeof firebase.firestore==='function';
const frName=()=>db.user.name&&db.user.name!=='Você'?db.user.name:(NV.user&&NV.user.displayName)||'Jogador';
const frErr=e=>toast(e.code==='permission-denied'?'Sem permissão. Confira se as regras do Firestore foram atualizadas.':'Erro: '+(e.code||e.message));
/* amigos = pedidos aceitos, de qualquer um dos lados */
const frFriends=()=>{const me=NV.user.uid;return[...FR.in,...FR.out].filter(r=>r.status==='accepted').map(r=>r.from===me?{uid:r.to,name:r.toName,id:r.id}:{uid:r.from,name:r.fromName,id:r.id})};
const frPendIn=()=>FR.in.filter(r=>r.status==='pending');
const frPendOut=()=>FR.out.filter(r=>r.status==='pending');
function frNote(){const n=NV.user?frPendIn().length+FR.inv.length:0,it=M[0].items.find(i=>i[0]==='amigos');if(it)it[2]=n?n+' novidade(s) esperando você':'Código de amigo, pedidos e convites'}

async function frStart(u){
  if(!frOn()||FR.subs.length)return;
  const d=frDb();
  try{
    const us=await d.collection('users').doc(u.uid).get();
    if(us.exists&&us.data().fcode)FR.code=us.data().fcode;
    else{
      for(let i=0;i<8&&!FR.code;i++){const x=Array.from({length:8},()=>CL_AL[Math.floor(Math.random()*32)]).join('');if(!(await d.collection('fcodes').doc(x).get()).exists)FR.code=x}
      await d.collection('fcodes').doc(FR.code).set({uid:u.uid,name:u.displayName||'Jogador'});
      await d.collection('users').doc(u.uid).set({fcode:FR.code,name:u.displayName||'Jogador'});
    }
  }catch(e){FR.err=e.code==='permission-denied'?'Sem permissão. Publique as regras novas do Firestore.':(e.code||e.message);renderAll();return}
  const q=(col,f)=>d.collection(col).where(f,'==',u.uid);
  const on=(key,query,note)=>FR.subs.push(query.onSnapshot(s=>{
    if(FR.ready[key])s.docChanges().forEach(ch=>{if(!ch.doc.metadata.hasPendingWrites){const m=note(ch.type,ch.doc.data());if(m)toast(m)}});
    FR.ready[key]=1;FR[key]=s.docs.map(x=>({id:x.id,...x.data()}));frNote();renderAll()},
    e=>{FR.err=e.code||e.message;renderAll()}));
  on('in',q('friendReqs','to'),(t,r)=>t==='added'&&r.status==='pending'?'Novo pedido de amizade de '+r.fromName:'');
  on('out',q('friendReqs','from'),(t,r)=>t==='modified'&&r.status==='accepted'?r.toName+' aceitou seu pedido de amizade':'');
  on('inv',q('invites','to'),(t,r)=>t==='added'?r.fromName+' convidou você para “'+r.cname+'”':'');
  renderAll()}
function frStop(){FR.subs.forEach(f=>f());Object.assign(FR,{code:'',in:[],out:[],inv:[],subs:[],ready:{},err:''});frNote()}
if(NV.ok)firebase.auth().onAuthStateChanged(u=>{u?frStart(u):frStop()});

async function frAdd(code){
  if(!frOn())return toast('Entre com sua conta Google primeiro (Conta e nuvem).');
  code=code.trim().toUpperCase();
  if(!/^[A-Z0-9]{8}$/.test(code))return toast('O código de amigo tem 8 letras e números.');
  if(code===FR.code)return toast('Esse é o seu próprio código.');
  const me=NV.user.uid;
  try{
    const s=await frDb().collection('fcodes').doc(code).get();if(!s.exists)return toast('Código de amigo não encontrado.');
    const t=s.data();
    if(frFriends().some(f=>f.uid===t.uid))return toast('Vocês já são amigos.');
    if(frPendOut().some(r=>r.to===t.uid))return toast('Você já enviou um pedido para '+t.name+'.');
    const inc=frPendIn().find(r=>r.from===t.uid);if(inc)return frAccept(inc);
    await frDb().collection('friendReqs').doc(me+'_'+t.uid).set({from:me,fromName:frName(),to:t.uid,toName:t.name,status:'pending',t:Date.now()});
    toast('Pedido enviado para '+t.name+'.');
  }catch(e){frErr(e)}}
async function frAccept(r){try{await frDb().collection('friendReqs').doc(r.id).update({status:'accepted'});toast('Agora você e '+r.fromName+' são amigos.')}catch(e){frErr(e)}}
async function frDel(col,id,msg){try{await frDb().collection(col).doc(id).delete();if(msg)toast(msg)}catch(e){frErr(e)}}
async function frInvite(f,c){try{await frDb().collection('invites').doc(f.uid+'_'+c.id).set({cid:c.id,cname:c.name,code:c.cloud.code,from:NV.user.uid,fromName:frName(),to:f.uid,t:Date.now()});toast('Convite enviado para '+f.name+'.')}catch(e){frErr(e)}}
async function frJoin(inv){await clJoin(inv.code);if(db.campaigns.some(c=>c.id===inv.cid&&c.cloud))await frDel('invites',inv.id)}
