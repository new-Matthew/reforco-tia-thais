'use strict';

/*
 * Bot tutor pedagógico: monta a requisição para o backend, normaliza a resposta
 * do OpenRouter, navega pelos passos do tutorial e produz um fallback local
 * quando o serviço está indisponível. Módulo puro, sem DOM e sem chaves de API.
 */

(function (raiz) {
  const MODO_EXPLICAR_ERRO = 'EXPLICAR_ERRO';
  const MODO_TUTORIAL = 'TUTORIAL';
  const MODOS_TUTOR = Object.freeze({
    EXPLICAR_ERRO: MODO_EXPLICAR_ERRO,
    TUTORIAL: MODO_TUTORIAL,
  });
  const MAX_DIVERGENTES = 40;
  const MAX_VALORES = 40;
  const MAX_TEXTO_CAMPO = 120;
  const MAX_MENSAGEM = 1000;
  const MAX_PASSOS = 4;

  const CAMPOS_NUMERICOS = [
    'numeroA',
    'numeroB',
    'numeroC',
    'denominador',
    'denominadorA',
    'denominadorB',
    'denominadorC',
    'denominadorComum',
    'casasDecimais',
    'dividendoEquivalente',
    'divisorEquivalente',
  ];

  function texto(valor) {
    return valor === null || valor === undefined ? '' : String(valor).trim();
  }

  function limitar(valor, limite) {
    const limpo = texto(valor);
    if (limpo.length <= limite) {
      return limpo;
    }
    return limpo.slice(0, limite);
  }

  function normalizarModo(modo) {
    const normalizado = texto(modo).toUpperCase();
    if (normalizado === MODO_EXPLICAR_ERRO || normalizado === MODO_TUTORIAL) {
      return normalizado;
    }
    return null;
  }

  function urlTutorDe(apiBase) {
    const base = texto(apiBase).replace(/\/+$/, '');
    if (!base) {
      return '/api/tutor/explicar';
    }
    if (/\/api\/tutor$/i.test(base)) {
      return base + '/explicar';
    }
    if (/\/api\/jogo$/i.test(base)) {
      return base.replace(/\/api\/jogo$/i, '/api/tutor') + '/explicar';
    }
    if (/\/api$/i.test(base)) {
      return base + '/tutor/explicar';
    }
    return base + '/api/tutor/explicar';
  }

  function valoresDigitadosDoDiagnostico(diagnostico) {
    const itens = Array.isArray(diagnostico?.itens) ? diagnostico.itens : [];
    const valores = [];
    for (const item of itens) {
      if (!item || texto(item.valor) === '') {
        continue;
      }
      valores.push({
        rotulo: limitar(item.rotulo || item.chave || 'campo', MAX_TEXTO_CAMPO),
        categoria: limitar(item.categoria || '', MAX_TEXTO_CAMPO),
        valor: limitar(item.valor, MAX_TEXTO_CAMPO),
      });
      if (valores.length >= MAX_VALORES) {
        break;
      }
    }
    return valores;
  }

  function divergentesDoDiagnostico(diagnostico) {
    const lista = Array.isArray(diagnostico?.divergentes)
      ? diagnostico.divergentes
      : [];
    return lista
      .filter((item) => item && typeof item === 'object')
      .slice(0, MAX_DIVERGENTES)
      .map((item) => ({
        rotulo: limitar(item.rotulo || item.chave || 'esse campo', MAX_TEXTO_CAMPO),
        categoria: limitar(item.categoria || '', MAX_TEXTO_CAMPO),
        valorDigitado: limitar(item.valorDigitado ?? item.valor ?? '', MAX_TEXTO_CAMPO),
      }));
  }

  function montarRequisicaoTutor(questao, diagnostico, modo) {
    if (!questao || typeof questao !== 'object') {
      throw new TypeError('A questão atual é obrigatória para o bot tutor.');
    }
    const modoNormalizado = normalizarModo(modo);
    if (!modoNormalizado) {
      throw new RangeError('Modo do tutor inválido.');
    }

    const requisicao = {
      modo: modoNormalizado,
      operacao: texto(questao.operacao).toUpperCase(),
      dificuldade: texto(questao.dificuldade).toUpperCase(),
      tipoNumero: texto(questao.tipoNumero || 'INTEIROS').toUpperCase(),
    };

    for (const campo of CAMPOS_NUMERICOS) {
      const bruto = questao[campo];
      if (bruto === null || bruto === undefined || bruto === '') {
        continue;
      }
      const numero = Number(bruto);
      if (Number.isFinite(numero)) {
        requisicao[campo] = Math.trunc(numero);
      }
    }

    requisicao.valoresDigitados = valoresDigitadosDoDiagnostico(diagnostico);
    requisicao.divergentes = divergentesDoDiagnostico(diagnostico);
    requisicao.mensagemDiagnostico = limitar(diagnostico?.mensagem || '', MAX_MENSAGEM);
    return requisicao;
  }

  function dividirPassosTutorial(textoBruto) {
    const bruto = texto(textoBruto);
    if (!bruto) {
      return [];
    }

    const passos = [];
    for (const linha of bruto.split(/\r?\n/)) {
      const limpa = linha.trim()
        .replace(/^(?:passo\s*\d+\s*[:\-.)]\s*)/i, '')
        .replace(/^\d+\s*[).:\-]\s*/, '')
        .replace(/^[-*•]\s+/, '')
        .trim();
      if (limpa) {
        passos.push(limpa);
      }
    }

    if (passos.length < 2) {
      const frases = bruto
        .split(/(?<=[.!?])\s+/)
        .map((frase) => frase.trim())
        .filter(Boolean);
      passos.length = 0;
      passos.push(...frases);
    }

    return passos.slice(0, MAX_PASSOS).map((passo) => limitar(passo, 600));
  }

  function normalizarListaPassos(passos) {
    return (Array.isArray(passos) ? passos : [])
      .map((passo) => limitar(passo, 600))
      .filter(Boolean)
      .slice(0, MAX_PASSOS);
  }

  function nomeOperacao(operacao) {
    switch (texto(operacao).toUpperCase()) {
      case 'SOMA': return 'adição';
      case 'SUBTRACAO': return 'subtração';
      case 'MULTIPLICACAO': return 'multiplicação';
      case 'DIVISAO': return 'divisão';
      default: return 'matemática';
    }
  }

  function listar(itens) {
    if (itens.length === 0) {
      return '';
    }
    if (itens.length === 1) {
      return itens[0];
    }
    if (itens.length === 2) {
      return itens[0] + ' e ' + itens[1];
    }
    return itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1];
  }

  function dicaPorCategorias(categorias, requisicao) {
    const dicas = [];
    if (categorias.has('emprestimo')) {
      dicas.push('lembre-se de pedir emprestado à casa vizinha da esquerda: ela diminui 1 e a casa atual ganha 10');
    }
    if (categorias.has('vaiUm')) {
      dicas.push("confira se o 'vai um' foi somado à coluna seguinte");
    }
    if (categorias.has('linhaParcial')) {
      dicas.push('multiplique cada algarismo com calma e desloque a linha da dezena uma casa para a esquerda');
    }
    if (categorias.has('virgula') || categorias.has('casa')) {
      dicas.push('conte as casas depois da vírgula e alinhe os números pela vírgula');
    }
    if (categorias.has('quociente')) {
      dicas.push('veja quantas vezes o divisor cabe no dividendo parcial antes de escrever o quociente');
    }
    if (categorias.has('resto')) {
      dicas.push('depois de multiplicar e subtrair, confira se o resto ficou menor que o divisor');
    }
    if (categorias.has('subtracao')) {
      dicas.push('confira a subtração intermediária coluna por coluna');
    }
    if (categorias.has('mmc')) {
      dicas.push('o denominador comum precisa ser o menor múltiplo comum dos denominadores');
    }
    if (categorias.has('numerador')) {
      dicas.push('divida o denominador comum pelo de baixo e multiplique pelo de cima para achar cada numerador');
    }
    if (categorias.has('denominador')) {
      dicas.push('confira se o denominador da resposta é o mesmo denominador comum');
    }
    if (dicas.length === 0) {
      switch (texto(requisicao?.operacao).toUpperCase()) {
        case 'MULTIPLICACAO':
          dicas.push('revise a tabuada do fator e o deslocamento das linhas parciais');
          break;
        case 'DIVISAO':
          dicas.push('faça o passo de multiplicar, subtrair e descer o próximo algarismo com calma');
          break;
        case 'SUBTRACAO':
          dicas.push('comece pela unidade e peça emprestado quando o número de cima for menor');
          break;
        default:
          if (texto(requisicao?.tipoNumero).toUpperCase() === 'FRACOES') {
            dicas.push('encontre o denominador comum antes de somar ou subtrair os numeradores');
          } else {
            dicas.push("some coluna por coluna da direita para a esquerda, sem esquecer o 'vai um'");
          }
      }
    }
    return 'Dica: ' + listar(dicas) + '.';
  }

  function explicacaoLocal(requisicao) {
    const divergentes = Array.isArray(requisicao?.divergentes)
      ? requisicao.divergentes
      : [];
    const rotulos = [];
    const categorias = new Set();
    for (const divergencia of divergentes) {
      const rotulo = texto(divergencia?.rotulo);
      if (rotulo && !rotulos.includes(rotulo)) {
        rotulos.push(rotulo);
      }
      const categoria = texto(divergencia?.categoria);
      if (categoria) {
        categorias.add(categoria);
      }
    }

    const alvo = rotulos.length > 0
      ? 'confira ' + listar(rotulos)
      : 'confira o passo que ficou diferente antes de tentar de novo';
    return 'Vamos entender juntos! Na conta de '
      + nomeOperacao(requisicao?.operacao) + ', ' + alvo + '. '
      + dicaPorCategorias(categorias, requisicao)
      + ' Tente refazer esse passo com calma: você consegue!';
  }

  function passosTutorialLocal(requisicao) {
    const a = texto(requisicao?.numeroA) || 'primeiro número';
    const b = texto(requisicao?.numeroB) || 'segundo número';
    const operacao = texto(requisicao?.operacao).toUpperCase();
    const tipoNumero = texto(requisicao?.tipoNumero).toUpperCase();

    if (tipoNumero === 'FRACOES') {
      return [
        'Encontre o denominador comum entre as frações da conta (numeradores ' + a + ' e ' + b + ').',
        'Divida o denominador comum pelo de baixo e multiplique pelo de cima para achar os numeradores equivalentes.',
        'Some ou subtraia os numeradores mantendo o denominador comum.',
        'Confira o numerador e o denominador antes de enviar a resposta.',
      ];
    }
    if (operacao === 'SUBTRACAO') {
      return [
        'Alinhe ' + a + ' e ' + b + ' pela unidade (e pela vírgula, se houver).',
        'Comece pela unidade e verifique se é preciso pedir emprestado à casa da esquerda.',
        'Continue coluna por coluna, diminuindo 1 na casa vizinha quando pedir emprestado.',
        'Confira o resultado final de cada coluna antes de enviar.',
      ];
    }
    if (operacao === 'MULTIPLICACAO') {
      return [
        'Multiplique ' + a + ' pela unidade de ' + b + ' e escreva a primeira linha.',
        'Multiplique pela dezena e desloque essa linha uma casa para a esquerda.',
        'Some as linhas parciais com cuidado, lembrando dos transportes.',
        'Se houver vírgula, conte as casas decimais dos dois fatores e coloque a vírgula no resultado.',
      ];
    }
    if (operacao === 'DIVISAO') {
      return [
        'Veja quantas vezes o divisor ' + b + ' cabe na parte inicial do dividendo ' + a + '.',
        'Multiplique esse quociente pelo divisor e subtraia do dividendo parcial.',
        'Desça o próximo algarismo e repita o passo até terminar.',
        'Confira o quociente e veja se o resto ficou menor que o divisor.',
      ];
    }
    return [
      'Alinhe ' + a + ' e ' + b + ' pela unidade (e pela vírgula, se houver).',
      'Comece pela unidade e some os algarismos dessa coluna.',
      "Se passar de 9, anote o 'vai um' e some na próxima coluna.",
      'Confira o resultado final de cada coluna antes de enviar.',
    ];
  }

  function respostaFallbackTutor(requisicao) {
    const tutorial = texto(requisicao?.modo).toUpperCase() === MODO_TUTORIAL;
    if (tutorial) {
      return {
        modo: MODO_TUTORIAL,
        explicacao: null,
        passos: passosTutorialLocal(requisicao),
        fallback: true,
        origem: 'LOCAL',
      };
    }
    return {
      modo: MODO_EXPLICAR_ERRO,
      explicacao: explicacaoLocal(requisicao),
      passos: null,
      fallback: true,
      origem: 'LOCAL',
    };
  }

  function normalizarRespostaTutor(dados, requisicao, modo) {
    const modoNormalizado = normalizarModo(modo) || MODO_EXPLICAR_ERRO;
    if (!dados || typeof dados !== 'object') {
      return respostaFallbackTutor({ ...requisicao, modo: modoNormalizado });
    }
    const fallback = Boolean(dados.fallback);
    const origem = texto(dados.origem) || (fallback ? 'LOCAL' : 'OPENROUTER');
    const explicacao = limitar(dados.explicacao, 4000);

    if (modoNormalizado === MODO_TUTORIAL) {
      let passos = normalizarListaPassos(dados.passos);
      if (passos.length < 2 && explicacao) {
        passos = dividirPassosTutorial(explicacao);
      }
      if (passos.length < 2) {
        return respostaFallbackTutor({ ...requisicao, modo: MODO_TUTORIAL });
      }
      return {
        modo: MODO_TUTORIAL,
        explicacao: null,
        passos,
        fallback,
        origem,
      };
    }

    if (!explicacao) {
      return respostaFallbackTutor({ ...requisicao, modo: MODO_EXPLICAR_ERRO });
    }
    return {
      modo: MODO_EXPLICAR_ERRO,
      explicacao,
      passos: null,
      fallback,
      origem,
    };
  }

  function criarNavegacaoTutorial(passos) {
    const lista = normalizarListaPassos(passos);
    let indice = 0;

    return {
      passos: lista,
      get indice() {
        return indice;
      },
      atual() {
        return lista[indice] ?? '';
      },
      total() {
        return lista.length;
      },
      posicao() {
        return { atual: lista.length === 0 ? 0 : indice + 1, total: lista.length };
      },
      temAnterior() {
        return indice > 0;
      },
      temProximo() {
        return indice < lista.length - 1;
      },
      anterior() {
        if (indice > 0) {
          indice -= 1;
        }
        return lista[indice] ?? '';
      },
      proximo() {
        if (indice < lista.length - 1) {
          indice += 1;
        }
        return lista[indice] ?? '';
      },
    };
  }

  const exportacoes = {
    MODO_EXPLICAR_ERRO,
    MODO_TUTORIAL,
    MODOS_TUTOR,
    MAX_PASSOS,
    limitar,
    normalizarModo,
    resolverUrlTutor: urlTutorDe,
    montarRequisicaoTutor,
    dividirPassosTutorial,
    respostaFallbackTutor,
    normalizarRespostaTutor,
    criarNavegacaoTutorial,
    urlTutorDe,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.Tutor = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
