'use strict';
/* Amigos, parte 2: tela de amigos. Carregue DEPOIS de nuvem4.js */
M[0].items.splice(1,0,['amigos','Amigos','Código de amigo, pedidos e convites',1]);
function frInviteModal(f){
  const l=db.campaigns.filter(c=>c.cloud&&clBoss(c));
  if(!l.length)return toast('Envie uma campanha para a nuvem primeiro (Conta e nuvem).');
  const m=modal();
  m.sheet.innerHTML=`<h2>Convidar ${esc(f.name)}</h2><p class="muted">Escolha a campanha:</p>`+l.map(c=>`<button class="tile" style="width:100%;text-align:left;margin-bottom:.5rem;padding:.6rem 1rem" data-c="${c.id}">${esc(c.name)}</button>`).join('');
  m.sheet.onclick=e=>{const b=e.target.closest('[data-c]');if(b){m.close();frInvite(f,db.campaigns.find(x=>x.id===b.dataset.c))}}}
M[0].screens.amigos=()=>{
  if(!NV.user)return'<h2>Amigos</h2><div class="empty">Entre com sua conta Google em “Conta e nuvem” para usar os amigos.</div>';
  const pin=frPendIn(),pout=frPendOut(),fs=frFriends(),h=(n,t)=>`<h3>${t}${n?` (${n})`:''}</h3>`;
  return`<h2>Amigos</h2><div class="member"><div class="muted">Seu código de amigo</div><b style="font-size:1.6rem;letter-spacing:3px;color:var(--gold)">${esc(FR.code||'…')}</b><div class="row" style="margin-top:.4rem"><button class="btn ghost sm" id="fcp">Copiar código</button></div></div>
  <label>Adicionar amigo pelo código</label><input id="fcd" maxlength="8" autocapitalize="characters" placeholder="Código de 8 letras e números"><button class="btn full" id="fad">Enviar pedido</button>`+
  (FR.err?`<p class="muted">${esc(FR.err)}</p>`:'')+
  (FR.inv.length?h(FR.inv.length,'Convites para campanhas')+FR.inv.map(v=>`<div class="member"><b>${esc(v.cname)}</b><div class="muted">Convite de ${esc(v.fromName)}</div><div class="row" style="margin-top:.4rem"><button class="btn sm" data-ia="${v.id}">Entrar</button><button class="btn ghost sm" data-ix="${v.id}">Recusar</button></div></div>`).join(''):'')+
  (pin.length?h(pin.length,'Pedidos recebidos')+pin.map(q=>`<div class="member"><b>${esc(q.fromName)}</b><div class="row" style="margin-top:.4rem"><button class="btn sm" data-ra="${q.id}">Aceitar</button><button class="btn ghost sm" data-rx="${q.id}">Recusar</button></div></div>`).join(''):'')+
  h(fs.length,'Meus amigos')+(fs.length?fs.map(f=>`<div class="member"><b>${esc(f.name)}</b><div class="row" style="margin-top:.4rem;flex-wrap:wrap"><button class="btn sm" data-fi="${f.uid}">Convidar para campanha</button><button class="btn danger sm" data-fd="${f.id}">Remover</button></div></div>`).join(''):'<div class="empty">Você ainda não tem amigos. Passe seu código ou digite o de um amigo.</div>')+
  (pout.length?h(pout.length,'Pedidos enviados')+pout.map(q=>`<div class="member"><b>${esc(q.toName)}</b> <span class="chip">Aguardando</span><div class="row" style="margin-top:.4rem"><button class="btn ghost sm" data-rc="${q.id}">Cancelar</button></div></div>`).join(''):'')};
M[0].bind.amigos=()=>{
  const q=a=>document.querySelectorAll('#p0 ['+a+']'),cp=$('#fcp'),ad=$('#fad');
  if(cp)cp.onclick=()=>navigator.clipboard?navigator.clipboard.writeText(FR.code).then(()=>toast('Código copiado.'),()=>toast('Código: '+FR.code)):toast('Código: '+FR.code);
  if(ad)ad.onclick=async()=>{await frAdd($('#fcd').value);const i=$('#fcd');if(i)i.value=''};
  q('data-ra').forEach(b=>b.onclick=()=>frAccept(FR.in.find(x=>x.id===b.dataset.ra)));
  q('data-rx').forEach(b=>b.onclick=()=>frDel('friendReqs',b.dataset.rx,'Pedido recusado.'));
  q('data-rc').forEach(b=>b.onclick=()=>frDel('friendReqs',b.dataset.rc,'Pedido cancelado.'));
  q('data-fd').forEach(b=>b.onclick=()=>{const f=frFriends().find(x=>x.id===b.dataset.fd);if(confirm('Remover '+f.name+' dos amigos?'))frDel('friendReqs',f.id,'Amigo removido.')});
  q('data-ia').forEach(b=>b.onclick=()=>frJoin(FR.inv.find(x=>x.id===b.dataset.ia)));
  q('data-ix').forEach(b=>b.onclick=()=>frDel('invites',b.dataset.ix,'Convite recusado.'));
  q('data-fi').forEach(b=>b.onclick=()=>frInviteModal(frFriends().find(x=>x.uid===b.dataset.fi)))};
renderAll();
