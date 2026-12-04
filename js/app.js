'use strict';
const KEY='meurpg.v1';
const ROLES={master:'Mestre principal',vice:'Vice-mestre',player:'Player',spec:'Espectador'};
const PERMS={members:'Participantes',chars:'Personagens',npcs:'Criaturas e NPCs',items:'Itens e equipamentos',combat:'Combates',secret:'Informações secretas',rules:'Regras e rolagens',settings:'Configurações'};
const $=(s,e=document)=>e.querySelector(s);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- dados ---------- */
let db=load();
function load(){
  try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.campaigns))return d}catch(e){}
  return{user:{id:uid(),name:'Você'},campaigns:[],attrs:'forca=5, velocidade=3',rolls:[]};
}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(db))}
  catch(e){toast('Armazenamento cheio. Exporte um backup e remova imagens grandes.')}
}
const myRole=c=>(c.members.find(m=>m.uid===db.user.id)||{}).role;
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2600)}

/* ---------- navegação ---------- */
let page=0;
function go(n){page=Math.max(0,Math.min(2,n));$('#track').style.transform=`translateX(-${page*33.3333}%)`;
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',+b.dataset.p===page))}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.p)};
let sx,sy;
document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{
  if(e.target.closest('.overlay,.crop,input,textarea,select'))return;
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(page+(dx<0?1:-1));
});

/* ---------- modal ---------- */
function modal(){
  const el=document.createElement('div');el.className='overlay';el.innerHTML='<div class="sheet"></div>';
  document.body.appendChild(el);const sheet=$('.sheet',el);
  const close=()=>el.remove();
  el.addEventListener('click',e=>{if(e.target===el)close()});
  return{el,sheet,close};
}

/* ---------- imagem ---------- */
function readImage(file){
  return new Promise((ok,fail)=>{
    if(!file||!file.type.startsWith('image/'))return fail(new Error('Escolha um arquivo de imagem.'));
    const fr=new FileReader();
    fr.onerror=()=>fail(new Error('Não foi possível ler a imagem.'));
    fr.onload=()=>{const im=new Image();
      im.onerror=()=>fail(new Error('Imagem inválida.'));
      im.onload=()=>{const w=Math.min(800,im.width),h=im.height*w/im.width;
        const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);
        ok(cv.toDataURL('image/jpeg',.8))};
      im.src=fr.result};
    fr.readAsDataURL(file);
  });
}
const coverImg=(c)=>c&&c.src?`<img src="${c.src}" style="object-position:${c.x}% ${c.y}%" alt="">`:'';

/* ---------- Seções ---------- */
function renderSecoes(){
  const p=$('#p0');
  p.innerHTML=`<h1>Campanhas</h1>`+(db.campaigns.length?db.campaigns.map(c=>{
    const mestre=c.members.find(m=>m.role==='master');
    return`<div class="card" data-open="${c.id}"><div class="cover">${coverImg(c.cover)}</div><div class="body">
      <h2>${esc(c.name)}</h2><div class="muted">Mestre: ${esc(mestre?mestre.name:'-')}</div>
      <span class="chip">${c.members.length} participante${c.members.length===1?'':'s'}</span>
      <span class="chip gold">${ROLES[myRole(c)]||'Visitante'}</span></div></div>`}).join('')
    :`<div class="empty">Nenhuma campanha ainda.<br>Toque em “Nova campanha” para começar.</div>`)
    +`<button class="btn fab" id="newCamp">Nova campanha</button>`;
  $('#newCamp').onclick=newCampaign;
}
$('#p0').addEventListener('click',e=>{const c=e.target.closest('[data-open]');if(c)openCampaign(c.dataset.open)});

