'use strict';

(function (raiz) {
  const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;
  const LIMITE_BUSCA = 80;
  const PLAYER_VARS_BASE = Object.freeze({
    autoplay: 1,
    controls: 0,
    disablekb: 1,
    playsinline: 1,
    rel: 0,
    modestbranding: 1,
  });
  const ESTADOS_PLAYER = Object.freeze({
    NAO_INICIADO: -1,
    ENCERRADO: 0,
    TOCANDO: 1,
    PAUSADO: 2,
    BUFFERING: 3,
  });
  const HOSTS_YOUTUBE = new Set([
    'youtube.com',
    'm.youtube.com',
    'music.youtube.com',
    'youtube-nocookie.com',
    'youtu.be',
  ]);
  const MENSAGENS_ERRO = Object.freeze({
    2: 'O link ou a busca do YouTube é inválido. Tente outro termo.',
    5: 'O player HTML5 não conseguiu iniciar. Tente outro vídeo.',
    100: 'Vídeo não encontrado. Ele pode ter sido removido ou estar privado.',
    101: 'Este vídeo não permite reprodução incorporada.',
    150: 'Este vídeo não permite reprodução incorporada.',
  });

  function normalizarBusca(texto) {
    return String(texto ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, LIMITE_BUSCA);
  }

  function extrairVideoId(entrada) {
    const texto = String(entrada ?? '').trim();
    if (!texto) {
      return null;
    }
    if (ID_YOUTUBE.test(texto)) {
      return texto;
    }

    let url;
    try {
      url = new URL(texto);
    } catch (erro) {
      return null;
    }

    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    if (!HOSTS_YOUTUBE.has(host)) {
      return null;
    }

    let id = '';
    if (host === 'youtu.be') {
      id = url.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (url.pathname === '/watch') {
      id = url.searchParams.get('v') ?? '';
    } else {
      const partes = url.pathname.split('/').filter(Boolean);
      if (['shorts', 'embed', 'live', 'v'].includes(partes[0])) {
        id = partes[1] ?? '';
      }
    }
    return ID_YOUTUBE.test(id) ? id : null;
  }

  function resolverEntradaTocar(entrada) {
    const texto = normalizarBusca(entrada);
    if (!texto) {
      return null;
    }
    const videoId = extrairVideoId(texto);
    if (videoId) {
      return { tipo: 'video', videoId };
    }
    return { tipo: 'busca', termo: texto };
  }

  function montarOpcoesBusca(termo) {
    const texto = normalizarBusca(termo);
    if (!texto) {
      return null;
    }
    return {
      playerVars: {
        ...PLAYER_VARS_BASE,
        listType: 'search',
        list: texto,
      },
    };
  }

  function montarOpcoesVideo(videoId) {
    const id = extrairVideoId(videoId);
    if (!id) {
      return null;
    }
    return {
      videoId: id,
      playerVars: { ...PLAYER_VARS_BASE },
    };
  }

  function mensagemErroYoutube(codigo) {
    return MENSAGENS_ERRO[Number(codigo)]
      ?? 'Não foi possível tocar este vídeo. Tente outro.';
  }

  function permiteAvancarErro(codigo) {
    return Object.prototype.hasOwnProperty.call(MENSAGENS_ERRO, Number(codigo));
  }

  function iniciarMiniplayer(doc, janela) {
    const documento = doc || (typeof document !== 'undefined' ? document : null);
    const win = janela || (typeof window !== 'undefined' ? window : null);
    if (!documento || !win) {
      return null;
    }

    const el = {
      aside: documento.getElementById('miniplayer'),
      chip: documento.getElementById('miniplayer-chip'),
      painel: documento.getElementById('miniplayer-painel'),
      minimizar: documento.getElementById('miniplayer-minimizar'),
      buscaForm: documento.getElementById('miniplayer-busca-form'),
      busca: documento.getElementById('miniplayer-busca'),
      linkForm: documento.getElementById('miniplayer-link-form'),
      link: documento.getElementById('miniplayer-link'),
      play: documento.getElementById('miniplayer-play'),
      proxima: documento.getElementById('miniplayer-proxima'),
      mudo: documento.getElementById('miniplayer-mudo'),
      volume: documento.getElementById('miniplayer-volume'),
      status: documento.getElementById('miniplayer-status'),
    };

    if (!el.aside || !el.chip || !el.painel) {
      return null;
    }
    if (el.aside.dataset && el.aside.dataset.miniplayerIniciado === 'true') {
      return null;
    }
    if (el.aside.dataset) {
      el.aside.dataset.miniplayerIniciado = 'true';
    }

    const estado = {
      expandido: false,
      player: null,
      pronto: false,
      modo: null,
      termoAtual: '',
      videoAtual: '',
      tocando: false,
      mudo: false,
      volume: 70,
      erros: 0,
      timerErro: null,
      apiCarregando: false,
      apiPronta: false,
      filaApi: [],
    };

    const agendar = (funcao, atraso) => {
      if (typeof win.setTimeout === 'function') {
        return win.setTimeout(funcao, atraso);
      }
      return setTimeout(funcao, atraso);
    };
    const cancelarAgendamento = (identificador) => {
      if (!identificador) {
        return;
      }
      if (typeof win.clearTimeout === 'function') {
        win.clearTimeout(identificador);
      } else {
        clearTimeout(identificador);
      }
    };

    function definirStatus(texto) {
      if (el.status) {
        el.status.textContent = texto;
      }
    }

    function atualizarBotaoPlay() {
      if (!el.play) {
        return;
      }
      el.play.textContent = estado.tocando ? '⏸ Pausar' : '▶ Tocar';
      el.play.setAttribute(
        'aria-label',
        estado.tocando ? 'Pausar música' : 'Tocar música',
      );
    }

    function atualizarBotaoMudo() {
      if (!el.mudo) {
        return;
      }
      el.mudo.textContent = estado.mudo ? '🔇' : '🔊';
      el.mudo.setAttribute(
        'aria-label',
        estado.mudo ? 'Ativar som' : 'Silenciar',
      );
    }

    function expandir() {
      estado.expandido = true;
      el.painel.hidden = false;
      el.aside.classList.add('expandido');
      el.chip.setAttribute('aria-expanded', 'true');
      if (el.busca && typeof el.busca.focus === 'function') {
        el.busca.focus();
      }
    }

    function minimizar() {
      estado.expandido = false;
      el.painel.hidden = true;
      el.aside.classList.remove('expandido');
      el.chip.setAttribute('aria-expanded', 'false');
      if (typeof el.chip.focus === 'function') {
        el.chip.focus();
      }
    }

    function alternarPainel() {
      if (estado.expandido) {
        minimizar();
      } else {
        expandir();
      }
    }

    function configurarEventosPlayer() {
      return {
        onReady: () => {
          const player = estado.player;
          if (!player) {
            return;
          }
          estado.pronto = true;
          if (typeof player.setVolume === 'function') {
            player.setVolume(estado.volume);
          }
          if (estado.mudo && typeof player.mute === 'function') {
            player.mute();
          }
          atualizarBotaoPlay();
          definirStatus(
            estado.modo === 'video'
              ? 'Tocando vídeo...'
              : 'Tocando resultados da busca...',
          );
          if (typeof player.playVideo === 'function') {
            player.playVideo();
          }
        },
        onStateChange: (evento) => {
          const codigo = Number(evento.data);
          estado.tocando = codigo === ESTADOS_PLAYER.TOCANDO
            || codigo === ESTADOS_PLAYER.BUFFERING;
          if (codigo === ESTADOS_PLAYER.TOCANDO) {
            estado.erros = 0;
            definirStatus(
              estado.modo === 'video'
                ? 'Tocando vídeo...'
                : 'Tocando seleção...',
            );
          } else if (codigo === ESTADOS_PLAYER.PAUSADO) {
            definirStatus('Música pausada.');
          } else if (codigo === ESTADOS_PLAYER.ENCERRADO) {
            definirStatus(
              estado.modo === 'busca'
                ? 'Fim desta seleção. Use Próxima ou pesquise outro tema.'
                : 'Música encerrada.',
            );
          }
          atualizarBotaoPlay();
        },
        onError: (evento) => {
          const codigo = Number(evento.data);
          const mensagem = mensagemErroYoutube(codigo);
          estado.tocando = false;
          atualizarBotaoPlay();
          if (permiteAvancarErro(codigo) && estado.modo === 'busca' && estado.erros < 3) {
            estado.erros += 1;
            definirStatus(mensagem + ' Tentando a próxima...');
            cancelarAgendamento(estado.timerErro);
            estado.timerErro = agendar(() => {
              if (estado.player && typeof estado.player.nextVideo === 'function') {
                estado.player.nextVideo();
              }
            }, 900);
            return;
          }
          definirStatus(
            mensagem + (estado.modo === 'video'
              ? ' Cole outro link ou busque pelo nome.'
              : ' Tente outra busca.'),
          );
        },
      };
    }

    function obterOrigem() {
      const local = win.location;
      if (!local || !/^https?:$/i.test(local.protocol || '')) {
        return null;
      }
      return local.origin || null;
    }

    function criarPlayer(info) {
      const opcoes = info.tipo === 'video'
        ? montarOpcoesVideo(info.videoId)
        : montarOpcoesBusca(info.termo);
      if (!opcoes) {
        definirStatus('Escolha um artista, música ou link válido do YouTube.');
        return;
      }

      const origem = obterOrigem();
      const playerVars = { ...opcoes.playerVars };
      if (origem) {
        playerVars.origin = origem;
      }
      const configuracao = {
        width: '100%',
        height: '100%',
        playerVars,
        events: configurarEventosPlayer(),
      };
      if (opcoes.videoId) {
        configuracao.videoId = opcoes.videoId;
      }
      const player = new win.YT.Player('miniplayer-yt', configuracao);
      estado.player = player;
      estado.pronto = false;
      atualizarBotaoPlay();
    }

    function prepararEstadoMidia(info) {
      cancelarAgendamento(estado.timerErro);
      estado.timerErro = null;
      estado.modo = info.tipo;
      estado.erros = 0;
      if (info.tipo === 'video') {
        estado.videoAtual = info.videoId;
        estado.termoAtual = '';
      } else {
        estado.termoAtual = info.termo;
        estado.videoAtual = '';
      }
    }

    function aplicarMidia(info) {
      const player = estado.player;
      if (!player) {
        return;
      }
      prepararEstadoMidia(info);
      if (info.tipo === 'video') {
        if (typeof player.loadVideoById === 'function') {
          player.loadVideoById(info.videoId);
        }
      } else if (typeof player.loadPlaylist === 'function') {
        player.loadPlaylist({
          list: info.termo,
          listType: 'search',
          index: 0,
        });
      }
      if (typeof player.playVideo === 'function') {
        player.playVideo();
      }
      definirStatus(
        info.tipo === 'video'
          ? 'Tocando vídeo...'
          : 'Tocando resultados para “' + info.termo + '”.',
      );
    }

    function quandoApiPronta(callback) {
      if (win.YT && typeof win.YT.Player === 'function') {
        estado.apiPronta = true;
        callback();
        return;
      }
      estado.filaApi.push(callback);
      if (estado.apiCarregando || estado.apiPronta) {
        return;
      }
      estado.apiCarregando = true;

      const anterior = win.onYouTubeIframeAPIReady;
      win.onYouTubeIframeAPIReady = () => {
        if (typeof anterior === 'function') {
          anterior();
        }
        estado.apiCarregando = false;
        estado.apiPronta = true;
        const fila = estado.filaApi.splice(0);
        fila.forEach((funcao) => funcao());
      };

      const script = documento.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        estado.apiCarregando = false;
        estado.filaApi = [];
        definirStatus(
          'Não consegui carregar o player do YouTube. Verifique a conexão e tente novamente.',
        );
      };
      const destino = documento.head || documento.body;
      if (destino && typeof destino.appendChild === 'function') {
        destino.appendChild(script);
      }
    }

    function tocarEntrada(entrada) {
      const info = resolverEntradaTocar(entrada);
      if (!info) {
        definirStatus('Digite um artista, música ou link do YouTube.');
        return;
      }
      quandoApiPronta(() => {
        if (!estado.player) {
          prepararEstadoMidia(info);
          criarPlayer(info);
        } else {
          aplicarMidia(info);
        }
      });
    }

    function alternarPlayPause() {
      if (!estado.player) {
        tocarEntrada(el.busca ? el.busca.value : '');
        return;
      }
      if (estado.tocando) {
        if (typeof estado.player.pauseVideo === 'function') {
          estado.player.pauseVideo();
        }
      } else if (typeof estado.player.playVideo === 'function') {
        estado.player.playVideo();
      }
    }

    function tocarProxima() {
      if (estado.modo !== 'busca' || !estado.player
        || typeof estado.player.nextVideo !== 'function') {
        definirStatus(
          'A opção Próxima fica disponível depois de buscar um artista ou tema.',
        );
        return;
      }
      estado.player.nextVideo();
    }

    function alternarMudo() {
      if (!estado.player) {
        definirStatus('Escolha uma música antes de ajustar o som.');
        return;
      }
      estado.mudo = !estado.mudo;
      if (estado.mudo && typeof estado.player.mute === 'function') {
        estado.player.mute();
      } else if (!estado.mudo && typeof estado.player.unMute === 'function') {
        estado.player.unMute();
      }
      atualizarBotaoMudo();
    }

    function ajustarVolume() {
      estado.volume = Math.min(Math.max(Number(el.volume.value) || 0, 0), 100);
      if (estado.player && typeof estado.player.setVolume === 'function') {
        estado.player.setVolume(estado.volume);
      }
      if (estado.mudo && estado.volume > 0) {
        estado.mudo = false;
        if (estado.player && typeof estado.player.unMute === 'function') {
          estado.player.unMute();
        }
        atualizarBotaoMudo();
      }
    }

    if (el.chip) {
      el.chip.addEventListener('click', alternarPainel);
    }
    if (el.minimizar) {
      el.minimizar.addEventListener('click', minimizar);
    }
    if (el.buscaForm) {
      el.buscaForm.addEventListener('submit', (evento) => {
        evento.preventDefault();
        tocarEntrada(el.busca ? el.busca.value : '');
      });
    }
    if (el.linkForm) {
      el.linkForm.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const texto = el.link ? el.link.value : '';
        if (!extrairVideoId(texto)) {
          definirStatus('Link ou ID do YouTube inválido. Confira e tente novamente.');
          return;
        }
        tocarEntrada(texto);
      });
    }
    if (el.play) {
      el.play.addEventListener('click', alternarPlayPause);
    }
    if (el.proxima) {
      el.proxima.addEventListener('click', tocarProxima);
    }
    if (el.mudo) {
      el.mudo.addEventListener('click', alternarMudo);
    }
    if (el.volume) {
      el.volume.addEventListener('input', ajustarVolume);
    }
    if (el.aside) {
      el.aside.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && estado.expandido) {
          evento.stopPropagation();
          minimizar();
        }
      });
    }

    estado.expandido = false;
    el.painel.hidden = true;
    el.aside.classList.remove('expandido');
    el.chip.setAttribute('aria-expanded', 'false');
    atualizarBotaoPlay();
    atualizarBotaoMudo();
    return { estado, el };
  }

  const api = {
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
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    raiz.Miniplayer = api;
  }

  if (typeof document !== 'undefined') {
    const iniciar = () => iniciarMiniplayer(
      document,
      typeof window !== 'undefined' ? window : globalThis,
    );
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', iniciar);
    } else {
      iniciar();
    }
  }
}(typeof window !== 'undefined' ? window : globalThis));
