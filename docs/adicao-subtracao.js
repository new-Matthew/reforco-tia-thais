'use strict';

(function (raiz) {
  const Calculos = (typeof module !== 'undefined' && module.exports)
    ? require('./calculos.js')
    : raiz.Calculos;
  const Divisao = (typeof module !== 'undefined' && module.exports)
    ? require('./divisao.js')
    : raiz.Divisao;
  const LousaFoco = (typeof module !== 'undefined' && module.exports)
    ? require('./lousa-foco.js')
    : raiz.LousaFoco;

  const {
    CASAS_DECIMAIS_SOMA,
    CLASSE_DICA_CARRY,
    ROTULOS_COLUNA,
    calcularEmprestimos,
    calcularVaiUm,
    digitosDosOperandos,
  } = Calculos;
  const {
    casasDecimaisDivisao,
    ehDivisaoDecimal,
  } = Divisao;
  const {
    chaveAlvoFoco,
    ordemFocoSoma,
    preenchidosNaOrdem,
    primeiroItemVazioOrdem,
  } = LousaFoco;

function ehSomaDificil(questao) {
  return Boolean(questao)
    && questao.operacao === 'SOMA'
    && questao.dificuldade === 'DIFICIL';
}

function ehSomaDecimal(questao) {
  return Boolean(questao)
    && questao.operacao === 'SOMA'
    && questao.tipoNumero === 'DECIMAIS';
}

function ehSubtracaoDecimal(questao) {
  return Boolean(questao)
    && questao.operacao === 'SUBTRACAO'
    && questao.tipoNumero === 'DECIMAIS';
}

function ehOperacaoDecimal(questao) {
  return ehSomaDecimal(questao) || ehSubtracaoDecimal(questao);
}

function ehSomaGuiada(questao) {
  return ehSomaDificil(questao) || ehSomaDecimal(questao);
}

function ehSubtracaoGuiada(questao) {
  return ehSubtracaoDificil(questao) || ehSubtracaoDecimal(questao);
}

function casasDecimaisMaximas(questao) {
  if (ehDivisaoDecimal(questao)) {
    return casasDecimaisDivisao(questao);
  }
  return ehOperacaoDecimal(questao) ? CASAS_DECIMAIS_SOMA : 0;
}

function digitosEscalados(valor, quantidade) {
  let numero = Math.abs(Math.trunc(Number(valor) || 0));
  const total = Math.max(0, Math.trunc(Number(quantidade) || 0));
  const digitos = [];

  for (let indice = 0; indice < total; indice += 1) {
    digitos.push(numero % 10);
    numero = Math.floor(numero / 10);
  }
  return digitos;
}

function digitosSomaDecimal(dificuldade, casasDecimais = CASAS_DECIMAIS_SOMA) {
  const casas = Math.max(1, Math.trunc(Number(casasDecimais) || CASAS_DECIMAIS_SOMA));
  return digitosDosOperandos(dificuldade, 'SOMA') + casas;
}

function quantidadeCaixasVaiUmDecimal(
  dificuldade,
  casasDecimais = CASAS_DECIMAIS_SOMA,
) {
  return digitosSomaDecimal(dificuldade, casasDecimais) - 1;
}

function colunasInteirasSomaDecimal(dificuldade) {
  return digitosDosOperandos(dificuldade, 'SOMA') + 1;
}

function colunaGradeDecimal(indice, colunasInteiras, casasDecimais) {
  const casas = Math.max(1, Math.trunc(Number(casasDecimais) || CASAS_DECIMAIS_SOMA));
  const inteiras = Math.max(1, Math.trunc(Number(colunasInteiras) || 1));
  const colunaVirgula = inteiras + 2;

  if (indice < casas) {
    return colunaVirgula + casas - indice;
  }
  return inteiras + 1 - (indice - casas);
}

function colunaGradeSomaDecimal(
  indice,
  dificuldade,
  casasDecimais = CASAS_DECIMAIS_SOMA,
) {
  return colunaGradeDecimal(
    indice,
    colunasInteirasSomaDecimal(dificuldade),
    casasDecimais,
  );
}

function colunasInteirasSubtracaoDecimal(dificuldade) {
  return digitosDosOperandos(dificuldade, 'SUBTRACAO');
}

function digitosParteInteiraDecimal(valor) {
  const escala = 10 ** CASAS_DECIMAIS_SOMA;
  const inteiro = Math.floor(
    Math.abs(Math.trunc(Number(valor) || 0)) / escala,
  );
  return String(inteiro).length;
}

function colunasInteirasDecimais(numeroA, numeroB) {
  return Math.max(
    1,
    digitosParteInteiraDecimal(numeroA),
    digitosParteInteiraDecimal(numeroB),
  );
}

function casasDecimaisDoOperando(questao, operando) {
  const chave = operando === 'B' ? 'casasDecimaisB' : 'casasDecimaisA';
  const casas = Number(questao && questao[chave]);
  if (!Number.isFinite(casas)) {
    return CASAS_DECIMAIS_SOMA;
  }
  return Math.max(0, Math.min(CASAS_DECIMAIS_SOMA, Math.trunc(casas)));
}

function ehZeroFantasmaDecimal(
  questao,
  operando,
  indice,
  casas = casasDecimaisMaximas(questao),
) {
  const total = Math.max(0, Math.trunc(Number(casas) || 0));
  const preenchidas = casasDecimaisDoOperando(questao, operando);
  return indice >= 0 && indice < total && indice < total - preenchidas;
}

function digitoDecimalPreenchido(valor, indice) {
  const total = String(Math.abs(Math.trunc(Number(valor) || 0))).length;
  return indice >= 0 && indice < total;
}

function colunaGradeSubtracaoDecimal(
  indice,
  dificuldade,
  casasDecimais = CASAS_DECIMAIS_SOMA,
) {
  return colunaGradeDecimal(
    indice,
    colunasInteirasSubtracaoDecimal(dificuldade),
    casasDecimais,
  );
}

function rotuloColunaDecimal(indice, casasDecimais = CASAS_DECIMAIS_SOMA) {
  const casas = Math.max(1, Math.trunc(Number(casasDecimais) || CASAS_DECIMAIS_SOMA));
  if (indice < 0) {
    return 'resultado';
  }
  if (indice < casas) {
    const rotulos = casas === 3
      ? ['milésimos', 'centésimos', 'décimos']
      : (casas === 2 ? ['centésimos', 'décimos'] : ['décimos']);
    return rotulos[indice] ?? 'décimos';
  }
  return ROTULOS_COLUNA[indice - casas] ?? 'milhares';
}

function montarModeloSomaDificil(numeroA, numeroB, dificuldade = 'DIFICIL') {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const digitos = digitosDosOperandos(dificuldade, 'SOMA');
  const passos = calcularVaiUm(a, b);

  return {
    numeroA: a,
    numeroB: b,
    digitos,
    passos,
    ordemFoco: ordemFocoSoma(digitos, passos),
  };
}

function montarModeloSomaDecimal(
  numeroA,
  numeroB,
  dificuldade,
  casasDecimais = CASAS_DECIMAIS_SOMA,
) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const casas = Math.max(1, Math.trunc(Number(casasDecimais) || CASAS_DECIMAIS_SOMA));
  const digitos = digitosSomaDecimal(dificuldade, casas);
  const passos = calcularVaiUm(a, b);

  return {
    numeroA: a,
    numeroB: b,
    digitos,
    casasDecimais: casas,
    passos,
    ordemFoco: ordemFocoSoma(digitos, passos),
  };
}

function seletorResultadoSoma(coluna) {
  return '.resultado-input[data-coluna="' + coluna + '"]';
}

function seletorCelulaOperandoSoma(coluna) {
  return '.celula-digito[data-coluna="' + coluna + '"]';
}

function seletorCarrySoma(coluna) {
  return '.caixa-vai-um[data-coluna="' + coluna + '"]';
}

function seletorAlvoSoma(alvo) {
  if (!alvo) {
    return null;
  }
  return alvo.tipo === 'vaiUm'
    ? seletorCarrySoma(alvo.coluna)
    : seletorResultadoSoma(alvo.coluna);
}

function alvoDoCampoResultadoSoma(campo) {
  const dados = campo && campo.dataset;
  if (!dados) {
    return null;
  }
  if (dados.tipo !== 'resultado' && dados.tipo !== 'vaiUm') {
    return null;
  }
  const coluna = Number(dados.coluna);
  if (!Number.isInteger(coluna) || coluna < 0) {
    return null;
  }
  return { tipo: dados.tipo, coluna };
}

function alvoFocoAtualSomaDificil(el) {
  const ativo = typeof document !== 'undefined' ? document.activeElement : null;
  if (!ativo || !el || !el.conta || typeof el.conta.contains !== 'function') {
    return null;
  }
  if (!el.conta.contains(ativo)) {
    return null;
  }
  return alvoDoCampoResultadoSoma(ativo);
}

function valorEsperadoSomaDificil(modelo, alvo) {
  if (!modelo || !alvo) {
    return null;
  }
  if (alvo.tipo === 'vaiUm') {
    return alvo.coluna > 0 ? modelo.passos[alvo.coluna - 1] ?? 0 : 0;
  }
  const total = modelo.numeroA + modelo.numeroB;
  return Math.floor(total / (10 ** alvo.coluna)) % 10;
}

function alvoIncorretoSomaDificil(modelo, el) {
  if (!modelo || !el || !el.conta) {
    return null;
  }
  for (const alvo of modelo.ordemFoco) {
    const campo = el.conta.querySelector(seletorAlvoSoma(alvo));
    if (!campo) {
      continue;
    }
    const valor = String(campo.value ?? '').trim();
    if (valor === '') {
      continue;
    }
    if (Number(valor) !== valorEsperadoSomaDificil(modelo, alvo)) {
      return alvo;
    }
  }
  return null;
}

function resolverAlvoDicaSomaDificil(modelo, alvoFoco, preenchidos) {
  if (!modelo || !Array.isArray(modelo.ordemFoco) || modelo.ordemFoco.length === 0) {
    return null;
  }

  const ocupados = preenchidos instanceof Set
    ? preenchidos
    : new Set(preenchidos ?? []);
  const chavesValidas = new Set(modelo.ordemFoco.map(chaveAlvoFoco));
  const chaveFoco = chaveAlvoFoco(alvoFoco);

  if (chaveFoco && chavesValidas.has(chaveFoco) && !ocupados.has(chaveFoco)) {
    return alvoFoco;
  }

  return primeiroItemVazioOrdem(modelo.ordemFoco, ocupados)
    ?? modelo.ordemFoco[modelo.ordemFoco.length - 1];
}

function colunaCarryDicaSomaDificil(modelo, alvo) {
  if (!modelo || !alvo) {
    return null;
  }

  const coluna = Math.max(0, Math.trunc(Number(alvo.coluna) || 0));
  if (alvo.tipo === 'vaiUm') {
    return coluna > 0 && modelo.passos[coluna - 1] === 1 ? coluna : null;
  }
  if (coluna > 0 && modelo.passos[coluna - 1] === 1) {
    return coluna;
  }
  if (coluna + 1 < modelo.digitos && modelo.passos[coluna] === 1) {
    return coluna + 1;
  }
  return null;
}

function seletoresDicaSomaDificil(modelo, alvo) {
  if (!modelo || !alvo) {
    return [];
  }

  const coluna = Math.max(0, Math.trunc(Number(alvo.coluna) || 0));
  const colunaOperando = Math.min(coluna, modelo.digitos - 1);
  const seletores = [];

  if (alvo.tipo === 'resultado') {
    seletores.push(seletorResultadoSoma(coluna));
  }
  if (colunaOperando >= 0) {
    seletores.push(seletorCelulaOperandoSoma(colunaOperando));
  }
  const carry = colunaCarryDicaSomaDificil(modelo, alvo);
  if (carry !== null) {
    seletores.push({
      seletor: seletorCarrySoma(carry),
      classe: CLASSE_DICA_CARRY,
    });
  }

  return seletores;
}

function seletoresDicaAtualSomaDificil(estado, el) {
  if (!ehSomaGuiada(estado && estado.questao)) {
    return [];
  }
  const modelo = estado.somaDificil;
  if (!modelo || !el || !el.conta) {
    return [];
  }

  const preenchidos = preenchidosNaOrdem(el, modelo.ordemFoco);
  let alvo = resolverAlvoDicaSomaDificil(
    modelo,
    alvoFocoAtualSomaDificil(el),
    preenchidos,
  );

  if (estado.questaoRespondida) {
    alvo = alvoIncorretoSomaDificil(modelo, el) ?? alvo;
  }

  return seletoresDicaSomaDificil(modelo, alvo);
}

function ehSubtracaoDificil(questao) {
  return Boolean(questao)
    && questao.operacao === 'SUBTRACAO'
    && questao.dificuldade === 'DIFICIL';
}

function ordemFocoSubtracaoDificil(digitos) {
  const quantidade = Math.max(0, Math.trunc(Number(digitos) || 0));
  return Array.from(
    { length: quantidade },
    (_, coluna) => ({ tipo: 'resultado', coluna }),
  );
}

function montarModeloSubtracaoDificil(numeroA, numeroB, dificuldade = 'DIFICIL') {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const digitos = digitosDosOperandos(dificuldade, 'SUBTRACAO');
  const passos = calcularEmprestimos(a, b);
  const colunasQueEmprestam = new Set();
  passos.forEach((passo, coluna) => {
    if (passo === 1) {
      colunasQueEmprestam.add(coluna + 1);
    }
  });

  return {
    numeroA: a,
    numeroB: b,
    resultado: a - b,
    digitos,
    passos,
    colunasQueEmprestam,
    ordemFoco: ordemFocoSubtracaoDificil(digitos),
  };
}

function montarModeloSubtracaoDecimal(
  numeroA,
  numeroB,
  dificuldade,
  casasDecimais = CASAS_DECIMAIS_SOMA,
) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const casas = Math.max(1, Math.trunc(Number(casasDecimais) || CASAS_DECIMAIS_SOMA));
  const colunasInteiras = colunasInteirasDecimais(a, b);
  const digitos = colunasInteiras + casas;
  const passos = calcularEmprestimos(a, b);
  const colunasQueEmprestam = new Set();
  passos.forEach((passo, coluna) => {
    if (passo === 1) {
      colunasQueEmprestam.add(coluna + 1);
    }
  });

  return {
    numeroA: a,
    numeroB: b,
    resultado: a - b,
    digitos,
    colunasInteiras,
    casasDecimais: casas,
    passos,
    colunasQueEmprestam,
    ordemFoco: ordemFocoSubtracaoDificil(digitos),
  };
}