function newCampaign(){
  const m=modal();let img=null;
  m.sheet.innerHTML=`<h2>Nova campanha</h2>
    <label>Nome</label><input id="cn" maxlength="60" placeholder="Ex.: A fenda que abunda força">
    <label>Descrição</label><textarea id="cd" maxlength="500"></textarea>
    <label>Imagem de capa (16:9)</label><div class="crop" id="cr">Nenhuma imagem</div>
    <p class="muted" id="hint">Escolha uma imagem. Depois arraste para ajustar o enquadramento.</p>
    <input type="file" id="cf" accept="image/*">
    <div class="row"><button class="btn ghost" id="cx">Cancelar</button><button class="btn" id="cs">Criar campanha</button></div>`;
  const cr=$('#cr',m.sheet);
  $('#cf',m.sheet).onchange=async e=>{
    try{const src=await readImage(e.target.files[0]);img={src,x:50,y:50};cr.innerHTML=coverImg(img);$('#hint',m.sheet).textContent='Arraste a imagem para ajustar. Para trocar, escolha outro arquivo.'}
    catch(err){toast(err.message)}
  };
  let drag=null;
  cr.onpointerdown=e=>{if(img){drag={x:e.clientX,y:e.clientY};cr.setPointerCapture(e.pointerId)}};
  cr.onpointermove=e=>{if(!drag||!img)return;const r=cr.getBoundingClientRect();
    img.x=Math.max(0,Math.min(100,img.x-(e.clientX-drag.x)/r.width*150));
    img.y=Math.max(0,Math.min(100,img.y-(e.clientY-drag.y)/r.height*150));
    drag={x:e.clientX,y:e.clientY};$('img',cr).style.objectPosition=`${img.x}% ${img.y}%`};
  cr.onpointerup=cr.onpointercancel=()=>drag=null;
  $('#cx',m.sheet).onclick=m.close;
  $('#cs',m.sheet).onclick=()=>{
    const name=$('#cn',m.sheet).value.trim();
    if(name.length<2)return toast('Informe um nome com pelo menos 2 letras.');
    db.campaigns.push({id:uid(),name,desc:$('#cd',m.sheet).value.trim(),cover:img,created:Date.now(),
      members:[{id:uid(),uid:db.user.id,name:db.user.name,role:'master',perms:{}}],
      chars:[],npcs:[],items:[],rules:[],secrets:[],invites:[]});
    save();m.close();renderAll();toast('Campanha criada.');
  };
}

function openCampaign(id){
  const c=db.campaigns.find(x=>x.id===id);if(!c)return;
  const m=modal();
  const draw=()=>{
    const isM=myRole(c)==='master';
    m.sheet.innerHTML=`<div class="cover" style="border-radius:12px;margin-bottom:.8rem">${coverImg(c.cover)}</div>
    <h2>${esc(c.name)}</h2><p class="muted">${esc(c.desc||'Sem descrição.')}</p>
    <div class="grid">${['Personagens','Inventário','Criaturas e NPCs','Itens','Combates','Regras','Informações secretas','Histórico'].map(n=>`<button class="tile" data-act="soon">${n}</button>`).join('')}</div>
    <h3>Participantes</h3>
    ${c.members.map(p=>`<div class="member"><b>${esc(p.name)}</b> <span class="chip gold">${ROLES[p.role]}</span>
      ${isM&&p.role!=='master'?`<select data-act="role" data-id="${p.id}">${['vice','player','spec'].map(r=>`<option value="${r}" ${p.role===r?'selected':''}>${ROLES[r]}</option>`).join('')}</select>
      ${p.role==='vice'?`<div class="perms">${Object.entries(PERMS).map(([k,v])=>`<label><input type="checkbox" data-act="perm" data-id="${p.id}" data-k="${k}" ${p.perms&&p.perms[k]?'checked':''}>${v}</label>`).join('')}</div>`:''}
      <button class="btn danger sm full" data-act="rm" data-id="${p.id}" style="margin-top:.5rem">Remover</button>`:''}</div>`).join('')}
    ${isM?`<label>Adicionar participante</label><input id="an" maxlength="40" placeholder="Nome do jogador">
      <select id="ar"><option value="player">Player</option><option value="vice">Vice-mestre</option><option value="spec">Espectador</option></select>
      <button class="btn full" data-act="add">Adicionar</button>
      <p class="muted">Convites por código, link e aprovação de entrada serão ligados quando houver servidor.</p>
      <button class="btn danger full" data-act="del" style="margin-top:1rem">Excluir campanha</button>`:''}`;
  };
  draw();
  const done=()=>{save();draw();renderAll()};
  m.sheet.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');if(!b||b.tagName==='SELECT'||b.type==='checkbox')return;
    const a=b.dataset.act;
    if(a==='soon')toast('Esta área chega na próxima etapa.');
    if(a==='add'){const n=$('#an',m.sheet).value.trim();if(n.length<2)return toast('Informe o nome do participante.');
      c.members.push({id:uid(),uid:null,name:n,role:$('#ar',m.sheet).value,perms:{}});done()}
    if(a==='rm'&&confirm('Remover este participante?')){c.members=c.members.filter(x=>x.id!==b.dataset.id);done()}
    if(a==='del'&&confirm(`Excluir “${c.name}” e todos os seus dados? Isso não pode ser desfeito.`)){
      db.campaigns=db.campaigns.filter(x=>x.id!==c.id);save();m.close();renderAll();toast('Campanha excluída.')}
  });
  m.sheet.addEventListener('change',e=>{
    const t=e.target,p=c.members.find(x=>x.id===t.dataset.id);if(!p)return;
    if(t.dataset.act==='role'){p.role=t.value;done()}
    if(t.dataset.act==='perm'){p.perms=p.perms||{};p.perms[t.dataset.k]=t.checked;save()}
  });
}

