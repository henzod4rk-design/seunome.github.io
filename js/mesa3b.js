'use strict';
/* Mesa virtual, parte 3b/4: mapa e tokens. Carregue DEPOIS de mesa3.js */
/* mapa: link ou arquivo, largura em quadrados */
function msReadMap(file){return new Promise((ok,no)=>{
  if(!file||!file.type.startsWith('image/'))return no(new Error('Escolha um arquivo de imagem.'));
  const fr=new FileReader();fr.onerror=()=>no(new Error('Não foi possível ler a imagem.'));
  fr.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('Imagem inválida.'));
    im.onload=()=>{const s=Math.min(1,1600/Math.max(im.width,im.height)),cv=document.createElement('canvas');
      cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);ok(cv.toDataURL('image/jpeg',.8))};
    im.src=fr.result};fr.readAsDataURL(file)})}
function msMapModal(){
  const m=modal(),d=MS.d,mp=d.map||{src:'',w:30};let fsrc='';
  m.sheet.innerHTML=`<h2>Mapa</h2><label>Endereço da imagem (link direto, https://)</label><input id="mu" inputmode="url" autocapitalize="off" value="${mp.src&&!mp.src.startsWith('data:')?esc(mp.src):''}">
  <label>ou envie um arquivo de imagem</label><input type="file" id="mf" accept="image/*"><label>Largura do mapa em quadrados</label><input id="mw" type="number" inputmode="numeric" min="1" max="200" value="${mp.w}">
  <div class="row"><button class="btn danger" id="mr">Remover mapa</button><button class="btn" id="ma">Aplicar</button></div>`;
  $('#mf',m.sheet).onchange=async e=>{try{fsrc=await msReadMap(e.target.files[0]);toast('Imagem carregada. Toque em Aplicar.')}catch(err){toast(err.message)}};
  $('#mr',m.sheet).onclick=()=>{if(d.map&&confirm('Remover o mapa? Os desenhos e tokens continuam.')){d.map=null;save();m.close();msDirty()}};
  $('#ma',m.sheet).onclick=()=>{
    const src=fsrc||$('#mu',m.sheet).value.trim(),w=parseInt($('#mw',m.sheet).value);
    if(!src)return toast('Informe um link ou escolha um arquivo.');
    if(!/^(https?:\/\/|data:image\/)/i.test(src))return toast('O endereço precisa começar com https://');
    if(!(w>=1&&w<=200))return toast('Largura de 1 a 200 quadrados.');
    d.map={src,w};save();m.close();msDirty()};
}

/* token: ficha, NPC/criatura ou personalizado */
function msTokModal(){
  const c=MS.c,m=modal(),all=can(c,'chars'),np=can(c,'npcs');
  const S=sheets(c).filter(s=>all||s.uid===db.user.id).map(s=>['s'+s.id,s.name]),N=(c.npcs||[]).filter(n=>np||n.visible).map(n=>['n'+n.id,n.name]);
  m.sheet.innerHTML=`<h2>Novo token</h2><label>Personagem</label><select id="tk"><option value="">Personalizado</option>${[...S,...N].map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select>
  <label>Nome</label><input id="tn" maxlength="30"><label>Tamanho em quadrados</label><select id="tz"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select>
  <p class="muted">A cor é a escolhida na barra de cima. O token aparece no centro da tela.</p><div class="row"><button class="btn ghost" id="tx">Cancelar</button><button class="btn" id="ta">Adicionar</button></div>`;
  $('#tk',m.sheet).onchange=e=>{const x=[...S,...N].find(y=>y[0]===e.target.value);if(x)$('#tn',m.sheet).value=x[1]};
  $('#tx',m.sheet).onclick=m.close;
  $('#ta',m.sheet).onclick=()=>{
    const n=$('#tn',m.sheet).value.trim();if(!n)return toast('Informe o nome.');
    const[x,y]=msS2W(MS.cv.clientWidth/2,MS.cv.clientHeight/2),[px,py]=msSnapCell(x,y);
    msPush();MS.d.objs.push({id:uid(),t:'tok',x:px,y:py,name:n,col:MS.col,ref:$('#tk',m.sheet).value||'',sz:+$('#tz',m.sheet).value});
    save();m.close();msDirty()};
}