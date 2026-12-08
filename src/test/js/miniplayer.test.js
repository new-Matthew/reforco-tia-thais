'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  normalizarBusca,
  extrairVideoId,
  resolverEntradaTocar,
  montarOpcoesBusca,
  montarOpcoesVideo,
  mensagemErroYoutube,
  permiteAvancarErro,
  iniciarMiniplayer,
  ESTADOS_PLAYER,
  PLAYER_VARS_BASE,
} = require('../../main/resources/static/miniplayer.js');

const RAIZ_ESTATICA = path.resolve(__dirname, '../../main/resources/static');
const IDS = [
  'miniplayer',
  'miniplayer-chip',
  'miniplayer-painel',
  'miniplayer-minimizar',
  'miniplayer-busca-form',
  'miniplayer-busca',
  'miniplayer-link-form',
  'miniplayer-link',
  'miniplayer-play',
  'miniplayer-proxima',
  'miniplayer-mudo',
  'miniplayer-volume',
  'miniplayer-status',
];

class ListaClassesFalsa {
  constructor() {
    this.valores = new Set();
  }

  add(...nomes) {
    for (const nome of nomes) {
      this.valores.add(nome);
    }
  }

  remove(...nomes) {
    for (const nome of nomes) {
      this.valores.delete(nome);
    }
  }

  contains(nome) {
    return this.valores.has(nome);
  }
}

class ElementoFalso {
  constructor(id = null, tag = 'div') {
    this.id = id;
    this.tagName = tag;
    this.hidden = false;
    this.value = '';
    this.textContent = '';
    this.dataset = {};
    this.atributos = {};
    this.ouvintes = {};
    this.filhos = [];
    this.classList = new ListaClassesFalsa();
    this.style = {};
    this.focado = false;
  }

  addEventListener(tipo, ouvinte) {
    (this.ouvintes[tipo] ||= []).push(ouvinte);
  }

  disparar(tipo, evento = {}) {
    const completo = {
      preventDefault() {
        completo.padraoPrevenido = true;
      },
      stopPropagation() {
        completo.propagacaoParada = true;
      },
      ...evento,
    };
    for (const ouvinte of this.ouvintes[tipo] ?? []) {
      ouvinte(completo);
    }
    return completo;
  }

  setAttribute(nome, valor) {
    this.atributos[nome] = String(valor);
    if (nome === 'hidden') {
      this.hidden = valor === true || valor === 'true';
    }
  }

  getAttribute(nome) {
    return this.atributos[nome] ?? null;
  }

  focus() {
    this.focado = true;
  }

  appendChild(filho) {
    this.filhos.push(filho);
    return filho;
  }
}

class DocumentoFalso {
  constructor(ids) {
    this.head = new ElementoFalso('head', 'head');
    this.body = new ElementoFalso('body', 'body');
    this.readyState = 'complete';
    this.ouvintes = {};
    this.elementos = new Map();
    for (const id of ids) {
      this.elementos.set(id, new ElementoFalso(id));
    }
  }

  getElementById(id) {
    return this.elementos.get(id) ?? null;
  }

  createElement(tag) {
    return new ElementoFalso(null, tag);
  }

  addEventListener(tipo, ouvinte) {
    (this.ouvintes[tipo] ||= []).push(ouvinte);
  }
}

function criarJanela() {
  const timers = [];
  const win = {
    location: { protocol: 'https:', origin: 'https://exemplo.test' },
    setTimeout(funcao, atraso) {
      const timer = { funcao, atraso, cancelado: false };
      timers.push(timer);
      return timer;
    },
    clearTimeout(timer) {
      if (timer) {
        timer.cancelado = true;
      }
    },
  };
  return {
    win,
    timers,
    executarProximo() {
      const timer = timers.find((item) => !item.cancelado);
      if (!timer) {
        return null;
      }
      timer.cancelado = true;
      timer.funcao();
      return timer;
    },
  };
}

