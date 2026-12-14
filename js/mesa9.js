'use strict';
/* Mesa virtual, parte 9: avisos na tela (texto ou imagem que aparece na mesa só para quem o mestre escolher). Carregue DEPOIS de mesa8.js */
document.head.insertAdjacentHTML('beforeend','<style>.perg-w{filter:drop-shadow(0 6px 14px rgba(0,0,0,.65))}.perg{color:#3b2a14;padding:1.3rem 1.2rem;font-family:"MedievalSharp","Cinzel",Georgia,serif;clip-path:polygon(0 1.2%,4% .3%,9% 1.4%,15% .2%,22% 1.1%,30% .4%,38% 1.3%,46% .2%,55% 1%,63% .3%,72% 1.4%,80% .2%,88% 1.1%,95% .3%,100% 1%,99.4% 12%,100% 26%,99.2% 40%,100% 55%,99.3% 70%,100% 85%,99% 99%,94% 99.7%,87% 98.8%,79% 99.8%,70% 98.9%,61% 99.7%,52% 98.8%,43% 99.8%,34% 98.9%,25% 99.7%,16% 98.8%,8% 99.8%,1% 99%,.4% 86%,1% 72%,.2% 58%,1% 44%,.3% 30%,1% 15%);background:radial-gradient(ellipse at 18% 12%,rgba(255,255,255,.4),transparent 55%),radial-gradient(ellipse at 88% 92%,rgba(95,52,12,.4),transparent 60%),url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/><feColorMatrix values=\'0 0 0 0 .33 0 0 0 0 .2 0 0 0 0 .07 0 0 0 .25 0\'/></filter><rect width=\'100%\' height=\'100%\' filter=\'url(%23n)\'/></svg>"),#e6d29c;box-shadow:inset 0 0 40px rgba(110,70,20,.6)}.papel{background:#fbfaf5;color:#222;padding:1.2rem;border-radius:4px;font-family:Georgia,serif;box-shadow:0 6px 20px rgba(0,0,0,.6)}.placa{background:var(--s1);color:var(--tx);padding:1.2rem;border:2px solid var(--gold);border-radius:14px}.avo{position:absolute;inset:0;z-index:5;background:#000a;display:flex;align-items:center;justify-content:center;padding:14px 12px 90px}.avo .cardv{width:100%;max-width:420px;max-height:100%;overflow-y:auto}.avo h2{margin:0 0 .5rem;font-family:inherit}.avo img{display:block;max-width:100%;max-height:34vh;margin:.5rem auto;object-fit:contain}</style>');
const AV_SZ={n:'1.05rem',g:'1.35rem',e:'1.8rem'};
const avSeen=()=>db.avSeen||(db.avSeen={});
const avMe=c=>(c.members.find(m=>m.uid===db.user.id)||{}).id;

function avCard(a,fn){                                        // mostra o aviso na mesa; fn() ao fechar
  const w=$('.mw',MS.el);let o=$('#avo',w);if(o)o.remove();
  w.insertAdjacentHTML('beforeend',`<div class="avo" id="avo"><div class="${a.style==='perg'?'perg-w':''}" style="width:100%;max-width:420px"><div class="cardv ${a.style||'perg'}">${a.title?`<h2>${esc(a.title)}</h2>`:''}${a.img?`<img src="${esc(a.img)}" alt="">`:''}<div style="white-space:pre-wrap;font-size:${AV_SZ[a.sz]||AV_SZ.n}">${esc(a.text||'')}</div><button class="btn full" id="avk" style="margin-top:1rem">Entendi</button></div></div></div>`);
  const done=()=>{const e=$('#avo',MS.el);if(e)e.remove();MS.avShown=null;clearTimeout(MS.avT);if(fn)fn()};
  $('#avk',w).onclick=done;MS.avShown=a.id;
  clearTimeout(MS.avT);if(a.secs>0)MS.avT=setTimeout(done,a.secs*1000)}
function avCheck(){                                           // roda a cada instante enquanto a mesa está aberta
  if(!MS)return;const c=MS.c,L=c.avisos||[];
  if(MS.avShown&&MS.avShown!=='_previa'&&!L.some(x=>x.id===MS.avShown)){const e=$('#avo',MS.el);if(e)e.remove();MS.avShown=null}   // o mestre retirou
  if(MS.avShown)return;
  const me=avMe(c),a=L.find(x=>me&&(x.to||[]).includes(me)&&!avSeen()[x.id]);
  if(a)avCard(a,()=>{avSeen()[a.id]=1;save()})}