function seletorResultadoSubtracao(coluna) {
  return '.resultado-input[data-coluna="' + coluna + '"]';
}

function seletorCelulaSubtracao(tipo, coluna) {
  return '.celula-digito[data-tipo="' + tipo + '"][data-coluna="' + coluna + '"]';
}

function seletorValorEmprestadoSubtracao(coluna) {
  return seletorCelulaSubtracao('operandoA', coluna) + ' .valor-emprestado';
}

function alvoDoCampoResultadoSubtracao(campo) {
  return alvoDoCampoResultadoSoma(campo);
}

function alvoFocoAtualSubtracaoDificil(el) {
  const ativo = typeof document !== 'undefined' ? document.activeElement : null;
  if (!ativo || !el || !el.conta || typeof el.conta.contains !== 'function') {
    return null;
  }
  if (!el.conta.contains(ativo)) {
    return null;
  }
  return alvoDoCampoResultadoSubtracao(ativo);
}

function valorEsperadoSubtracaoDificil(modelo, alvo) {
  if (!modelo || !alvo) {
    return null;
  }
  return Math.floor(modelo.resultado / (10 ** alvo.coluna)) % 10;
}

function valorDoCampoResultadoSubtracao(el, alvo) {
  if (!el || !el.conta || !alvo) {
    return null;
  }
  const campo = el.conta.querySelector(seletorResultadoSubtracao(alvo.coluna));
  if (!campo) {
    return null;
  }
  return String(campo.value ?? '').trim();
}

