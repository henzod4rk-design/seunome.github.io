'use strict';
/* Nuvem, parte 6: névoa, cenas e avisos na nuvem. Carregue DEPOIS de nuvem5.js */
CL_COL.scene='scenes';CL_COL.aviso='avisos';
const clKeys6=clKeys,clApply6=clApply,clRemove6=clRemove;
clKeys=function(c){
  const o=clKeys6(c),F=(kind,access)=>({kind,owner:'',vis:false,access:access||[]});
  if(c.mesa&&c.mesa.fog&&o.mesa){const x=JSON.parse(o.mesa.j);delete x.fog;o.mesa.j=JSON.stringify(x);o.mesafog={j:JSON.stringify(c.mesa.fog),f:F('state')}}   // névoa em documento próprio (só o mestre grava)
  (c.scenes||[]).forEach(s=>{o['scene~'+s.id]={j:JSON.stringify(s),f:F('scene')}});                                                                    // cenas: só o mestre lê
  (c.avisos||[]).forEach(a=>{o['aviso~'+a.id]={j:JSON.stringify(a),f:F('aviso',c.members.filter(m=>m.uid&&(a.to||[]).includes(m.id)).map(m=>m.uid))}});  // avisos: só quem foi escolhido lê
  return o};
clApply=function(c,k,v){k==='mesafog'?msData(c).fog=v:clApply6(c,k,v)};
clRemove=function(c,k){k==='mesafog'?msData(c).fog=null:clRemove6(c,k)};
if(typeof expMake==='function'){const e6=expMake;expMake=function(c,pl){const o=e6(c,pl);if(pl){delete o.campaign.scenes;delete o.campaign.avisos}return o}}
