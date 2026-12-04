'use strict';
/* Etapa 3b: criador de magias por pontos. Carregue DEPOIS de catalogo.js e magias.js */
document.head.insertAdjacentHTML('beforeend','<style>.ck{display:flex;align-items:center;gap:.6rem;padding:.55rem 0;border-bottom:1px solid var(--line);font-size:.92rem}.ck[hidden]{display:none}.ck span{flex:1}.ck input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0}.pp{color:var(--gold)}.pn{color:#e57b66}details{border-top:1px solid var(--line)}summary{padding:.75rem 0;font-weight:700}.nt{display:inline-flex;align-items:center;gap:.4rem;background:var(--s2);border:1px solid var(--line);border-radius:99px;padding:.4rem .8rem;margin:.2rem .3rem .2rem 0;font-size:.9rem}.nt input{width:18px;height:18px;min-height:0;margin:0}.hud{position:sticky;top:0;z-index:2;background:var(--s1);margin:0 -1rem;padding:.5rem 1rem;border-bottom:1px solid var(--gold)}</style>');
const DICE=/^Cada 1d(\d+)$/;

function criador(){
  const m=modal(),sel={},nat=new Set(),PT={},NM={};
  const row=(side,ci,ii,n,p)=>{const id=side+ci+'.'+ii;PT[id]=p;NM[id]=n;
    const v=`<span>${esc(n)}</span><b class="${p>0?'pp':p<0?'pn':''}">${p>0?'+'+p:p}</b>`,d=` data-n="${esc(n.toLowerCase())}"`;
    return side==='pos'&&DICE.test(n)
      ?`<label class="ck"${d}>${v}<input type="number" min="0" max="10" value="0" data-k="${id}" style="width:64px;min-height:40px;margin:0"></label>`
      :`<label class="ck"${d}><input type="checkbox" data-k="${id}">${v}</label>`};
  const grp=side=>CAT[side].map(([cn,l],ci)=>`<details><summary>${esc(cn)}</summary>${l.map(([n,p],ii)=>row(side,ci,ii,n,p)).join('')}</details>`).join('');
  const calc=()=>{let pos=0,neg=0,cnt=0;
    for(const id in sel){const p=PT[id]*sel[id];if(id[0]==='p'){pos+=p;cnt+=sel[id]}else neg+=p}
    const mult=nat.size||1;return{saldo:pos*mult+neg,mana:cnt*mult,mult}};
  const hud=()=>{const c=calc();$('#hud',m.sheet).innerHTML=`<b style="color:${c.saldo===0?'var(--gold)':'#e57b66'}">Saldo: ${c.saldo}</b> (precisa ser 0) &nbsp; Mana: <b>${c.mana}</b> &nbsp; Naturezas: ${nat.size} (×${c.mult})`};
  const dice=()=>{const o={};for(const id in sel){const k=id[0]==='p'&&NM[id].match(DICE);if(k)o[k[1]]=sel[id]}
    return Object.keys(o).map(Number).sort((a,b)=>a-b).map(f=>o[f]+'d'+f).join('+')};
  m.sheet.innerHTML=`<div class="hud" id="hud"></div><h2 style="margin-top:.8rem">Nova magia por pontos</h2>
  <label>Nome</label><input id="cn" maxlength="50">
  <h3>Naturezas (1 a 5)</h3>${CAT.nat.map(([g,l])=>`<div class="muted">${g}</div>`+l.map(n=>`<label class="nt"><input type="checkbox" data-nat="${esc(n)}">${esc(n)}</label>`).join('')).join('')}
  <h3>Buscar característica</h3><input id="cq" placeholder="Ex.: alcance, queimadura">
  <h3>Vantagens (gastam pontos)</h3>${grp('pos')}
  <h3>Desvantagens (devolvem pontos)</h3>${grp('neg')}
  <label style="display:block;margin-top:1rem">Descrição própria (opcional)</label><textarea id="cd"></textarea>
  <div class="row"><button class="btn ghost" id="cx">Cancelar</button><button class="btn" id="cs">Salvar magia</button></div>`;
  m.sheet.oninput=e=>{const t=e.target,d=t.dataset;
    if(d.k){const q=t.type==='checkbox'?(t.checked?1:0):Math.max(0,Math.min(10,parseInt(t.value)||0));if(q)sel[d.k]=q;else delete sel[d.k]}
    else if(d.nat){if(t.checked){if(nat.size>=5){t.checked=false;return toast('Máximo de 5 naturezas.')}nat.add(d.nat)}else nat.delete(d.nat)}
    else if(t.id==='cq'){const q=t.value.trim().toLowerCase();
      m.sheet.querySelectorAll('.ck').forEach(l=>l.hidden=!!q&&!l.dataset.n.includes(q));
      m.sheet.querySelectorAll('details').forEach(x=>x.open=!!q)}
    hud()};
  $('#cx',m.sheet).onclick=m.close;
  $('#cs',m.sheet).onclick=()=>{
    const name=$('#cn',m.sheet).value.trim(),c=calc();
    if(name.length<2)return toast('Informe o nome da magia.');
    if(!nat.size)return toast('Escolha pelo menos 1 natureza.');
    if(c.saldo!==0)return toast('O saldo precisa ser 0 (agora: '+c.saldo+').');
    const L=k=>Object.keys(sel).filter(id=>id[0]===k).map(id=>{const t=PT[id]*sel[id];return NM[id]+(sel[id]>1?' x'+sel[id]:'')+' ('+(t>0?'+':'')+t+')'});
    const own=$('#cd',m.sheet).value.trim();
    spells().push({id:uid(),name,type:'magia',cost:c.mana+' mana',formula:dice(),
      desc:'Naturezas: '+[...nat].join(', ')+'.\nVantagens: '+(L('p').join('; ')||'nenhuma')+'.\nDesvantagens: '+(L('n').join('; ')||'nenhuma')+'.'+(own?'\n\n'+own:''),
      sys:{nat:[...nat],sel,mana:c.mana}});
    save();m.close();renderAll();toast('Magia criada.');
  };
  hud();
}

M[1].screens.magias=()=>'<h2>Magias e habilidades</h2><button class="btn full" id="spn">+ Criar magia por pontos</button><button class="btn ghost full" id="sph" style="margin-top:.6rem">+ Habilidade ou magia livre</button><input id="spq" placeholder="Buscar" style="margin-top:.8rem"><div id="splist"></div>';
M[1].bind.magias=()=>{$('#spn').onclick=criador;$('#sph').onclick=()=>spForm(null);$('#spq').oninput=e=>spList(e.target.value);spList('')};
renderAll();