function instalarYoutube(win) {
  const players = [];

  function Player(id, configuracao) {
    const player = {
      id,
      config: {
        ...configuracao,
        playerVars: { ...configuracao.playerVars },
        events: { ...configuracao.events },
      },
      chamadas: [],
      setVolume(valor) {
        this.chamadas.push(['setVolume', valor]);
      },
      mute() {
        this.chamadas.push(['mute']);
      },
      unMute() {
        this.chamadas.push(['unMute']);
      },
      playVideo() {
        this.chamadas.push(['playVideo']);
      },
      pauseVideo() {
        this.chamadas.push(['pauseVideo']);
      },
      nextVideo() {
        this.chamadas.push(['nextVideo']);
      },
      loadVideoById(videoId) {
        this.chamadas.push(['loadVideoById', videoId]);
      },
      loadPlaylist(opcoes) {
        this.chamadas.push(['loadPlaylist', opcoes]);
      },
    };
    players.push(player);
    return player;
  }

  win.YT = { Player };
  return players;
}

function prepararMiniplayer() {
  const doc = new DocumentoFalso(IDS);
  const janela = criarJanela();
  const instancia = iniciarMiniplayer(doc, janela.win);
  const el = Object.fromEntries(IDS.map((id) => [id, doc.getElementById(id)]));
  return { ...janela, doc, instancia, el };
}

function concluirApi(doc, win) {
  const script = doc.head.filhos.find((filho) => filho.src === 'https://www.youtube.com/iframe_api');
  assert.ok(script, 'o script da API do YouTube deve ser anexado ao documento');
  const players = instalarYoutube(win);
  win.onYouTubeIframeAPIReady();
  return { script, players };
}

test('normalizarBusca compacta espaços, remove bordas e limita o tamanho', () => {
  assert.equal(normalizarBusca('  Mozart   Requiem  '), 'Mozart Requiem');
  assert.equal(normalizarBusca(null), '');
  assert.equal(normalizarBusca('a'.repeat(90)), 'a'.repeat(80));
});

test('extrairVideoId reconhece ID puro e links comuns do YouTube', () => {
  const casos = [
    'dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s',
    'https://youtu.be/dQw4w9WgXcQ?t=30',
    'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://music.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://www.youtube.com/live/dQw4w9WgXcQ',
    'https://www.youtube.com/v/dQw4w9WgXcQ',
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
  ];
  for (const entrada of casos) {
    assert.equal(extrairVideoId(entrada), 'dQw4w9WgXcQ', entrada);
  }
});