/* ---------- Dados ---------- */
function rollFormula(f,at){
  const clean=f.toLowerCase().replace(/\s+/g,'');
  const t=clean.match(/\d*d\d+|\d+(?:\.\d+)?|[a-zà-ú_]+|[()+\-*/]/g);
  if(!clean||!t||t.join('')!==clean)throw Error('Fórmula inválida. Exemplo: 1d20*forca-1d10');
  let i=0;const shown=[...t],log=[];
  const expr=()=>{let v=term();while(t[i]==='+'||t[i]==='-'){const o=t[i++],r=term();v=o==='+'?v+r:v-r}return v};
  const term=()=>{let v=fac();while(t[i]==='*'||t[i]==='/'){const o=t[i++],r=fac();if(o==='/'&&r===0)throw Error('Divisão por zero.');v=o==='*'?v*r:v/r}return v};
  const fac=()=>{
    const k=i,x=t[i++];
    if(x===undefined)throw Error('Fórmula incompleta.');
    if(x==='-')return -fac();
    if(x==='('){const v=expr();if(t[i++]!==')')throw Error('Falta fechar parênteses.');return v}
    if(/^\d*d\d+$/.test(x)){const[n,s]=x.split('d'),q=n===''?1:+n,f=+s;
      if(q<1||q>100||f<2||f>1000)throw Error('Use de 1 a 100 dados com 2 a 1000 faces.');
      const rs=Array.from({length:q},()=>1+Math.floor(Math.random()*f));
      const sum=rs.reduce((a,b)=>a+b,0);log.push(`${x}: [${rs.join(', ')}] = ${sum}`);shown[k]=sum;return sum}
    if(/^\d/.test(x))return +x;
    if(Object.prototype.hasOwnProperty.call(at,x)){shown[k]=at[x];return at[x]}
    throw Error('Atributo desconhecido: '+x);
  };
  const v=expr();if(i<t.length)throw Error('Fórmula inválida.');
  return{v:Math.round(v*100)/100,log,calc:shown.join(' ')};
}
const parseAttrs=s=>{const o={};String(s).split(/[,\n;]/).forEach(p=>{const[k,v]=p.split('=');if(k&&v!==undefined&&!isNaN(+v))o[k.trim().toLowerCase().replace(/\s+/g,'')]=+v});return o};

