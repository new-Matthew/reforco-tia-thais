'use strict';

(function (raiz) {
  const Calculos = (typeof module !== 'undefined' && module.exports)
    ? require('./calculos.js')
    : raiz.Calculos;
  const LousaFoco = (typeof module !== 'undefined' && module.exports)
    ? require('./lousa-foco.js')
    : raiz.LousaFoco;

  const {
    CLASSE_DICA_CARRY,
    digitosDe,
    quantidadeDigitos,
  } = Calculos;
  const {
    chaveAlvoFoco,
    ordemFocoSoma,
    preenchidosNaOrdem,
    primeiroItemVazioOrdem,
  } = LousaFoco;

function calcularVaiUmMultiplicacao(numeroA, numeroB) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  return Math.floor(((a % 10) * b) / 10);
}

/*
- Resultado da coluna das dezenas já somado ao transporte das unidades.
- É ele que decide se a centena precisa ser preenchida antes da dezena.
 */
function resultadoDezenaMultiplicacao(numeroA, numeroB, carry = 0) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const transporte = Math.max(0, Math.trunc(Number(carry) || 0));
  return Math.floor(a / 10) * b + transporte;
}

function multiplicacaoPrecisaCentena(numeroA, numeroB, carry = 0) {
  return resultadoDezenaMultiplicacao(numeroA, numeroB, carry) >= 10;
}

const LINHAS_MULTIPLICACAO_DIFICIL = {
  carryUnidade: 1,
  carryDezena: 2,
  operandoA: 3,
  operandoB: 4,
  linhaParcial: 5,
  carrySoma: 6,
  resultadoUnidade: 7,
  resultadoDezena: 8,
  linhaFinal: 9,
  resultadoSoma: 10,
};

function ehMultiplicacaoDificil(questao) {
  return Boolean(questao)
    && questao.operacao === 'MULTIPLICACAO'
    && questao.dificuldade === 'DIFICIL'
    && questao.tipoNumero !== 'DECIMAIS';
}

function ehMultiplicacaoDecimal(questao) {
  return Boolean(questao)
    && questao.operacao === 'MULTIPLICACAO'
    && questao.tipoNumero === 'DECIMAIS';
}

function ehMultiplicacaoGuiada(questao) {
  return ehMultiplicacaoDificil(questao) || ehMultiplicacaoDecimal(questao);
}

/*
 * Tabuada contextual de apoio da multiplicação: mostra somente a tabuada do
 * fator relevante da etapa atual, sempre recolhida até o aluno clicar no chip.
 */
function normalizarFatorTabuada(fator) {
  const numero = Math.trunc(Number(fator));
  return Number.isFinite(numero) && numero >= 1 && numero <= 99 ? numero : null;
}

function linhasTabuada(fator) {
  const numero = normalizarFatorTabuada(fator);
  if (numero === null) {
    return [];
  }
  return Array.from({ length: 10 }, (_, indice) => {
    const multiplicador = indice + 1;
    const produto = numero * multiplicador;
    return {
      multiplicador,
      produto,
      texto: numero + ' × ' + multiplicador + ' = ' + produto,
    };
  });
}

function fatorTabuadaEtapaMultiplicacao(numeroB, linha) {
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const unidade = b % 10;
  const dezena = Math.floor(b / 10) % 10;
  if (linha === 'resultadoDezena' || linha === 'carryDezena') {
    return dezena > 0 ? dezena : unidade;
  }
  if (linha === 'resultadoSoma' || linha === 'carrySoma') {
    return null;
  }
  return unidade > 0 ? unidade : dezena;
}

function grupoEtapaTabuadaMultiplicacao(linha) {
  if (linha === 'resultadoDezena' || linha === 'carryDezena') {
    return 'dezena';
  }
  if (linha === 'resultadoSoma' || linha === 'carrySoma') {
    return 'soma';
  }
  return 'unidade';
}