test('extrairVideoId rejeita entradas que não são vídeos válidos do YouTube', () => {
  assert.equal(extrairVideoId(''), null);
  assert.equal(extrairVideoId('abc'), null);
  assert.equal(extrairVideoId('https://example.com/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(extrairVideoId('https://www.youtube.com/watch?v=curto'), null);
  assert.equal(extrairVideoId('https://www.youtube.com/canal/dQw4w9WgXcQ'), null);
});

test('resolverEntradaTocar separa busca de vídeo direto e recusa vazio', () => {
  assert.deepEqual(
    resolverEntradaTocar('  lofi   hip hop '),
    { tipo: 'busca', termo: 'lofi hip hop' },
  );
  assert.deepEqual(
    resolverEntradaTocar('https://youtu.be/dQw4w9WgXcQ'),
    { tipo: 'video', videoId: 'dQw4w9WgXcQ' },
  );
  assert.equal(resolverEntradaTocar('   '), null);
});

test('as opções do player configuram busca e vídeo direto', () => {
  assert.deepEqual(
    montarOpcoesBusca('  Mozart  '),
    {
      playerVars: {
        ...PLAYER_VARS_BASE,
        listType: 'search',
        list: 'Mozart',
      },
    },
  );
  assert.equal(montarOpcoesBusca(''), null);
  assert.deepEqual(
    montarOpcoesVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    {
      videoId: 'dQw4w9WgXcQ',
      playerVars: { ...PLAYER_VARS_BASE },
    },
  );
  assert.equal(montarOpcoesVideo('inválido'), null);
});

test('as mensagens de erro orientam o aluno e limitam o avanço automático', () => {
  assert.match(mensagemErroYoutube(100), /não encontrado/i);
  assert.match(mensagemErroYoutube(101), /incorporada/i);
  assert.match(mensagemErroYoutube(999), /tente outro/i);
  assert.equal(permiteAvancarErro(2), true);
  assert.equal(permiteAvancarErro(150), true);
  assert.equal(permiteAvancarErro(999), false);
});

test('o player inicia minimizado e expande, minimiza e fecha com Escape', () => {
  const { instancia, el } = prepararMiniplayer();

  assert.equal(instancia.estado.expandido, false);
  assert.equal(el['miniplayer-painel'].hidden, true);
  assert.equal(el['miniplayer-chip'].getAttribute('aria-expanded'), 'false');

  el['miniplayer-chip'].disparar('click');
  assert.equal(instancia.estado.expandido, true);
  assert.equal(el['miniplayer-painel'].hidden, false);
  assert.equal(el['miniplayer-chip'].getAttribute('aria-expanded'), 'true');
  assert.equal(el['miniplayer'].classList.contains('expandido'), true);
  assert.equal(el['miniplayer-busca'].focado, true);

  el['miniplayer-minimizar'].disparar('click');
  assert.equal(instancia.estado.expandido, false);
  assert.equal(el['miniplayer-painel'].hidden, true);
  assert.equal(el['miniplayer-chip'].focado, true);

  el['miniplayer-chip'].disparar('click');
  const evento = el['miniplayer'].disparar('keydown', { key: 'Escape' });
  assert.equal(instancia.estado.expandido, false);
  assert.equal(evento.propagacaoParada, true);
});

test('a inicialização é idempotente e exige os elementos principais', () => {
  const { doc, win, instancia } = prepararMiniplayer();
  assert.ok(instancia);
  assert.equal(iniciarMiniplayer(doc, win), null);
  assert.equal(iniciarMiniplayer(new DocumentoFalso([]), win), null);
});

test('a busca cria o player com listType search e liga os eventos ao player real', () => {
  const contexto = prepararMiniplayer();
  const { el, doc, win } = contexto;
  el['miniplayer-busca'].value = '  Mozart   Requiem ';
  el['miniplayer-busca-form'].disparar('submit');

  const { script, players } = concluirApi(doc, win);
  assert.equal(script.src, 'https://www.youtube.com/iframe_api');
  assert.equal(players.length, 1);

  const player = players[0];
  assert.equal(player.id, 'miniplayer-yt');
  assert.equal(player.config.playerVars.listType, 'search');
  assert.equal(player.config.playerVars.list, 'Mozart Requiem');
  assert.equal(player.config.playerVars.origin, 'https://exemplo.test');
  assert.equal(player.config.videoId, undefined);

  assert.doesNotThrow(() => player.config.events.onReady());
  assert.deepEqual(player.chamadas[0], ['setVolume', 70]);
  assert.deepEqual(player.chamadas[1], ['playVideo']);

  player.config.events.onStateChange({ data: ESTADOS_PLAYER.TOCANDO });
  assert.equal(contexto.instancia.estado.tocando, true);
  assert.equal(el['miniplayer-play'].textContent, '⏸ Pausar');
  assert.match(el['miniplayer-status'].textContent, /Tocando seleção/);
});

test('o link direto cria o player com videoId e a segunda busca reutiliza o player', () => {
  const { el, doc, win } = prepararMiniplayer();
  el['miniplayer-link'].value = 'https://youtu.be/dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');

  const { players } = concluirApi(doc, win);
  const player = players[0];
  assert.equal(player.config.videoId, 'dQw4w9WgXcQ');
  assert.equal(player.config.playerVars.listType, undefined);

  player.config.events.onReady();
  assert.equal(player.config.events.onReady instanceof Function, true);

  el['miniplayer-busca'].value = 'lofi hip hop';
  el['miniplayer-busca-form'].disparar('submit');
  const busca = player.chamadas.find(([nome]) => nome === 'loadPlaylist');
  assert.deepEqual(busca[1], { list: 'lofi hip hop', listType: 'search', index: 0 });

  el['miniplayer-link'].value = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');
  assert.ok(player.chamadas.some(
    ([nome, id]) => nome === 'loadVideoById' && id === 'dQw4w9WgXcQ',
  ));
});

test('controles alternam play, pausa, mudo, volume e próxima', () => {
  const { el, doc, win } = prepararMiniplayer();
  el['miniplayer-busca'].value = 'piano calmo';
  el['miniplayer-busca-form'].disparar('submit');
  const { players } = concluirApi(doc, win);
  const player = players[0];
  player.config.events.onStateChange({ data: ESTADOS_PLAYER.TOCANDO });

  el['miniplayer-play'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'pauseVideo'));

  player.config.events.onStateChange({ data: ESTADOS_PLAYER.PAUSADO });
  assert.equal(el['miniplayer-play'].textContent, '▶ Tocar');
  el['miniplayer-play'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'playVideo'));

  el['miniplayer-mudo'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'mute'));
  assert.equal(el['miniplayer-mudo'].textContent, '🔇');

  el['miniplayer-volume'].value = '35';
  el['miniplayer-volume'].disparar('input');
  assert.ok(player.chamadas.some(
    ([nome, valor]) => nome === 'setVolume' && valor === 35,
  ));
  assert.ok(player.chamadas.some(([nome]) => nome === 'unMute'));
  assert.equal(el['miniplayer-mudo'].textContent, '🔊');

  el['miniplayer-proxima'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'nextVideo'));
});

