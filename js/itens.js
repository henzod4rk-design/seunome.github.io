'use strict';
/* Etapa 5a: itens e equipamentos. Carregue DEPOIS de painel.js */
document.head.insertAdjacentHTML('beforeend','<style>.ig{position:relative;width:100%;max-width:300px;aspect-ratio:1;margin:.6rem auto;border:1px solid var(--line);background-color:var(--s2);background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:calc(100%/6) calc(100%/6)}.ii{position:absolute;left:0;top:0;border:2px solid var(--gold);background:#0a1a10cc}.im{position:absolute;inset:0;overflow:hidden}.im img{width:100%;height:100%;display:block}.ih{position:absolute;right:0;bottom:0;width:30px;height:30px;background:var(--gold);border-radius:10px 0 0 0;touch-action:none}.th{width:56px;height:56px;flex:none;background:var(--s2);border-radius:8px;overflow:hidden}.th img{width:100%;height:100%;object-fit:contain}</style>');
const CATS={arma:'Arma',armadura:'Armadura',cons:'Consumível',outro:'Outro'};
const IG=6;
const itemImg=d=>d.url?`<img src="${esc(d.url)}" style="object-fit:${d.fit==='cover'?'cover':'contain'}" alt="" onerror="this.style.display='none'">`:'';
const shape=(d,edit)=>`<div class="ig" id="ig"><div class="ii" id="ii" style="width:${d.w/IG*100}%;height:${d.h/IG*100}%"><div class="im">${itemImg(d)}</div>${edit?'<div class="ih" id="ih"></div>':''}</div></div>`;
const dano=d=>d.cat==='arma'&&(d.min!==''||d.max!=='')?`<span class="chip">Dano ${d.min===''?'?':d.min} a ${d.max===''?'?':d.max}</span>`:'';

function readPng(file,max=256){return new Promise((ok,no)=>{
  if(!file||!file.type.startsWith('image/'))return no(new Error('Escolha um arquivo de imagem.'));
  const fr=new FileReader();fr.onerror=()=>no(new Error('Não foi possível ler a imagem.'));
  fr.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('Imagem inválida.'));
    im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');
      cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);ok(cv.toDataURL('image/png'))};
    im.src=fr.result};
  fr.readAsDataURL(file)})}

const oldOpen2=openCampaign;
openCampaign=function(id){
  oldOpen2(id);
  const ov=[...document.querySelectorAll('.overlay')].pop(),c=db.campaigns.find(x=>x.id===id);
  if(!ov||!c)return;
  ov.addEventListener('click',e=>{
    const b=e.target.closest('.tile[data-act="soon"]');
    if(b&&b.textContent.trim()==='Itens'){e.stopPropagation();itList(c)}
  },true);
};

function itList(c){
  const m=modal(),mng=can(c,'items'),L=()=>c.items||(c.items=[]);
  const draw=()=>{m.sheet.innerHTML=`<h2>Itens e equipamentos</h2><p class="muted">${esc(c.name)}</p>`+
    (mng?'<button class="btn full" id="in">+ Novo item</button>':'')+
    (L().length?L().map(d=>`<button class="tile" style="width:100%;text-align:left;margin-top:.5rem;display:flex;gap:.8rem;align-items:center;padding:.5rem" data-i="${d.id}"><div class="th">${itemImg(d)}</div><div><b>${esc(d.name)}</b><br><span class="chip gold">${CATS[d.cat]}</span><span class="chip">${d.w}×${d.h}</span>${dano(d)}</div></button>`).join(''):'<div class="empty">Nenhum item ainda.</div>')};
  m.sheet.onclick=e=>{if(e.target.closest('#in'))return itForm(c,null,draw);const b=e.target.closest('[data-i]');if(b)itView(c,b.dataset.i,draw)};
  draw();
}

function itView(c,id,refresh){
  const d=(c.items||[]).find(x=>x.id===id),mng=can(c,'items');if(!d)return;
  const m=modal();
  m.sheet.innerHTML=`<h2>${esc(d.name)}</h2><span class="chip gold">${CATS[d.cat]}</span><span class="chip">${d.w}×${d.h}</span>${dano(d)}${shape(d,false)}
  <p class="muted" style="white-space:pre-wrap">${esc(d.desc||'Sem descrição.')}</p>
  ${mng?'<div class="row"><button class="btn ghost" id="ie">Editar</button><button class="btn danger" id="ix">Excluir</button></div>':''}`;
  if(!mng)return;
  $('#ie',m.sheet).onclick=()=>{m.close();itForm(c,d,refresh)};
  $('#ix',m.sheet).onclick=()=>{if(confirm('Excluir “'+d.name+'”? Isso não pode ser desfeito.')){c.items=c.items.filter(x=>x.id!==d.id);save();m.close();refresh();toast('Excluído.')}};
}