function avMenu(){                                            // compor e enviar (mestre)
  const c=MS.c,m=modal(),ps=c.members.filter(p=>p.role!=='master');let img='';
  m.sheet.innerHTML=`<h2>Aviso na tela</h2><p class="muted">Aparece na mesa só para quem você escolher. Pode ter texto, imagem ou os dois.</p>
  <label>Título (opcional)</label><input id="avt" maxlength="60"><label>Texto</label><textarea id="avx" style="min-height:110px"></textarea>
  <label>Imagem (link https:// ou arquivo, opcional)</label><input id="avu" inputmode="url" autocapitalize="off"><input type="file" id="avf" accept="image/*">
  <div class="row"><div><label>Estilo</label><select id="avs"><option value="perg">Pergaminho</option><option value="papel">Papel</option><option value="placa">Placa simples</option></select></div><div><label>Letra</label><select id="avz"><option value="n">Normal</option><option value="g">Grande</option><option value="e">Enorme</option></select></div></div>
  <label>Some sozinho</label><select id="avd"><option value="0">Só quando a pessoa fechar</option><option value="8">Depois de 8 segundos</option><option value="15">Depois de 15 segundos</option><option value="30">Depois de 30 segundos</option></select>
  <h3>Quem vê</h3><label class="ck"><input type="checkbox" id="ava" checked><span><b>Todos os jogadores</b></span></label>`+
  (ps.length?ps.map(p=>`<label class="ck"><input type="checkbox" data-p="${p.id}" checked><span>${esc(p.name)} (${ROLES[p.role]})</span></label>`).join(''):'<p class="muted">Ainda não há jogadores na campanha.</p>')+
  `<div class="row" style="margin-top:1rem;flex-wrap:wrap"><button class="btn ghost" id="avp">Prévia</button><button class="btn" id="avn">Enviar</button><button class="btn ghost" id="avc">Fechar</button></div>`+
  ((c.avisos||[]).length?'<h3>Enviados</h3>'+c.avisos.slice().reverse().map(a=>`<div class="member"><b>${esc(a.title||a.text.slice(0,30)||'Imagem')}</b> <span class="chip">${(a.to||[]).length} pessoa(s)</span><div class="row" style="margin-top:.4rem"><button class="btn danger sm" data-del="${a.id}">Retirar</button></div></div>`).join(''):'');
  const g=i=>$('#'+i,m.sheet),ck=()=>[...m.sheet.querySelectorAll('[data-p]')];
  const build=()=>({id:uid(),title:g('avt').value.trim(),text:g('avx').value.trim(),img:img||g('avu').value.trim(),style:g('avs').value,sz:g('avz').value,secs:+g('avd').value,to:ck().filter(x=>x.checked).map(x=>x.dataset.p),t:Date.now()});
  g('avf').onchange=async e=>{try{img=await readImage(e.target.files[0]);g('avu').value='';toast('Imagem carregada.')}catch(err){toast(err.message)}};
  g('ava').onchange=e=>ck().forEach(x=>x.checked=e.target.checked);
  m.sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='avc')return m.close();
    if(b.dataset.del){c.avisos=(c.avisos||[]).filter(a=>a.id!==b.dataset.del);save();m.close();return avMenu()}
    const a=build();if(!a.title&&!a.text&&!a.img)return toast('Escreva um texto ou escolha uma imagem.');
    if(a.img&&!/^(https?:\/\/|data:image\/)/i.test(a.img))return toast('O endereço da imagem precisa começar com https://');
    if(b.id==='avp'){m.close();MS.avShown='_previa';return avCard(a,()=>{MS.avShown=null})}
    if(b.id==='avn'){if(!a.to.length)return toast('Escolha pelo menos uma pessoa.');
      (c.avisos||(c.avisos=[])).push(a);if(c.avisos.length>30)c.avisos.shift();save();m.close();toast('Aviso enviado para '+a.to.length+' pessoa(s).')}}}

const msOpen9=msOpen,msPanel9=msPanel,msClose9=msClose;
msOpen=function(c){msOpen9(c);if(myRole(c)==='master')$('[data-p="sair"]',MS.el).insertAdjacentHTML('beforebegin','<button data-p="avi">Avisos</button>');MS.avI=setInterval(avCheck,1200);avCheck()};
msPanel=function(n){if(n==='avi')return avMenu();return msPanel9(n)};
msClose=function(){clearInterval(MS.avI);clearTimeout(MS.avT);return msClose9()};
