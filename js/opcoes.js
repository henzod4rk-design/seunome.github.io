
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
      bg: '#14110f', s1: '#1f1a16', s2: '#2a231d',
      line: '#3d3329', gold: '#c9a24b',
      tx: '#efe6d4', mu: '#9a8c78', ember: '#b5452f'
    },
    'Floresta': {
      bg: '#000000', s1: '#0d120f', s2: '#161e19',
      line: '#24312a', gold: '#2fbf71',
      tx: '#e8f3ec', mu: '#7d9487', ember: '#c0463a'
    },
    'Arcano': {
      bg: '#101827', s1: '#17243a', s2: '#22334d',
      line: '#344b69', gold: '#5a9ce6',
      tx: '#e6efff', mu: '#91a6c4', ember: '#d65c70'
    },
    'Místico': {
      bg: '#1a1120', s1: '#302039', s2: '#422d50',
      line: '#594267', gold: '#c084e8',
      tx: '#f1e8f7', mu: '#b09ab9', ember: '#df6c86'
    },
    'Sangue': {
      bg: '#211315', s1: '#351d20', s2: '#49282c',
      line: '#63373c', gold: '#d66a64',
      tx: '#f6e8e8', mu: '#bd9696', ember: '#e18a55'
    },
    'Claro': {
      bg: '#e9e5dc', s1: '#f8f5ed', s2: '#ded8cb',
      line: '#c5bdad', gold: '#92713d',
      tx: '#28251f', mu: '#716b60', ember: '#b5452f'
    }
  };

  const CAMPOS = [
    ['bg', 'Fundo principal'],
    ['s1', 'Fundo dos painéis'],
    ['s2', 'Fundo dos cartões'],
    ['gold', 'Detalhes e botões'],
    ['tx', 'Textos principais'],
    ['mu', 'Textos secundários']
  ];

  let cores = { ...PADRAO };
  let selecionada = 'gold';
  let alterado = false;

  const chave = () => {
    const id = window.db?.user?.id || 'local';
    return 'meurpg.aparencia.' + id;
  };

  function aplicar() {
    const root = document.documentElement;

    Object.entries(cores).forEach(([k, v]) => {
      root.style.setProperty('--' + k, v);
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

        Object.keys(PADRAO).forEach(k => {
          if (/^#[0-9a-f]{6}$/i.test(dados[k] || '')) {
            cores[k] = dados[k];
          }
        });
      }
    } catch (_) {}

    aplicar();
  }

  function salvar() {
    try {
      localStorage.setItem(chave(), JSON.stringify(cores));
      alterado = false;

      if (typeof window.toast === 'function') {
        window.toast('Aparência salva!');
      }
    } catch (_) {
      alert('Não foi possível salvar as configurações.');
    }
  }

  function hex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;

    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };

    return '#' + f(0) + f(8) + f(4);
  }

  function atualizarControles() {
    document.querySelectorAll('[data-color]').forEach(input => {
      const k = input.dataset.color;
      input.value = cores[k];
    });

    document.querySelectorAll('[data-color-name]').forEach(el => {
      const k = el.dataset.colorName;
      el.textContent = cores[k];
    });

    const wheel = document.getElementById('colorWheel');
    if (wheel) {
      wheel.style.setProperty('--selected-color', cores[selecionada]);
    }
  }

  function mudarCor(k, valor) {
    if (!/^#[0-9a-f]{6}$/i.test(valor)) return;

    cores[k] = valor;
    alterado = true;
    aplicar();
    atualizarControles();
  }

  function criarEngrenagem() {
    if (document.getElementById('settingsGear')) return;

    const b = document.createElement('button');
    b.id = 'settingsGear';
    b.type = 'button';
    b.setAttribute('aria-label', 'Configurações');
    b.innerHTML = '⚙';
    b.addEventListener('click', abrir);

    document.body.appendChild(b);
  }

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
          ${Object.entries(TEMAS).map(([nome, tema]) => `
            <button class="theme-option"
              data-theme="${nome}"
              style="--preview-bg:${tema.bg};--preview-detail:${tema.gold};--preview-panel:${tema.s1}">
              <span class="theme-preview">
                <i></i><b></b><em></em>
              </span>
              <strong>${nome}</strong>
            </button>
          `).join('')}
        </div>

        <div class="settings-divider"></div>

        <h3>Roda de cores</h3>
        <p class="muted">
          Escolha uma área para personalizar e selecione sua cor.
        </p>

        <label>O que deseja mudar?</label>
        <select id="colorTarget">
          ${CAMPOS.map(([k, nome]) => `
            <option value="${k}">${nome}</option>
          `).join('')}
        </select>

        <div class="wheel-area">
          <div id="colorWheel" class="color-wheel"
            role="slider"
            aria-label="Roda de cores"
            tabindex="0">
            <div id="wheelMarker" class="wheel-marker"></div>
          </div>
        </div>

        <label>Intensidade da cor</label>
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
          ${CAMPOS.map(([k, nome]) => `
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

    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.closest('[data-close]')) {
        overlay.remove();
        return;
      }

      const theme = e.target.closest('[data-theme]');
      if (theme) {
        cores = { ...TEMAS[theme.dataset.theme] };
        alterado = true;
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
        cores = { ...PADRAO };
        aplicar();
        atualizarControles();
        atualizarAmostra();
        alterado = true;
        return;
      }
    });

    overlay.querySelector('#colorTarget').addEventListener('change', e => {
      selecionada = e.target.value;
      atualizarControles();
      atualizarAmostra();
    });

    overlay.querySelectorAll('[data-color]').forEach(input => {
      input.addEventListener('input', () => {
        selecionada = input.dataset.color;
        overlay.querySelector('#colorTarget').value = selecionada;
        mudarCor(selecionada, input.value);
        atualizarAmostra();
      });
    });

    overlay.querySelector('#exactColor').addEventListener('input', e => {
      mudarCor(selecionada, e.target.value);
      atualizarAmostra();
    });

    const wheel = overlay.querySelector('#colorWheel');
    const intensidade = overlay.querySelector('#colorIntensity');

    function selecionarNaRoda(e) {
      const r = wheel.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const raio = Math.min(r.width, r.height) / 2;

      const distancia = Math.min(1, Math.sqrt(dx * dx + dy * dy) / raio);
      const hue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;

      const cor = hex(hue, distancia * 100, Number(intensidade.value));

      mudarCor(selecionada, cor);

      const marker = overlay.querySelector('#wheelMarker');
      marker.style.left = (50 + Math.cos(hue * Math.PI / 180) * distancia * 50) + '%';
      marker.style.top = (50 + Math.sin(hue * Math.PI / 180) * distancia * 50) + '%';

      atualizarAmostra();
    }

    wheel.addEventListener('pointerdown', e => {
      wheel.setPointerCapture(e.pointerId);
      selecionarNaRoda(e);
    });

    wheel.addEventListener('pointermove', e => {
      if (e.buttons || e.pressure > 0) selecionarNaRoda(e);
    });

    intensidade.addEventListener('input', () => {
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
  }

  carregar();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', criarEngrenagem);
  } else {
    criarEngrenagem();
  }

  window.addEventListener('storage', e => {
    if (e.key === chave()) carregar();
  });

})();
