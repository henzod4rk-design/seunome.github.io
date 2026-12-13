'use strict';
/* Opções: engrenagem com personalização de cores, fontes e tamanho do texto. Carregue DEPOIS de app.js */
const OPC_KEY='meurpg.tema';
const OPC_PRE={
  esmeralda:{n:'Esmeralda',bg:'#000000',s1:'#0d120f',s2:'#161e19',acc:'#2fbf71',tx:'#e8f3ec'},
  rubi:{n:'Rubi',bg:'#0c0707',s1:'#160d0e',s2:'#221415',acc:'#e0525e',tx:'#f3e8e8'},
  safira:{n:'Safira',bg:'#05080d',s1:'#0b121b',s2:'#131d2b',acc:'#4da3ff',tx:'#e8f0f8'},
  ametista:{n:'Ametista',bg:'#08060d',s1:'#120d1b',s2:'#1c1530',acc:'#b07cff',tx:'#f0e8f8'},
  ambar:{n:'Âmbar',bg:'#0e0a05',s1:'#1a130b',s2:'#261c10',acc:'#d9a441',tx:'#f3ead8'},
  claro:{n:'Pergaminho',bg:'#f4efe4',s1:'#fffaf0',s2:'#ece3d0',acc:'#2e7d4f',tx:'#1c1a16'}};
const OPC_HF={georgia:['Clássica (Georgia)','Georgia,serif'],cinzel:['Cinzel (romana)',"'Cinzel',Georgia,serif"],medieval:['MedievalSharp',"'MedievalSharp',Georgia,serif"],sans:['Sem serifa','system-ui,sans-serif'],mono:['Monoespaçada','ui-monospace,monospace']};
const OPC_BF={sans:['Sem serifa (padrão)','system-ui,sans-serif'],georgia:['Clássica (Georgia)','Georgia,serif'],lora:['Lora',"'Lora',Georgia,serif"],mono:['Monoespaçada','ui-monospace,monospace']};
const OPC_DEF={...OPC_PRE.esmeralda,hf:'georgia',bf:'sans',size:100};
let opcT=(()=>{try{return{...OPC_DEF,...JSON.parse(localStorage.getItem(OPC_KEY))}}catch(e){return{...OPC_DEF}}})();
const opcSave=()=>{try{localStorage.setItem(OPC_KEY,JSON.stringify(opcT))}catch(e){}};
const opcMix=(a,b,t)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const opcLum=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return(.299*r+.587*g+.114*b)/255};
function opcFonts(){
  if(document.getElementById('opcf'))return;
  document.head.insertAdjacentHTML('beforeend','<link id="opcf" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Lora&family=MedievalSharp&display=swap">')}
function opcApply(){
  const t=opcT,r=document.documentElement.style,px=(16*t.size/100)+'px';
  r.setProperty('--bg',t.bg);r.setProperty('--s1',t.s1);r.setProperty('--s2',t.s2);r.setProperty('--gold',t.acc);r.setProperty('--tx',t.tx);
  r.setProperty('--line',opcMix(t.s2,t.tx,.14));r.setProperty('--mu',opcMix(t.tx,t.bg,.45));
  r.setProperty('--onacc',opcLum(t.acc)>.55?'#06100a':'#ffffff');
  r.setProperty('--hf',OPC_HF[t.hf][1]);r.setProperty('--bf',OPC_BF[t.bf][1]);
  r.fontSize=px;document.body.style.fontSize=px;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t.bg;
  if(t.hf==='cinzel'||t.hf==='medieval'||t.bf==='lora')opcFonts()}

document.head.insertAdjacentHTML('beforeend','<style>html,body,button,input,select,textarea{font-family:var(--bf)}h1,h2,h3,.mi b,.result .big{font-family:var(--hf)!important}.btn:not(.ghost):not(.danger),.toast,.mt button.on{color:var(--onacc,#03140a)!important}#opb{position:fixed;top:calc(8px + env(safe-area-inset-top));right:10px;z-index:6;width:42px;height:42px;min-height:0;border-radius:50%;background:var(--s1);border:1px solid var(--gold);color:var(--gold);display:flex;align-items:center;justify-content:center;padding:0}#opb svg{width:22px;height:22px;fill:currentColor}.opc-sw{height:44px;padding:2px}</style>');
document.body.insertAdjacentHTML('beforeend','<button id="opb" aria-label="Opções"><svg viewBox="0 0 24 24"><path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/></svg></button>');
$('#opb').onclick=()=>opcMenu();

function opcMenu(){
  const m=modal(),t=opcT;
  const sw=(k,l)=>`<label>${l}</label><input type="color" class="opc-sw" data-k="${k}" value="${t[k]}">`;
  const sel=(k,o)=>`<select data-f="${k}">${Object.entries(o).map(([v,x])=>`<option value="${v}" ${t[k]===v?'selected':''}>${x[0]}</option>`).join('')}</select>`;
  m.sheet.innerHTML=`<h2>Personalização</h2><p class="muted">Cores, fontes e tamanho do texto. Fica salvo neste aparelho.</p>
  <h3>Temas prontos</h3><div>${Object.entries(OPC_PRE).map(([k,p])=>`<button class="chip gold" style="font:inherit;color:var(--gold);min-height:40px" data-p="${k}">${p.n}</button>`).join('')}</div>
  <h3>Cores</h3>${sw('acc','Destaque (botões e títulos)')}${sw('bg','Fundo')}${sw('s1','Barras e cartões')}${sw('s2','Campos e blocos')}${sw('tx','Texto')}
  <h3>Fontes</h3><label>Títulos</label>${sel('hf',OPC_HF)}<label>Texto</label>${sel('bf',OPC_BF)}
  <label>Tamanho do texto: <b id="opz">${t.size}%</b></label><input type="range" min="85" max="140" step="5" value="${t.size}" data-z="1" style="padding:0">
  <p class="muted">As fontes Cinzel, MedievalSharp e Lora precisam de internet na primeira vez.</p>
  <div class="row" style="margin-top:1rem"><button class="btn danger" id="opr">Restaurar padrão</button><button class="btn" id="opx">Fechar</button></div>`;
  m.sheet.oninput=e=>{const d=e.target.dataset;
    if(d.k)opcT[d.k]=e.target.value;else if(d.f)opcT[d.f]=e.target.value;
    else if(d.z){opcT.size=+e.target.value;$('#opz',m.sheet).textContent=opcT.size+'%'}else return;
    opcApply();opcSave()};
  m.sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.p){const p=OPC_PRE[b.dataset.p];Object.assign(opcT,{bg:p.bg,s1:p.s1,s2:p.s2,acc:p.acc,tx:p.tx});opcApply();opcSave();m.close();opcMenu()}
    else if(b.id==='opr'){if(confirm('Voltar às cores e fontes padrão?')){opcT={...OPC_DEF};opcApply();opcSave();m.close();opcMenu()}}
    else if(b.id==='opx')m.close()};
}
opcApply();
