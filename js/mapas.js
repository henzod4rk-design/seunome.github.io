'use strict';
/* Etapa 7a: mapas (páginas Mestre e Seções). Carregue DEPOIS de mesa4.js */
document.head.insertAdjacentHTML('beforeend','<style>.mvp{position:absolute;width:26px;height:26px;border-radius:50%;background:var(--gold);color:#03140a;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;border:2px solid #fff}.mvp.s{background:var(--ember);color:#fff}</style>');
const mapasDe=c=>c.maps||(c.maps=[]);
const mapaTela=()=>{
  const L=db.campaigns.filter(c=>can(c,'settings')||mapasDe(c).some(x=>x.vis));
  return'<h2>Mapas</h2>'+(L.length?L.map(c=>{const mg=can(c,'settings'),l=mapasDe(c).filter(x=>mg||x.vis);
    return`<h3>${esc(c.name)}</h3>`+(mg?`<button class="btn ghost sm" data-new="${c.id}">+ Novo mapa</button>`:'')+
    (l.map(x=>`<div class="member"><b>${esc(x.name)}</b> <span class="chip">${x.vis?'Visível':'Oculto'}</span><span class="chip">${(x.markers||[]).length} marcador(es)</span><div class="row" style="flex-wrap:wrap;margin-top:.4rem"><button class="btn sm" data-o="${c.id}|${x.id}">Abrir</button>${mg?`<button class="btn ghost sm" data-v="${c.id}|${x.id}">${x.vis?'Ocultar':'Mostrar'}</button><button class="btn ghost sm" data-u="${c.id}|${x.id}">Usar na mesa</button><button class="btn danger sm" data-x="${c.id}|${x.id}">Excluir</button>`:''}</div></div>`).join('')||'<div class="empty">Nenhum mapa.</div>')}).join(''):'<div class="empty">Nenhum mapa por aqui.</div>')};
const mapaBind=()=>{
  const q=a=>document.querySelectorAll(`#p0 [${a}],#p2 [${a}]`),lc=s=>{const[a,b]=s.split('|'),c=db.campaigns.find(x=>x.id===a);return[c,c&&mapasDe(c).find(x=>x.id===b)]};
  q('data-new').forEach(b=>b.onclick=()=>mapaForm(db.campaigns.find(x=>x.id===b.dataset.new)));
  q('data-o').forEach(b=>b.onclick=()=>{const[c,x]=lc(b.dataset.o);if(x)mapaVer(c,x)});
  q('data-v').forEach(b=>b.onclick=()=>{const x=lc(b.dataset.v)[1];x.vis=!x.vis;save();renderAll()});
  q('data-u').forEach(b=>b.onclick=()=>{const[c,x]=lc(b.dataset.u);msData(c).map={src:x.src,w:x.w};save();toast('Mapa enviado para a mesa.')});
  q('data-x').forEach(b=>b.onclick=()=>{const[c,x]=lc(b.dataset.x);if(confirm('Excluir o mapa “'+x.name+'”?')){c.maps=c.maps.filter(y=>y!==x);save();renderAll()}});
};

function mapaForm(c){
  const m=modal();let fs='';
  m.sheet.innerHTML=`<h2>Novo mapa</h2><p class="muted">${esc(c.name)}</p><label>Nome</label><input id="nm" maxlength="40"><label>Endereço da imagem (link direto, https://)</label><input id="nu" inputmode="url" autocapitalize="off"><label>ou envie um arquivo de imagem</label><input type="file" id="nf" accept="image/*"><label>Largura do mapa em quadrados (para a mesa)</label><input id="nw" type="number" inputmode="numeric" value="30"><label class="nt" style="margin:.4rem 0 1rem"><input type="checkbox" id="nv">Visível para os jogadores</label><div class="row"><button class="btn ghost" id="nx">Cancelar</button><button class="btn" id="ns">Salvar</button></div>`;
  $('#nf',m.sheet).onchange=async e=>{try{fs=await msReadMap(e.target.files[0]);toast('Imagem carregada.')}catch(err){toast(err.message)}};
  $('#nx',m.sheet).onclick=m.close;
  $('#ns',m.sheet).onclick=()=>{
    const name=$('#nm',m.sheet).value.trim(),src=fs||$('#nu',m.sheet).value.trim(),w=parseInt($('#nw',m.sheet).value);
    if(name.length<2)return toast('Informe o nome do mapa.');
    if(!/^(https?:\/\/|data:image\/)/i.test(src))return toast('Informe um link https:// ou escolha um arquivo.');
    if(!(w>=1&&w<=200))return toast('Largura de 1 a 200 quadrados.');
    mapasDe(c).push({id:uid(),name,src,w,vis:$('#nv',m.sheet).checked,markers:[]});save();m.close();renderAll();toast('Mapa salvo.')};
}