function alvoIncorretoSubtracaoDificil(modelo, el, emprestimos, alvoFoco) {
  if (!modelo || !el || !el.conta) {
    return null;
  }

  const ativos = emprestimos instanceof Set
    ? emprestimos
    : new Set(emprestimos ?? []);
  const colunaFoco = Number(alvoFoco && alvoFoco.coluna);
  const focoValido = Number.isInteger(colunaFoco)
    && colunaFoco >= 0
    && colunaFoco < modelo.digitos;

  if (focoValido) {
    const alvo = { tipo: 'resultado', coluna: colunaFoco };
    const valor = valorDoCampoResultadoSubtracao(el, alvo);
    if (valor !== null
      && (valor === '' || Number(valor) !== valorEsperadoSubtracaoDificil(modelo, alvo))) {
      return alvo;
    }
    if ((modelo.passos[colunaFoco] === 1) !== ativos.has(colunaFoco + 1)) {
      return alvo;
    }
  }

  for (const alvo of modelo.ordemFoco) {
    const valor = valorDoCampoResultadoSubtracao(el, alvo);
    if (valor === null) {
      continue;
    }
    if (valor === '' || Number(valor) !== valorEsperadoSubtracaoDificil(modelo, alvo)) {
      return alvo;
    }
  }

  for (let coluna = 0; coluna < modelo.passos.length; coluna += 1) {
    const esperado = modelo.passos[coluna] === 1;
    const ativo = ativos.has(coluna + 1);
    if (esperado !== ativo) {
      return { tipo: 'resultado', coluna: Math.min(coluna, modelo.digitos - 1) };
    }
  }

  return null;
}

