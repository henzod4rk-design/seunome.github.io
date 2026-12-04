'use strict';
/* Etapa 7b: exportar e importar campanha. Carregue DEPOIS de mapas.js */
function expMake(c,pl){
  const o=clone(c);
  if(pl){delete o.secrets;delete o.log;delete o.sheets;
    o.npcs=(o.npcs||[]).filter(n=>n.visible).map(n=>({...n,secret:''}));
    o.maps=(o.maps||[]).filter(x=>x.vis).map(x=>({...x,markers:(x.markers||[]).filter(k=>!k.sec)}));
    if(o.cb)o.cb.list=o.cb.list.filter(f=>!f.hid)}
  return{kind:'meurpg-campanha',v:1,forPlayers:!!pl,from:db.user.name,campaign:o}}
function expBaixar(c,pl){
  const a=document.createElement('a'),n=c.name.replace(/[^\w]+/g,'-').slice(0,30)||'campanha';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(expMake(c,pl))],{type:'application/json'}));
  a.download='meu-rpg-'+n+(pl?'-jogadores':'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Arquivo gerado.')}

M[2].items.find(i=>i[0]==='exp')[3]=1;
M[2].screens.exp=()=>{const L=db.campaigns.filter(c=>myRole(c)==='master');
  return'<h2>Exportar campanha</h2><p class="muted"><b>Completa</b> leva tudo (cópia de segurança). <b>Para jogadores</b> não leva fichas, informações secretas, NPCs e mapas ocultos, marcadores secretos nem combatentes ocultos.</p>'+
  (L.length?L.map(c=>`<div class="member"><b>${esc(c.name)}</b><div class="row" style="margin-top:.4rem"><button class="btn ghost sm" data-e="${c.id}|0">Completa</button><button class="btn sm" data-e="${c.id}|1">Para jogadores</button></div></div>`).join(''):'<div class="empty">Você ainda não é mestre de nenhuma campanha.</div>')};
M[2].bind.exp=()=>document.querySelectorAll('#p2 [data-e]').forEach(b=>b.onclick=()=>{const[a,p]=b.dataset.e.split('|');expBaixar(db.campaigns.find(x=>x.id===a),p==='1')});

M[0].items.find(i=>i[0]==='import')[3]=1;
M[0].screens.import=()=>'<h2>Importar campanha</h2><p class="muted">Escolha o arquivo que o mestre enviou. Você entra como Player.</p><input type="file" id="cif" accept="application/json,.json">';
M[0].bind.import=()=>{$('#cif').onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();
  fr.onload=()=>{try{const d=JSON.parse(fr.result),c=d.campaign;
    if(d.kind!=='meurpg-campanha'||!c||!c.id||!Array.isArray(c.members))throw 0;
    const i=db.campaigns.findIndex(x=>x.id===c.id),old=db.campaigns[i];
    if(old&&myRole(old)==='master'&&d.forPlayers)return toast('Esse arquivo é para jogadores e apagaria seus dados de mestre.');
    if(old&&!confirm('Essa campanha já existe aqui. Substituir pela versão do arquivo?'))return;
    if(!c.members.some(m=>m.uid===db.user.id))c.members.push({id:uid(),uid:db.user.id,name:db.user.name,role:'player',perms:{}});
    if(old)db.campaigns[i]=c;else db.campaigns.push(c);
    save();renderAll();toast('Campanha importada.');
    const u=[(c.mesa&&c.mesa.map||{}).src,...(c.maps||[]).map(x=>x.src),...(c.items||[]).map(x=>x.url)].filter(s=>/^https?:/i.test(s||''));
    if(u.length&&confirm('A campanha usa '+u.length+' imagem(ns) por link. Baixar agora para abrir sem demora?')){u.forEach(s=>{new Image().src=s});toast('Baixando as imagens...')}
  }catch(_){toast('Arquivo de campanha inválido.')}};fr.readAsText(f)}};
renderAll();