function criarTabuadaApoio() {
  const container = document.createElement('aside');
  container.className = 'tabuada-apoio';
  container.hidden = true;

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'tabuada-chip';
  botao.setAttribute('aria-expanded', 'false');

  const painel = document.createElement('div');
  painel.className = 'tabuada-painel';
  painel.hidden = true;

  const grade = document.createElement('div');
  grade.className = 'tabuada-grade';
  painel.appendChild(grade);

  let fatorAtual = null;
  let chaveAtual = null;

  const atualizarRotulo = () => {
    const acao = painel.hidden ? 'Ver' : 'Fechar';
    botao.textContent = acao + ' tabuada do ' + fatorAtual;
    botao.setAttribute('aria-expanded', String(!painel.hidden));
  };

  const preencherGrade = (fator) => {
    grade.textContent = '';
    linhasTabuada(fator).forEach((linha) => {
      const item = document.createElement('span');
      item.className = 'tabuada-item';
      item.textContent = linha.texto;
      grade.appendChild(item);
    });
  };

  const alternar = () => {
    if (fatorAtual === null) {
      return;
    }
    painel.hidden = !painel.hidden;
    if (!painel.hidden) {
      preencherGrade(fatorAtual);
    }
    atualizarRotulo();
  };

  botao.addEventListener('click', alternar);

  const atualizar = ({ fator, visivel = true, chaveEtapa = '' } = {}) => {
    const novo = normalizarFatorTabuada(fator);
    if (!visivel || novo === null) {
      container.hidden = true;
      painel.hidden = true;
      fatorAtual = null;
      chaveAtual = null;
      botao.setAttribute('aria-expanded', 'false');
      return;
    }
    const mudouFator = fatorAtual !== novo;
    const mudouEtapa = chaveAtual !== chaveEtapa;
    fatorAtual = novo;
    chaveAtual = chaveEtapa;
    container.hidden = false;
    if (mudouFator || mudouEtapa) {
      painel.hidden = true;
      preencherGrade(novo);
    }
    atualizarRotulo();
  };

  container.append(botao, painel);
  return {
    elemento: container,
    botao,
    painel,
    grade,
    atualizar,
    estaAberto: () => !painel.hidden,
  };
}

function montarTabuadaMultiplicacaoGuiada(el, questao, linhaSuporte) {
  const tabuada = criarTabuadaApoio();
  tabuada.elemento.style.gridColumn = '1 / -1';
  if (Number.isInteger(linhaSuporte)) {
    tabuada.elemento.style.gridRow = String(linhaSuporte);
  }
  el.conta.appendChild(tabuada.elemento);

  const b = Math.abs(Math.trunc(Number(questao.numeroB) || 0));
  const unidade = b % 10;
  const dezena = Math.floor(b / 10) % 10;
  let fatorAtual = unidade > 0 ? unidade : dezena;
  tabuada.atualizar({ fator: fatorAtual, chaveEtapa: 'unidade' });

  const atualizar = () => {
    const ativo = typeof document !== 'undefined' ? document.activeElement : null;
    if (!ativo || !el.conta.contains(ativo)) {
      return;
    }
    const linha = ativo.dataset?.linha;
    if (!linha) {
      return;
    }
    const grupo = grupoEtapaTabuadaMultiplicacao(linha);
    if (grupo === 'soma') {
      tabuada.atualizar({ fator: fatorAtual, chaveEtapa: grupo });
      return;
    }
    const fator = fatorTabuadaEtapaMultiplicacao(questao.numeroB, linha);
    if (fator !== null) {
      fatorAtual = fator;
      tabuada.atualizar({ fator: fatorAtual, chaveEtapa: grupo });
    }
  };

  el.conta.addEventListener('focusin', atualizar);
  el.__tabuadaMultiplicacaoListener = atualizar;
  return tabuada;
}

/*
 * Executa a multiplicação de um número por um algarismo e devolve os dígitos
 * do produto (da unidade para a esquerda) e os transportes de cada coluna.
 * O transporte da última coluna vira o dígito mais à esquerda do produto.
 */
