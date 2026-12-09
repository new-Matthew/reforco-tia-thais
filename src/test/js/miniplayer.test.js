'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  normalizarEntrada,
  extrairVideoId,
  extrairPlaylistId,
  resolverEntradaTocar,
  montarOpcoesVideo,
  montarOpcoesMix,
  montarOpcoesPlaylist,
  mensagemErroYoutube,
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
  return {
    location: { protocol: 'https:', origin: 'https://exemplo.test' },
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
  const win = criarJanela();
  const instancia = iniciarMiniplayer(doc, win);
  const el = Object.fromEntries(IDS.map((id) => [id, doc.getElementById(id)]));
  return { doc, win, instancia, el };
}

function concluirApi(doc, win) {
  const script = doc.head.filhos.find((filho) => filho.src === 'https://www.youtube.com/iframe_api');
  assert.ok(script, 'o script da API do YouTube deve ser anexado ao documento');
  const players = instalarYoutube(win);
  win.onYouTubeIframeAPIReady();
  return { script, players };
}

test('normalizarEntrada remove bordas e limita o tamanho do link', () => {
  assert.equal(normalizarEntrada('  https://youtu.be/dQw4w9WgXcQ  '), 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(normalizarEntrada(null), '');
  assert.equal(normalizarEntrada('a'.repeat(2100)).length, 2048);
});

test('extrairVideoId reconhece ID puro e links comuns do YouTube', () => {
  const casos = [
    'dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s',
    'youtube.com/watch?v=dQw4w9WgXcQ',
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
  assert.equal(extrairVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ/extra'), null);
  assert.equal(extrairVideoId('https://youtu.be/dQw4w9WgXcQ/extra'), null);
});

test('a validação rejeita esquemas, hosts, credenciais e portas maliciosas', () => {
  const invalidos = [
    'javascript:alert(1)',
    'javascript://youtube.com/watch?v=dQw4w9WgXcQ',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'http://youtube.com/watch?v=dQw4w9WgXcQ',
    'https://example.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ',
    'https://evil.example/youtube.com/watch?v=dQw4w9WgXcQ',
    'https://user:pass@youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com:444/watch?v=dQw4w9WgXcQ',
    'https://youtube.com/watch?v=<img src=x onerror=alert(1)>',
    'https://youtube.com/channel/UC123?list=PL1234567890',
    'https://youtu.be/playlist?list=PL1234567890',
  ];
  for (const entrada of invalidos) {
    assert.equal(extrairVideoId(entrada), null, entrada);
    assert.equal(extrairPlaylistId(entrada), null, entrada);
    assert.equal(resolverEntradaTocar(entrada), null, entrada);
  }
});

test('a validação aceita IDs puros de vídeo e de playlist', () => {
  assert.equal(extrairVideoId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extrairPlaylistId('PL1234567890'), 'PL1234567890');
  assert.equal(extrairPlaylistId('RDdQw4w9WgXcQ'), 'RDdQw4w9WgXcQ');
  assert.deepEqual(
    resolverEntradaTocar('dQw4w9WgXcQ'),
    { tipo: 'video', videoId: 'dQw4w9WgXcQ' },
  );
  assert.deepEqual(
    resolverEntradaTocar('PL1234567890'),
    { tipo: 'playlist', playlistId: 'PL1234567890' },
  );
});

test('extrairPlaylistId reconhece listas em links de vídeo e de playlist', () => {
  assert.equal(
    extrairPlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890'),
    'PL1234567890',
  );
  assert.equal(
    extrairPlaylistId('https://www.youtube.com/playlist?list=PL1234567890'),
    'PL1234567890',
  );
  assert.equal(
    extrairPlaylistId('https://youtu.be/dQw4w9WgXcQ?list=RDdQw4w9WgXcQ'),
    'RDdQw4w9WgXcQ',
  );
  assert.equal(
    extrairPlaylistId('https://www.youtube.com/embed/videoseries?list=PL1234567890'),
    'PL1234567890',
  );
  assert.equal(extrairPlaylistId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(extrairPlaylistId('https://example.com/playlist?list=PL1234567890'), null);
  assert.equal(extrairPlaylistId('https://www.youtube.com/playlist?list='), null);
  assert.equal(
    extrairPlaylistId('https://www.youtube.com/channel/UC123?list=PL1234567890'),
    null,
  );
});

test('resolverEntradaTocar aceita vídeo, playlist e vídeo dentro de playlist', () => {
  assert.deepEqual(
    resolverEntradaTocar('https://youtu.be/dQw4w9WgXcQ'),
    { tipo: 'video', videoId: 'dQw4w9WgXcQ' },
  );
  assert.deepEqual(
    resolverEntradaTocar('https://www.youtube.com/playlist?list=PL1234567890'),
    { tipo: 'playlist', playlistId: 'PL1234567890' },
  );
  assert.deepEqual(
    resolverEntradaTocar('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890'),
    { tipo: 'playlist', playlistId: 'PL1234567890', videoId: 'dQw4w9WgXcQ' },
  );
  assert.equal(resolverEntradaTocar('lofi hip hop'), null);
  assert.equal(resolverEntradaTocar('   '), null);
});

test('as opções montam vídeo direto, mix e playlist', () => {
  assert.deepEqual(
    montarOpcoesVideo('dQw4w9WgXcQ'),
    {
      videoId: 'dQw4w9WgXcQ',
      playerVars: { ...PLAYER_VARS_BASE },
    },
  );
  assert.deepEqual(
    montarOpcoesMix('https://youtu.be/dQw4w9WgXcQ'),
    {
      videoId: 'dQw4w9WgXcQ',
      playerVars: {
        ...PLAYER_VARS_BASE,
        listType: 'playlist',
        list: 'RDdQw4w9WgXcQ',
        index: 0,
      },
    },
  );
  assert.deepEqual(
    montarOpcoesPlaylist('PL1234567890', 'dQw4w9WgXcQ'),
    {
      videoId: 'dQw4w9WgXcQ',
      playerVars: {
        ...PLAYER_VARS_BASE,
        listType: 'playlist',
        list: 'PL1234567890',
        index: 0,
      },
    },
  );
  assert.equal(montarOpcoesVideo('inválido'), null);
  assert.equal(montarOpcoesMix('inválido'), null);
  assert.equal(montarOpcoesPlaylist('', 'dQw4w9WgXcQ'), null);
});

test('as mensagens de erro orientam o aluno', () => {
  assert.match(mensagemErroYoutube(2), /inválido/i);
  assert.match(mensagemErroYoutube(100), /não encontrado/i);
  assert.match(mensagemErroYoutube(101), /incorporada/i);
  assert.match(mensagemErroYoutube(153), /identificar esta página/i);
  assert.match(mensagemErroYoutube(999), /tente outro/i);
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
  assert.equal(el['miniplayer-link'].focado, true);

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

test('um vídeo direto abre o mix e o botão Próxima avança a fila', () => {
  const { el, doc, win, instancia } = prepararMiniplayer();
  el['miniplayer-link'].value = 'https://youtu.be/dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');

  const { script, players } = concluirApi(doc, win);
  assert.equal(script.src, 'https://www.youtube.com/iframe_api');
  assert.equal(players.length, 1);

  const player = players[0];
  assert.equal(player.id, 'miniplayer-yt');
  assert.equal(player.config.videoId, 'dQw4w9WgXcQ');
  assert.equal(player.config.playerVars.listType, 'playlist');
  assert.equal(player.config.playerVars.list, 'RDdQw4w9WgXcQ');
  assert.equal(player.config.playerVars.index, 0);
  assert.equal(player.config.playerVars.origin, 'https://exemplo.test');

  assert.doesNotThrow(() => player.config.events.onReady());
  assert.deepEqual(player.chamadas[0], ['setVolume', 70]);
  assert.deepEqual(player.chamadas[1], ['playVideo']);

  player.config.events.onStateChange({ data: ESTADOS_PLAYER.TOCANDO });
  assert.equal(instancia.estado.modo, 'mix');
  assert.equal(instancia.estado.tocando, true);
  assert.equal(el['miniplayer-play'].textContent, '⏸ Pausar');
  assert.match(el['miniplayer-status'].textContent, /mix/);

  el['miniplayer-proxima'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'nextVideo'));
  assert.match(el['miniplayer-status'].textContent, /próxima faixa/);
});

test('um link de playlist abre a lista e o botão Próxima avança', () => {
  const { el, doc, win, instancia } = prepararMiniplayer();
  el['miniplayer-link'].value = 'https://www.youtube.com/playlist?list=PL1234567890';
  el['miniplayer-link-form'].disparar('submit');

  const { players } = concluirApi(doc, win);
  const player = players[0];
  assert.equal(player.config.videoId, undefined);
  assert.equal(player.config.playerVars.listType, 'playlist');
  assert.equal(player.config.playerVars.list, 'PL1234567890');
  assert.equal(player.config.playerVars.index, 0);

  player.config.events.onReady();
  player.config.events.onStateChange({ data: ESTADOS_PLAYER.TOCANDO });
  assert.equal(instancia.estado.modo, 'playlist');
  assert.match(el['miniplayer-status'].textContent, /playlist/);

  el['miniplayer-proxima'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'nextVideo'));
});

test('um vídeo dentro de playlist começa no vídeo e mantém a próxima', () => {
  const { el, doc, win, instancia } = prepararMiniplayer();
  el['miniplayer-link'].value =
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1234567890';
  el['miniplayer-link-form'].disparar('submit');

  const { players } = concluirApi(doc, win);
  const player = players[0];
  assert.equal(player.config.videoId, 'dQw4w9WgXcQ');
  assert.equal(player.config.playerVars.list, 'PL1234567890');

  player.config.events.onReady();
  player.config.events.onStateChange({ data: ESTADOS_PLAYER.TOCANDO });
  assert.equal(instancia.estado.modo, 'playlist');
  el['miniplayer-proxima'].disparar('click');
  assert.ok(player.chamadas.some(([nome]) => nome === 'nextVideo'));
});

test('um novo link reutiliza o player e recarrega a playlist correta', () => {
  const { el, doc, win } = prepararMiniplayer();
  el['miniplayer-link'].value = 'https://youtu.be/dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');
  const { players } = concluirApi(doc, win);
  const player = players[0];

  el['miniplayer-link'].value = 'https://www.youtube.com/playlist?list=PL1234567890';
  el['miniplayer-link-form'].disparar('submit');
  const playlist = player.chamadas.find(([nome]) => nome === 'loadPlaylist');
  assert.deepEqual(playlist[1], {
    list: 'PL1234567890',
    listType: 'playlist',
    index: 0,
  });

  el['miniplayer-link'].value = 'https://youtu.be/dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');
  const mixes = player.chamadas.filter(([nome]) => nome === 'loadPlaylist');
  assert.deepEqual(mixes[1][1], {
    list: 'RDdQw4w9WgXcQ',
    listType: 'playlist',
    index: 0,
  });
});

test('se o mix falhar, toca o vídeo escolhido e avisa que não há fila', () => {
  const { el, doc, win, instancia } = prepararMiniplayer();
  el['miniplayer-link'].value = 'https://youtu.be/dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');
  const { players } = concluirApi(doc, win);
  const player = players[0];

  player.config.events.onError({ data: 150 });
  assert.equal(instancia.estado.modo, 'video');
  assert.equal(instancia.estado.mixFallback, true);
  assert.ok(player.chamadas.some(
    ([nome, id]) => nome === 'loadVideoById' && id === 'dQw4w9WgXcQ',
  ));
  assert.match(el['miniplayer-status'].textContent, /sem fila/);

  el['miniplayer-proxima'].disparar('click');
  assert.match(el['miniplayer-status'].textContent, /vídeo único/);
  assert.equal(
    player.chamadas.filter(([nome]) => nome === 'nextVideo').length,
    0,
  );
});