function resolverAlvoDicaSubtracaoDificil(modelo, alvoFoco, preenchidos) {
  if (!modelo || !Array.isArray(modelo.ordemFoco) || modelo.ordemFoco.length === 0) {
    return null;
  }

  const chaveFoco = chaveAlvoFoco(alvoFoco);
  if (chaveFoco && modelo.ordemFoco.some((alvo) => chaveAlvoFoco(alvo) === chaveFoco)) {
    return alvoFoco;
  }

  const ocupados = preenchidos instanceof Set
    ? preenchidos
    : new Set(preenchidos ?? []);
  return primeiroItemVazioOrdem(modelo.ordemFoco, ocupados)
    ?? modelo.ordemFoco[modelo.ordemFoco.length - 1];
}

function seletoresDicaSubtracaoDificil(modelo, alvo, emprestimos) {
  if (!modelo || !alvo) {
    return [];
  }

  const coluna = Math.max(0, Math.min(
    Math.trunc(Number(alvo.coluna) || 0),
    modelo.digitos - 1,
  ));
  const ativos = emprestimos instanceof Set
    ? emprestimos
    : new Set(emprestimos ?? []);
  const seletores = [
    seletorResultadoSubtracao(coluna),
    seletorCelulaSubtracao('operandoA', coluna),
  ];
  if (ativos.has(coluna)) {
    seletores.push(seletorValorEmprestadoSubtracao(coluna));
  }
  seletores.push(seletorCelulaSubtracao('operandoB', coluna));
  return seletores;
}

