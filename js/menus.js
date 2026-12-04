'use strict';
/* Menus por página, cada botão abre uma tela própria. Carregue DEPOIS de app.js */
const oldPlayer=renderPlayer;
const sub={0:null,1:null,2:null};
const back=n=>`<button class="back" data-back="${n}">‹ Voltar</button>`;
const menu=items=>`<div class="menu">${items.map(([k,t,d,ok])=>`<button class="mi" data-k="${k}" data-on="${ok?1:0}"><b>${t}</b><span>${d}</span>${ok?'':'<em>Em breve</em>'}</button>`).join('')}</div>`;
const soon=(t,d)=>`<h2>${t}</h2><div class="empty">${d}<br>Esta tela chega em uma próxima etapa.</div>`;
const card=c=>{const m=c.members.find(x=>x.role==='master');
  return`<div class="card" data-open="${c.id}"><div class="cover">${coverImg(c.cover)}</div><div class="body">
  <h2>${esc(c.name)}</h2><div class="muted">Mestre: ${esc(m?m.name:'-')}</div>
  <span class="chip">${c.members.length} participante${c.members.length===1?'':'s'}</span>
  <span class="chip gold">${ROLES[myRole(c)]||'Visitante'}</span></div></div>`};
const lista=(l,vazio)=>l.length?l.map(card).join(''):`<div class="empty">${vazio}</div>`;

const RUN={'0.nova':()=>newCampaign()};
const M={
 0:{t:'Seções',items:[
   ['camp','Minhas campanhas','Abrir e gerenciar suas campanhas',1],
   ['nova','Nova campanha','Criar uma campanha',1],
   ['codigo','Entrar por código','Entrar na campanha de outro mestre',0],
   ['import','Importar campanha','Receber uma campanha exportada',0]],
  screens:{
   camp:()=>'<h2>Minhas campanhas</h2>'+lista(db.campaigns,'Nenhuma campanha ainda. Volte e toque em “Nova campanha”.'),
   codigo:()=>'<h2>Entrar por código</h2><label>Código da campanha</label><input id="cod" maxlength="12" placeholder="Ex.: A1B2C3"><button class="btn full" id="codb">Entrar</button><p class="muted">Precisa de servidor. Por enquanto o código não é validado.</p>',
   import:()=>soon('Importar campanha','Aqui você vai receber uma campanha exportada pelo mestre.')},
  bind:{codigo:()=>{$('#codb').onclick=()=>toast('Entrar por código chega quando houver servidor.')}}},
 1:{t:'Player',items:[
   ['fichas','Minhas fichas','Seus personagens por campanha',0],
   ['criar','Criar ficha','Personagem base para levar às campanhas',0],
   ['magias','Magias e habilidades','Sua biblioteca pessoal',0],
   ['dados','Dados e perfil','Rolagem de fórmulas e seu nome',1]],
  screens:{
   fichas:()=>soon('Minhas fichas','Seus personagens vão aparecer aqui, separados por campanha.'),
   criar:()=>soon('Criar ficha','Aqui você vai montar um personagem base.'),
   magias:()=>soon('Magias e habilidades','Sua biblioteca pessoal de magias e habilidades.'),
   dados:null}},
 2:{t:'Mestre',items:[
   ['camp','Minhas campanhas','As campanhas em que você é mestre',1],
   ['mapas','Mapas','Imagens com marcadores',0],
   ['exp','Exportar campanha','Enviar a campanha para os jogadores',0],
   ['backup','Backup','Exportar e importar todos os seus dados',1]],
  screens:{
   camp:()=>'<h2>Minhas campanhas</h2>'+lista(db.campaigns.filter(c=>myRole(c)==='master'),'Você ainda não é mestre de nenhuma campanha.'),
   mapas:()=>soon('Mapas','Imagens com zoom, marcadores e opção de mostrar aos jogadores.'),
   exp:()=>soon('Exportar campanha','Gera um arquivo da campanha para enviar aos jogadores.'),
   backup:()=>'<h2>Backup</h2><p class="muted">Exporta ou restaura todas as campanhas em um arquivo JSON.</p><div class="row"><button class="btn ghost" style="flex:1" id="ex">Exportar</button><button class="btn ghost" style="flex:1" id="im">Importar</button></div><input type="file" id="imf" accept="application/json,.json" hidden>'},
  bind:{backup:()=>{
   $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='meu-rpg-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Backup gerado.')};
   $('#im').onclick=()=>$('#imf').click();
   $('#imf').onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();
     fr.onload=()=>{try{const d=JSON.parse(fr.result);if(!d||!Array.isArray(d.campaigns)||!d.user)throw 0;
       if(!confirm('Substituir todos os dados atuais pelo backup?'))return;db=d;save();renderAll();toast('Backup restaurado.')}
       catch(_){toast('Arquivo de backup inválido.')}};fr.readAsText(f)};
  }}}
};

function draw(n){
  const p=$('#p'+n),m=M[n],k=sub[n];
  if(!k){p.innerHTML=`<h1>${m.t}</h1>`+menu(m.items);return}
  if(n===1&&k==='dados'){oldPlayer();p.insertAdjacentHTML('afterbegin',back(n));return}
  p.innerHTML=back(n)+m.screens[k]();
  if(m.bind&&m.bind[k])m.bind[k]();
}
renderSecoes=()=>draw(0);
renderPlayer=()=>draw(1);
renderMestre=()=>draw(2);

[0,1,2].forEach(n=>$('#p'+n).addEventListener('click',e=>{
  if(e.target.closest('[data-back]')){sub[n]=null;draw(n);return}
  const i=e.target.closest('.mi');if(!i)return;
  const k=i.dataset.k,run=RUN[n+'.'+k];
  if(run)run();else{sub[n]=k;draw(n)}
}));
renderAll();