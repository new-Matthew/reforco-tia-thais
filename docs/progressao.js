'use strict';

(function (raiz) {
  const Calculos = (typeof module !== 'undefined' && module.exports)
    ? require('./calculos.js')
    : raiz.Calculos;
  const Fracao = (typeof module !== 'undefined' && module.exports)
    ? require('./fracao.js')
    : raiz.Fracao;
  const Divisao = (typeof module !== 'undefined' && module.exports)
    ? require('./divisao.js')
    : raiz.Divisao;
  const Multiplicacao = (typeof module !== 'undefined' && module.exports)
    ? require('./multiplicacao.js')
    : raiz.Multiplicacao;
  const AdicaoSubtracao = (typeof module !== 'undefined' && module.exports)
    ? require('./adicao-subtracao.js')
    : raiz.AdicaoSubtracao;

  const {
    DIGITOS_POR_DIFICULDADE,
    META_NIVEL,
    NIVEIS_DIFICULDADE,
    NIVEIS_DIFICULDADE_DIVISAO,
    NIVEIS_DIFICULDADE_FRACOES,
    NIVEIS_DIFICULDADE_MULTIPLICACAO,
    NIVEIS_DIFICULDADE_SOMA,
    NIVEIS_DIFICULDADE_SUBTRACAO,
  } = Calculos;
  const {
    ehFracao,
    seletoresDicaAtualFracao,
  } = Fracao;
  const {
    divisaoDecimalEquivalente,
    ehDivisaoDecimal,
    ehDivisaoDificil,
    seletoresDicaAtualDivisaoDificil,
  } = Divisao;
  const {
    ehMultiplicacaoGuiada,
    seletoresDicaAtualMultiplicacaoDificil,
  } = Multiplicacao;
  const {
    ehSomaGuiada,
    ehSubtracaoGuiada,
    seletoresDicaAtualSomaDificil,
    seletoresDicaAtualSubtracaoDificil,
  } = AdicaoSubtracao;

function seletoresDicaAtual(estado, el) {
  if (ehFracao(estado && estado.questao)) {
    return seletoresDicaAtualFracao(estado, el);
  }
  if (ehDivisaoDecimal(estado && estado.questao)
    && !divisaoDecimalEquivalente(estado.questao)) {
    return [];
  }
  if (ehMultiplicacaoGuiada(estado && estado.questao)) {
    return seletoresDicaAtualMultiplicacaoDificil(estado, el);
  }
  if (ehSomaGuiada(estado && estado.questao)) {
    return seletoresDicaAtualSomaDificil(estado, el);
  }
  if (ehSubtracaoGuiada(estado && estado.questao)) {
    return seletoresDicaAtualSubtracaoDificil(estado, el);
  }
  if (ehDivisaoDificil(estado && estado.questao)) {
    return seletoresDicaAtualDivisaoDificil(estado, el);
  }
  return [];
}

/*
- Só existem caixinhas de "vai um" entre as colunas dos operandos: uma acima
- das dezenas (2 dígitos), duas acima das dezenas e centenas (3 dígitos) ou
- três acima das dezenas, centenas e milhares (4 dígitos). O transporte final,
- que vira o dígito extra do resultado, é calculado sozinho.
 */
function quantidadeCaixasVaiUm(dificuldade) {
  const digitos = DIGITOS_POR_DIFICULDADE[dificuldade];
  if (!digitos) {
    throw new Error('Dificuldade inválida: ' + dificuldade);
  }
  return digitos - 1;
}

function niveisDificuldade(operacao, tipoNumero = 'INTEIROS') {
  if (tipoNumero === 'FRACOES') {
    return NIVEIS_DIFICULDADE_FRACOES;
  }
  if (operacao === 'MULTIPLICACAO') {
    return NIVEIS_DIFICULDADE_MULTIPLICACAO;
  }
  if (operacao === 'SOMA') {
    return NIVEIS_DIFICULDADE_SOMA;
  }
  if (operacao === 'SUBTRACAO') {
    return NIVEIS_DIFICULDADE_SUBTRACAO;
  }
  if (operacao === 'DIVISAO') {
    return NIVEIS_DIFICULDADE_DIVISAO;
  }
  return NIVEIS_DIFICULDADE;
}

function proximaDificuldade(dificuldade, operacao = 'SOMA', tipoNumero = 'INTEIROS') {
  const niveis = niveisDificuldade(operacao, tipoNumero);
  const indice = niveis.indexOf(dificuldade);
  if (indice === -1) {
    throw new Error('Dificuldade inválida: ' + dificuldade);
  }
  return niveis[indice + 1] ?? null;
}

function dificuldadePermitida(dificuldade, operacao, tipoNumero = 'INTEIROS') {
  const niveis = niveisDificuldade(operacao, tipoNumero);
  return niveis.includes(dificuldade) ? dificuldade : niveis[niveis.length - 1];
}

function calcularProgresso(sequencia, meta = META_NIVEL) {
  if (!Number.isFinite(meta) || meta <= 0) {
    return 0;
  }
  const acertos = Math.max(0, Number(sequencia) || 0);
  return Math.min(acertos / meta, 1);
}

/*
- Resolve o efeito de uma resposta no streak e no nível. Acertos enchem a
- barra; erros e acertos parciais zeram. Ao completar a meta, o nível sobe
- automaticamente (ou a rodada recomeça no nível máximo).
 */
function resolverProgresso(
  sequenciaAtual,
  dificuldadeAtual,
  correto,
  meta = META_NIVEL,
  operacao = 'SOMA',
  tipoNumero = 'INTEIROS',
) {
  const resultadoBase = {
    sequencia: 0,
    progresso: 0,
    subiuNivel: false,
    nivelMaximo: false,
    dificuldade: dificuldadeAtual,
  };

  if (!correto) {
    return resultadoBase;
  }

  const sequencia = Math.max(0, Number(sequenciaAtual) || 0) + 1;
  if (sequencia < meta) {
    return {
      ...resultadoBase,
      sequencia,
      progresso: calcularProgresso(sequencia, meta),
    };
  }

  const proxima = proximaDificuldade(dificuldadeAtual, operacao, tipoNumero);
  return {
    sequencia: 0,
    progresso: 1,
    subiuNivel: Boolean(proxima),
    nivelMaximo: !proxima,
    dificuldade: proxima ?? dificuldadeAtual,
  };
}

  const exportacoes = {
    seletoresDicaAtual,
    quantidadeCaixasVaiUm,
    niveisDificuldade,
    proximaDificuldade,
    dificuldadePermitida,
    calcularProgresso,
    resolverProgresso,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.Progressao = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