test('próxima fica indisponível para vídeo direto', () => {
  const { el, doc, win } = prepararMiniplayer();
  el['miniplayer-link'].value = 'dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');
  concluirApi(doc, win);

  el['miniplayer-proxima'].disparar('click');
  assert.match(el['miniplayer-status'].textContent, /depois de buscar/);
});

test('erro de vídeo incorporado agenda a próxima faixa em busca', () => {
  const contexto = prepararMiniplayer();
  const { el, doc, win } = contexto;
  el['miniplayer-busca'].value = 'jazz';
  el['miniplayer-busca-form'].disparar('submit');
  const { players } = concluirApi(doc, win);
  const player = players[0];

  player.config.events.onError({ data: 101 });
  assert.match(el['miniplayer-status'].textContent, /Tentando a próxima/);
  assert.equal(contexto.instancia.estado.erros, 1);

  contexto.executarProximo();
  assert.ok(player.chamadas.some(([nome]) => nome === 'nextVideo'));
});

test('erros repetidos param o avanço automático após três tentativas', () => {
  const contexto = prepararMiniplayer();
  const { el, doc, win } = contexto;
  el['miniplayer-busca'].value = 'jazz';
  el['miniplayer-busca-form'].disparar('submit');
  const { players } = concluirApi(doc, win);
  const player = players[0];

  for (let tentativa = 0; tentativa < 4; tentativa += 1) {
    player.config.events.onError({ data: 100 });
    contexto.executarProximo();
  }

  assert.equal(contexto.instancia.estado.erros, 3);
  assert.match(el['miniplayer-status'].textContent, /Tente outra busca/);
  assert.equal(
    player.chamadas.filter(([nome]) => nome === 'nextVideo').length,
    3,
  );
});

test('link inválido e falha da API mostram orientação sem criar player', () => {
  const contexto = prepararMiniplayer();
  const { el, doc, win } = contexto;

  el['miniplayer-link'].value = 'https://example.com/video';
  el['miniplayer-link-form'].disparar('submit');
  assert.match(el['miniplayer-status'].textContent, /inválido/);
  assert.equal(doc.head.filhos.length, 0);

  el['miniplayer-busca'].value = 'lofi';
  el['miniplayer-busca-form'].disparar('submit');
  const script = doc.head.filhos[0];
  assert.ok(script);
  script.onerror();
  assert.match(el['miniplayer-status'].textContent, /Não consegui carregar/);
  assert.equal(contexto.instancia.estado.apiCarregando, false);
});

test('o index.html contém a interface e carrega o miniplayer antes do app', () => {
  const html = fs.readFileSync(path.join(RAIZ_ESTATICA, 'index.html'), 'utf8');
  for (const id of ['miniplayer', 'miniplayer-yt', ...IDS]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html deve ter #${id}`);
  }
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((match) => match[1].split('?')[0]);
  assert.ok(scripts.indexOf('miniplayer.js') >= 0);
  assert.ok(scripts.indexOf('miniplayer.js') < scripts.indexOf('app.js'));
});