/* visualizador: arrastar, pinça, marcadores com anotação (públicos ou secretos) */
function mapaVer(c,mp){
  const m=modal(),mg=can(c,'settings');let v={x:0,y:0,z:1},add=false,sel=null;mp.markers=mp.markers||[];
  m.sheet.innerHTML=`<h2>${esc(mp.name)}</h2><div id="vw" style="position:relative;height:55vh;overflow:hidden;background:#000;border-radius:12px;touch-action:none"><div id="vc" style="position:absolute;left:0;top:0;width:100%;transform-origin:0 0"><img id="vi" src="${esc(mp.src)}" style="display:block;width:100%;pointer-events:none" alt=""><div id="pins" style="position:absolute;inset:0"></div></div></div>
  <div class="row" style="margin-top:.6rem;flex-wrap:wrap"><button class="btn ghost sm" id="vz1">Zoom −</button><button class="btn ghost sm" id="vz2">Zoom +</button>${mg?'<button class="btn ghost sm" id="va">+ Marcador</button>':''}</div><div id="vd"></div>`;
  const g=i=>$('#'+i,m.sheet),vw=g('vw'),vis=()=>mp.markers.filter(k=>mg||!k.sec);
  const paint=()=>{g('vc').style.transform=`translate(${v.x}px,${v.y}px) scale(${v.z})`;
    g('pins').innerHTML=vis().map((k,i)=>`<div class="mvp${k.sec?' s':''}" data-k="${k.id}" style="left:${k.x}%;top:${k.y}%;transform:translate(-50%,-50%) scale(${1/v.z})">${i+1}</div>`).join('')};
  const detail=()=>{const k=mp.markers.find(x=>x.id===sel);
    g('vd').innerHTML=k?`<div class="member"><b>Marcador ${vis().indexOf(k)+1}</b>${k.sec?' <span class="chip">Secreto</span>':''}<p style="white-space:pre-wrap">${esc(k.text)}</p>${mg?`<div class="row"><button class="btn ghost sm" id="vs">${k.sec?'Tornar público':'Tornar secreto'}</button><button class="btn danger sm" id="vx">Excluir</button></div>`:''}</div>`:'';
    if(k&&mg){g('vs').onclick=()=>{k.sec=!k.sec;save();paint();detail()};g('vx').onclick=()=>{mp.markers=mp.markers.filter(x=>x!==k);sel=null;save();paint();detail()}}};
  const zoom=(f,cx,cy)=>{const r=vw.getBoundingClientRect(),x=cx-r.left,y=cy-r.top,z=Math.max(.5,Math.min(8,v.z*f)),k=z/v.z;v.x=x-(x-v.x)*k;v.y=y-(y-v.y)*k;v.z=z;paint()};
  const mid=f=>{const r=vw.getBoundingClientRect();zoom(f,r.left+r.width/2,r.top+r.height/2)};
  g('vz1').onclick=()=>mid(.8);g('vz2').onclick=()=>mid(1.25);
  if(mg)g('va').onclick=()=>{add=!add;g('va').classList.toggle('ghost',!add);toast(add?'Toque no mapa para marcar.':'Marcador cancelado.')};
  const P=new Map();let pd=0,mv=false,dn=null;
  vw.onpointerdown=e=>{vw.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);dn=[e.clientX,e.clientY];mv=false;
    if(P.size===2){const[a,b]=[...P.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1])}};
  vw.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d/pd,(a[0]+b[0])/2,(a[1]+b[1])/2);pd=d;mv=true;return}
    if(Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)mv=true;
    if(mv){v.x+=e.clientX-o[0];v.y+=e.clientY-o[1];paint()}};
  vw.onpointerup=vw.onpointercancel=e=>{
    const one=P.size===1;P.delete(e.pointerId);if(!one||mv||e.type!=='pointerup')return;
    const el=document.elementFromPoint(e.clientX,e.clientY),pn=el&&el.closest('.mvp');
    if(pn){sel=pn.dataset.k;detail();return}
    if(add){const r=g('vi').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
      if(x<0||x>100||y<0||y>100)return;const t=(prompt('Texto do marcador:')||'').trim();if(!t)return;
      mp.markers.push({id:uid(),x,y,text:t,sec:false});add=false;g('va').classList.add('ghost');sel=null;save();paint();detail()}};
  paint();
}

M[2].items.find(i=>i[0]==='mapas')[3]=1;
M[2].screens.mapas=mapaTela;M[2].bind.mapas=mapaBind;
M[0].items.splice(1,0,['mapas','Mapas','Mapas liberados pelo mestre',1]);
M[0].screens.mapas=mapaTela;M[0].bind.mapas=mapaBind;
renderAll();