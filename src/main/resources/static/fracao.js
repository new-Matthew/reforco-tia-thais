'use strict';

(function (raiz) {
function ehFracao(questao) {
  return Boolean(questao) && questao.tipoNumero === 'FRACOES';
}

function ehFracaoMedia(questao) {
  return ehFracao(questao) && questao.dificuldade === 'MEDIO';
}

function ehFracaoDificil(questao) {
  return ehFracao(questao) && questao.dificuldade === 'DIFICIL';
}

function ehFracaoGuiada(questao) {
  return ehFracaoMedia(questao) || ehFracaoDificil(questao);
}

function ehSubtracaoFracao(questao) {
  return ehFracao(questao) && questao.operacao === 'SUBTRACAO';
}

function simboloOperacaoFracao(questao) {
  return ehSubtracaoFracao(questao) ? '−' : '+';
}

function verboOperacaoFracao(questao) {
  return ehSubtracaoFracao(questao) ? 'subtraia' : 'some';
}

function tituloAcaoFracao(questao) {
  return ehSubtracaoFracao(questao) ? 'Subtraia' : 'Some';
}

function rotuloResultadoFracao(questao) {
  return ehSubtracaoFracao(questao) ? 'Subtração final' : 'Soma final';
}

function calcularMdcFracao(numeroA, numeroB) {
  let a = Math.abs(Math.trunc(Number(numeroA) || 0));
  let b = Math.abs(Math.trunc(Number(numeroB) || 0));
  while (b !== 0) {
    const resto = a % b;
    a = b;
    b = resto;
  }
  return a;
}

function calcularMmcFracao(numeroA, numeroB) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  if (a === 0 || b === 0) {
    return 0;
  }
  return (a / calcularMdcFracao(a, b)) * b;
}

function calcularMmcListaFracao(valores) {
  const lista = (Array.isArray(valores) ? valores : [])
    .map((valor) => Math.abs(Math.trunc(Number(valor) || 0)))
    .filter((numero) => numero > 0);
  if (lista.length === 0) {
    return 0;
  }
  return lista.reduce((mmc, numero) => calcularMmcFracao(mmc, numero), 1);
}

function parcelasFracao(questao) {
  const montar = (chave, numerador, denominador) => ({
    chave,
    numerador: Number(numerador) || 0,
    denominador: Number(denominador) || 0,
  });
  const parcelas = [
    montar('A', questao?.numeroA, questao?.denominadorA || questao?.denominador),
    montar('B', questao?.numeroB, questao?.denominadorB || questao?.denominador),
  ];
  if (questao?.numeroC !== undefined && questao?.numeroC !== null) {
    parcelas.push(montar('C', questao.numeroC, questao.denominadorC));
  }
  return parcelas;
}

function denominadorComumFracoes(questao) {
  if (!ehFracao(questao)) {
    return 0;
  }
  if (ehFracaoDificil(questao)) {
    const informado = Number(questao.denominadorComum);
    if (Number.isInteger(informado) && informado > 0) {
      return informado;
    }
    return calcularMmcListaFracao([
      questao.denominadorA,
      questao.denominadorB,
      questao.denominadorC,
    ]);
  }
  if (ehFracaoMedia(questao)) {
    const informado = Number(questao.denominadorComum);
    if (Number.isInteger(informado) && informado > 0) {
      return informado;
    }
    return calcularMmcFracao(questao.denominadorA, questao.denominadorB);
  }
  return Number(questao.denominador) || 0;
}

/*
- Monta as frações equivalentes da etapa 2. Usa os valores enviados pelo
- servidor quando existem e recalcula a partir dos denominadores originais
- como fallback, mantendo a tela e a correção sempre coerentes.
 */
function fracoesEquivalentes(questao) {
  const comum = denominadorComumFracoes(questao);
  if (!comum) {
    return null;
  }
  const denominadorA = Number(questao.denominadorA) || comum;
  const denominadorB = Number(questao.denominadorB) || comum;
  const fatorA = comum / denominadorA;
  const fatorB = comum / denominadorB;
  const numeradorA = Number(questao.numeroA) || 0;
  const numeradorB = Number(questao.numeroB) || 0;
  const numeradorEquivalenteA = Number.isInteger(Number(questao.numeradorEquivalenteA))
    ? Number(questao.numeradorEquivalenteA)
    : numeradorA * fatorA;
  const numeradorEquivalenteB = Number.isInteger(Number(questao.numeradorEquivalenteB))
    ? Number(questao.numeradorEquivalenteB)
    : numeradorB * fatorB;
  const subtracao = ehSubtracaoFracao(questao);
  const equivalentes = {
    denominadorA,
    denominadorB,
    denominadorComum: comum,
    fatorA,
    fatorB,
    numeradorEquivalenteA,
    numeradorEquivalenteB,
    numeradorSoma: subtracao
      ? numeradorEquivalenteA - numeradorEquivalenteB
      : numeradorEquivalenteA + numeradorEquivalenteB,
  };

  if (questao.numeroC !== undefined && questao.numeroC !== null) {
    const denominadorC = Number(questao.denominadorC) || comum;
    const fatorC = comum / denominadorC;
    const numeradorC = Number(questao.numeroC) || 0;
    const numeradorEquivalenteC = Number.isInteger(Number(questao.numeradorEquivalenteC))
      ? Number(questao.numeradorEquivalenteC)
      : numeradorC * fatorC;
    equivalentes.denominadorC = denominadorC;
    equivalentes.fatorC = fatorC;
    equivalentes.numeradorEquivalenteC = numeradorEquivalenteC;
    equivalentes.numeradorSoma += subtracao
      ? -numeradorEquivalenteC
      : numeradorEquivalenteC;
  }

  return equivalentes;
}

function simplificacaoFracao(questao) {
  const equivalentes = fracoesEquivalentes(questao);
  if (!equivalentes) {
    return null;
  }
  const mdc = calcularMdcFracao(
    equivalentes.numeradorSoma,
    equivalentes.denominadorComum,
  );
  const divisor = mdc > 1 ? mdc : 1;
  return {
    mdc: divisor,
    precisaSimplificar: divisor > 1,
    numeradorSoma: equivalentes.numeradorSoma,
    denominadorComum: equivalentes.denominadorComum,
    numerador: equivalentes.numeradorSoma / divisor,
    denominador: equivalentes.denominadorComum / divisor,
  };
}

function normalizarInteiroFracao(valor) {
  const texto = String(valor ?? '').trim();
  if (texto === '') {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

function ehPrimoFracao(valor) {
  const numero = normalizarInteiroFracao(valor);
  if (numero === null || numero < 2) {
    return false;
  }
  if (numero === 2) {
    return true;
  }
  if (numero % 2 === 0) {
    return false;
  }
  const limite = Math.floor(Math.sqrt(numero));
  for (let divisor = 3; divisor <= limite; divisor += 2) {
    if (numero % divisor === 0) {
      return false;
    }
  }
  return true;
}

function fatorPrimoDivideValoresFracao(valores, fator) {
  const numero = normalizarInteiroFracao(fator);
  if (!ehPrimoFracao(numero)) {
    return false;
  }
  return (Array.isArray(valores) ? valores : []).some((valor) => {
    const atual = normalizarInteiroFracao(valor);
    return atual !== null && atual > 1 && atual % numero === 0;
  });
}

function proximaLinhaFatoracaoFracao(valores, fator) {
  const divisor = normalizarInteiroFracao(fator);
  if (divisor === null || divisor < 2) {
    return (Array.isArray(valores) ? valores : [])
      .map((valor) => Math.max(1, Math.trunc(Number(valor) || 1)));
  }
  return (Array.isArray(valores) ? valores : []).map((valor) => {
    const atual = Math.max(1, Math.trunc(Number(valor) || 1));
    return atual % divisor === 0 ? atual / divisor : atual;
  });
}

function fatoracaoFracaoConcluida(valores) {
  const lista = Array.isArray(valores) ? valores : [];
  return lista.length > 0 && lista.every((valor) => Number(valor) === 1);
}

function produtoFatoresFracao(fatores) {
  return (Array.isArray(fatores) ? fatores : []).reduce((produto, fator) => {
    const numero = normalizarInteiroFracao(fator);
    return numero === null || numero < 2 ? produto : produto * numero;
  }, 1);
}

function seletorCampoConversaoFracaoMedia(fracao, campo) {
  return '.fracao-conversao-' + campo + '[data-fracao="' + fracao + '"]';
}

function lerConversoesFracaoMedia(el) {
  const ler = (fracao, campo) => {
    const elemento = el?.conta?.querySelector?.(
      seletorCampoConversaoFracaoMedia(fracao, campo),
    );
    return elemento ? elemento.value : '';
  };
  const conversoes = {
    A: { fator: ler('A', 'fator'), numerador: ler('A', 'numerador') },
    B: { fator: ler('B', 'fator'), numerador: ler('B', 'numerador') },
  };
  const existeC = el?.conta?.querySelector?.(
    seletorCampoConversaoFracaoMedia('C', 'fator'),
  );
  if (existeC) {
    conversoes.C = {
      fator: ler('C', 'fator'),
      numerador: ler('C', 'numerador'),
    };
  }
  return conversoes;
}

/*
- Avalia as duas mini-contas "divide pelo de baixo, multiplica pelo de cima".
- Devolve o estado de cada fração e o primeiro campo que ainda precisa de
- atenção, usado tanto pelo foco automático quanto pela dica progressiva.
 */
function avaliarConversoesFracaoMedia(equivalentes, valores) {
  if (!equivalentes) {
    return { cartoes: [], completa: false, pendente: null };
  }
  const esperados = [
    {
      fracao: 'A',
      fator: equivalentes.fatorA,
      numerador: equivalentes.numeradorEquivalenteA,
    },
    {
      fracao: 'B',
      fator: equivalentes.fatorB,
      numerador: equivalentes.numeradorEquivalenteB,
    },
  ];
  if (Number.isInteger(Number(equivalentes.fatorC))) {
    esperados.push({
      fracao: 'C',
      fator: equivalentes.fatorC,
      numerador: equivalentes.numeradorEquivalenteC,
    });
  }
  const cartoes = esperados.map((esperado) => {
    const entrada = (valores && valores[esperado.fracao]) || {};
    const fator = normalizarInteiroFracao(entrada.fator);
    const numerador = normalizarInteiroFracao(entrada.numerador);
    return {
      fracao: esperado.fracao,
      fator,
      numerador,
      fatorEsperado: esperado.fator,
      numeradorEsperado: esperado.numerador,
      fatorCorreto: fator === esperado.fator,
      numeradorCorreto: numerador === esperado.numerador,
      completa: fator === esperado.fator && numerador === esperado.numerador,
    };
  });
  const pendenteCartao = cartoes.find((cartao) => !cartao.completa) || null;
  const pendente = pendenteCartao
    ? {
      fracao: pendenteCartao.fracao,
      campo: pendenteCartao.fatorCorreto ? 'numerador' : 'fator',
    }
    : null;
  return {
    cartoes,
    completa: cartoes.every((cartao) => cartao.completa),
    pendente,
  };
}

function descreverConversaoFracaoMedia(cartao, comum, numerador, denominador) {
  if (cartao.completa) {
    return 'Isso! ' + comum + ' ÷ ' + denominador + ' = ' + cartao.fatorEsperado
      + ' e ' + cartao.fatorEsperado + ' × ' + numerador + ' = '
      + cartao.numeradorEsperado + '.';
  }
  if (cartao.fator === null) {
    return 'Comece dividindo ' + comum + ' por ' + denominador + '.';
  }
  if (!cartao.fatorCorreto) {
    return 'Ainda não. Quantas vezes ' + denominador + ' cabe em ' + comum + '?';
  }
  if (cartao.numerador === null) {
    return 'Boa! Agora multiplique ' + cartao.fator + ' por ' + numerador + '.';
  }
  return 'Confira a multiplicação: ' + cartao.fator + ' × ' + numerador + '.';
}

function tipoNumeroDisponivel(operacao, tipoNumero) {
  if (tipoNumero === 'FRACOES') {
    return operacao === 'SOMA' || operacao === 'SUBTRACAO';
  }
  return tipoNumero === 'INTEIROS' || tipoNumero === 'DECIMAIS';
}

function rotuloBarraFracao(numerador, denominador) {
  return numerador + ' de ' + denominador
    + (denominador === 1 ? ' parte preenchida' : ' partes preenchidas');
}

function seletoresDicaFracao(alvo) {
  const mapa = {
    numerador: ['.fracao-campo-numerador', '.fracao-barra-parcela'],
    denominador: ['.fracao-campo-denominador', '.fracao-barra-resultado'],
    numeradorErro: ['.fracao-campo-numerador', '.fracao-barra-resultado'],
    denominadorErro: ['.fracao-campo-denominador', '.fracao-barra-resultado'],
    denominadorComum: ['.fracao-campo-comum', '.fracao-barra-comum'],
    denominadorComumErro: ['.fracao-campo-comum', '.fracao-barra-comum'],
  };
  return mapa[alvo] ?? [];
}

function seletoresDicaAtualFracao(estado, el) {
  const questao = estado && estado.questao;
  if (!ehFracao(questao) || !el || !el.conta) {
    return [];
  }
  if (ehFracaoDificil(questao)) {
    return seletoresDicaAtualFracaoDificil(estado, el);
  }
  if (ehFracaoMedia(questao)) {
    return seletoresDicaAtualFracaoMedia(estado, el);
  }
  const campoNumerador = el.conta.querySelector('.fracao-campo-numerador');
  const campoDenominador = el.conta.querySelector('.fracao-campo-denominador');
  const textoNumerador = String(campoNumerador?.value ?? '').trim();
  const textoDenominador = String(campoDenominador?.value ?? '').trim();
  const numerador = textoNumerador === '' ? null : Number(textoNumerador);
  const denominador = textoDenominador === '' ? null : Number(textoDenominador);

  let alvo = null;
  const numeradorEsperado = ehSubtracaoFracao(questao)
    ? questao.numeroA - questao.numeroB
    : questao.numeroA + questao.numeroB;
  if (estado.questaoRespondida) {
    if (numerador !== numeradorEsperado) {
      alvo = 'numeradorErro';
    } else if (denominador !== questao.denominador) {
      alvo = 'denominadorErro';
    }
  } else if (numerador === null) {
    alvo = 'numerador';
  } else if (denominador === null) {
    alvo = 'denominador';
  }
  return seletoresDicaFracao(alvo);
}

function seletoresDicaFracaoMedia(alvo) {
  const mapa = {
    denominadorComum: ['.fracao-fatoracao-linha.ativa .fracao-fator-primo'],
    denominadorComumErro: ['.fracao-fatoracao-linha.ativa .fracao-fator-primo'],
    numerador: ['.fracao-campo-numerador', '.fracao-barra-resultado'],
    denominador: ['.fracao-campo-denominador', '.fracao-barra-resultado'],
    numeradorErro: ['.fracao-campo-numerador', '.fracao-barra-resultado'],
    denominadorErro: ['.fracao-campo-denominador', '.fracao-barra-resultado'],
  };
  return mapa[alvo] ?? [];
}

function seletoresDicaAtualFracaoMedia(estado, el) {
  const questao = estado && estado.questao;
  if (!ehFracaoMedia(questao) || !el || !el.conta) {
    return [];
  }
  const campoComum = el.conta.querySelector('.fracao-campo-comum');
  const campoNumerador = el.conta.querySelector('.fracao-campo-numerador');
  const campoDenominador = el.conta.querySelector('.fracao-campo-denominador');
  const textoComum = String(campoComum?.value ?? '').trim();
  const textoNumerador = String(campoNumerador?.value ?? '').trim();
  const textoDenominador = String(campoDenominador?.value ?? '').trim();
  const comum = textoComum === '' ? null : Number(textoComum);
  const numerador = textoNumerador === '' ? null : Number(textoNumerador);
  const denominador = textoDenominador === '' ? null : Number(textoDenominador);
  const comumEsperado = denominadorComumFracoes(questao);
  const equivalentes = fracoesEquivalentes(questao);
  const numeradorEsperado = equivalentes ? equivalentes.numeradorSoma : 0;

  if (comum === null || comum !== comumEsperado) {
    return seletoresDicaFracaoMedia('denominadorComum');
  }

  const conversoes = avaliarConversoesFracaoMedia(
    equivalentes,
    lerConversoesFracaoMedia(el),
  );
  if (!conversoes.completa && conversoes.pendente) {
    return [seletorCampoConversaoFracaoMedia(
      conversoes.pendente.fracao,
      conversoes.pendente.campo,
    )];
  }

  let alvo = null;
  if (estado.questaoRespondida) {
    if (numerador !== numeradorEsperado) {
      alvo = 'numeradorErro';
    } else if (denominador !== comumEsperado) {
      alvo = 'denominadorErro';
    }
  } else if (numerador === null) {
    alvo = 'numerador';
  } else if (denominador === null) {
    alvo = 'denominador';
  }
  return seletoresDicaFracaoMedia(alvo);
}

function seletoresDicaAtualFracaoDificil(estado, el) {
  const questao = estado && estado.questao;
  if (!ehFracaoDificil(questao) || !el || !el.conta) {
    return [];
  }
  const campoComum = el.conta.querySelector('.fracao-campo-comum');
  const campoNumerador = el.conta.querySelector('.fracao-campo-numerador');
  const campoDenominador = el.conta.querySelector('.fracao-campo-denominador');
  const camposSoma = el.conta.querySelector('.fracao-soma-numerador');
  const campoDivisor = el.conta.querySelector('.fracao-mdc-divisor');
  const comum = normalizarInteiroFracao(campoComum?.value);
  const comumEsperado = denominadorComumFracoes(questao);
  const equivalentes = fracoesEquivalentes(questao);
  const simplificacao = simplificacaoFracao(questao);
  const resultado = avaliarEtapasFracaoDificil(equivalentes, simplificacao, {
    comum: campoComum?.value,
    conversoes: lerConversoesFracaoMedia(el),
    soma: camposSoma?.value,
    divisor: campoDivisor?.value,
  });

  if (comum === null || comum !== comumEsperado) {
    return ['.fracao-fatoracao-linha.ativa .fracao-fator-primo'];
  }
  if (!resultado.conversoes.completa && resultado.conversoes.pendente) {
    return [seletorCampoConversaoFracaoMedia(
      resultado.conversoes.pendente.fracao,
      resultado.conversoes.pendente.campo,
    )];
  }
  if (resultado.precisaSimplificar && !resultado.passo3) {
    return ['.fracao-soma-numerador'];
  }
  if (resultado.precisaSimplificar && !resultado.passo4) {
    return ['.fracao-mdc-divisor'];
  }

  const numerador = normalizarInteiroFracao(campoNumerador?.value);
  const denominador = normalizarInteiroFracao(campoDenominador?.value);
  const numeradorEsperado = simplificacao
    ? simplificacao.numerador
    : (equivalentes ? equivalentes.numeradorSoma : 0);
  const denominadorEsperado = simplificacao
    ? simplificacao.denominador
    : comumEsperado;
  if (estado.questaoRespondida) {
    if (numerador !== numeradorEsperado) {
      return ['.fracao-campo-numerador', '.fracao-barra-resultado'];
    }
    if (denominador !== denominadorEsperado) {
      return ['.fracao-campo-denominador', '.fracao-barra-resultado'];
    }
    return [];
  }
  if (numerador === null) {
    return ['.fracao-campo-numerador', '.fracao-barra-resultado'];
  }
  if (denominador === null) {
    return ['.fracao-campo-denominador', '.fracao-barra-resultado'];
  }
  return [];
}


function avaliarEtapasFracaoDificil(equivalentes, simplificacao, valores = {}) {
  const comum = normalizarInteiroFracao(valores.comum);
  const comumEsperado = Number(equivalentes?.denominadorComum) || 0;
  const passo1 = comum !== null && comumEsperado > 0 && comum === comumEsperado;
  const conversoes = avaliarConversoesFracaoMedia(
    equivalentes,
    valores.conversoes ?? {},
  );
  const passo2 = passo1 && conversoes.completa;
  const soma = normalizarInteiroFracao(valores.soma);
  const somaEsperada = Number(equivalentes?.numeradorSoma) || 0;
  const precisaSimplificar = Boolean(simplificacao?.precisaSimplificar);
  const passo3 = passo2 && (!precisaSimplificar || soma === somaEsperada);
  const divisor = normalizarInteiroFracao(valores.divisor);
  const passo4 = passo3
    && (!precisaSimplificar || divisor === simplificacao.mdc);
  return {
    passo1,
    passo2,
    passo3,
    passo4,
    conversoes,
    somaEsperada,
    precisaSimplificar,
  };
}

  const exportacoes = {
    ehFracao,
    ehFracaoMedia,
    ehFracaoDificil,
    ehFracaoGuiada,
    ehSubtracaoFracao,
    simboloOperacaoFracao,
    verboOperacaoFracao,
    tituloAcaoFracao,
    rotuloResultadoFracao,
    calcularMdcFracao,
    calcularMmcFracao,
    calcularMmcListaFracao,
    parcelasFracao,
    denominadorComumFracoes,
    fracoesEquivalentes,
    simplificacaoFracao,
    normalizarInteiroFracao,
    ehPrimoFracao,
    fatorPrimoDivideValoresFracao,
    proximaLinhaFatoracaoFracao,
    fatoracaoFracaoConcluida,
    produtoFatoresFracao,
    seletorCampoConversaoFracaoMedia,
    lerConversoesFracaoMedia,
    avaliarConversoesFracaoMedia,
    descreverConversaoFracaoMedia,
    tipoNumeroDisponivel,
    rotuloBarraFracao,
    seletoresDicaFracao,
    seletoresDicaAtualFracao,
    seletoresDicaFracaoMedia,
    seletoresDicaAtualFracaoMedia,
    seletoresDicaAtualFracaoDificil,
    avaliarEtapasFracaoDificil,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.Fracao = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