function calcularParcialMultiplicacaoDificil(numero, multiplicador) {
  const digitos = digitosDe(numero);
  const algarismo = Math.max(0, Math.trunc(Number(multiplicador) || 0));
  const resultado = [];
  const carries = {};
  let carry = 0;

  digitos.forEach((digito, indice) => {
    const total = digito * algarismo + carry;
    resultado.push(total % 10);
    carry = Math.floor(total / 10);
    if (indice < digitos.length - 1 && carry > 0) {
      carries[indice + 1] = carry;
    }
  });

  if (carry > 0) {
    resultado.push(carry);
  }

  return { digitos: resultado, carries, carryFinal: carry };
}

/*
 * Soma as duas parcelas alinhadas coluna a coluna. O array `carries` guarda o
 * transporte que sobe para a coluna seguinte, sempre 0 ou 1 na adição.
 */
function somarParcelasMultiplicacaoDificil(parcelaA, parcelaB, colunas) {
  const quantidade = Math.max(1, Math.trunc(Number(colunas) || 1));
  const digitos = [];
  const carries = {};
  let carry = 0;

  for (let coluna = 0; coluna < quantidade; coluna += 1) {
    const a = Math.floor(parcelaA / (10 ** coluna)) % 10;
    const b = Math.floor(parcelaB / (10 ** coluna)) % 10;
    const total = a + b + carry;
    digitos.push(total % 10);
    carry = total >= 10 ? 1 : 0;
    if (coluna < quantidade - 1 && carry > 0) {
      carries[coluna + 1] = carry;
    }
  }

  if (carry > 0) {
    digitos.push(carry);
  }

  return { digitos, carries };
}

function alvoMultiplicacaoDificil(tipo, linha, coluna) {
  return { tipo, linha, coluna };
}

/*
 * Árvore de foco da multiplicação difícil, na ordem exata da lousa:
 *   1. unidade do multiplicador: produto, transporte, próxima coluna...
 *   2. dezena do multiplicador, uma casa deslocada para a esquerda;
 *   3. soma final das parcelas, da direita para a esquerda.
 */
function ordemFocoMultiplicacaoDificil(numeroA, numeroB) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const digitosA = digitosDe(a);
  const unidade = b % 10;
  const dezena = Math.floor(b / 10) % 10;
  const ordem = [];

  let carry = 0;
  for (let coluna = 0; coluna < digitosA.length; coluna += 1) {
    const total = digitosA[coluna] * unidade + carry;
    carry = Math.floor(total / 10);
    const ultima = coluna === digitosA.length - 1;
    if (ultima) {
      if (carry > 0) {
        ordem.push(alvoMultiplicacaoDificil(
          'resultado', 'resultadoUnidade', coluna + 1,
        ));
      }
      ordem.push(alvoMultiplicacaoDificil('resultado', 'resultadoUnidade', coluna));
    } else {
      ordem.push(alvoMultiplicacaoDificil('resultado', 'resultadoUnidade', coluna));
      if (carry > 0) {
        ordem.push(alvoMultiplicacaoDificil('vaiUm', 'carryUnidade', coluna + 1));
      }
    }
  }

  carry = 0;
  for (let coluna = 0; coluna < digitosA.length; coluna += 1) {
    const total = digitosA[coluna] * dezena + carry;
    carry = Math.floor(total / 10);
    const destino = coluna + 1;
    const ultima = coluna === digitosA.length - 1;
    if (ultima) {
      if (carry > 0) {
        ordem.push(alvoMultiplicacaoDificil(
          'resultado', 'resultadoDezena', destino + 1,
        ));
      }
      ordem.push(alvoMultiplicacaoDificil('resultado', 'resultadoDezena', destino));
    } else {
      ordem.push(alvoMultiplicacaoDificil('resultado', 'resultadoDezena', destino));
      if (carry > 0) {
        ordem.push(alvoMultiplicacaoDificil('vaiUm', 'carryDezena', destino));
      }
    }
  }

  const colunasOperandos = Math.max(
    quantidadeDigitos(a * unidade),
    quantidadeDigitos(a * dezena * 10),
  );
  const colunas = Math.max(colunasOperandos, quantidadeDigitos(a * b));
  const soma = somarParcelasMultiplicacaoDificil(a * unidade, a * dezena * 10, colunas);
  const passosSoma = Array.from(
    { length: colunasOperandos },
    (_, coluna) => (soma.carries[coluna + 1] ? 1 : 0),
  );
  ordemFocoSoma(colunasOperandos, passosSoma).forEach((alvo) => {
    ordem.push(alvoMultiplicacaoDificil(
      alvo.tipo,
      alvo.tipo === 'vaiUm' ? 'carrySoma' : 'resultadoSoma',
      alvo.coluna,
    ));
  });

  return ordem;
}

