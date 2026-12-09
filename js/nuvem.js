'use strict';
/* Nuvem, parte 1: login com Google. Carregue DEPOIS de exportar.js, dos scripts do Firebase e do config.js */
const NV={user:null,ok:false};
const nvMsg={
  'auth/unauthorized-domain':'Este endereço não está autorizado no Firebase. Abra o app pelo site publicado, no Chrome, ou adicione "'+location.hostname+'" em Authentication → Settings → Domínios autorizados.',
  'auth/operation-not-supported-in-this-environment':'Este navegador não permite o login. Abra o app pelo site publicado, no Chrome.',
  'auth/popup-blocked':'O navegador bloqueou a janela de login. Permita pop-ups para este site e tente de novo.',
  'auth/operation-not-allowed':'O login com Google não está ativado no Firebase (Authentication → Sign-in method).',
  'auth/network-request-failed':'Sem internet. Conecte-se e tente de novo.'};

if(typeof firebase==='undefined')NV.why='Os scripts do Firebase não carregaram. Confira as 2 linhas "gstatic" no index.html e a internet.';
else if(typeof firebase.auth!=='function')NV.why='O script firebase-auth-compat.js não carregou. Confira a segunda linha "gstatic" no index.html.';
else if(typeof FIREBASE_CONFIG==='undefined')NV.why='O arquivo js/config.js não carregou. Confira se ele foi enviado ao GitHub (commit e push) e se está ANTES do nuvem.js no index.html.';
else{try{firebase.initializeApp(FIREBASE_CONFIG);NV.ok=true;firebase.auth().onAuthStateChanged(u=>{NV.user=u;renderAll()})}
  catch(e){NV.why='Erro ao iniciar o Firebase: '+e.message}}

/* ao entrar, os dados que já estavam neste aparelho passam a ser da conta Google */
function nvMigrate(a,b){
  if(a===b)return;
  db.campaigns.forEach(c=>{
    c.members.forEach(m=>{if(m.uid===a)m.uid=b});
    (c.sheets||[]).forEach(s=>{if(s.uid===a)s.uid=b});
  });
  db.user.id=b;
}
async function nvLogin(){
  const msg=$('#nvm');if(msg)msg.textContent='';
  try{
    const u=(await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())).user;
    if(db.cloud&&db.cloud.uid&&db.cloud.uid!==u.uid&&!confirm('Este aparelho já tem dados da conta '+db.cloud.email+'. Passar tudo para '+u.email+'?')){await firebase.auth().signOut();return}
    nvMigrate(db.user.id,u.uid);
    if(!db.user.name||db.user.name==='Você')db.user.name=u.displayName||'Jogador';
    db.campaigns.forEach(c=>c.members.forEach(m=>{if(m.uid===u.uid)m.name=db.user.name}));
    db.cloud={uid:u.uid,email:u.email};save();renderAll();toast('Conectado como '+(u.displayName||u.email));
  }catch(e){
    if(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request')return;
    const m=$('#nvm');if(m)m.textContent=nvMsg[e.code]||('Não foi possível entrar ('+(e.code||e.message)+').');
    toast('Falha no login.');
  }
}
async function nvLogout(){
  if(confirm('Sair da conta? Seus dados continuam neste aparelho.')){await firebase.auth().signOut();toast('Você saiu da conta.')}
}

M[0].items.unshift(['conta','Conta e nuvem','Entrar com Google para jogar online',1]);
M[0].screens.conta=()=>{const u=NV.user;
    if(!NV.ok)return`<h2>Conta e nuvem</h2><div class="empty">${esc(NV.why||'Não foi possível carregar o Firebase.')}</div>`;
  return u?`<h2>Conta e nuvem</h2><div class="member"><b>${esc(u.displayName||'Sem nome')}</b><br><span class="muted">${esc(u.email||'')}</span><br><span class="chip gold">Conectado</span></div><p class="muted">Suas campanhas continuam neste aparelho. Em breve: campanhas na nuvem e entrar por código.</p><button class="btn danger full" id="nvo">Sair da conta</button>`
  :`<h2>Conta e nuvem</h2><p class="muted">Entre com sua conta Google para jogar com seus amigos. Seus dados atuais ficam neste aparelho e passam a ser da sua conta.</p><button class="btn full" id="nvg">Entrar com Google</button><p class="muted" id="nvm"></p>`};
M[0].bind.conta=()=>{const g=$('#nvg'),o=$('#nvo');if(g)g.onclick=nvLogin;if(o)o.onclick=nvLogout};
renderAll();