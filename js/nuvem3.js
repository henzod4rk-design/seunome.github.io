'use strict';
/* Nuvem, parte 3: enviar campanha, código de convite e tela de nuvem. Carregue DEPOIS de nuvem2.js */
const CL_AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function clPublish(c){
  const d=clDb(),me=db.user.id;let code='';
  for(let i=0;i<8&&!code;i++){const x=Array.from({length:6},()=>CL_AL[Math.floor(Math.random()*32)]).join('');if(!(await d.collection('codes').doc(x).get()).exists)code=x}
  if(!code)throw Error('Não foi possível gerar um código. Tente de novo.');
  c.cloud={code,owner:me};
  try{await clMeta(c,true);await d.collection('codes').doc(code).set({cid:c.id,owner:me})}catch(e){delete c.cloud;throw e}
  save0();clStart(c);clPush(c);renderAll()}
async function clJoin(code){
  if(!clOn())return toast('Entre com sua conta Google primeiro (Conta e nuvem).');
  code=code.trim().toUpperCase();
  if(!/^[A-Z0-9]{6}$/.test(code))return toast('O código tem 6 letras e números.');
  const d=clDb(),me=db.user.id;
  try{
    const cs=await d.collection('codes').doc(code).get();if(!cs.exists)return toast('Código não encontrado.');
    const cid=cs.data().cid;
    if(db.campaigns.some(c=>c.id===cid&&c.cloud))return toast('Você já está nessa campanha.');
    const ref=clRef(cid);let member=false;
    try{member=(await ref.get()).exists}catch(e){}
    if(!member)await ref.update({memberIds:firebase.firestore.FieldValue.arrayUnion(me),['roles.'+me]:'player',['names.'+me]:db.user.name,joinCode:code});
    let c=db.campaigns.find(x=>x.id===cid);
    if(!c){c={id:cid,name:'Carregando…',desc:'',cover:null,created:Date.now(),members:[]};db.campaigns.push(c)}
    c.cloud={code};save0();clStart(c);renderAll();toast('Entrando na campanha…');
  }catch(e){toast(e.code==='permission-denied'?'Não foi possível entrar. Confira o código e se as regras do Firestore foram publicadas.':'Erro: '+(e.code||e.message))}}
async function clErase(c){
  const d=clDb(),ref=clRef(c.id),s=await ref.collection('chunks').get();
  for(let i=0;i<s.docs.length;i+=400){const b=d.batch();s.docs.slice(i,i+400).forEach(x=>b.delete(x.ref));await b.commit()}
  await ref.delete();if(c.cloud&&c.cloud.code)await d.collection('codes').doc(c.cloud.code).delete();
  clStopOne(c.id);delete c.cloud;save0();renderAll()}

function clSection(){
  const mine=db.campaigns.filter(c=>myRole(c)==='master'&&!c.cloud),on=db.campaigns.filter(c=>c.cloud);
  return'<h3>Campanhas na nuvem</h3>'+(on.length?on.map(c=>{const dono=clBoss(c),er=CL.err[c.id];
    return`<div class="member"><b>${esc(c.name)}</b> <span class="chip gold">${er?'Problema':'Sincronizada'}</span>`+
    (dono?`<div class="muted">Código para convidar: <b style="color:var(--tx);font-size:1.3rem;letter-spacing:2px">${esc(c.cloud.code)}</b></div><div class="row" style="margin-top:.4rem"><button class="btn ghost sm" data-cp="${c.id}">Copiar código</button><button class="btn danger sm" data-cx="${c.id}">Apagar da nuvem</button></div>`
      :`<div class="row" style="margin-top:.4rem"><button class="btn danger sm" data-cl="${c.id}">Remover do meu aparelho</button></div>`)+
    (er?`<div class="muted">${esc(er)}</div>`:'')+'</div>'}).join(''):'<div class="empty">Nenhuma campanha na nuvem ainda.</div>')+
  (mine.length?'<h3>Enviar para a nuvem</h3>'+mine.map(c=>`<div class="member"><b>${esc(c.name)}</b><button class="btn sm full" data-cu="${c.id}" style="margin-top:.4rem">Enviar e gerar código</button></div>`).join(''):'')}

const conta0=M[0].screens.conta,contaB0=M[0].bind.conta;
M[0].screens.conta=()=>conta0()+(NV.user?clSection():'');
M[0].bind.conta=()=>{contaB0();
  const q=a=>document.querySelectorAll('#p0 ['+a+']'),f=id=>db.campaigns.find(x=>x.id===id);
  const run=async(fn,ok)=>{try{await fn();toast(ok)}catch(e){toast(e.code==='permission-denied'?'Sem permissão. Confira se as regras do Firestore foram publicadas.':'Erro: '+(e.code||e.message))}};
  q('data-cu').forEach(b=>b.onclick=()=>run(()=>clPublish(f(b.dataset.cu)),'Campanha enviada. Passe o código para seus amigos.'));
  q('data-cp').forEach(b=>b.onclick=()=>{const k=f(b.dataset.cp).cloud.code;navigator.clipboard?navigator.clipboard.writeText(k).then(()=>toast('Código copiado.'),()=>toast('Código: '+k)):toast('Código: '+k)});
  q('data-cx').forEach(b=>b.onclick=()=>{const c=f(b.dataset.cx);if(confirm('Apagar “'+c.name+'” da nuvem? Seus amigos perdem o acesso. A cópia deste aparelho continua.'))run(()=>clErase(c),'Apagada da nuvem.')});
  q('data-cl').forEach(b=>b.onclick=()=>{const c=f(b.dataset.cl);if(confirm('Remover “'+c.name+'” deste aparelho?')){clStopOne(c.id);db.campaigns=db.campaigns.filter(x=>x!==c);save0();renderAll()}})};

M[0].items.find(i=>i[0]==='codigo')[3]=1;
M[0].screens.codigo=()=>'<h2>Entrar por código</h2><p class="muted">Digite o código de 6 letras e números que o mestre passou.</p><label>Código</label><input id="cod" maxlength="6" autocapitalize="characters" placeholder="Ex.: K7P2QX"><button class="btn full" id="codb">Entrar na campanha</button>';
M[0].bind.codigo=()=>{$('#codb').onclick=()=>{if(!NV.user)return toast('Entre com sua conta Google primeiro (Conta e nuvem).');clJoin($('#cod').value)}};
renderAll();