function montarModeloMultiplicacaoDificil(numeroA, numeroB) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const unidade = b % 10;
  const dezena = Math.floor(b / 10) % 10;
  const parcialUnidade = calcularParcialMultiplicacaoDificil(a, unidade);
  const parcialDezenaBase = calcularParcialMultiplicacaoDificil(a, dezena);
  const digitosDezena = [null, ...parcialDezenaBase.digitos];
  const carriesDezena = { ...parcialDezenaBase.carries };
  const resultado = a * b;
  const colunasOperandos = Math.max(
    quantidadeDigitos(a * unidade),
    quantidadeDigitos(a * dezena * 10),
  );
  const colunas = Math.max(colunasOperandos, quantidadeDigitos(resultado));
  const soma = somarParcelasMultiplicacaoDificil(
    a * unidade,
    a * dezena * 10,
    colunas,
  );

  return {
    numeroA: a,
    numeroB: b,
    colunas,
    linhas: LINHAS_MULTIPLICACAO_DIFICIL,
    digitosA: digitosDe(a),
    digitosB: digitosDe(b),
    produtoUnidade: a * unidade,
    produtoDezena: a * dezena * 10,
    resultado,
    digitosUnidade: parcialUnidade.digitos,
    carriesUnidade: parcialUnidade.carries,
    digitosDezena,
    carriesDezena,
    digitosSoma: soma.digitos,
    carriesSoma: soma.carries,
    ordemFoco: ordemFocoMultiplicacaoDificil(a, b),
  };
}

function casasDecimaisMultiplicacao(questao) {
  if (!ehMultiplicacaoDecimal(questao)) {
    return 0;
  }
  const casasA = Math.max(0, Math.trunc(Number(questao.casasDecimaisA) || 0));
  const casasB = Math.max(0, Math.trunc(Number(questao.casasDecimaisB) || 0));
  return Math.max(1, casasA + casasB);
}

function digitosParteInteiraEscalada(valor, casasDecimais) {
  const casas = Math.max(0, Math.trunc(Number(casasDecimais) || 0));
  const inteiro = Math.floor(
    Math.abs(Math.trunc(Number(valor) || 0)) / (10 ** casas),
  );
  return String(inteiro).length;
}

function montarModeloMultiplicacaoDecimal(
  numeroA,
  numeroB,
  casasDecimaisA,
  casasDecimaisB,
) {
  const base = montarModeloMultiplicacaoDificil(numeroA, numeroB);
  const casasA = Math.max(0, Math.trunc(Number(casasDecimaisA) || 0));
  const casasB = Math.max(0, Math.trunc(Number(casasDecimaisB) || 0));
  const casasDecimais = Math.max(1, casasA + casasB);
  const colunasInteiras = Math.max(
    1,
    digitosParteInteiraEscalada(base.numeroA, casasA),
    digitosParteInteiraEscalada(base.numeroB, casasB),
    digitosParteInteiraEscalada(base.resultado, casasDecimais),
  );
  const colunaVirgula = colunasInteiras + 2;

  return {
    ...base,
    casasDecimaisA: casasA,
    casasDecimaisB: casasB,
    casasDecimais,
    colunasInteiras,
    colunaVirgula,
    colunasGrade: colunasInteiras + 2 + casasDecimais,
  };
}

/*
 * Converte um algarismo (índice 0 = mais à direita) para a coluna do grid.
 * A vírgula ocupa uma coluna própria; por isso as casas decimais ficam à
 * direita dela e as casas inteiras à esquerda.
 */