function seletoresDicaAtualSubtracaoDificil(estado, el) {
  if (!ehSubtracaoGuiada(estado && estado.questao)) {
    return [];
  }
  const modelo = estado.subtracaoDificil;
  if (!modelo || !el || !el.conta) {
    return [];
  }

  const alvoFoco = alvoFocoAtualSubtracaoDificil(el);
  const preenchidos = preenchidosNaOrdem(el, modelo.ordemFoco);
  let alvo = resolverAlvoDicaSubtracaoDificil(
    modelo,
    alvoFoco,
    preenchidos,
  );

  if (estado.questaoRespondida) {
    alvo = alvoIncorretoSubtracaoDificil(
      modelo,
      el,
      estado.emprestimos,
      alvoFoco,
    ) ?? alvo;
  }

  return seletoresDicaSubtracaoDificil(modelo, alvo, estado.emprestimos);
}


  const exportacoes = {
    ehSomaDificil,
    ehSomaDecimal,
    ehSubtracaoDecimal,
    ehOperacaoDecimal,
    ehSomaGuiada,
    ehSubtracaoGuiada,
    casasDecimaisMaximas,
    digitosEscalados,
    digitosSomaDecimal,
    quantidadeCaixasVaiUmDecimal,
    colunasInteirasSomaDecimal,
    colunaGradeDecimal,
    colunaGradeSomaDecimal,
    colunasInteirasSubtracaoDecimal,
    digitosParteInteiraDecimal,
    colunasInteirasDecimais,
    casasDecimaisDoOperando,
    ehZeroFantasmaDecimal,
    digitoDecimalPreenchido,
    colunaGradeSubtracaoDecimal,
    rotuloColunaDecimal,
    montarModeloSomaDificil,
    montarModeloSomaDecimal,
    seletorResultadoSoma,
    seletorCelulaOperandoSoma,
    seletorCarrySoma,
    seletorAlvoSoma,
    alvoDoCampoResultadoSoma,
    alvoFocoAtualSomaDificil,
    valorEsperadoSomaDificil,
    alvoIncorretoSomaDificil,
    resolverAlvoDicaSomaDificil,
    colunaCarryDicaSomaDificil,
    seletoresDicaSomaDificil,
    seletoresDicaAtualSomaDificil,
    ehSubtracaoDificil,
    ordemFocoSubtracaoDificil,
    montarModeloSubtracaoDificil,
    montarModeloSubtracaoDecimal,
    seletorResultadoSubtracao,
    seletorCelulaSubtracao,
    seletorValorEmprestadoSubtracao,
    alvoDoCampoResultadoSubtracao,
    alvoFocoAtualSubtracaoDificil,
    valorEsperadoSubtracaoDificil,
    valorDoCampoResultadoSubtracao,
    alvoIncorretoSubtracaoDificil,
    resolverAlvoDicaSubtracaoDificil,
    seletoresDicaSubtracaoDificil,
    seletoresDicaAtualSubtracaoDificil,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.AdicaoSubtracao = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