function itForm(c,n,refresh){
  const m=modal(),d=n?clone(n):{id:uid(),name:'',cat:'arma',w:1,h:1,url:'',fit:'contain',min:'',max:'',desc:''};
  const sel=(id,o,v)=>`<select id="${id}">${o.map(([k,t])=>`<option value="${k}" ${v===k?'selected':''}>${t}</option>`).join('')}</select>`;
  m.sheet.innerHTML=`<h2>${n?'Editar':'Novo'} item</h2>${shape(d,true)}
  <p class="muted">Arraste o canto verde para mudar o tamanho (máximo ${IG}×${IG}).</p>
  <div class="row"><div><label>Largura</label><input id="iw" type="number" min="1" max="${IG}" inputmode="numeric" value="${d.w}"></div><div><label>Altura</label><input id="ih2" type="number" min="1" max="${IG}" inputmode="numeric" value="${d.h}"></div></div>
  <label>Nome</label><input id="in2" maxlength="50" value="${esc(d.name)}">
  <label>Categoria</label>${sel('ic',Object.entries(CATS),d.cat)}
  <label>Endereço da imagem (link direto, https://)</label><input id="iu" inputmode="url" autocapitalize="off" placeholder="https://exemplo.com/espada.png" value="${d.url.startsWith('data:')?'':esc(d.url)}">
  <label>ou envie um arquivo de imagem (PNG mantém o fundo transparente)</label><input type="file" id="ifl" accept="image/*">
  <label>Encaixe da imagem</label>${sel('ift',[['contain','Ajustar sem cortar'],['cover','Preencher a área']],d.fit)}
  <div id="iwp" ${d.cat==='arma'?'':'hidden'}><div class="row"><div><label>Dano mínimo</label><input id="imn" type="number" inputmode="numeric" value="${d.min}"></div><div><label>Dano máximo</label><input id="imx" type="number" inputmode="numeric" value="${d.max}"></div></div></div>
  <label>Descrição e efeitos</label><textarea id="idc">${esc(d.desc)}</textarea>
  <div class="row"><button class="btn ghost" id="ixc">Cancelar</button><button class="btn" id="isv">Salvar item</button></div>`;
  const g=i=>$('#'+i,m.sheet);
  const setSize=(w,h)=>{d.w=w;d.h=h;g('ii').style.width=w/IG*100+'%';g('ii').style.height=h/IG*100+'%';g('iw').value=w;g('ih2').value=h};
  const img=()=>{g('ii').firstChild.innerHTML=itemImg(d)};
  const cl=v=>Math.max(1,Math.min(IG,parseInt(v)||1));
  const hd=g('ih');let dr=false;
  hd.onpointerdown=e=>{dr=true;hd.setPointerCapture(e.pointerId)};
  hd.onpointermove=e=>{if(!dr)return;const r=g('ig').getBoundingClientRect(),cs=r.width/IG;setSize(cl(Math.ceil((e.clientX-r.left)/cs)),cl(Math.ceil((e.clientY-r.top)/cs)))};
  hd.onpointerup=hd.onpointercancel=()=>dr=false;
  g('iw').onchange=g('ih2').onchange=()=>setSize(cl(g('iw').value),cl(g('ih2').value));
  g('iu').oninput=e=>{d.url=e.target.value.trim();img()};
  g('ift').onchange=e=>{d.fit=e.target.value;img()};
  g('ic').onchange=e=>{g('iwp').hidden=e.target.value!=='arma'};
  g('ifl').onchange=async e=>{try{d.url=await readPng(e.target.files[0]);g('iu').value='';img()}catch(err){toast(err.message)}};
  g('ixc').onclick=m.close;
  g('isv').onclick=async()=>{
    const name=g('in2').value.trim(),cat=g('ic').value,num=v=>v===''?'':parseFloat(v);
    const mn=num(g('imn').value),mx=num(g('imx').value);
    if(name.length<2)return toast('Informe o nome do item.');
    if(cat==='arma'&&mn!==''&&mx!==''&&mn>mx)return toast('O dano mínimo não pode passar do máximo.');
    if(d.url&&!/^(https?:\/\/|data:image\/)/i.test(d.url))return toast('O endereço precisa começar com https://');
    if(d.url&&!d.url.startsWith('data:')){
      const ok=await new Promise(r=>{const t=new Image();t.onload=()=>r(true);t.onerror=()=>r(false);setTimeout(()=>r(false),8000);t.src=d.url});
      if(!ok&&!confirm('A imagem não carregou (sem internet ou link inválido). Salvar mesmo assim?'))return}
    Object.assign(d,{name,cat,min:mn,max:mx,desc:g('idc').value.trim()});
    const l=c.items||(c.items=[]),i=l.findIndex(x=>x.id===d.id);if(i<0)l.push(d);else l[i]=d;
    save();m.close();refresh();toast('Item salvo.');
  };
}