function colunaGradeMultiplicacaoDecimal(indice, casasOperando, colunaVirgula) {
  const posicao = Math.max(0, Math.trunc(Number(casasOperando) || 0))
    - Math.trunc(Number(indice) || 0);
  const virgula = Math.max(1, Math.trunc(Number(colunaVirgula) || 1));
  return posicao >= 1 ? virgula + posicao : virgula + posicao - 1;
}

function formatarComCasasDecimais(valor, casasDecimais) {
  const numero = Math.abs(Math.trunc(Number(valor) || 0));
  const casas = Math.max(0, Math.trunc(Number(casasDecimais) || 0));
  if (casas === 0) {
    return String(numero);
  }
  const divisor = 10 ** casas;
  const parteInteira = Math.floor(numero / divisor);
  const parteFracionaria = numero % divisor;
  return parteInteira + ',' + String(parteFracionaria).padStart(casas, '0');
}

function seletorCelulaOperandoDica(linha, coluna) {
  return '.celula-multiplicacao-dificil'
    + '[data-linha="' + linha + '"]'
    + '[data-coluna="' + coluna + '"]';
}

function seletorCarryDica(linha, coluna) {
  return '.caixa-vai-um'
    + '[data-coluna="' + coluna + '"]'
    + '[data-linha="' + linha + '"]';
}

function seletoresCarryDicaMultiplicacaoDificil(modelo, alvo) {
  if (!alvo) {
    return [];
  }

  const colunaOrigem = colunaOrigemDicaMultiplicacaoDificil(modelo, alvo);
  let linha = null;
  let coluna = null;

  if (alvo.linha === 'resultadoUnidade' && colunaOrigem > 0) {
    linha = 'carryUnidade';
    coluna = colunaOrigem;
  } else if (alvo.linha === 'resultadoDezena' && colunaOrigem > 0) {
    linha = 'carryDezena';
    coluna = colunaOrigem;
  } else if (alvo.linha === 'resultadoSoma' && alvo.coluna > 0) {
    linha = 'carrySoma';
    coluna = alvo.coluna;
  }

  if (!linha) {
    return [];
  }

  return [{
    seletor: seletorCarryDica(linha, coluna),
    classe: CLASSE_DICA_CARRY,
  }];
}

function colunaOrigemDicaMultiplicacaoDificil(modelo, alvo) {
  if (!modelo || !alvo) {
    return null;
  }

  const digitosA = Math.max(1, modelo.digitosA?.length ?? 0);

  if (alvo.linha === 'resultadoUnidade' || alvo.linha === 'carryUnidade') {
    const base = alvo.linha === 'carryUnidade' ? alvo.coluna - 1 : alvo.coluna;
    return Math.min(base, digitosA - 1);
  }

  if (alvo.linha === 'resultadoDezena' || alvo.linha === 'carryDezena') {
    return Math.min(alvo.coluna - 1, digitosA - 1);
  }

  return null;
}

function seletoresOperandosDicaMultiplicacaoDificil(modelo, alvo) {
  if (!modelo || !alvo) {
    return [];
  }

  const colunaA = colunaOrigemDicaMultiplicacaoDificil(modelo, alvo);
  let colunaB = null;

  if (alvo.linha === 'resultadoUnidade' || alvo.linha === 'carryUnidade') {
    colunaB = 0;
  } else if (alvo.linha === 'resultadoDezena' || alvo.linha === 'carryDezena') {
    colunaB = 1;
  }

  if (colunaA !== null && colunaA >= 0 && colunaB !== null) {
    return [
      seletorCelulaOperandoDica('operandoA', colunaA),
      seletorCelulaOperandoDica('operandoB', colunaB),
    ];
  }

  if (alvo.linha === 'resultadoSoma' || alvo.linha === 'carrySoma') {
    return [
      '.resultado-input[data-linha="resultadoUnidade"]'
        + '[data-coluna="' + alvo.coluna + '"]',
      '.resultado-input[data-linha="resultadoDezena"]'
        + '[data-coluna="' + alvo.coluna + '"]',
    ];
  }

  return [];
}

function seletoresDicaMultiplicacaoDificil(modelo, alvo) {
  if (!alvo) {
    return [];
  }
  return [
    seletorCampoMultiplicacaoDificil(alvo),
    ...seletoresOperandosDicaMultiplicacaoDificil(modelo, alvo),
    ...seletoresCarryDicaMultiplicacaoDificil(modelo, alvo),
  ];
}

