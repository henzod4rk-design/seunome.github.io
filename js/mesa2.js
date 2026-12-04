'use strict';
/* Mesa virtual, parte 2/4: ferramentas, toque, zoom e desfazer. Carregue DEPOIS de mesa1.js */
const msPush=()=>{MS.undo.push(JSON.stringify(MS.d.objs));if(MS.undo.length>50)MS.undo.shift();MS.redo=[]};
const msRestore=j=>{MS.d.objs=JSON.parse(j);MS.sel=null;save();msDirty()};
const msUndo=()=>{if(!MS.undo.length)return toast('Nada para desfazer.');MS.redo.push(JSON.stringify(MS.d.objs));msRestore(MS.undo.pop())};
const msRedo=()=>{if(!MS.redo.length)return toast('Nada para refazer.');MS.undo.push(JSON.stringify(MS.d.objs));msRestore(MS.redo.pop())};
const msZoom=(f,cx,cy)=>{const v=MS.d.view,z=Math.max(.15,Math.min(4,v.z*f)),k=z/v.z;v.x=cx-(cx-v.x)*k;v.y=cy-(cy-v.y)*k;v.z=z;msDirty()};
const msSegD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy)};

/* acha o objeto sob o ponto. mode: 'tok' só tokens, 'nontok' só desenhos */
function msHit(x,y,mode){
  const tol=10/MS.d.view.z,L=MS.d.objs;
  for(let i=L.length-1;i>=0;i--){const o=L[i];
    if(o.t==='tok'){if(mode!=='nontok'&&Math.hypot(x-o.x,y-o.y)<=CELL*.45*(o.sz||1))return o;continue}
    if(mode==='tok')continue;
    if(o.t==='pen'){for(let j=0;j<o.pts.length;j++){const p=o.pts[j],q=o.pts[j-1]||p;if(msSegD(x,y,q[0],q[1],p[0],p[1])<tol)return o}}
    else if(o.t==='line'){if(msSegD(x,y,o.x1,o.y1,o.x2,o.y2)<tol)return o}
    else{const b=msBox(o);if(x>=b[0]-tol&&x<=b[2]+tol&&y>=b[1]-tol&&y<=b[3]+tol)return o}}
  return null}

/* liga os gestos de toque no canvas */
function msBind(cv){
  const P=new Map();let act=null,pin=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{
    cv.setPointerCapture(e.pointerId);P.set(e.pointerId,pos(e));
    if(P.size===2){act=null;MS.tmp=null;const[a,b]=[...P.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),c:[(a[0]+b[0])/2,(a[1]+b[1])/2]};msDirty();return}
    if(P.size>2)return;
    const[sx,sy]=pos(e),[wx,wy]=msS2W(sx,sy),t=MS.ro&&MS.tool!=='rul'?'pan':MS.tool;
    act={t,sx,sy,wx,wy,moved:false};
    if(t==='mov'||t==='sel'){const o=msHit(wx,wy,t==='mov'?'tok':null);MS.sel=o?o.id:null;
      if(o){act.o=o;act.snap=JSON.stringify(o)}else act.t='pan'}
    if(t==='pen')act.pts=[[wx,wy]];
    if(t==='rect'||t==='ell'||t==='line'){const[a,b]=msSnapPt(wx,wy);act.a=a;act.b=b}
    if(t==='rul'){const[a,b]=msSnapPt(wx,wy);MS.ruler=[a,b,a,b]}
    msDirty()};
  cv.onpointermove=e=>{
    if(!P.has(e.pointerId))return;P.set(e.pointerId,pos(e));
    if(pin&&P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2],v=MS.d.view;
      v.x+=c[0]-pin.c[0];v.y+=c[1]-pin.c[1];msZoom(d/pin.d,c[0],c[1]);pin={d,c};return}
    if(!act)return;
    const[sx,sy]=pos(e),[wx,wy]=msS2W(sx,sy),v=MS.d.view;
    if(!act.moved&&act.t!=='pen'&&act.t!=='era'&&Math.hypot(sx-act.sx,sy-act.sy)<4)return;
    const first=!act.moved;act.moved=true;
    switch(act.t){
      case'pan':v.x+=sx-act.sx;v.y+=sy-act.sy;act.sx=sx;act.sy=sy;break;
      case'mov':case'sel':{const o=act.o,dx=wx-act.wx,dy=wy-act.wy,s=JSON.parse(act.snap);
        if(first)msPush();
        if(o.t==='tok'){[o.x,o.y]=msSnapCell(s.x+dx,s.y+dy)}
        else if(o.t==='pen'){o.pts=s.pts.map(p=>[p[0]+dx,p[1]+dy])}
        else{const[a,b]=msSnapPt(s.x1+dx,s.y1+dy),ex=a-s.x1,ey=b-s.y1;o.x1=s.x1+ex;o.y1=s.y1+ey;o.x2=s.x2+ex;o.y2=s.y2+ey}
        break}
      case'pen':{const l=act.pts[act.pts.length-1];if(Math.hypot(wx-l[0],wy-l[1])>2/v.z)act.pts.push([wx,wy]);MS.tmp={t:'pen',pts:act.pts,col:MS.col,w:3};break}
      case'rect':case'ell':case'line':{const[x,y]=msSnapPt(wx,wy);MS.tmp={t:act.t,x1:act.a,y1:act.b,x2:x,y2:y,col:MS.col,w:3};break}
      case'rul':{const[x,y]=msSnapPt(wx,wy);MS.ruler[2]=x;MS.ruler[3]=y;break}
      case'era':{const o=msHit(wx,wy,'nontok');if(o){if(!act.er){msPush();act.er=true}MS.d.objs=MS.d.objs.filter(x=>x!==o)}break}
    }
    msDirty()};
  const end=e=>{
    if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)pin=null;
    if(!act)return;const a=act;act=null;const t=MS.tmp;
    if(t&&(t.t==='pen'||Math.hypot(t.x2-t.x1,t.y2-t.y1)>3)){msPush();MS.d.objs.push({id:uid(),...t})}
    MS.tmp=null;if(a.moved)save();msDirty()};
  cv.onpointerup=cv.onpointercancel=end;
  cv.onwheel=e=>{e.preventDefault();const[x,y]=pos(e);msZoom(e.deltaY<0?1.15:1/1.15,x,y)};
}