/* ---------- Player ---------- */
function renderPlayer(){
  $('#p1').innerHTML=`<h1>Player</h1>
  <label>Seu nome</label><input id="un" maxlength="40" value="${esc(db.user.name)}">
  <div class="empty" style="margin-bottom:1rem">Fichas de personagem: em desenvolvimento.</div>
  <h2>Rolagem de dados</h2>
  <label>Fórmula</label><input id="rf" placeholder="1d20*forca-1d10*velocidade" value="${esc(db.lastFormula||'1d20+forca')}" autocapitalize="off">
  <label>Atributos (nome=valor, separados por vírgula)</label><textarea id="ra">${esc(db.attrs)}</textarea>
  <div class="row"><div><label>Dano mínimo da arma</label><input id="rmin" type="number" inputmode="numeric"></div>
  <div><label>Dano máximo da arma</label><input id="rmax" type="number" inputmode="numeric"></div></div>
  <button class="btn full" id="rb">Rolar</button><div id="rr"></div>
  <h3>Histórico</h3><div id="rh"></div>`;
  const hist=()=>$('#rh').innerHTML=(db.rolls||[]).length?db.rolls.map(r=>`<div class="muted">${esc(r.f)} = <b style="color:var(--tx)">${r.v}</b></div>`).join(''):'<div class="muted">Nenhuma rolagem ainda.</div>';
  hist();
  $('#un').onchange=e=>{const n=e.target.value.trim();if(n.length<2){toast('Nome muito curto.');e.target.value=db.user.name;return}
    db.user.name=n;db.campaigns.forEach(c=>c.members.forEach(m=>{if(m.uid===db.user.id)m.name=n}));save();renderAll();$('#un').value=n};
  $('#rb').onclick=()=>{
    const f=$('#rf').value;db.attrs=$('#ra').value;db.lastFormula=f;
    try{
      const r=rollFormula(f,parseAttrs(db.attrs));
      const mn=$('#rmin').value,mx=$('#rmax').value;let cons='',bad=false;
      if(mn!==''&&r.v<+mn){cons='Abaixo do mínimo: a arma ficou inutilizável.';bad=true}
      else if(mx!==''&&r.v>+mx){cons='Acima do máximo: a arma quebrou.';bad=true}
      else if(mn!==''||mx!=='')cons='Dentro dos limites: ataque válido.';
      $('#rr').innerHTML=`<div class="result ${bad?'bad':''}"><div class="muted">${esc(f)}</div>
        ${r.log.map(l=>`<div>${esc(l)}</div>`).join('')}<div class="muted">Cálculo: ${esc(r.calc)}</div>
        <div class="big">${r.v}</div>${cons?`<b>${cons}</b>`:''}</div>`;
      db.rolls=[{f,v:r.v},...(db.rolls||[])].slice(0,20);save();hist();
    }catch(e){$('#rr').innerHTML=`<div class="result bad">${esc(e.message)}</div>`}
  };
}

/* ---------- Mestre ---------- */
function renderMestre(){
  const mine=db.campaigns.filter(c=>myRole(c)==='master');
  $('#p2').innerHTML=`<h1>Mestre</h1><h2>Minhas campanhas</h2>`+
    (mine.length?mine.map(c=>`<div class="card" data-open="${c.id}"><div class="body"><h2>${esc(c.name)}</h2>
      <span class="chip">${c.members.length} participante${c.members.length===1?'':'s'}</span></div></div>`).join(''):`<div class="empty">Você ainda não é mestre de nenhuma campanha.</div>`)+
    `<h3>Backup</h3><p class="muted">Exporta ou restaura todas as campanhas em um arquivo JSON.</p>
    <div class="row"><button class="btn ghost" id="ex">Exportar</button><button class="btn ghost" id="im">Importar</button></div>
    <input type="file" id="imf" accept="application/json,.json" hidden>`;
  $('#ex').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
    a.download=`meu-rpg-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Backup gerado.')};
  $('#im').onclick=()=>$('#imf').click();
  $('#imf').onchange=e=>{
    const f=e.target.files[0];if(!f)return;const fr=new FileReader();
    fr.onload=()=>{try{const d=JSON.parse(fr.result);
      if(!d||!Array.isArray(d.campaigns)||!d.user)throw Error();
      if(!confirm('Substituir todos os dados atuais pelo backup?'))return;
      db=d;save();renderAll();toast('Backup restaurado.')}catch(_){toast('Arquivo de backup inválido.')}};
    fr.readAsText(f);
  };
}
$('#p2').addEventListener('click',e=>{const c=e.target.closest('[data-open]');if(c)openCampaign(c.dataset.open)});

function renderAll(){renderSecoes();renderPlayer();renderMestre()}
renderAll();go(0);