function resolverAlvoDicaMultiplicacaoDificil(modelo, alvoFoco, preenchidos) {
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

function alvoDoCampoMultiplicacaoDificil(campo) {
  const dados = campo && campo.dataset;
  if (!dados || !dados.linha) {
    return null;
  }
  if (dados.tipo !== 'resultado' && dados.tipo !== 'vaiUm') {
    return null;
  }
  const coluna = Number(dados.coluna);
  if (!Number.isInteger(coluna)) {
    return null;
  }
  return { tipo: dados.tipo, linha: dados.linha, coluna };
}

function alvoFocoAtualMultiplicacaoDificil(el) {
  const ativo = typeof document !== 'undefined' ? document.activeElement : null;
  if (!ativo || !el || !el.conta || typeof el.conta.contains !== 'function') {
    return null;
  }
  if (!el.conta.contains(ativo)) {
    return null;
  }
  return alvoDoCampoMultiplicacaoDificil(ativo);
}

function seletoresDicaAtualMultiplicacaoDificil(estado, el) {
  if (!ehMultiplicacaoGuiada(estado && estado.questao)) {
    return [];
  }
  const modelo = estado.multiplicacaoDificil;
  if (!modelo || !el || !el.conta) {
    return [];
  }

  const preenchidos = preenchidosNaOrdem(el, modelo.ordemFoco);
  const todosPreenchidos = preenchidos.size >= modelo.ordemFoco.length;
  if (ehMultiplicacaoDecimal(estado.questao)
    && todosPreenchidos
    && estado.casasDecimaisResultado !== modelo.casasDecimais) {
    return ['.controle-virgula-multiplicacao'];
  }

  const alvo = resolverAlvoDicaMultiplicacaoDificil(
    modelo,
    alvoFocoAtualMultiplicacaoDificil(el),
    preenchidos,
  );
  return seletoresDicaMultiplicacaoDificil(modelo, alvo);
}


function seletorCampoMultiplicacaoDificil(alvo) {
  const base = alvo.tipo === 'vaiUm' ? '.caixa-vai-um' : '.resultado-input';
  return base
    + '[data-coluna="' + alvo.coluna + '"]'
    + '[data-linha="' + alvo.linha + '"]';
}


  const exportacoes = {
    calcularVaiUmMultiplicacao,
    resultadoDezenaMultiplicacao,
    multiplicacaoPrecisaCentena,
    LINHAS_MULTIPLICACAO_DIFICIL,
    ehMultiplicacaoDificil,
    ehMultiplicacaoDecimal,
    ehMultiplicacaoGuiada,
    normalizarFatorTabuada,
    linhasTabuada,
    fatorTabuadaEtapaMultiplicacao,
    grupoEtapaTabuadaMultiplicacao,
    criarTabuadaApoio,
    montarTabuadaMultiplicacaoGuiada,
    calcularParcialMultiplicacaoDificil,
    somarParcelasMultiplicacaoDificil,
    alvoMultiplicacaoDificil,
    ordemFocoMultiplicacaoDificil,
    montarModeloMultiplicacaoDificil,
    casasDecimaisMultiplicacao,
    digitosParteInteiraEscalada,
    montarModeloMultiplicacaoDecimal,
    colunaGradeMultiplicacaoDecimal,
    formatarComCasasDecimais,
    seletorCelulaOperandoDica,
    seletorCarryDica,
    seletoresCarryDicaMultiplicacaoDificil,
    colunaOrigemDicaMultiplicacaoDificil,
    seletoresOperandosDicaMultiplicacaoDificil,
    seletoresDicaMultiplicacaoDificil,
    resolverAlvoDicaMultiplicacaoDificil,
    alvoDoCampoMultiplicacaoDificil,
    alvoFocoAtualMultiplicacaoDificil,
    seletoresDicaAtualMultiplicacaoDificil,
    seletorCampoMultiplicacaoDificil,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.Multiplicacao = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
