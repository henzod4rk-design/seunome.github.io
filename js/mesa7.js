'use strict';
/* Mesa virtual, parte 7: névoa de guerra. Carregue DEPOIS de mapas.js e exportar.js */
const FG_T=['rev','cov','rva'];                          // ferramentas: revelar, cobrir, área
const fgBoss=()=>myRole(MS.c)==='master';
const fgMk=()=>MS.d.fog||(MS.d.fog={on:false,cells:{},vis:0});   // cells: quadrados revelados "x,y"

/* revelado = marcado pelo mestre ou perto de um token com ficha (visão dos jogadores) */
function fgVision(f){
  const s=new Set(),r=f.vis|0;if(!r)return s;
  MS.d.objs.forEach(o=>{if(o.t==='tok'&&o.ref&&o.ref[0]==='s'){const cx=Math.floor(o.x/CELL),cy=Math.floor(o.y/CELL);
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+r)s.add((cx+dx)+','+(cy+dy))}});
  return s}
function fgBrush(cx,cy,on){
  const f=fgMk(),r=MS.fogR||1;
  for(let dy=-r+1;dy<r;dy++)for(let dx=-r+1;dx<r;dx++)if(dx*dx+dy*dy<=(r-.5)*(r-.5)+.01){const k=(cx+dx)+','+(cy+dy);if(on)f.cells[k]=1;else delete f.cells[k]}}
function fgLine(a,b,on){const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let i=0;i<=n;i++)fgBrush(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n),on)}

/* toque: usa os gestos que já existem (zoom com dois dedos) e acrescenta o pincel */
const msBind7=msBind;
msBind=function(cv){
  msBind7(cv);
  const d0=cv.onpointerdown,m0=cv.onpointermove,u0=cv.onpointerup,ids=new Set();let st=null;
  const cell=e=>{const r=cv.getBoundingClientRect(),w=msS2W(e.clientX-r.left,e.clientY-r.top);return[Math.floor(w[0]/CELL),Math.floor(w[1]/CELL)]};
  cv.onpointerdown=e=>{d0(e);ids.add(e.pointerId);
    if(ids.size>1||!FG_T.includes(MS.tool)||!fgBoss()){st=null;return}
    const c0=cell(e);st={a:c0,last:c0,t:MS.tool,ch:0};
    if(st.t!=='rva'){fgBrush(c0[0],c0[1],st.t==='rev');st.ch=1;msDirty()}};
  cv.onpointermove=e=>{m0(e);if(!st||ids.size>1)return;const c1=cell(e);
    if(st.t==='rva')MS.fgRect=[Math.min(st.a[0],c1[0]),Math.min(st.a[1],c1[1]),Math.max(st.a[0],c1[0]),Math.max(st.a[1],c1[1])];
    else if(c1[0]!==st.last[0]||c1[1]!==st.last[1]){fgLine(st.last,c1,st.t==='rev');st.last=c1;st.ch=1}
    msDirty()};
  cv.onpointerup=cv.onpointercancel=e=>{u0(e);ids.delete(e.pointerId);
    if(st&&e.type==='pointerup'&&st.t==='rva'&&MS.fgRect){const r=MS.fgRect,f=fgMk();for(let y=r[1];y<=r[3];y++)for(let x=r[0];x<=r[2];x++)f.cells[x+','+y]=1;st.ch=1}
    MS.fgRect=null;if(st&&st.ch)save();st=null;msDirty()}};

