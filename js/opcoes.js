
'use strict';

/* =========================================
   MEU RPG - CONFIGURAÇÕES E PERSONALIZAÇÃO
========================================= */

(function () {

  const PADRAO = {
    bg: '#000000',
    s1: '#0d120f',
    s2: '#161e19',
    line: '#24312a',
    gold: '#2fbf71',
    tx: '#e8f3ec',
    mu: '#7d9487',
    ember: '#c0463a'
  };

  const TEMAS = {
    'Clássico': {
      bg:'#14110f',s1:'#1f1a16',s2:'#2a231d',
      line:'#3d3329',gold:'#c9a24b',
      tx:'#efe6d4',mu:'#9a8c78',ember:'#b5452f'
    },
    'Floresta': {
      bg:'#000000',s1:'#0d120f',s2:'#161e19',
      line:'#24312a',gold:'#2fbf71',
      tx:'#e8f3ec',mu:'#7d9487',ember:'#c0463a'
    },
    'Arcano': {
      bg:'#101827',s1:'#17243a',s2:'#22334d',
      line:'#344b69',gold:'#5a9ce6',
      tx:'#e6efff',mu:'#91a6c4',ember:'#d65c70'
    },
    'Místico': {
      bg:'#1a1120',s1:'#302039',s2:'#422d50',
      line:'#594267',gold:'#c084e8',
      tx:'#f1e8f7',mu:'#b09ab9',ember:'#df6c86'
    },
    'Sangue': {
      bg:'#211315',s1:'#351d20',s2:'#49282c',
      line:'#63373c',gold:'#d66a64',
      tx:'#f6e8e8',mu:'#bd9696',ember:'#e18a55'
    },
    'Claro': {
      bg:'#e9e5dc',s1:'#f8f5ed',s2:'#ded8cb',
      line:'#c5bdad',gold:'#92713d',
      tx:'#28251f',mu:'#716b60',ember:'#b5452f'
    }
  };

  const CAMPOS = [
    ['bg','Fundo principal'],
    ['s1','Fundo dos painéis'],
    ['s2','Fundo dos cartões'],
    ['gold','Detalhes e botões'],
    ['tx','Textos principais'],
    ['mu','Textos secundários']
  ];

  const FONTES = {
    'Cinzel':'Medieval e imponente',
    'MedievalSharp':'Fantasia medieval',
    'Cormorant Garamond':'Elegante e clássica',
    'Alegreya':'Literária e tradicional',
    'Lora':'Leitura confortável',
    'Roboto':'Moderna e simples',
    'Nunito':'Arredondada e amigável',
    'Inter':'Moderna e limpa',
    'Sans':'Sem serifa, simples e moderna',
    'Papyrus':'Antiga, rústica e fantástica'
  };

  const nomeFonte = fonte =>
    fonte === 'Sans' ? 'Open Sans' : fonte;

  let cores = {...PADRAO};

  let fonteModo = 'unica';
  let fonteTitulo = 'Cinzel';
  let fonteTexto = 'Lora';

  let selecionada = 'gold';
  let wheelHue = 120;
  let wheelSat = 70;

  const chave = () => {
    const id = window.db?.user?.id || 'local';
    return 'meurpg.aparencia.' + id;
  };

  /* =========================================
     FONTES
  ========================================= */

  function carregarFontesGoogle() {
    if (document.getElementById('google-rpg-fonts')) return;

    const link = document.createElement('link');

    link.id = 'google-rpg-fonts';
    link.rel = 'stylesheet';

    link.href =
      'https://fonts.googleapis.com/css2?family=Alegreya:wght@400;700&family=Cinzel:wght@400;700&family=Cormorant+Garamond:wght@400;700&family=Inter:wght@400;700&family=Lora:wght@400;700&family=MedievalSharp&family=Nunito:wght@400;700&family=Roboto:wght@400;700&family=Open+Sans:wght@400;700&display=swap';

    document.head.appendChild(link);
  }

  function familiaFonte(fonte) {
    if (fonte === 'Papyrus') {
      return '"Papyrus", "Comic Sans MS", fantasy';
    }

    return '"' + nomeFonte(fonte) + '", sans-serif';
  }

  function aplicarFontes() {
    const titulo = fonteModo === 'unica'
      ? fonteTexto
      : fonteTitulo;

    document.documentElement.style.setProperty(
      '--font-title',
      familiaFonte(titulo)
    );

    document.documentElement.style.setProperty(
      '--font-body',
      familiaFonte(fonteTexto)
    );
  }

  function opcoesFontes() {
    return Object.entries(FONTES).map(([nome, descricao]) =>
      `<option value="${nome}">${nome} — ${descricao}</option>`
    ).join('');
  }

  function atualizarPreviaFontes() {
    const titulo = document.getElementById('fontPreviewTitle');
    const texto = document.getElementById('fontPreviewText');

    if (!titulo || !texto) return;

    const fTitulo = fonteModo === 'unica'
      ? fonteTexto
      : fonteTitulo;

    titulo.style.fontFamily = familiaFonte(fTitulo);
    texto.style.fontFamily = familiaFonte(fonteTexto);
  }

  function atualizarModoFontes() {
    const unica = document.getElementById('fontSingle');
    const independente = document.getElementById('fontIndependent');

    if (!unica || !independente) return;

    unica.style.display =
      fonteModo === 'unica' ? 'block' : 'none';

    independente.style.display =
      fonteModo === 'independente' ? 'block' : 'none';

    atualizarPreviaFontes();
  }

  /* =========================================
     CORES
  ========================================= */

  function aplicar() {
    Object.entries(cores).forEach(([k,v]) => {
      document.documentElement.style.setProperty('--' + k, v);
    });

    document.querySelectorAll('.btn:not(.ghost)').forEach(b => {
      b.style.color = '#03140a';
    });
  }

  function carregar() {
    try {
      const salvo = localStorage.getItem(chave());

      if (salvo) {
        const dados = JSON.parse(salvo);
        const dadosCores = dados.cores || dados;

        Object.keys(PADRAO).forEach(k => {
          if (/^#[0-9a-f]{6}$/i.test(dadosCores[k] || '')) {
            cores[k] = dadosCores[k];
          }
        });

        if (['unica','independente'].includes(dados.fonteModo)) {
          fonteModo = dados.fonteModo;
        }

        if (FONTES[dados.fonteTitulo]) {
          fonteTitulo = dados.fonteTitulo;
        }

        if (FONTES[dados.fonteTexto]) {
          fonteTexto = dados.fonteTexto;
        }
      }
    } catch (_) {}

    carregarFontesGoogle();
    aplicar();
    aplicarFontes();
  }

  function salvar() {
    try {
      localStorage.setItem(chave(), JSON.stringify({
        cores,
        fonteModo,
        fonteTitulo,
        fonteTexto
      }));

      if (typeof window.toast === 'function') {
        window.toast('Personalização salva!');
      }
    } catch (_) {
      alert('Não foi possível salvar as configurações.');
    }
  }

  function hex(h,s,l) {
    l /= 100;
    const a = s * Math.min(l,1-l) / 100;

    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(
        -1, Math.min(k-3,9-k,1)
      );

      return Math.round(255 * color)
        .toString(16).padStart(2,'0');
    };

    return '#' + f(0) + f(8) + f(4);
  }

  function atualizarControles() {
    document.querySelectorAll('[data-color]').forEach(input => {
      input.value = cores[input.dataset.color];
    });

    document.querySelectorAll('[data-color-name]').forEach(el => {
      el.textContent = cores[el.dataset.colorName];
    });

    const wheel = document.getElementById('colorWheel');

    if (wheel) {
      wheel.style.setProperty(
        '--selected-color',
        cores[selecionada]
      );
    }
  }

  function mudarCor(k,valor) {
    if (!/^#[0-9a-f]{6}$/i.test(valor)) return;

    cores[k] = valor;
    aplicar();
    atualizarControles();
  }

  /* =========================================
     ENGRENAGEM
  ========================================= */

  function criarEngrenagem() {
    if (document.getElementById('settingsGear')) return;

    const b = document.createElement('button');

    b.id = 'settingsGear';
    b.type = 'button';
    b.setAttribute('aria-label','Configurações');
    b.innerHTML = '⚙';

    b.addEventListener('click',abrir);

    document.body.appendChild(b);
  }

  /* =========================================
     MENU DE CONFIGURAÇÕES
  ========================================= */

  function abrir() {
    if (document.getElementById('settingsOverlay')) return;

    const overlay = document.createElement('div');

    overlay.id = 'settingsOverlay';
    overlay.className = 'overlay settings-overlay';

    overlay.innerHTML = `
      <div class="sheet settings-sheet">

        <div class="settings-heading">
          <div>
            <h2>Configurações</h2>
            <p class="muted">Personalize seu Meu RPG</p>
          </div>
          <button class="settings-close" data-close>✕</button>
        </div>

        <h3>Personalização</h3>
        <p class="muted">Escolha um tema pronto:</p>

        <div class="theme-grid">
          ${Object.entries(TEMAS).map(([nome,tema]) => `
            <button class="theme-option"
              data-theme="${nome}"
              style="--preview-bg:${tema.bg};
                     --preview-detail:${tema.gold};
                     --preview-panel:${tema.s1}">
              <span class="theme-preview">
                <i></i><b></b><em></em>
              </span>
              <strong>${nome}</strong>
            </button>
          `).join('')}
        </div>

        <div class="settings-divider"></div>

        <h3>Fontes</h3>
        <p class="muted">Personalize a tipografia do aplicativo.</p>

        <label>Modo de personalização</label>
        <select id="fontMode">
          <option value="unica">Uma fonte para todo o aplicativo</option>
          <option value="independente">Fontes independentes</option>
        </select>

        <div id="fontSingle">
          <label>Fonte do aplicativo inteiro</label>
          <select id="fontSingleSelect">
            ${opcoesFontes()}
          </select>
        </div>

        <div id="fontIndependent" style="display:none">
          <label>Fonte dos títulos</label>
          <select id="fontTitleSelect">
            ${opcoesFontes()}
          </select>

          <label>Fonte dos textos</label>
          <select id="fontTextSelect">
            ${opcoesFontes()}
          </select>
        </div>

        <div class="font-preview">
          <span class="muted">PRÉVIA</span>
          <h2 id="fontPreviewTitle">As Crônicas Perdidas</h2>
          <p id="fontPreviewText">
            Uma aventura começa quando os jogadores descobrem os segredos de um mundo desconhecido.
          </p>
        </div>

        <div class="settings-divider"></div>

        <h3>Roda de cores</h3>
        <p class="muted">
          Escolha uma área para personalizar e selecione sua cor.
        </p>

        <label>O que deseja mudar?</label>
        <select id="colorTarget">
          ${CAMPOS.map(([k,nome]) =>
            `<option value="${k}">${nome}</option>`
          ).join('')}
        </select>

        <div class="wheel-area">
          <div id="colorWheel" class="color-wheel"
            role="slider" aria-label="Roda de cores" tabindex="0">
            <div id="wheelMarker" class="wheel-marker"></div>
          </div>
        </div>

        <label>Luminosidade da cor</label>
        <input id="colorIntensity" type="range"
          min="15" max="85" value="50">

        <div class="color-current">
          <div id="colorSample"></div>
          <div>
            <strong>Cor selecionada</strong>
            <p id="colorValue" class="muted">#2fbf71</p>
          </div>
          <input type="color" id="exactColor"
            aria-label="Escolher cor exata">
        </div>

        <div class="settings-divider"></div>

        <h3>Cores individuais</h3>

        <div class="settings-colors">
          ${CAMPOS.map(([k,nome]) => `
            <label class="color-row">
              <span>${nome}</span>
              <input type="color" data-color="${k}">
              <code data-color-name="${k}"></code>
            </label>
          `).join('')}
        </div>

        <div class="settings-divider"></div>

        <div class="settings-actions">
          <button class="btn ghost full" data-reset>
            Restaurar padrão
          </button>
          <button class="btn full" data-save>
            Salvar alterações
          </button>
        </div>

      </div>
    `;

    document.body.appendChild(overlay);

    /* CONTROLES DE FONTES */

    const modo = overlay.querySelector('#fontMode');
    const unica = overlay.querySelector('#fontSingleSelect');
    const titulo = overlay.querySelector('#fontTitleSelect');
    const texto = overlay.querySelector('#fontTextSelect');

    modo.value = fonteModo;
    unica.value = fonteTexto;
    titulo.value = fonteTitulo;
    texto.value = fonteTexto;

    atualizarModoFontes();

    modo.addEventListener('change',() => {
      fonteModo = modo.value;
      aplicarFontes();
      atualizarModoFontes();
    });

    unica.addEventListener('change',() => {
      fonteTexto = unica.value;
      aplicarFontes();
      atualizarPreviaFontes();
    });

    titulo.addEventListener('change',() => {
      fonteTitulo = titulo.value;
      aplicarFontes();
      atualizarPreviaFontes();
    });

    texto.addEventListener('change',() => {
      fonteTexto = texto.value;
      aplicarFontes();
      atualizarPreviaFontes();
    });

    /* EVENTOS GERAIS */

    overlay.addEventListener('click',e => {

      if (e.target === overlay || e.target.closest('[data-close]')) {
        overlay.remove();
        return;
      }

      const theme = e.target.closest('[data-theme]');

      if (theme) {
        cores = {...TEMAS[theme.dataset.theme]};
        aplicar();
        atualizarControles();
        atualizarAmostra();
        return;
      }

      if (e.target.closest('[data-save]')) {
        salvar();
        return;
      }

      if (e.target.closest('[data-reset]')) {
        cores = {...PADRAO};

        fonteModo = 'unica';
        fonteTitulo = 'Cinzel';
        fonteTexto = 'Lora';

        modo.value = fonteModo;
        unica.value = fonteTexto;
        titulo.value = fonteTitulo;
        texto.value = fonteTexto;

        aplicar();
        aplicarFontes();
        atualizarModoFontes();
        atualizarControles();
        atualizarAmostra();
        return;
      }
    });

    /* CONTROLES DE CORES */

    overlay.querySelector('#colorTarget').addEventListener('change',e => {
      selecionada = e.target.value;
      atualizarControles();
      atualizarAmostra();
    });

    overlay.querySelectorAll('[data-color]').forEach(input => {
      input.addEventListener('input',() => {
        selecionada = input.dataset.color;
        overlay.querySelector('#colorTarget').value = selecionada;

        mudarCor(selecionada,input.value);
        atualizarAmostra();
      });
    });

    overlay.querySelector('#exactColor').addEventListener('input',e => {
      mudarCor(selecionada,e.target.value);
      atualizarAmostra();
    });

    /* RODA DE CORES */

    const wheel = overlay.querySelector('#colorWheel');
    const intensidade = overlay.querySelector('#colorIntensity');

    function selecionarNaRoda(e) {
      const r = wheel.getBoundingClientRect();

      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      const raio = Math.min(r.width,r.height) / 2;

      const distancia = Math.min(
        1,
        Math.sqrt(dx*dx + dy*dy) / raio
      );

      wheelHue =
        (Math.atan2(dy,dx) * 180 / Math.PI + 360) % 360;

      wheelSat = distancia * 100;

      const cor = hex(
        wheelHue,
        wheelSat,
        Number(intensidade.value)
      );

      mudarCor(selecionada,cor);

      const marker = overlay.querySelector('#wheelMarker');

      marker.style.left =
        (50 + Math.cos(wheelHue * Math.PI / 180) * distancia * 50) + '%';

      marker.style.top =
        (50 + Math.sin(wheelHue * Math.PI / 180) * distancia * 50) + '%';

      atualizarAmostra();
    }

    wheel.addEventListener('pointerdown',e => {
      wheel.setPointerCapture(e.pointerId);
      selecionarNaRoda(e);
    });

    wheel.addEventListener('pointermove',e => {
      if (e.buttons || e.pressure > 0) {
        selecionarNaRoda(e);
      }
    });

    intensidade.addEventListener('input',() => {
      const cor = hex(
        wheelHue,
        wheelSat,
        Number(intensidade.value)
      );

      mudarCor(selecionada,cor);
      atualizarAmostra();
    });

    function atualizarAmostra() {
      const amostra = overlay.querySelector('#colorSample');
      const valor = overlay.querySelector('#colorValue');
      const exata = overlay.querySelector('#exactColor');

      amostra.style.background = cores[selecionada];
      valor.textContent = cores[selecionada];
      exata.value = cores[selecionada];

      atualizarControles();
    }

    atualizarControles();
    atualizarAmostra();
    atualizarPreviaFontes();
  }

  /* =========================================
     INICIALIZAÇÃO
  ========================================= */

  carregar();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded',criarEngrenagem);
  } else {
    criarEngrenagem();
  }

  window.addEventListener('storage',e => {
    if (e.key === chave()) carregar();
  });

})();
