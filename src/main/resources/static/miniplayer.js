'use strict';

(function (raiz) {
  const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;
  const ID_LISTA = /^(?:PL|UU|LL|RD|OLAK5uy_|FL|ML|WL|TL|UL)[A-Za-z0-9_-]{2,200}$/;
  const LIMITE_ENTRADA = 2048;
  const CAMINHOS_VIDEO = new Set(['shorts', 'embed', 'live', 'v']);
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
    2: 'O link do YouTube é inválido. Confira e tente novamente.',
    5: 'O player HTML5 não conseguiu iniciar. Tente outro vídeo.',
    100: 'Vídeo não encontrado. Ele pode ter sido removido ou estar privado.',
    101: 'Este vídeo não permite reprodução incorporada.',
    150: 'Este vídeo não permite reprodução incorporada.',
    153: 'O player não conseguiu identificar esta página. Verifique o endereço e tente novamente.',
  });

  function normalizarEntrada(texto) {
    return String(texto ?? '')
      .trim()
      .slice(0, LIMITE_ENTRADA);
  }

  function hostYoutube(url) {
    return url.hostname
      .replace(/^www\./i, '')
      .replace(/\.$/, '')
      .toLowerCase();
  }

  function criarUrl(texto) {
    try {
      return new URL(texto);
    } catch (erro) {
      const comProtocolo = texto.startsWith('//')
        ? 'https:' + texto
        : 'https://' + texto;
      try {
        return new URL(comProtocolo);
      } catch (erroSemProtocolo) {
        return null;
      }
    }
  }

  function lerUrlYoutube(entrada) {
    const texto = normalizarEntrada(entrada);
    if (!texto) {
      return null;
    }
    const url = criarUrl(texto);
    if (!url) {
      return null;
    }
    if (url.protocol !== 'https:') {
      return null;
    }
    if (url.username || url.password || url.port) {
      return null;
    }
    return HOSTS_YOUTUBE.has(hostYoutube(url)) ? url : null;
  }

  function segmentosCaminho(url) {
    return url.pathname.split('/').filter(Boolean);
  }

  function extrairVideoId(entrada) {
    const texto = normalizarEntrada(entrada);
    if (!texto) {
      return null;
    }
    if (ID_YOUTUBE.test(texto)) {
      return texto;
    }

    const url = lerUrlYoutube(texto);
    if (!url) {
      return null;
    }

    const partes = segmentosCaminho(url);
    let id = '';
    if (hostYoutube(url) === 'youtu.be') {
      id = partes.length === 1 ? partes[0] : '';
    } else if (partes.length === 1 && partes[0] === 'watch') {
      id = url.searchParams.get('v') ?? '';
    } else if (partes.length === 2 && CAMINHOS_VIDEO.has(partes[0])) {
      id = partes[1];
    }
    return ID_YOUTUBE.test(id) ? id : null;
  }

  function extrairPlaylistId(entrada) {
    const texto = normalizarEntrada(entrada);
    if (!texto) {
      return null;
    }
    if (ID_LISTA.test(texto)) {
      return texto;
    }

    const url = lerUrlYoutube(texto);
    if (!url) {
      return null;
    }
    const lista = url.searchParams.get('list') ?? '';
    if (!ID_LISTA.test(lista)) {
      return null;
    }

    const host = hostYoutube(url);
    const partes = segmentosCaminho(url);
    if (host === 'youtu.be') {
      return partes.length === 1 && ID_YOUTUBE.test(partes[0]) ? lista : null;
    }
    if (partes.length === 1 && (partes[0] === 'watch' || partes[0] === 'playlist')) {
      return lista;
    }
    if (partes.length === 2 && CAMINHOS_VIDEO.has(partes[0])) {
      return lista;
    }
    return null;
  }

  function resolverEntradaTocar(entrada) {
    const texto = normalizarEntrada(entrada);
    if (!texto) {
      return null;
    }
    const videoId = extrairVideoId(texto);
    const playlistId = extrairPlaylistId(texto);
    if (playlistId) {
      return videoId
        ? { tipo: 'playlist', playlistId, videoId }
        : { tipo: 'playlist', playlistId };
    }
    return videoId ? { tipo: 'video', videoId } : null;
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

  function montarOpcoesMix(videoId) {
    const id = extrairVideoId(videoId);
    if (!id) {
      return null;
    }
    return {
      videoId: id,
      playerVars: {
        ...PLAYER_VARS_BASE,
        listType: 'playlist',
        list: 'RD' + id,
        index: 0,
      },
    };
  }

  function montarOpcoesPlaylist(playlistId, videoId) {
    const lista = normalizarEntrada(playlistId);
    if (!ID_LISTA.test(lista)) {
      return null;
    }
    const opcoes = {
      playerVars: {
        ...PLAYER_VARS_BASE,
        listType: 'playlist',
        list: lista,
        index: 0,
      },
    };
    const id = videoId ? extrairVideoId(videoId) : null;
    if (id) {
      opcoes.videoId = id;
    }
    return opcoes;
  }

  function mensagemErroYoutube(codigo) {
    return MENSAGENS_ERRO[Number(codigo)]
      ?? 'Não foi possível tocar este vídeo. Tente outro.';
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
      playlistAtual: '',
      videoAtual: '',
      tocando: false,
      mudo: false,
      volume: 70,
      mixFallback: false,
      apiCarregando: false,
      apiPronta: false,
      filaApi: [],
    };

    function definirStatus(texto) {
      if (el.status) {
        el.status.textContent = texto;
      }
    }

    function mensagemModo() {
      if (estado.modo === 'playlist') {
        return 'Tocando playlist...';
      }
      if (estado.modo === 'mix') {
        return 'Tocando vídeo e próximas do mix...';
      }
      if (estado.modo === 'video') {
        return 'Tocando vídeo...';
      }
      return 'Música pronta.';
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
      if (el.link && typeof el.link.focus === 'function') {
        el.link.focus();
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
          definirStatus(mensagemModo());
          if (typeof player.playVideo === 'function') {
            player.playVideo();
          }
        },
        onStateChange: (evento) => {
          const codigo = Number(evento.data);
          estado.tocando = codigo === ESTADOS_PLAYER.TOCANDO
            || codigo === ESTADOS_PLAYER.BUFFERING;
          if (codigo === ESTADOS_PLAYER.TOCANDO) {
            definirStatus(mensagemModo());
          } else if (codigo === ESTADOS_PLAYER.PAUSADO) {
            definirStatus('Música pausada.');
          } else if (codigo === ESTADOS_PLAYER.ENCERRADO) {
            if (estado.modo === 'playlist') {
              definirStatus('Fim da playlist. Use Próxima ou cole outro link.');
            } else if (estado.modo === 'mix') {
              definirStatus('Fim do mix. Use Próxima ou cole outro link.');
            } else {
              definirStatus('Música encerrada.');
            }
          }
          atualizarBotaoPlay();
        },
        onError: (evento) => {
          const codigo = Number(evento.data);
          const mensagem = mensagemErroYoutube(codigo);
          estado.tocando = false;
          atualizarBotaoPlay();
          if (estado.modo === 'mix' && !estado.mixFallback && estado.videoAtual) {
            estado.mixFallback = true;
            estado.modo = 'video';
            estado.playlistAtual = '';
            definirStatus(mensagem + ' Tocando o vídeo escolhido sem fila...');
            const player = estado.player;
            if (player && typeof player.loadVideoById === 'function') {
              player.loadVideoById(estado.videoAtual);
            }
            if (player && typeof player.playVideo === 'function') {
              player.playVideo();
            }
            return;
          }
          definirStatus(mensagem + ' Cole outro link do YouTube.');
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
      const opcoes = info.tipo === 'playlist'
        ? montarOpcoesPlaylist(info.playlistId, info.videoId)
        : montarOpcoesMix(info.videoId);
      if (!opcoes) {
        definirStatus('Cole um link válido de vídeo ou playlist do YouTube.');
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
      estado.modo = info.tipo === 'playlist' ? 'playlist' : 'mix';
      estado.playlistAtual = info.tipo === 'playlist'
        ? info.playlistId
        : 'RD' + info.videoId;
      estado.videoAtual = info.videoId ?? '';
      estado.mixFallback = false;
    }

    function aplicarMidia(info) {
      const player = estado.player;
      if (!player) {
        return;
      }
      prepararEstadoMidia(info);
      if (info.tipo === 'playlist') {
        if (typeof player.loadPlaylist === 'function') {
          player.loadPlaylist({
            list: info.playlistId,
            listType: 'playlist',
            index: 0,
          });
        }
      } else if (typeof player.loadPlaylist === 'function') {
        player.loadPlaylist({
          list: 'RD' + info.videoId,
          listType: 'playlist',
          index: 0,
        });
      } else if (typeof player.loadVideoById === 'function') {
        player.loadVideoById(info.videoId);
        estado.modo = 'video';
        estado.playlistAtual = '';
      }
      if (typeof player.playVideo === 'function') {
        player.playVideo();
      }
      definirStatus(mensagemModo());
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
        definirStatus('Cole um link de vídeo ou playlist do YouTube.');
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
        tocarEntrada(el.link ? el.link.value : '');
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
      if (!estado.player) {
        definirStatus('Cole um link de vídeo ou playlist do YouTube.');
        return;
      }
      if (estado.modo !== 'playlist' && estado.modo !== 'mix') {
        definirStatus(
          'Este link é de um vídeo único. Cole um link de playlist para usar Próxima.',
        );
        return;
      }
      if (typeof estado.player.nextVideo !== 'function') {
        definirStatus('A próxima faixa não está disponível neste player.');
        return;
      }
      definirStatus('Carregando a próxima faixa...');
      estado.player.nextVideo();
    }

    function alternarMudo() {
      if (!estado.player) {
        definirStatus('Cole um link antes de ajustar o som.');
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
    if (el.linkForm) {
      el.linkForm.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const texto = el.link ? el.link.value : '';
        if (!resolverEntradaTocar(texto)) {
          definirStatus('Link inválido. Cole um link de vídeo ou playlist do YouTube.');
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