/* desenho: a névoa cobre tudo; o mestre enxerga através dela (a menos que escolha "ver como jogador") */
const msPaint7=msPaint;
msPaint=function(){
  msPaint7();
  const f=MS.d.fog;if(!f||!f.on)return;
  const boss=fgBoss()&&!MS.asPlayer,cv=MS.cv,k=MS.dpr,v=MS.d.view,W=cv.width/k,H=cv.height/k,t=cv.getContext('2d');
  const o=MS.fc||(MS.fc=document.createElement('canvas'));
  if(o.width!==cv.width||o.height!==cv.height){o.width=cv.width;o.height=cv.height}
  const g=o.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,o.width,o.height);
  g.setTransform(k*v.z,0,0,k*v.z,k*v.x,k*v.y);g.fillStyle='#050807';
  const x0=Math.floor(-v.x/v.z/CELL)-1,y0=Math.floor(-v.y/v.z/CELL)-1,x1=Math.ceil((W-v.x)/v.z/CELL)+1,y1=Math.ceil((H-v.y)/v.z/CELL)+1,vis=fgVision(f);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const q=x+','+y;if(!f.cells[q]&&!vis.has(q))g.fillRect(x*CELL-.6,y*CELL-.6,CELL+1.2,CELL+1.2)}
  t.setTransform(1,0,0,1,0,0);t.globalAlpha=boss?.5:1;t.drawImage(o,0,0);t.globalAlpha=1;
  if(MS.fgRect){const r=MS.fgRect;t.setTransform(k*v.z,0,0,k*v.z,k*v.x,k*v.y);t.setLineDash([8/v.z,5/v.z]);t.strokeStyle='#ffd34d';t.lineWidth=2/v.z;t.strokeRect(r[0]*CELL,r[1]*CELL,(r[2]-r[0]+1)*CELL,(r[3]-r[1]+1)*CELL);t.setLineDash([])}};

/* menu da névoa */
function fgMenu(){
  const m=modal(),d=MS.d;
  const draw=()=>{const g=d.fog||{on:false,vis:0};
    m.sheet.innerHTML=`<h2>Névoa de guerra</h2><p class="muted">Esconde o mapa na tela dos jogadores. Você continua vendo tudo, com a névoa mais clara. Use <b>Revelar</b>, <b>Cobrir</b> e <b>Área</b> na barra de cima.</p>
    <div class="row" style="flex-wrap:wrap"><button class="btn ${g.on?'':'ghost'}" data-a="on">${g.on?'Névoa ligada':'Névoa desligada'}</button><button class="btn ghost" data-a="all">Cobrir tudo</button></div>
    <h3>Tamanho do pincel</h3><div>${[1,2,3].map(n=>`<button class="chip ${(MS.fogR||1)===n?'gold':''}" style="font:inherit;color:var(--tx);min-height:40px;min-width:48px" data-r="${n}">${n}</button>`).join('')}</div>
    <h3>Visão dos jogadores</h3><p class="muted">Revela sozinho o que está perto dos tokens que têm ficha.</p>
    <select data-v="1">${[0,1,2,3,4,5,6,8].map(n=>`<option value="${n}" ${g.vis===n?'selected':''}>${n?n+' quadrado'+(n>1?'s':''):'Desligada'}</option>`).join('')}</select>
    <div class="row" style="margin-top:.8rem"><button class="btn ghost" data-a="pl">${MS.asPlayer?'Voltar à visão do mestre':'Ver como jogador'}</button><button class="btn" data-a="x">Fechar</button></div>
    <p class="muted">A névoa é visual: esconde o mapa na tela dos jogadores, mas a imagem continua dentro do app deles.</p>`};
  m.sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.a==='x')return m.close();
    if(D.a==='on'){const f=fgMk();f.on=!f.on}
    else if(D.a==='all'){if(!confirm('Cobrir o mapa inteiro de novo?'))return;const f=fgMk();f.cells={};f.on=true}
    else if(D.a==='pl')MS.asPlayer=!MS.asPlayer;
    else if(D.r)MS.fogR=+D.r;
    else return;
    save();msDirty();draw()};
  m.sheet.onchange=e=>{if(e.target.dataset.v){fgMk().vis=+e.target.value;save();msDirty()}};
  draw()}

/* encaixe: botões, ferramenta e painel */
const msOpen7=msOpen,msTool7=msTool,msPanel7=msPanel;
msOpen=function(c){
  msOpen7(c);
  if(myRole(c)==='master'){
    $('[data-t="rul"]',MS.el).insertAdjacentHTML('afterend','<button data-t="rev">Revelar</button><button data-t="cov">Cobrir</button><button data-t="rva">Área</button>');
    $('[data-p="sair"]',MS.el).insertAdjacentHTML('beforebegin','<button data-p="nev">Névoa</button>');msUi()}};
msTool=function(t){
  if(FG_T.includes(t)){if(!fgBoss())return toast('Só o mestre mexe na névoa.');const f=fgMk();if(!f.on){f.on=true;save();toast('Névoa ligada.')}}
  msTool7(t)};
msPanel=function(n){if(n==='nev')return fgMenu();return msPanel7(n)};