test('controles alternam play, pausa, mudo e volume', () => {
  const { el, doc, win } = prepararMiniplayer();
  el['miniplayer-link'].value = 'https://www.youtube.com/playlist?list=PL1234567890';
  el['miniplayer-link-form'].disparar('submit');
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
});

test('link inválido e falha da API mostram orientação sem criar player', () => {
  const contexto = prepararMiniplayer();
  const { el, doc } = contexto;

  el['miniplayer-link'].value = 'https://example.com/video';
  el['miniplayer-link-form'].disparar('submit');
  assert.match(el['miniplayer-status'].textContent, /inválido/);
  assert.equal(doc.head.filhos.length, 0);

  el['miniplayer-link'].value = 'javascript:alert(1)';
  el['miniplayer-link-form'].disparar('submit');
  assert.match(el['miniplayer-status'].textContent, /inválido/);
  assert.equal(doc.head.filhos.length, 0);

  el['miniplayer-link'].value = 'https://youtu.be/dQw4w9WgXcQ';
  el['miniplayer-link-form'].disparar('submit');
  const script = doc.head.filhos[0];
  assert.ok(script);
  script.onerror();
  assert.match(el['miniplayer-status'].textContent, /Não consegui carregar/);
  assert.equal(contexto.instancia.estado.apiCarregando, false);
});

test('o index.html mantém apenas o campo de link e carrega o miniplayer', () => {
  const html = fs.readFileSync(path.join(RAIZ_ESTATICA, 'index.html'), 'utf8');
  for (const id of ['miniplayer', 'miniplayer-yt', 'miniplayer-link-form', ...IDS]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html deve ter #${id}`);
  }
  assert.doesNotMatch(html, /miniplayer-busca/);
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((match) => match[1].split('?')[0]);
  assert.ok(scripts.indexOf('miniplayer.js') >= 0);
  assert.ok(scripts.indexOf('miniplayer.js') < scripts.indexOf('app.js'));
});
