'use strict';
/* Mesa virtual, parte 1/4: dados, câmera e desenho. Carregue DEPOIS de combate.js */
const CELL=50;                                   // 1 quadrado = 50 px de "mundo"
const msData=c=>c.mesa||(c.mesa={map:null,grid:true,snap:true,view:{x:20,y:20,z:1},objs:[],notes:'',chat:[]});
let MS=null;                                     // sessão aberta da mesa (null = fechada)
const msImgs={};
const msImg=s=>{if(!s)return null;let i=msImgs[s];if(!i){i=msImgs[s]=new Image();i.onload=()=>msDirty();i.src=s}return i.complete&&i.naturalWidth?i:null};
const msDirty=()=>{if(MS&&!MS.q)MS.q=requestAnimationFrame(()=>{MS.q=0;msPaint()})};
const msSnapPt=(x,y)=>MS.d.snap?[Math.round(x/CELL)*CELL,Math.round(y/CELL)*CELL]:[x,y];
const msSnapCell=(x,y)=>MS.d.snap?[(Math.floor(x/CELL)+.5)*CELL,(Math.floor(y/CELL)+.5)*CELL]:[x,y];
const msS2W=(x,y)=>{const v=MS.d.view;return[(x-v.x)/v.z,(y-v.y)/v.z]};
/* imagem do token vem da ficha ou do NPC (ref = 's'+id ou 'n'+id) */
const msRefImg=r=>{if(!r)return null;const o=(r[0]==='s'?MS.c.sheets||[]:MS.c.npcs||[]).find(x=>x.id===r.slice(1));return o&&o.img?msImg(o.img.src):null};
const msBox=o=>{
  if(o.t==='tok'){const r=CELL*.45*(o.sz||1);return[o.x-r,o.y-r,o.x+r,o.y+r]}
  if(o.t==='pen'){const X=o.pts.map(p=>p[0]),Y=o.pts.map(p=>p[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}
  return[Math.min(o.x1,o.x2),Math.min(o.y1,o.y2),Math.max(o.x1,o.x2),Math.max(o.y1,o.y2)]};

/* desenha um objeto (token, lápis, retângulo, círculo ou linha) */
function msObj(g,o){
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=o.col;g.lineWidth=o.w||3;
  if(o.t==='tok'){const r=CELL*.45*(o.sz||1),im=msRefImg(o.ref);
    g.beginPath();g.arc(o.x,o.y,r,0,7);g.fillStyle=o.col;g.fill();
    if(im){g.save();g.clip();g.drawImage(im,o.x-r,o.y-r,2*r,2*r);g.restore()}
    g.beginPath();g.arc(o.x,o.y,r,0,7);g.strokeStyle='#fff';g.lineWidth=2;g.stroke();
    g.textAlign='center';
    if(!im){g.fillStyle='#000';g.font='bold '+r+'px sans-serif';g.textBaseline='middle';g.fillText((o.name||'?')[0].toUpperCase(),o.x,o.y)}
    g.fillStyle='#fff';g.font='bold 12px sans-serif';g.textBaseline='top';g.fillText(o.name,o.x,o.y+r+2);return}
  g.beginPath();
  if(o.t==='pen'){o.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))}
  else if(o.t==='line'){g.moveTo(o.x1,o.y1);g.lineTo(o.x2,o.y2)}
  else{const b=msBox(o);
    if(o.t==='rect')g.rect(b[0],b[1],b[2]-b[0],b[3]-b[1]);
    else g.ellipse((b[0]+b[2])/2,(b[1]+b[3])/2,(b[2]-b[0])/2||.1,(b[3]-b[1])/2||.1,0,0,7)}
  g.stroke()}

/* pinta tudo: fundo, mapa, grade, objetos, seleção e régua */
function msPaint(){
  const cv=MS.cv,g=cv.getContext('2d'),v=MS.d.view,k=MS.dpr,W=cv.width/k,H=cv.height/k;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#0b0f0d';g.fillRect(0,0,cv.width,cv.height);
  g.setTransform(k*v.z,0,0,k*v.z,k*v.x,k*v.y);
  const m=MS.d.map,im=m&&msImg(m.src);
  if(im)g.drawImage(im,0,0,m.w*CELL,m.w*CELL*im.naturalHeight/im.naturalWidth);
  if(MS.d.grid){const x0=-v.x/v.z,y0=-v.y/v.z,x1=(W-v.x)/v.z,y1=(H-v.y)/v.z;
    g.beginPath();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1/v.z;
    for(let x=Math.floor(x0/CELL)*CELL;x<=x1;x+=CELL){g.moveTo(x,y0);g.lineTo(x,y1)}
    for(let y=Math.floor(y0/CELL)*CELL;y<=y1;y+=CELL){g.moveTo(x0,y);g.lineTo(x1,y)}
    g.stroke()}
  MS.d.objs.forEach(o=>msObj(g,o));
  if(MS.tmp)msObj(g,MS.tmp);
  const s=MS.d.objs.find(o=>o.id===MS.sel);
  if(s){const b=msBox(s);g.setLineDash([6/v.z,4/v.z]);g.strokeStyle='#fff';g.lineWidth=1.5/v.z;g.strokeRect(b[0]-4,b[1]-4,b[2]-b[0]+8,b[3]-b[1]+8);g.setLineDash([])}
  const r=MS.ruler;
  if(r){g.strokeStyle='#ffd34d';g.lineWidth=2/v.z;g.beginPath();g.moveTo(r[0],r[1]);g.lineTo(r[2],r[3]);g.stroke();
    const d=Math.hypot(r[2]-r[0],r[3]-r[1])/CELL;
    g.fillStyle='#ffd34d';g.font='bold '+16/v.z+'px sans-serif';g.textAlign='center';g.textBaseline='bottom';
    g.fillText(d.toFixed(1).replace('.',',')+' quadrados',(r[0]+r[2])/2,(r[1]+r[3])/2-6/v.z)}
}