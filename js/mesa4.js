'use strict';
/* Mesa virtual, parte 4/4: botão "Entrar na Mesa" no painel da campanha. Carregue DEPOIS de mesa3b.js */
const oldOpenMesa=openCampaign;
openCampaign=function(id){
  oldOpenMesa(id);
  const ov=[...document.querySelectorAll('.overlay')].pop(),c=db.campaigns.find(x=>x.id===id),sh=ov&&$('.sheet',ov);
  if(!c||!sh)return;
  /* o painel se redesenha ao mudar participantes, então o botão é recolocado sempre que sumir */
  const ins=()=>{if(!$('#entrarMesa',sh))sh.insertAdjacentHTML('afterbegin','<button class="btn full" id="entrarMesa" style="min-height:64px;font-size:1.15rem;margin-bottom:.9rem">Entrar na Mesa</button>')};
  ins();new MutationObserver(ins).observe(sh,{childList:true});
  ov.addEventListener('click',e=>{if(e.target.closest('#entrarMesa')){e.stopPropagation();ov.remove();msOpen(c)}},true);
};