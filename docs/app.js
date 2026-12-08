'use strict';

/*
- Reforço Escolar da Tia Thaís — integração com a API REST do jogo.
 *
- As funções puras no topo do arquivo também são exportadas quando o arquivo
- roda no Node (usado pelos testes unitários). A inicialização da interface
- só acontece quando existe um `document`.
 *
- Foco automático, navegação por digitação e eventos de teclado ficam em
- lousa-foco.js; a interface carrega esse arquivo antes deste.
 */

const LousaFoco = (typeof module !== 'undefined' && module.exports)
  ? require('./lousa-foco.js')
  : window.LousaFoco;

const DicaProgressiva = (typeof module !== 'undefined' && module.exports)
  ? require('./dica-progressiva.js')
  : window.DicaProgressiva;

const {
  TEMPO_INATIVIDADE_PADRAO: TEMPO_INATIVIDADE_DICA,
  criarDicaProgressiva,
} = DicaProgressiva;

const {
  normalizarPasso,
  ordemFocoMultiplicacao,
  ordemCalculoSoma,
  ordemCasasFinaisSoma,
  ordemFocoSoma,
  proximaColunaResultadoADireita,
  proximoItemOrdem,
  itemAnteriorOrdem,
  chaveAlvoFoco,
  proximoItemVazioOrdem,
  primeiroItemVazioOrdem,
  preenchidosNaOrdem,
  focarItemOrdem,
  focarNaOrdemFoco,
  proximoFocoMultiplicacao,
  focarProximoMultiplicacao,
  focarResultadoPorColuna,
  focarVaiUmPorColuna,
  tratarTeclaResultado,
  tratarTeclaFluxoFoco,
  tratarTeclaVaiUm,
  tratarTeclaDivisao,
} = LousaFoco;

const API_BASE = (typeof window !== 'undefined' && window.LOUSADA_API)
  ? window.LOUSADA_API
  : (typeof window !== 'undefined' && window.location.protocol === 'file:'
    ? 'http://localhost:8080/api/jogo'
    : (typeof window !== 'undefined' && window.location.hostname.includes('github.io'))
      ? 'https://reforco-tia-thais.onrender.com/api/jogo'
      : '/api/jogo');

const DIGITOS_POR_DIFICULDADE = { FACIL: 2, MEDIO: 3, DIFICIL: 4 };
const ROTULOS_COLUNA = [
  'unidades',
  'dezenas',
  'centenas',
  'milhares',
  'dezenas de milhar',
  'centenas de milhar',
];
const CHAVE_PLACAR = 'reforco-tia-thais-placar';
const CHAVE_PLACAR_LEGADA = 'lousa-matematica-placar';
const CHAVE_JOGADOR = 'reforco-tia-thais-jogador';
const LIMITE_NOME_JOGADOR = 30;
const LIMITE_AVISO_SERVIDOR = 2000;
const META_NIVEL = 5;
const CLASSE_DICA_CARRY = 'dica-ativa-carry';
const NIVEIS_DIFICULDADE = ['FACIL', 'MEDIO'];
const NIVEIS_DIFICULDADE_SOMA = ['FACIL', 'MEDIO', 'DIFICIL'];
const TIPOS_NUMERO = ['INTEIROS', 'DECIMAIS'];
const TIPO_NUMERO_PADRAO = 'INTEIROS';
const ROTULOS_TIPO_NUMERO = { INTEIROS: 'Inteiros', DECIMAIS: 'Decimais' };
const CASAS_DECIMAIS_SOMA = 2;
const NIVEIS_DIFICULDADE_SUBTRACAO = ['FACIL', 'MEDIO', 'DIFICIL'];
const NIVEIS_DIFICULDADE_MULTIPLICACAO = ['FACIL', 'MEDIO', 'DIFICIL'];
const NIVEIS_DIFICULDADE_DIVISAO = ['FACIL', 'MEDIO', 'DIFICIL'];
const NIVEIS_DIFICULDADE_FRACOES = ['FACIL', 'MEDIO', 'DIFICIL'];
const ROTULOS_DIFICULDADE = { FACIL: 'Fácil', MEDIO: 'Médio', DIFICIL: 'Difícil' };
const ORDEM_CAMPOS_DIVISAO = ['quociente', 'subtracao', 'resto'];
const ORDEM_CAMPOS_DIVISAO_MEDIA = [
  'quocienteParcial',
  'restoParcial',
  'quocienteFinal',
  'restoFinal',
];
const ORDEM_CAMPOS_DIVISAO_DIFICIL = [
  'quocienteParcial',
  'restoParcial',
  'quocienteIntermediario',
  'restoIntermediario',
  'quocienteFinal',
  'restoFinal',
];
const ESTAGIOS_MAXIMOS_DIVISAO = 3;
const CAMPOS_ETAPA_DIVISAO = {
  1: ['quocienteParcial', 'subtracaoParcial', 'restoParcial'],
  2: ['quocienteFinal', 'subtracaoFinal', 'restoFinal'],
};
const SELETORES_CAMPOS_DIVISAO = {
  quociente: '.divisao-quociente',
  subtracao: '.divisao-subtracao-input',
  resto: '.divisao-resto-input',
  quocienteParcial: '.divisao-quociente-parcial',
  subtracaoParcial: '.divisao-subtracao-parcial',
  restoParcial: '.divisao-resto-parcial-input',
  quocienteIntermediario: '.divisao-quociente-intermediario',
  subtracaoIntermediaria: '.divisao-subtracao-intermediaria',
  restoIntermediario: '.divisao-resto-intermediario-input',
  quocienteFinal: '.divisao-quociente-final',
  subtracaoFinal: '.divisao-subtracao-final',
  restoFinal: '.divisao-resto-final-input',
};
const ROTULOS_DIVISAO = {
  dividendo: 'DIVIDENDO',
  divisor: 'DIVISOR',
  quociente: 'QUOCIENTE',
  resto: 'RESTO',
};

/* ------------------------------------------------------------------------- */
/* Funções puras (testáveis sem DOM)                                          */
/* ------------------------------------------------------------------------- */

const TEMAS_POR_OPERACAO = {
  SOMA: 'verde',
  SUBTRACAO: 'rosa',
  MULTIPLICACAO: 'roxo',
  DIVISAO: 'laranja',
};

const TEMA_POR_TIPO_NUMERO = {
  FRACOES: 'turquesa',
};

const TEMA_OPERACAO_PADRAO = 'verde';

function temaDaOperacao(operacao, tipoNumero) {
  return TEMA_POR_TIPO_NUMERO[tipoNumero]
    || TEMAS_POR_OPERACAO[operacao]
    || TEMA_OPERACAO_PADRAO;
}

function aplicarTemaOperacao(operacao, raiz, tipoNumero) {
  const tema = temaDaOperacao(operacao, tipoNumero);
  const alvo = raiz || (typeof document !== 'undefined' ? document.body : null);
  if (alvo && alvo.dataset) {
    alvo.dataset.tema = tema;
  }
  return tema;
}

function digitosDe(numero) {
  return String(Math.abs(Math.trunc(numero)))
    .split('')
    .reverse()
    .map((digito) => Number(digito));
}

function quantidadeColunas(dificuldade, operacao) {
  if (operacao === 'MULTIPLICACAO') {
    return digitosDosOperandos(dificuldade, operacao)
      + digitosDoMultiplicador(dificuldade, operacao);
  }
  const digitos = DIGITOS_POR_DIFICULDADE[dificuldade];
  if (!digitos) {
    throw new Error('Dificuldade inválida: ' + dificuldade);
  }
  return digitos + (operacao === 'SOMA' ? 1 : 0);
}

function digitosDosOperandos(dificuldade, operacao) {
  if (operacao === 'MULTIPLICACAO') {
    if (dificuldade === 'FACIL') {
      return 1;
    }
    return dificuldade === 'DIFICIL' ? 3 : 2;
  }
  const digitos = DIGITOS_POR_DIFICULDADE[dificuldade];
  if (!digitos) {
    throw new Error('Dificuldade inválida: ' + dificuldade);
  }
  return digitos;
}

function digitosDoMultiplicador(dificuldade, operacao) {
  if (operacao === 'MULTIPLICACAO') {
    return dificuldade === 'DIFICIL' ? 2 : 1;
  }
  return digitosDosOperandos(dificuldade, operacao);
}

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

function ehDivisaoLongaGuiada(questao) {
  return ehDivisaoMedia(questao) || ehDivisaoDificil(questao);
}

function seletorQuocienteDivisaoDificil(etapa) {
  return '.divisao-quociente[data-etapa="' + etapa + '"]';
}

function seletorDivisorDivisaoDificil() {
  return '.divisao-divisor';
}

function seletorProdutoDivisaoDificil(etapa) {
  return '.divisao-produto[data-etapa="' + etapa + '"]';
}

function seletorRestoDivisaoDificil(etapa) {
  return '.divisao-resto-input[data-etapa="' + etapa + '"]';
}

function seletorParcialDivisaoDificil(etapa) {
  return '.dividendo-parcial[data-etapa="' + etapa + '"] .celula-digito';
}

function seletorDesceDivisaoDificil(etapa) {
  return '.divisao-desce[data-etapa="' + etapa + '"]';
}

function digitoAbaixadoDivisaoDificil(etapa) {
  const indice = Number(etapa && etapa.indice);
  if (!Number.isInteger(indice) || indice <= 1) {
    return null;
  }
  const parcial = Number(etapa && etapa.dividendoParcial);
  if (!Number.isFinite(parcial)) {
    return null;
  }
  return Math.abs(Math.trunc(parcial)) % 10;
}

function normalizarAlvoDivisaoDificil(modelo, alvo) {
  const total = modelo && Array.isArray(modelo.etapas) ? modelo.etapas.length : 0;
  if (total === 0) {
    return null;
  }
  if (typeof alvo === 'number') {
    return {
      tipo: 'quociente',
      etapa: Math.min(Math.max(1, Math.trunc(alvo) || 1), total),
    };
  }
  if (!alvo || typeof alvo !== 'object') {
    return { tipo: 'quociente', etapa: 1 };
  }
  const etapa = Math.min(Math.max(1, Math.trunc(Number(alvo.etapa) || 1)), total);
  const tipo = alvo.tipo === 'resto' || alvo.tipo === 'subtracao'
    ? alvo.tipo
    : 'quociente';
  return { tipo, etapa };
}

function alvoDoCampoDivisaoDificil(campo) {
  const dados = campo && campo.dataset;
  if (!dados) {
    return null;
  }
  const etapa = Number(dados.etapa);
  if (!Number.isInteger(etapa) || etapa < 1) {
    return null;
  }
  if (dados.tipo === 'quociente' || dados.tipo === 'resto' || dados.tipo === 'subtracao') {
    return { tipo: dados.tipo, etapa };
  }
  return null;
}

function alvoFocoAtualDivisaoDificil(el) {
  const ativo = typeof document !== 'undefined' ? document.activeElement : null;
  if (!ativo || !el || !el.conta || typeof el.conta.contains !== 'function') {
    return null;
  }
  if (!el.conta.contains(ativo)) {
    return null;
  }
  return alvoDoCampoDivisaoDificil(ativo);
}

function valorEsperadoDivisaoDificil(modelo, alvo) {
  const normalizado = normalizarAlvoDivisaoDificil(modelo, alvo);
  if (!normalizado) {
    return null;
  }
  const etapa = modelo.etapas[normalizado.etapa - 1];
  if (!etapa) {
    return null;
  }
  if (normalizado.tipo === 'resto') {
    return etapa.resto;
  }
  if (normalizado.tipo === 'subtracao') {
    return etapa.subtracao;
  }
  return etapa.quociente;
}

function seletoresDicaDivisaoDificil(modelo, alvo) {
  const normalizado = normalizarAlvoDivisaoDificil(modelo, alvo);
  if (!normalizado) {
    return [];
  }
  const seletores = [seletorParcialDivisaoDificil(normalizado.etapa)];
  if (normalizado.tipo === 'quociente') {
    seletores.push(
      seletorDivisorDivisaoDificil(),
      seletorQuocienteDivisaoDificil(normalizado.etapa),
    );
  } else {
    seletores.push(
      seletorProdutoDivisaoDificil(normalizado.etapa),
      seletorRestoDivisaoDificil(normalizado.etapa),
    );
  }
  return seletores;
}

function alvoIncorretoDivisaoDificil(modelo, el) {
  if (!modelo || !el || !el.conta) {
    return null;
  }
  for (const etapa of modelo.etapas) {
    const campoQuociente = el.conta.querySelector(
      seletorQuocienteDivisaoDificil(etapa.indice),
    );
    if (campoQuociente && String(campoQuociente.value ?? '').trim() !== ''
      && Number(campoQuociente.value) !== etapa.quociente) {
      return { tipo: 'quociente', etapa: etapa.indice };
    }
    const campoResto = el.conta.querySelector(seletorRestoDivisaoDificil(etapa.indice));
    if (campoResto && !campoResto.disabled
      && String(campoResto.value ?? '').trim() !== ''
      && Number(campoResto.value) !== etapa.resto) {
      return { tipo: 'resto', etapa: etapa.indice };
    }
  }
  return null;
}

function seletoresDicaAtualDivisaoDificil(estado, el) {
  if (!ehDivisaoDificil(estado && estado.questao)) {
    return [];
  }
  const dados = estado.divisaoDificil;
  const modelo = dados && Array.isArray(dados.etapas)
    ? dados
    : (el && el.conta ? montarModeloDivisaoDificil(estado.questao) : null);
  if (!modelo || !el || !el.conta) {
    return [];
  }

  const estadoDivisao = dados ?? { etapa: 1, fase: 'quociente' };
  if (estado.questaoRespondida) {
    const incorreto = alvoIncorretoDivisaoDificil(modelo, el);
    return incorreto ? seletoresDicaDivisaoDificil(modelo, incorreto) : [];
  }
  if (estadoDivisao.fase === 'concluido') {
    return [];
  }
  const alvo = {
    tipo: estadoDivisao.fase === 'subtracao'
      ? 'subtracao'
      : (estadoDivisao.fase === 'resto' ? 'resto' : 'quociente'),
    etapa: estadoDivisao.etapa,
  };
  return seletoresDicaDivisaoDificil(modelo, alvo);
}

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

/*
- Garante que o array enviado ao backend contenha apenas inteiros 0/1.
- `null` é preservado porque o Java trata a ausência dos passos como opcional.
 */
function normalizarPassos(valores) {
  if (valores == null) {
    return null;
  }
  return Array.from(valores, normalizarPasso);
}

/*
- O transporte da multiplicação não é booleano: 8 × 9 nas unidades gera 7.
- Preserva o dígito 0–9 digitado e devolve null quando a caixinha está vazia.
 */
function normalizarVaiUmMultiplicacao(valor) {
  const texto = String(valor ?? '').trim();
  if (texto === '') {
    return null;
  }
  const numero = Number(texto);
  if (!Number.isInteger(numero) || numero < 0 || numero > 9) {
    return null;
  }
  return numero;
}

function lerVaiUmMultiplicacao(caixasVaiUm) {
  if (!caixasVaiUm.length) {
    return null;
  }
  return normalizarVaiUmMultiplicacao(caixasVaiUm[0]);
}

function preencherAte(valores, quantidade) {
  const passos = valores.slice();
  while (passos.length < quantidade) {
    passos.push(0);
  }
  return passos;
}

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

function ehDivisaoDecimal(questao) {
  return Boolean(questao)
    && questao.operacao === 'DIVISAO'
    && questao.tipoNumero === 'DECIMAIS';
}

function divisaoDecimalEquivalente(questao) {
  return ehDivisaoDecimal(questao) && Boolean(questao.divisaoEquivalente);
}

function casasDecimaisDivisao(questao) {
  if (!ehDivisaoDecimal(questao)) {
    return 0;
  }
  return Math.max(1, Math.min(
    CASAS_DECIMAIS_SOMA,
    Math.max(
      Number(questao.casasDecimaisA) || 0,
      Number(questao.casasDecimaisB) || 0,
    ),
  ));
}

function ehDivisaoLonga(questao) {
  if (!questao || questao.operacao !== 'DIVISAO') {
    return false;
  }
  const dividendo = Number(questao.numeroA);
  const divisor = Number(questao.numeroB);
  return Number.isInteger(dividendo)
    && Number.isInteger(divisor)
    && dividendo >= 100
    && dividendo <= 9999
    && divisor >= 10
    && divisor <= 999
    && Math.floor(dividendo / divisor) >= 10;
}

function ehDivisaoMedia(questao) {
  return Boolean(questao)
    && questao.operacao === 'DIVISAO'
    && questao.dificuldade === 'MEDIO';
}

function ehDivisaoDificil(questao) {
  return Boolean(questao)
    && questao.operacao === 'DIVISAO'
    && questao.dificuldade === 'DIFICIL';
}

function calcularEtapasDivisaoLonga(numeroA, numeroB) {
  const dividendo = Math.abs(Math.trunc(Number(numeroA) || 0));
  const divisor = Math.abs(Math.trunc(Number(numeroB) || 0));
  if (dividendo <= 0 || divisor <= 0) {
    return [];
  }

  const texto = String(dividendo);
  const etapas = [];
  let posicao = 0;
  let alvo = 0;

  while (posicao < texto.length && alvo < divisor) {
    alvo = alvo * 10 + Number(texto[posicao]);
    posicao += 1;
  }

  while (posicao <= texto.length) {
    const quociente = Math.floor(alvo / divisor);
    const subtracao = divisor * quociente;
    const resto = alvo - subtracao;
    let dividendoAbaixado = null;

    if (posicao < texto.length) {
      dividendoAbaixado = resto * 10 + Number(texto[posicao]);
    }

    etapas.push({
      indice: etapas.length + 1,
      dividendoParcial: alvo,
      quociente,
      subtracao,
      resto,
      dividendoAbaixado,
      digitos: quantidadeDigitos(alvo),
    });

    if (dividendoAbaixado === null) {
      break;
    }
    alvo = dividendoAbaixado;
    posicao += 1;
  }

  return etapas;
}

function montarModeloDivisaoLonga(numeroA, numeroB) {
  const a = Math.abs(Math.trunc(Number(numeroA) || 0));
  const b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const etapas = calcularEtapasDivisaoLonga(a, b);
  const primeira = etapas[0] ?? null;
  const ultima = etapas.length > 0 ? etapas[etapas.length - 1] : null;

  return {
    numeroA: a,
    numeroB: b,
    quociente: b > 0 ? Math.floor(a / b) : 0,
    resto: ultima ? ultima.resto : 0,
    etapas,
    dividendoParcial: primeira ? primeira.dividendoParcial : 0,
    quocienteParcial: primeira ? primeira.quociente : null,
    subtracaoParcial: primeira ? primeira.subtracao : null,
    restoParcial: primeira ? primeira.resto : null,
    dividendoAbaixado: primeira ? primeira.dividendoAbaixado : null,
    quocienteFinal: ultima ? ultima.quociente : null,
    subtracaoFinal: ultima ? ultima.subtracao : null,
  };
}

function montarModeloDivisaoDificil(numeroA, numeroB) {
  const origem = numeroA && typeof numeroA === 'object' ? numeroA : null;
  const modelo = montarModeloDivisaoLonga(
    origem ? origem.numeroA : numeroA,
    origem ? origem.numeroB : numeroB,
  );
  const intermediaria = modelo.etapas[1] ?? null;
  const ultima = modelo.etapas.length > 0
    ? modelo.etapas[modelo.etapas.length - 1]
    : null;

  return {
    ...modelo,
    quocienteIntermediario: intermediaria ? intermediaria.quociente : null,
    subtracaoIntermediaria: intermediaria ? intermediaria.subtracao : null,
    restoIntermediario: intermediaria ? intermediaria.resto : null,
    dividendoAbaixadoFinal: intermediaria ? intermediaria.dividendoAbaixado : null,
    quocienteFinal: ultima ? ultima.quociente : null,
    subtracaoFinal: ultima ? ultima.subtracao : null,
    ordemFoco: modelo.etapas.flatMap((etapa) => ([
      { tipo: 'quociente', etapa: etapa.indice },
      { tipo: 'resto', etapa: etapa.indice },
    ])),
  };
}

function modeloDivisaoDaQuestao(questao) {
  if (!questao || questao.operacao !== 'DIVISAO') {
    return null;
  }
  return montarModeloDivisaoLonga(questao.numeroA, questao.numeroB);
}

function proximoCampoDivisao(campo, ordem = ORDEM_CAMPOS_DIVISAO) {
  const campos = Array.isArray(ordem) ? ordem : ORDEM_CAMPOS_DIVISAO;
  const indice = campos.indexOf(campo);
  return indice >= 0 ? campos[indice + 1] ?? null : null;
}

function campoAnteriorDivisao(campo, ordem = ORDEM_CAMPOS_DIVISAO) {
  const campos = Array.isArray(ordem) ? ordem : ORDEM_CAMPOS_DIVISAO;
  const indice = campos.indexOf(campo);
  return indice > 0 ? campos[indice - 1] : null;
}

function etapaDoCampoDivisao(campo) {
  if (CAMPOS_ETAPA_DIVISAO[1].includes(campo)) {
    return 1;
  }
  if (CAMPOS_ETAPA_DIVISAO[2].includes(campo)) {
    return 2;
  }
  return null;
}

function alvoApoioDivisao(questao, etapa) {
  if (!questao) {
    return 0;
  }
  const alvo = etapa === 2 ? questao.dividendoAbaixado : questao.dividendoParcial;
  return Number.isFinite(Number(alvo)) ? Number(alvo) : 0;
}

function ajustarMultiplicador(valor, passo, minimo = 0, maximo = 9) {
  const atual = Number.isFinite(Number(valor)) ? Math.trunc(Number(valor)) : 0;
  const delta = Number.isFinite(Number(passo)) ? Math.trunc(Number(passo)) : 0;
  const limiteInferior = Number.isFinite(Number(minimo)) ? Math.trunc(Number(minimo)) : 0;
  const limiteSuperior = Number.isFinite(Number(maximo)) ? Math.trunc(Number(maximo)) : 9;
  return Math.min(limiteSuperior, Math.max(limiteInferior, atual + delta));
}

function avaliarMultiploDivisao(divisor, multiplicador, alvo) {
  const d = Math.max(0, Math.trunc(Number(divisor) || 0));
  const m = Math.max(0, Math.trunc(Number(multiplicador) || 0));
  const a = Math.max(0, Math.trunc(Number(alvo) || 0));
  const produto = d * m;
  const excedeu = produto > a;
  const comparacao = produto === a ? 'igual' : (excedeu ? 'acima' : 'abaixo');
  const expressao = d + ' × ' + m + ' = ' + produto;
  let texto = expressao;
  if (comparacao === 'igual') {
    texto += ' — é o alvo!';
  } else if (excedeu) {
    texto += ' — passou de ' + a;
  } else {
    texto += ' — falta ' + (a - produto);
  }
  return { produto, comparacao, excedeu, expressao, texto };
}

function normalizarDigitoQuociente(valor) {
  const texto = String(valor ?? '').trim();
  if (texto === '') {
    return null;
  }
  const numero = Number(texto);
  if (!Number.isInteger(numero) || numero < 0 || numero > 9) {
    return null;
  }
  return numero;
}

/*
 * Avalia a interação do aluno em uma das etapas da divisão média. Antes de
 * qualquer dígito o estado é `neutro`; com dígito, o produto é `valido` quando
 * cabe no alvo da subtração e `invalido` quando passa dele.
 */
function avaliarEtapaDivisaoMedia(divisor, digito, alvo) {
  const alvoNumero = Math.max(0, Math.trunc(Number(alvo) || 0));
  const digitoNumero = normalizarDigitoQuociente(digito);
  if (digitoNumero === null) {
    return {
      digito: null,
      produto: null,
      alvo: alvoNumero,
      resto: null,
      status: 'neutro',
      valido: false,
      excedeu: false,
      expressao: '',
      texto: '',
    };
  }

  const avaliacao = avaliarMultiploDivisao(divisor, digitoNumero, alvoNumero);
  const valido = !avaliacao.excedeu;
  return {
    ...avaliacao,
    digito: digitoNumero,
    alvo: alvoNumero,
    resto: valido ? alvoNumero - avaliacao.produto : null,
    status: valido ? 'valido' : 'invalido',
    valido,
  };
}

function proximoNumeroAbaixado(resto, digitoUnidade) {
  const restoNumero = Math.max(0, Math.trunc(Number(resto) || 0));
  const digito = Math.abs(Math.trunc(Number(digitoUnidade) || 0)) % 10;
  return restoNumero * 10 + digito;
}

/*
 * Monta o estado exibido no painel lateral. A expressão fica neutra sem dígito
 * e recebe feedback verde/vermelho conforme o produto caiba ou não no alvo.
 */
function descreverApoioDivisao(divisor, digito, alvo, etapa = 1) {
  const avaliacao = avaliarEtapaDivisaoMedia(divisor, digito, alvo);
  return {
    ...avaliacao,
    etapa: etapa === 2 ? 2 : 1,
    expressao: avaliacao.status === 'neutro'
      ? divisor + ' × · = ·'
      : avaliacao.expressao,
    correto: avaliacao.status === 'valido',
    excedeu: avaliacao.status === 'invalido',
  };
}

function subtracaoDivisaoConfere(valor, alvo, produto) {
  const texto = String(valor ?? '').trim();
  if (texto === '') {
    return false;
  }
  const numero = Number(texto);
  if (!Number.isInteger(numero)) {
    return false;
  }
  return numero === Math.max(0, Math.trunc(Number(alvo) || 0) - Math.max(
    0,
    Math.trunc(Number(produto) || 0),
  ));
}

/*
 * Preenche o resultado da subtração da direita para a esquerda: a primeira
 * tecla ocupa a unidade e as seguintes empurram o valor para a esquerda.
 * Assim, digitar 8 e depois 1 forma 18, como na lousa.
 */
function preencherResultadoDivisaoDireita(valorAtual, entrada, digitos) {
  const limite = Math.max(1, Math.trunc(Number(digitos) || 1));
  const anterior = String(valorAtual ?? '').replace(/\D/g, '').slice(-limite);
  const digitosNovos = String(entrada ?? '').replace(/\D/g, '');
  if (!digitosNovos) {
    return anterior;
  }
  if (digitosNovos.length >= limite) {
    return digitosNovos.slice(-limite);
  }
  if (anterior.length >= limite) {
    return anterior;
  }
  return (digitosNovos + anterior).slice(-limite);
}

/*
 * Normaliza o que o navegador entrega no evento `input`. O valor bruto pode
 * já vir com o novo dígito à direita (ex.: 8 + 1 = 81); aqui ele é remontado
 * pela unidade, resultando em 18. Exclusões mantêm o valor restante.
 */
function normalizarEntradaResultadoDivisao(
  valorAnterior,
  valorBruto,
  entrada,
  tipoEntrada,
  digitos,
) {
  const limite = Math.max(1, Math.trunc(Number(digitos) || 1));
  const anterior = String(valorAnterior ?? '').replace(/\D/g, '').slice(-limite);
  const bruto = String(valorBruto ?? '').replace(/\D/g, '').slice(0, limite);
  const insercao = String(tipoEntrada ?? '').startsWith('insert');
  if (!insercao && bruto.length <= anterior.length) {
    return bruto;
  }
  const digitado = String(entrada ?? '').replace(/\D/g, '');
  return preencherResultadoDivisaoDireita(
    anterior,
    digitado || bruto.slice(anterior.length),
    limite,
  );
}

function comporQuocienteDivisaoMedia(quocienteParcial, quocienteFinal) {
  if (quocienteParcial === null || quocienteParcial === undefined
    || quocienteFinal === null || quocienteFinal === undefined) {
    return null;
  }
  if (String(quocienteParcial).trim() === '' || String(quocienteFinal).trim() === '') {
    return null;
  }
  const parcial = Number(quocienteParcial);
  const final = Number(quocienteFinal);
  if (!Number.isInteger(parcial) || !Number.isInteger(final)) {
    return null;
  }
  if (parcial < 0 || final < 0) {
    return null;
  }
  return parcial * 10 + final;
}

function nomesCamposEtapaDivisao(etapa, totalEtapas) {
  const total = Math.max(2, Math.trunc(Number(totalEtapas) || 2));
  const indice = Math.max(1, Math.trunc(Number(etapa) || 1));
  if (indice === 1) {
    return {
      quociente: 'quocienteParcial',
      subtracao: 'subtracaoParcial',
      resto: 'restoParcial',
    };
  }
  if (indice >= total) {
    return {
      quociente: 'quocienteFinal',
      subtracao: 'subtracaoFinal',
      resto: 'restoFinal',
    };
  }
  return {
    quociente: 'quocienteIntermediario',
    subtracao: 'subtracaoIntermediaria',
    resto: 'restoIntermediario',
  };
}

function ordemCamposDivisaoDificil(totalEtapas) {
  const total = Math.max(2, Math.trunc(Number(totalEtapas) || 2));
  const ordem = [];
  for (let etapa = 1; etapa <= total; etapa += 1) {
    const nomes = nomesCamposEtapaDivisao(etapa, total);
    ordem.push(nomes.quociente, nomes.resto);
  }
  return ordem;
}

function comporQuocienteDivisaoEtapas(valores) {
  const lista = Array.from(valores ?? []);
  if (lista.length === 0) {
    return null;
  }
  let quociente = 0;
  for (const valor of lista) {
    const digito = normalizarDigitoQuociente(valor);
    if (digito === null) {
      return null;
    }
    quociente = quociente * 10 + digito;
  }
  return quociente;
}

/*
- Calcula os transportes coluna a coluna, da direita para a esquerda, do mesmo
- jeito que o backend faz. Usado para completar o último "vai um" quando a
- criança o deixa em branco (o dígito extra do resultado já o representa).
 */
function calcularVaiUm(numeroA, numeroB) {
  let a = Math.abs(Math.trunc(Number(numeroA) || 0));
  let b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const passos = [];
  let vaiUm = 0;

  while (a > 0 || b > 0 || vaiUm > 0) {
    vaiUm = (a % 10) + (b % 10) + vaiUm >= 10 ? 1 : 0;
    passos.push(vaiUm);
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }

  return passos;
}

function calcularEmprestimos(numeroA, numeroB) {
  let a = Math.abs(Math.trunc(Number(numeroA) || 0));
  let b = Math.abs(Math.trunc(Number(numeroB) || 0));
  const passos = [];
  let emprestimo = 0;

  while (a > 0 || b > 0) {
    const diferenca = (a % 10) - (b % 10) - emprestimo;
    emprestimo = diferenca < 0 ? 1 : 0;
    passos.push(emprestimo);
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }

  return passos;
}

/*
- As caixinhas de "vai um" são preenchidas da direita para a esquerda e cada
- uma representa o transporte que sai da coluna anterior. Campos em branco são
- normalizados para 0. A posição final do array (o transporte que cria o dígito
- extra do resultado) não tem caixinha: ela é calculada automaticamente. Quando
- esse transporte é 1, o backend acrescenta um 0 final.
 */
function montarArrayVaiUm(valores, quantidadeDeCaixas, passosEsperados) {
  const brutos = Array.from(valores ?? [], (valor) => String(valor ?? '').trim());
  const normalizados = brutos.map(normalizarPasso);
  const passos = quantidadeDeCaixas == null
    ? normalizados
    : preencherAte(normalizados, quantidadeDeCaixas);

  if (passosEsperados && passos.length > 0) {
    const ultimo = passos.length - 1;
    const caixaEmBranco = ultimo >= brutos.length || brutos[ultimo] === '';
    if (caixaEmBranco && passosEsperados[ultimo] != null) {
      passos[ultimo] = passosEsperados[ultimo];
    }
  }

  if (passos.length > 0 && passos[passos.length - 1] === 1) {
    passos.push(0);
  }
  return passos;
}

/*
- `colunasQueEmprestam` guarda os índices das colunas que emprestam para a
- coluna da direita. O backend espera um valor por coluna (da direita para a
- esquerda), marcando 1 onde houve empréstimo e 0 nas demais.
 */
function montarArrayEmprestimos(colunasQueEmprestam, quantidadeDeColunas) {
  const passos = [];
  for (let coluna = 0; coluna < quantidadeDeColunas; coluna += 1) {
    passos.push(colunasQueEmprestam && colunasQueEmprestam.has(coluna + 1) ? 1 : 0);
  }
  return passos;
}

function comporResultado(valores) {
  let resultado = 0;
  let algumPreenchido = false;

  valores.forEach((valor, coluna) => {
    const texto = String(valor ?? '').trim();
    if (texto === '') {
      return;
    }
    const digito = Number(texto);
    if (!Number.isInteger(digito) || digito < 0 || digito > 9) {
      return;
    }
    resultado += digito * (10 ** coluna);
    algumPreenchido = true;
  });

  return algumPreenchido ? resultado : null;
}

function montarRequisicao(questao, entradas) {
  const soma = questao.operacao === 'SOMA';
  const subtracao = questao.operacao === 'SUBTRACAO';
  const multiplicacao = questao.operacao === 'MULTIPLICACAO';
  const divisao = questao.operacao === 'DIVISAO';
  const fracao = ehFracao(questao);
  const requisicao = {
    idQuestao: questao.id,
    operacao: questao.operacao,
    numeroA: questao.numeroA,
    numeroB: questao.numeroB,
    resultadoDigitado: entradas.resultadoDigitado,
    vaiUm: soma ? normalizarPassos(entradas.vaiUm) : null,
    emprestados: subtracao ? normalizarPassos(entradas.emprestados) : null,
    vaiUmMultiplicacao: multiplicacao
      ? (entradas.vaiUmMultiplicacao ?? null)
      : null,
  };

  if (fracao) {
    requisicao.tipoNumero = 'FRACOES';
    requisicao.denominadorResultado = entradas.denominadorResultado ?? null;
    if (ehFracaoMedia(questao)) {
      requisicao.denominadorA = Number(questao.denominadorA);
      requisicao.denominadorB = Number(questao.denominadorB);
      requisicao.denominadorComum = entradas.denominadorComum ?? null;
    } else if (ehFracaoDificil(questao)) {
      requisicao.numeroC = Number(questao.numeroC);
      requisicao.denominadorA = Number(questao.denominadorA);
      requisicao.denominadorB = Number(questao.denominadorB);
      requisicao.denominadorC = Number(questao.denominadorC);
      requisicao.denominadorComum = entradas.denominadorComum ?? null;
      requisicao.mdcSimplificacao = entradas.mdcSimplificacao ?? null;
    } else {
      requisicao.denominador = Number(questao.denominador);
    }
  }

  if (ehOperacaoDecimal(questao)
    || ehMultiplicacaoDecimal(questao)
    || ehDivisaoDecimal(questao)) {
    requisicao.tipoNumero = 'DECIMAIS';
    requisicao.casasDecimais = ehMultiplicacaoDecimal(questao)
      ? casasDecimaisMultiplicacao(questao)
      : casasDecimaisMaximas(questao);
    if (ehMultiplicacaoDecimal(questao)) {
      const casasResultado = Number(entradas.casasDecimaisResultado);
      requisicao.casasDecimaisResultado = Number.isInteger(casasResultado)
        ? casasResultado
        : null;
    }
    if (ehDivisaoDecimal(questao)) {
      requisicao.dividendoEquivalente = Number(questao.dividendoEquivalente);
      requisicao.divisorEquivalente = Number(questao.divisorEquivalente);
    }
  }

  if (divisao) {
    requisicao.subtracaoDigitada = entradas.subtracaoDigitada ?? null;
    requisicao.restoDigitado = entradas.restoDigitado ?? null;
    if (ehDivisaoDificil(questao)) {
      requisicao.quocientesParciaisDigitados = entradas.quocientesParciaisDigitados ?? null;
      requisicao.subtracoesParciaisDigitadas = entradas.subtracoesParciaisDigitadas ?? null;
      requisicao.restosParciaisDigitados = entradas.restosParciaisDigitados ?? null;
    } else if (ehDivisaoLonga(questao)) {
      requisicao.quocienteParcialDigitado = entradas.quocienteParcialDigitado ?? null;
      requisicao.subtracaoParcialDigitada = entradas.subtracaoParcialDigitada ?? null;
      requisicao.restoParcialDigitado = entradas.restoParcialDigitado ?? null;
      requisicao.quocienteFinalDigitado = entradas.quocienteFinalDigitado ?? null;
      requisicao.subtracaoFinalDigitada = entradas.subtracaoFinalDigitada ?? null;
    }
  }

  return requisicao;
}

function podeIniciarQuestao(estado) {
  return !estado.carregando && !estado.validando;
}

function podeValidarResposta(estado) {
  return Boolean(estado.questao)
    && !estado.carregando
    && !estado.validando
    && !estado.questaoRespondida
    && !(ehDivisaoDecimal(estado.questao)
      && !divisaoDecimalEquivalente(estado.questao));
}

function normalizarNomeJogador(valor) {
  const limpo = String(valor ?? '').replace(/\s+/g, ' ').trim();
  return Array.from(limpo).slice(0, LIMITE_NOME_JOGADOR).join('').trim();
}

function nomeJogadorValido(valor) {
  return normalizarNomeJogador(valor).length > 0;
}

function obterArmazenamentoSessao() {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch (erro) {
    return null;
  }
}

function lerNomeJogador(armazenamento = obterArmazenamentoSessao()) {
  try {
    return normalizarNomeJogador(armazenamento && armazenamento.getItem(CHAVE_JOGADOR));
  } catch (erro) {
    return '';
  }
}

function salvarNomeJogador(nome, armazenamento = obterArmazenamentoSessao()) {
  const normalizado = normalizarNomeJogador(nome);
  if (!normalizado) {
    return '';
  }
  try {
    if (armazenamento) {
      armazenamento.setItem(CHAVE_JOGADOR, normalizado);
    }
  } catch (erro) {
    console.warn('Não foi possível guardar o nome na sessão.', erro);
  }
  return normalizado;
}

function montarTituloFeedback(nome, dados, resolucao) {
  const jogador = normalizarNomeJogador(nome);
  if (resolucao && resolucao.subiuNivel) {
    return jogador ? 'Parabéns, ' + jogador + '!' : 'Subiu de nível!';
  }
  if (resolucao && resolucao.nivelMaximo) {
    return jogador ? 'Parabéns, ' + jogador + '!' : 'Nível máximo!';
  }
  if (dados.correto) {
    return jogador ? 'Parabéns, ' + jogador + '!' : 'Muito bem!';
  }
  if (dados.pontosGanhos > 0) {
    return jogador ? 'Quase lá, ' + jogador + '!' : 'Quase perfeito!';
  }
  return jogador ? 'Tente novamente, ' + jogador + '!' : 'Vamos tentar de novo!';
}

/*
 * Agenda o aviso de servidor lento. O aviso só aparece se a requisição ainda
 * estiver ativa depois do limite; ao concluir, o temporizador é cancelado e o
 * aviso é removido. Requisições simultâneas compartilham o mesmo indicador.
 */
function criarAvisoServidor(el, limite = LIMITE_AVISO_SERVIDOR) {
  let ativos = 0;
  let temporizador = null;
  let visivel = false;

  function mostrar() {
    visivel = true;
    el.avisoServidor.hidden = false;
  }

  function esconder() {
    visivel = false;
    el.avisoServidor.hidden = true;
  }

  return {
    iniciar() {
      ativos += 1;
      if (ativos === 1) {
        temporizador = setTimeout(() => {
          temporizador = null;
          if (ativos > 0) {
            mostrar();
          }
        }, limite);
      }

      let concluido = false;
      return () => {
        if (concluido) {
          return;
        }
        concluido = true;
        ativos = Math.max(0, ativos - 1);

        if (ativos === 0) {
          if (temporizador !== null) {
            clearTimeout(temporizador);
            temporizador = null;
          }
          if (visivel) {
            esconder();
          }
        }
      };
    },
  };
}

/* ------------------------------------------------------------------------- */
/* Interface                                                                  */
/* ------------------------------------------------------------------------- */

function iniciarInterface() {
  const el = {
    grupoTipoNumero: document.getElementById('grupo-tipo-numero'),
    seletorTipoNumero: document.getElementById('seletor-tipo-numero'),
    seletorOperacao: document.getElementById('seletor-operacao'),
    seletorDificuldade: document.getElementById('seletor-dificuldade'),
    progresso: document.getElementById('progresso'),
    barraProgresso: document.getElementById('barra-progresso'),
    progressoPreenchimento: document.getElementById('progresso-preenchimento'),
    progressoNivel: document.getElementById('progresso-nivel'),
    progressoAcertos: document.getElementById('progresso-acertos'),
    progressoLegenda: document.getElementById('progresso-legenda'),
    btnNovaQuestao: document.getElementById('btn-nova-questao'),
    btnValidar: document.getElementById('btn-validar'),
    btnRecarregar: document.getElementById('btn-recarregar'),
    placeholder: document.getElementById('placeholder'),
    placeholderIcone: document.getElementById('placeholder-icone'),
    placeholderTexto: document.getElementById('placeholder-texto'),
    conta: document.getElementById('conta'),
    dica: document.getElementById('dica'),
    jogador: document.getElementById('jogador'),
    pontos: document.getElementById('pontos'),
    sequencia: document.getElementById('sequencia'),
    aviso: document.getElementById('aviso'),
    avisoServidor: document.getElementById('aviso-servidor'),
    confete: document.getElementById('confete'),
    modalNome: document.getElementById('modal-nome'),
    formNome: document.getElementById('form-nome'),
    inputNome: document.getElementById('input-nome'),
    nomeErro: document.getElementById('nome-erro'),
    modal: document.getElementById('modal'),
    modalEmoji: document.getElementById('modal-emoji'),
    modalTitulo: document.getElementById('modal-titulo'),
    modalMensagem: document.getElementById('modal-mensagem'),
    modalPontos: document.getElementById('modal-pontos'),
    modalProxima: document.getElementById('modal-proxima'),
    modalFechar: document.getElementById('modal-fechar'),
  };

  const estado = {
    operacao: 'SOMA',
    dificuldade: 'FACIL',
    tipoNumero: TIPO_NUMERO_PADRAO,
    jogador: '',
    questao: null,
    emprestimos: new Set(),
    pontos: 0,
    sequencia: 0,
    progresso: 0,
    carregando: false,
    validando: false,
    questaoRespondida: false,
    pedido: 0,
    multiplicacaoDificil: null,
    multiplicacaoDecimal: null,
    casasDecimaisResultado: 0,
    somaDificil: null,
    subtracaoDificil: null,
    divisaoDificil: null,
    divisaoDecimal: null,
    dicaProgressiva: null,
    avisoServidor: criarAvisoServidor(el),
  };

  estado.dicaProgressiva = criarDicaProgressiva({
    raiz: el.conta,
    tempoInatividade: TEMPO_INATIVIDADE_DICA,
    obterSeletores: () => seletoresDicaAtual(estado, el),
  });

  aplicarPreferencias(estado, typeof window !== 'undefined' ? window.location.search : '');
  aplicarTemaOperacao(estado.operacao, null, estado.tipoNumero);
  atualizarSegmentado(el.seletorOperacao, estado.operacao);
  atualizarNiveisDificuldade(estado, el);
  atualizarTipoNumero(estado, el);
  carregarPlacar(estado, el);
  configurarNomeJogador(estado, el);

  el.seletorOperacao.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-operacao]');
    if (!botao) {
      return;
    }
    estado.operacao = botao.dataset.operacao;
    atualizarTipoNumero(estado, el);
    aplicarTemaOperacao(estado.operacao, null, estado.tipoNumero);
    atualizarSegmentado(el.seletorOperacao, estado.operacao);
    atualizarNiveisDificuldade(estado, el);
    carregarQuestao(estado, el);
  });

  el.seletorTipoNumero.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-tipo-numero]');
    if (!botao || botao.disabled) {
      return;
    }
    estado.tipoNumero = botao.dataset.tipoNumero;
    aplicarTemaOperacao(estado.operacao, null, estado.tipoNumero);
    atualizarSegmentado(el.seletorTipoNumero, estado.tipoNumero);
    atualizarNiveisDificuldade(estado, el);
    carregarQuestao(estado, el);
  });

  el.seletorDificuldade.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-dificuldade]');
    if (!botao) {
      return;
    }
    if (estado.dificuldade !== botao.dataset.dificuldade) {
      estado.dificuldade = botao.dataset.dificuldade;
      estado.sequencia = 0;
      estado.progresso = 0;
      salvarPlacar(estado);
      atualizarPlacarVisual(estado, el);
      atualizarBarraProgresso(estado, el);
    }
    atualizarSegmentado(el.seletorDificuldade, estado.dificuldade);
    carregarQuestao(estado, el);
  });

  el.btnNovaQuestao.addEventListener('click', () => carregarQuestao(estado, el));
  el.btnRecarregar.addEventListener('click', () => carregarQuestao(estado, el));
  el.btnValidar.addEventListener('click', () => validarResposta(estado, el));

  const reiniciarDica = () => {
    if (estado.questao) {
      estado.dicaProgressiva.reiniciar();
    }
  };
  el.conta.addEventListener('input', reiniciarDica);
  el.conta.addEventListener('focusin', reiniciarDica);

  el.modalProxima.addEventListener('click', () => {
    fecharModal(el);
    carregarQuestao(estado, el);
  });
  el.modalFechar.addEventListener('click', () => fecharModal(el));
  el.modal.addEventListener('click', (evento) => {
    if (evento.target === el.modal) {
      fecharModal(el);
    }
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !el.modal.hidden) {
      fecharModal(el);
    }
  });

  carregarQuestao(estado, el);
}

function aplicarPreferencias(estado, busca) {
  const parametros = new URLSearchParams(busca || '');
  let operacao = parametros.get('operacao');
  const dificuldade = parametros.get('dificuldade');
  let tipoNumero = parametros.get('tipoNumero');

  if (operacao === 'FRACOES') {
    operacao = 'SOMA';
    tipoNumero = 'FRACOES';
  }
  if (operacao === 'SOMA' || operacao === 'SUBTRACAO'
    || operacao === 'MULTIPLICACAO' || operacao === 'DIVISAO') {
    estado.operacao = operacao;
  }
  if (tipoNumero === 'INTEIROS' || tipoNumero === 'DECIMAIS'
    || tipoNumero === 'FRACOES') {
    estado.tipoNumero = tipoNumero;
  }
  if (!tipoNumeroDisponivel(estado.operacao, estado.tipoNumero)) {
    estado.tipoNumero = 'INTEIROS';
  }
  const niveisDisponiveis = niveisDificuldade(estado.operacao, estado.tipoNumero);
  if (dificuldade && niveisDisponiveis.includes(dificuldade)) {
    estado.dificuldade = dificuldade;
  } else if (dificuldade
    && Object.prototype.hasOwnProperty.call(ROTULOS_DIFICULDADE, dificuldade)) {
    estado.dificuldade = dificuldadePermitida(
      dificuldade,
      estado.operacao,
      estado.tipoNumero,
    );
  }
  return estado;
}

function atualizarTipoNumero(estado, el) {
  const disponivel = tipoNumeroDisponivel(estado.operacao, 'FRACOES');
  if (!disponivel && estado.tipoNumero === 'FRACOES') {
    estado.tipoNumero = 'INTEIROS';
  }
  const botaoFracao = el.seletorTipoNumero
    ?.querySelector('[data-tipo-numero="FRACOES"]');
  if (botaoFracao) {
    botaoFracao.disabled = !disponivel;
    botaoFracao.title = disponivel
      ? 'Frações na adição e subtração'
      : 'Frações disponíveis na adição e subtração';
  }
  if (el.grupoTipoNumero) {
    el.grupoTipoNumero.hidden = false;
  }
  if (el.seletorTipoNumero) {
    atualizarSegmentado(el.seletorTipoNumero, estado.tipoNumero);
  }
}

function atualizarNiveisDificuldade(estado, el) {
  const niveis = niveisDificuldade(estado.operacao, estado.tipoNumero);
  estado.dificuldade = dificuldadePermitida(
    estado.dificuldade,
    estado.operacao,
    estado.tipoNumero,
  );
  el.seletorDificuldade.querySelectorAll('[data-dificuldade]').forEach((botao) => {
    botao.hidden = !niveis.includes(botao.dataset.dificuldade);
  });
  atualizarSegmentado(el.seletorDificuldade, estado.dificuldade);
}

function atualizarSegmentado(container, valor) {
  const chaves = {
    'seletor-operacao': { atributo: 'operacao', chave: 'operacao' },
    'seletor-dificuldade': { atributo: 'dificuldade', chave: 'dificuldade' },
    'seletor-tipo-numero': { atributo: 'tipo-numero', chave: 'tipoNumero' },
  };
  const config = chaves[container.id] ?? chaves['seletor-dificuldade'];
  container.querySelectorAll('[data-' + config.atributo + ']').forEach((botao) => {
    const ativo = botao.dataset[config.chave] === valor;
    botao.classList.toggle('ativo', ativo);
    botao.setAttribute('aria-pressed', String(ativo));
  });
}

function atualizarControles(estado, el) {
  const ocupado = estado.carregando || estado.validando;
  const respondida = Boolean(estado.questaoRespondida);
  const desabilitarResposta = ocupado || respondida;

  [el.seletorOperacao, el.seletorDificuldade, el.seletorTipoNumero].forEach((container) => {
    if (!container) {
      return;
    }
    container.querySelectorAll('button').forEach((botao) => {
      const fracaoIndisponivel = botao.dataset?.tipoNumero === 'FRACOES'
        && !tipoNumeroDisponivel(estado.operacao, 'FRACOES');
      botao.disabled = ocupado || fracaoIndisponivel;
    });
  });

  if (el.btnNovaQuestao) {
    el.btnNovaQuestao.disabled = ocupado;
  }
  if (el.btnRecarregar) {
    el.btnRecarregar.disabled = ocupado;
  }
  const aguardandoIgualdadeDecimal = ehDivisaoDecimal(estado.questao)
    && !divisaoDecimalEquivalente(estado.questao);
  if (el.btnValidar) {
    el.btnValidar.disabled = desabilitarResposta
      || !estado.questao
      || aguardandoIgualdadeDecimal;
  }
  if (el.conta) {
    el.conta.querySelectorAll('button, input').forEach((controle) => {
      controle.disabled = desabilitarResposta;
    });
  }
}

function atualizarNomeJogador(estado, el) {
  const nome = normalizarNomeJogador(estado.jogador);
  if (el.jogador) {
    el.jogador.textContent = nome || '—';
    el.jogador.title = nome;
  }
}

function abrirModalNome(el) {
  el.nomeErro.hidden = true;
  el.inputNome.value = '';
  el.modalNome.hidden = false;
  window.setTimeout(() => el.inputNome.focus(), 0);
}

function fecharModalNome(el) {
  el.modalNome.hidden = true;
}

function configurarNomeJogador(estado, el) {
  estado.jogador = lerNomeJogador();
  atualizarNomeJogador(estado, el);

  if (!estado.jogador) {
    abrirModalNome(el);
  }

  el.formNome.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!nomeJogadorValido(el.inputNome.value)) {
      el.nomeErro.hidden = false;
      el.inputNome.focus();
      return;
    }
    estado.jogador = salvarNomeJogador(el.inputNome.value);
    atualizarNomeJogador(estado, el);
    fecharModalNome(el);
    el.btnNovaQuestao.focus();
  });

  el.inputNome.addEventListener('input', () => {
    if (!el.nomeErro.hidden) {
      el.nomeErro.hidden = true;
    }
  });
}

async function carregarQuestao(estado, el) {
  if (!podeIniciarQuestao(estado)) {
    return;
  }

  estado.dicaProgressiva?.parar();
  estado.carregando = true;
  estado.questaoRespondida = false;
  const pedido = estado.pedido + 1;
  estado.pedido = pedido;
  atualizarControles(estado, el);
  mostrarPlaceholder(el, 'Buscando um desafio...', false);
  const concluirAviso = estado.avisoServidor.iniciar();

  try {
    const url = API_BASE + '/proxima-questao?operacao='
      + encodeURIComponent(estado.operacao)
      + '&dificuldade=' + encodeURIComponent(estado.dificuldade)
      + '&tipoNumero=' + encodeURIComponent(estado.tipoNumero);
    const resposta = await fetch(url);

    if (pedido !== estado.pedido) {
      return;
    }
    if (!resposta.ok) {
      throw new Error('O servidor respondeu ' + resposta.status);
    }

    estado.questao = await resposta.json();
    estado.emprestimos = new Set();
    estado.multiplicacaoDificil = null;
    estado.multiplicacaoDecimal = null;
    estado.casasDecimaisResultado = 0;
    estado.somaDificil = null;
    estado.subtracaoDificil = null;
    estado.divisaoDificil = null;
    estado.divisaoDecimal = null;
    estado.progresso = calcularProgresso(estado.sequencia);
    esconderPlaceholder(el);
    atualizarBarraProgresso(estado, el);
    renderConta(estado, el);
    atualizarDica(estado, el);
    estado.dicaProgressiva.iniciar();
  } catch (erro) {
    console.error(erro);
    if (pedido !== estado.pedido) {
      return;
    }
    estado.questao = null;
    estado.multiplicacaoDificil = null;
    estado.multiplicacaoDecimal = null;
    estado.casasDecimaisResultado = 0;
    estado.somaDificil = null;
    estado.subtracaoDificil = null;
    estado.divisaoDificil = null;
    estado.divisaoDecimal = null;
    mostrarPlaceholder(
      el,
      'Não consegui carregar a questão. O servidor está rodando na porta 8080?',
      true,
    );
    el.dica.textContent = 'Dica: inicie o backend com ./mvnw spring-boot:run';
  } finally {
    concluirAviso();
    if (pedido === estado.pedido) {
      estado.carregando = false;
      atualizarControles(estado, el);
    }
  }
}

function mostrarPlaceholder(el, texto, comErro) {
  el.conta.hidden = true;
  el.placeholder.hidden = false;
  el.placeholderTexto.textContent = texto;
  el.placeholderIcone.textContent = comErro ? '🔌' : '🧮';
  el.btnRecarregar.hidden = !comErro;
}

function esconderPlaceholder(el) {
  el.placeholder.hidden = true;
  el.conta.hidden = false;
}

function renderConta(estado, el) {
  const questao = estado.questao;
  if (typeof el.__tabuadaMultiplicacaoListener === 'function') {
    el.conta.removeEventListener('focusin', el.__tabuadaMultiplicacaoListener);
    el.__tabuadaMultiplicacaoListener = null;
  }
  const divisao = questao.operacao === 'DIVISAO';
  const fracao = ehFracao(questao);
  const multiplicacaoDificil = ehMultiplicacaoDificil(questao);
  const multiplicacaoDecimal = ehMultiplicacaoDecimal(questao);
  const subtracaoDificil = ehSubtracaoDificil(questao);
  const somaDecimal = ehSomaDecimal(questao);
  const subtracaoDecimal = ehSubtracaoDecimal(questao);
  estado.somaDificil = somaDecimal
    ? montarModeloSomaDecimal(
      questao.numeroA,
      questao.numeroB,
      questao.dificuldade,
      casasDecimaisMaximas(questao),
    )
    : (ehSomaDificil(questao)
      ? montarModeloSomaDificil(questao.numeroA, questao.numeroB, questao.dificuldade)
      : null);
  estado.subtracaoDificil = subtracaoDecimal
    ? montarModeloSubtracaoDecimal(
      questao.numeroA,
      questao.numeroB,
      questao.dificuldade,
      casasDecimaisMaximas(questao),
    )
    : (subtracaoDificil
      ? montarModeloSubtracaoDificil(questao.numeroA, questao.numeroB, questao.dificuldade)
      : null);
  const divisaoDecimalGuiada = ehDivisaoDecimal(questao)
    && !divisaoDecimalEquivalente(questao);
  el.conta.classList.toggle('conta-divisao', divisao);
  el.conta.classList.toggle('conta-fracao', fracao);
  el.conta.classList.toggle('conta-fracao-media', fracao && ehFracaoMedia(questao));
  el.conta.classList.toggle('conta-fracao-dificil', fracao && ehFracaoDificil(questao));
  el.conta.classList.toggle('conta-divisao-decimal', divisaoDecimalGuiada);
  el.conta.classList.toggle('conta-multiplicacao-dificil', multiplicacaoDificil);
  el.conta.classList.toggle('conta-multiplicacao-decimal', multiplicacaoDecimal);
  el.conta.classList.toggle('conta-subtracao-dificil', subtracaoDificil);
  el.conta.classList.toggle('conta-subtracao-decimal', subtracaoDecimal);
  el.conta.classList.toggle(
    'conta-decimal',
    somaDecimal || subtracaoDecimal || multiplicacaoDecimal,
  );
  if (fracao) {
    estado.multiplicacaoDecimal = null;
    if (ehFracaoDificil(questao)) {
      renderFracaoDificil(estado, el);
      return;
    }
    if (ehFracaoMedia(questao)) {
      renderFracaoMedia(estado, el);
      return;
    }
    renderFracao(estado, el);
    return;
  }
  if (divisao) {
    estado.multiplicacaoDecimal = null;
    if (divisaoDecimalGuiada) {
      renderDivisaoDecimalGuia(estado, el);
      return;
    }
    renderDivisao(estado, el);
    return;
  }
  if (multiplicacaoDecimal) {
    renderMultiplicacaoDecimal(estado, el);
    return;
  }
  estado.multiplicacaoDecimal = null;
  if (multiplicacaoDificil) {
    renderMultiplicacaoDificil(estado, el);
    return;
  }
  if (somaDecimal) {
    renderSomaDecimal(estado, el);
    return;
  }
  if (subtracaoDecimal) {
    renderSubtracaoDecimal(estado, el);
    return;
  }

  const soma = questao.operacao === 'SOMA';
  const subtracao = questao.operacao === 'SUBTRACAO';
  const multiplicacao = questao.operacao === 'MULTIPLICACAO';
  const media = multiplicacao && questao.dificuldade === 'MEDIO';
  const digitosA = digitosDosOperandos(questao.dificuldade, questao.operacao);
  const digitosB = digitosDoMultiplicador(questao.dificuldade, questao.operacao);
  const colunas = quantidadeColunas(questao.dificuldade, questao.operacao);
  const colunaDaGrade = (indice) => colunas + 1 - indice;
  const carryMultiplicacao = media
    ? Number(questao.vaiUm ?? calcularVaiUmMultiplicacao(questao.numeroA, questao.numeroB))
    : 0;
  const centenaMultiplicacao = media
    && multiplicacaoPrecisaCentena(
      questao.numeroA,
      questao.numeroB,
      carryMultiplicacao,
    );
  const transportesSoma = soma
    ? calcularVaiUm(questao.numeroA, questao.numeroB)
    : [];
  const ordemFoco = multiplicacao
    ? ordemFocoMultiplicacao(
      colunas,
      carryMultiplicacao > 0,
      centenaMultiplicacao,
    )
    : (soma
      ? ordemFocoSoma(digitosA, transportesSoma)
      : (subtracaoDificil ? estado.subtracaoDificil.ordemFoco : []));

  el.conta.innerHTML = '';
  el.conta.style.setProperty('--colunas', String(colunas));

  if (soma) {
    const caixasVaiUm = quantidadeCaixasVaiUm(questao.dificuldade);
    for (let indice = 1; indice <= caixasVaiUm; indice += 1) {
      el.conta.appendChild(
        criarCaixaVaiUmSoma(indice, colunaDaGrade(indice), el, ordemFoco),
      );
    }
  } else if (media && carryMultiplicacao > 0) {
    el.conta.appendChild(
      criarCaixaVaiUmMultiplicacao(colunaDaGrade(1), el, ordemFoco),
    );
  }

  const digitosDeA = digitosDe(questao.numeroA);
  for (let indice = 0; indice < digitosA; indice += 1) {
    const podeEmprestar = subtracao && indice >= 1;
    el.conta.appendChild(criarCelulaOperandoA(
      indice,
      digitosDeA[indice] ?? 0,
      colunaDaGrade(indice),
      podeEmprestar,
      estado,
      el,
    ));
  }

  el.conta.appendChild(criarSinalConta(soma, subtracao));

  const valoresB = digitosDe(questao.numeroB);
  for (let indice = 0; indice < digitosB; indice += 1) {
    el.conta.appendChild(
      criarCelulaOperandoB(valoresB[indice] ?? 0, colunaDaGrade(indice), indice),
    );
  }

  const linha = document.createElement('div');
  linha.className = 'linha';
  linha.style.gridColumn = '2 / ' + (colunas + 2);
  linha.style.gridRow = '4';
  el.conta.appendChild(linha);

  const contexto = {
    el,
    ordemFoco,
    colunas,
    soma,
    multiplicacao,
    subtracaoDificil,
    multiplicacaoFlexivel: multiplicacao && colunas === 2,
  };
  for (let indice = 0; indice < colunas; indice += 1) {
    el.conta.appendChild(
      criarCampoResultado(indice, colunaDaGrade(indice), contexto),
    );
  }

  if (subtracao) {
    atualizarEmprestimos(estado, el);
  }

  if (subtracaoDificil && ordemFoco.length > 0) {
    const primeiro = ordemFoco[0];
    setTimeout(() => {
      const modalAberto = el.modalNome && !el.modalNome.hidden;
      if (!modalAberto && !el.conta.contains(document.activeElement)) {
        focarItemOrdem(el, primeiro);
      }
    }, 0);
  }

  if (multiplicacao) {
    const tabuada = criarTabuadaApoio();
    tabuada.elemento.style.gridColumn = '1 / -1';
    el.conta.appendChild(tabuada.elemento);
    tabuada.atualizar({ fator: questao.numeroB, chaveEtapa: 'simples' });
  }
}

function criarVirgulaDecimal(colunaGrade, linha) {
  const virgula = document.createElement('span');
  virgula.className = 'virgula-decimal';
  virgula.textContent = ',';
  virgula.setAttribute('aria-hidden', 'true');
  virgula.style.gridColumn = String(colunaGrade);
  virgula.style.gridRow = String(linha);
  return virgula;
}

function renderSomaDecimal(estado, el) {
  const questao = estado.questao;
  const casas = casasDecimaisMaximas(questao);
  const digitos = digitosSomaDecimal(questao.dificuldade, casas);
  const colunasInteiras = colunasInteirasSomaDecimal(questao.dificuldade);
  const totalColunas = 1 + colunasInteiras + 1 + casas;
  const colunaVirgula = colunasInteiras + 2;
  const passos = calcularVaiUm(questao.numeroA, questao.numeroB);
  const ordemFoco = ordemFocoSoma(digitos, passos);
  const colunaDaGrade = (indice) => colunaGradeSomaDecimal(
    indice,
    questao.dificuldade,
    casas,
  );

  el.conta.innerHTML = '';
  el.conta.style.setProperty('--colunas-inteiras', String(colunasInteiras));
  el.conta.style.setProperty('--casas-decimais', String(casas));

  for (let indice = 1; indice < digitos; indice += 1) {
    el.conta.appendChild(criarCaixaVaiUmSoma(
      indice,
      colunaDaGrade(indice),
      el,
      ordemFoco,
      rotuloColunaDecimal(indice, casas),
    ));
  }

  const digitosA = digitosEscalados(questao.numeroA, digitos);
  for (let indice = 0; indice < digitos; indice += 1) {
    const celula = criarCelulaOperandoA(
      indice,
      digitosA[indice] ?? 0,
      colunaDaGrade(indice),
      false,
      estado,
      el,
    );
    if (ehZeroFantasmaDecimal(questao, 'A', indice, casas)) {
      celula.classList.add('zero-preenchimento');
    }
    el.conta.appendChild(celula);
  }

  el.conta.appendChild(criarSinalConta(true, false));

  const digitosB = digitosEscalados(questao.numeroB, digitos);
  for (let indice = 0; indice < digitos; indice += 1) {
    const celula = criarCelulaOperandoB(
      digitosB[indice] ?? 0,
      colunaDaGrade(indice),
      indice,
    );
    if (ehZeroFantasmaDecimal(questao, 'B', indice, casas)) {
      celula.classList.add('zero-preenchimento');
    }
    el.conta.appendChild(celula);
  }

  el.conta.appendChild(criarVirgulaDecimal(colunaVirgula, 2));
  el.conta.appendChild(criarVirgulaDecimal(colunaVirgula, 3));
  el.conta.appendChild(criarVirgulaDecimal(colunaVirgula, 5));

  const linha = document.createElement('div');
  linha.className = 'linha';
  linha.style.gridColumn = '2 / ' + (totalColunas + 1);
  linha.style.gridRow = '4';
  el.conta.appendChild(linha);

  const contexto = {
    el,
    ordemFoco,
    colunas: digitos + 1,
    soma: true,
    multiplicacao: false,
    subtracaoDificil: false,
    multiplicacaoFlexivel: false,
    somaDecimal: true,
  };
  for (let indice = 0; indice <= digitos; indice += 1) {
    el.conta.appendChild(criarCampoResultado(
      indice,
      colunaDaGrade(indice),
      contexto,
      rotuloColunaDecimal(indice, casas),
    ));
  }
}

function renderSubtracaoDecimal(estado, el) {
  const questao = estado.questao;
  const casas = casasDecimaisMaximas(questao);
  const modelo = estado.subtracaoDificil ?? montarModeloSubtracaoDecimal(
    questao.numeroA,
    questao.numeroB,
    questao.dificuldade,
    casas,
  );
  const colunasInteiras = modelo.colunasInteiras;
  const digitos = modelo.digitos;
  const totalColunas = 1 + colunasInteiras + 1 + casas;
  const colunaVirgula = colunasInteiras + 2;
  const ordemFoco = modelo.ordemFoco;
  const colunaDaGrade = (indice) => colunaGradeDecimal(
    indice,
    colunasInteiras,
    casas,
  );

  el.conta.innerHTML = '';
  el.conta.style.setProperty('--colunas-inteiras', String(colunasInteiras));
  el.conta.style.setProperty('--casas-decimais', String(casas));

  const digitosA = digitosEscalados(questao.numeroA, digitos);
  for (let indice = 0; indice < digitos; indice += 1) {
    const celula = criarCelulaOperandoA(
      indice,
      digitosA[indice] ?? 0,
      colunaDaGrade(indice),
      indice >= 1,
      estado,
      el,
      rotuloColunaDecimal(indice - 1, casas),
    );
    if (ehZeroFantasmaDecimal(questao, 'A', indice, casas)) {
      celula.classList.add('zero-preenchimento');
    }
    el.conta.appendChild(celula);
  }

  el.conta.appendChild(criarSinalConta(false, true));

  const digitosB = digitosEscalados(questao.numeroB, digitos);
  for (let indice = 0; indice < digitos; indice += 1) {
    const vazio = !digitoDecimalPreenchido(questao.numeroB, indice);
    const celula = criarCelulaOperandoB(
      vazio ? '' : (digitosB[indice] ?? 0),
      colunaDaGrade(indice),
      indice,
      vazio,
    );
    if (ehZeroFantasmaDecimal(questao, 'B', indice, casas)) {
      celula.classList.add('zero-preenchimento');
    }
    el.conta.appendChild(celula);
  }

  el.conta.appendChild(criarVirgulaDecimal(colunaVirgula, 2));
  el.conta.appendChild(criarVirgulaDecimal(colunaVirgula, 3));
  el.conta.appendChild(criarVirgulaDecimal(colunaVirgula, 5));

  const linha = document.createElement('div');
  linha.className = 'linha';
  linha.style.gridColumn = '2 / ' + (totalColunas + 1);
  linha.style.gridRow = '4';
  el.conta.appendChild(linha);

  const contexto = {
    el,
    ordemFoco,
    colunas: digitos,
    soma: false,
    somaDecimal: false,
    multiplicacao: false,
    subtracaoDificil: true,
    multiplicacaoFlexivel: false,
  };
  for (let indice = 0; indice < digitos; indice += 1) {
    el.conta.appendChild(criarCampoResultado(
      indice,
      colunaDaGrade(indice),
      contexto,
      rotuloColunaDecimal(indice, casas),
    ));
  }

  atualizarEmprestimos(estado, el);

  if (ordemFoco.length > 0) {
    const primeiro = ordemFoco[0];
    setTimeout(() => {
      const modalAberto = el.modalNome && !el.modalNome.hidden;
      if (!modalAberto && !el.conta.contains(document.activeElement)) {
        focarItemOrdem(el, primeiro);
      }
    }, 0);
  }
}

function colunaGradeMultiplicacao(coluna, colunas) {
  return colunas + 1 - coluna;
}

function criarLinhaMultiplicacaoDificil(linha, colunas) {
  const elemento = document.createElement('div');
  elemento.className = 'linha linha-multiplicacao-dificil';
  elemento.style.gridColumn = '2 / ' + (colunas + 2);
  elemento.style.gridRow = String(linha);
  return elemento;
}

function criarCelulaEstaticaMultiplicacaoDificil(
  coluna,
  digito,
  linha,
  colunas,
  nomeLinha,
) {
  const celula = document.createElement('div');
  celula.className = 'celula-digito celula-multiplicacao-dificil';
  celula.dataset.coluna = String(coluna);
  celula.dataset.linha = nomeLinha;
  celula.style.gridColumn = String(colunaGradeMultiplicacao(coluna, colunas));
  celula.style.gridRow = String(linha);
  celula.textContent = String(digito);
  return celula;
}

function colunaZeroFantasmaParcelaUnidade(digitos, colunas) {
  const totalColunas = Math.max(1, Math.trunc(Number(colunas) || 1));
  const preenchidas = Array.isArray(digitos) ? digitos.length : 0;
  return preenchidas > 0 && preenchidas < totalColunas ? preenchidas : null;
}

function criarZeroFantasmaMultiplicacaoDificil(coluna, linha, colunas) {
  const zero = document.createElement('span');
  zero.className = 'zero-fantasma-multiplicacao';
  zero.textContent = '0';
  zero.setAttribute('aria-hidden', 'true');
  zero.style.gridColumn = String(colunaGradeMultiplicacao(coluna, colunas));
  zero.style.gridRow = String(linha);
  return zero;
}

function configurarCampoMultiplicacaoDificil(campo, alvo, contexto) {
  const { el, ordemFoco } = contexto;

  campo.dataset.tipo = alvo.tipo;

  campo.addEventListener('input', () => {
    campo.value = campo.value.replace(/\D/g, '').slice(-1);
    contexto.aoAlterar?.();
    if (campo.value === '') {
      return;
    }
    focarProximoMultiplicacao(el, ordemFoco, alvo, { flexivel: false });
  });

  campo.addEventListener('keydown', (evento) => {
    tratarTeclaFluxoFoco(evento, {
      el,
      ordemFoco,
      alvo,
      campo,
      aoConfirmar: () => el.btnValidar.click(),
    });
  });
}

function criarCampoResultadoMultiplicacaoDificil(
  coluna,
  linha,
  nomeLinha,
  contexto,
) {
  const { modelo, el } = contexto;
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.className = 'resultado-input resultado-input-dificil';
  campo.dataset.coluna = String(coluna);
  campo.dataset.linha = nomeLinha;
  campo.maxLength = 1;
  campo.inputMode = 'numeric';
  campo.autocomplete = 'off';
  campo.setAttribute(
    'aria-label',
    'Resultado da multiplicação na coluna das '
      + (ROTULOS_COLUNA[coluna] ?? 'milhares'),
  );
  campo.style.gridColumn = String(colunaGradeMultiplicacao(coluna, modelo.colunas));
  campo.style.gridRow = String(linha);

  configurarCampoMultiplicacaoDificil(
    campo,
    { tipo: 'resultado', linha: nomeLinha, coluna },
    contexto,
  );
  return campo;
}

function criarCaixaTransporteMultiplicacaoDificil(coluna, linha, nomeLinha, contexto) {
  const { modelo, el } = contexto;
  const caixa = document.createElement('input');
  caixa.type = 'text';
  caixa.className = 'caixa-vai-um caixa-vai-um-dificil';
  caixa.dataset.coluna = String(coluna);
  caixa.dataset.linha = nomeLinha;
  caixa.maxLength = 1;
  caixa.inputMode = 'numeric';
  caixa.autocomplete = 'off';
  caixa.placeholder = '·';
  caixa.setAttribute(
    'aria-label',
    'Vai um para a coluna das ' + (ROTULOS_COLUNA[coluna] ?? 'milhares'),
  );
  caixa.style.gridColumn = String(colunaGradeMultiplicacao(coluna, modelo.colunas));
  caixa.style.gridRow = String(linha);

  configurarCampoMultiplicacaoDificil(
    caixa,
    { tipo: 'vaiUm', linha: nomeLinha, coluna },
    contexto,
  );
  return caixa;
}

function seletorCampoMultiplicacaoDificil(alvo) {
  const base = alvo.tipo === 'vaiUm' ? '.caixa-vai-um' : '.resultado-input';
  return base
    + '[data-coluna="' + alvo.coluna + '"]'
    + '[data-linha="' + alvo.linha + '"]';
}

function renderMultiplicacaoDificil(estado, el) {
  const modelo = montarModeloMultiplicacaoDificil(
    estado.questao.numeroA,
    estado.questao.numeroB,
  );
  const linhas = modelo.linhas;
  const contexto = {
    el,
    modelo,
    ordemFoco: modelo.ordemFoco,
  };
  estado.multiplicacaoDificil = modelo;

  el.conta.innerHTML = '';
  el.conta.style.setProperty('--colunas', String(modelo.colunas));

  Object.entries(modelo.carriesUnidade).forEach(([coluna]) => {
    el.conta.appendChild(criarCaixaTransporteMultiplicacaoDificil(
      Number(coluna),
      linhas.carryUnidade,
      'carryUnidade',
      contexto,
    ));
  });
  Object.entries(modelo.carriesDezena).forEach(([coluna]) => {
    el.conta.appendChild(criarCaixaTransporteMultiplicacaoDificil(
      Number(coluna),
      linhas.carryDezena,
      'carryDezena',
      contexto,
    ));
  });

  const sinal = document.createElement('span');
  sinal.className = 'sinal';
  sinal.textContent = '×';
  sinal.style.gridColumn = '1';
  sinal.style.gridRow = String(linhas.operandoB);
  el.conta.appendChild(sinal);

  modelo.digitosA.forEach((digito, coluna) => {
    el.conta.appendChild(criarCelulaEstaticaMultiplicacaoDificil(
      coluna,
      digito,
      linhas.operandoA,
      modelo.colunas,
      'operandoA',
    ));
  });
  modelo.digitosB.forEach((digito, coluna) => {
    el.conta.appendChild(criarCelulaEstaticaMultiplicacaoDificil(
      coluna,
      digito,
      linhas.operandoB,
      modelo.colunas,
      'operandoB',
    ));
  });

  el.conta.appendChild(criarLinhaMultiplicacaoDificil(linhas.linhaParcial, modelo.colunas));

  Object.entries(modelo.carriesSoma).forEach(([coluna]) => {
    el.conta.appendChild(criarCaixaTransporteMultiplicacaoDificil(
      Number(coluna),
      linhas.carrySoma,
      'carrySoma',
      contexto,
    ));
  });
  const colunaZeroUnidade = colunaZeroFantasmaParcelaUnidade(
    modelo.digitosUnidade,
    modelo.colunas,
  );
  if (colunaZeroUnidade !== null) {
    el.conta.appendChild(criarZeroFantasmaMultiplicacaoDificil(
      colunaZeroUnidade,
      linhas.resultadoUnidade,
      modelo.colunas,
    ));
  }
  modelo.digitosUnidade.forEach((_, coluna) => {
    el.conta.appendChild(criarCampoResultadoMultiplicacaoDificil(
      coluna,
      linhas.resultadoUnidade,
      'resultadoUnidade',
      contexto,
    ));
  });

  el.conta.appendChild(criarZeroFantasmaMultiplicacaoDificil(
    0,
    linhas.resultadoDezena,
    modelo.colunas,
  ));
  modelo.digitosDezena.forEach((_, coluna) => {
    if (coluna === 0) {
      return;
    }
    el.conta.appendChild(criarCampoResultadoMultiplicacaoDificil(
      coluna,
      linhas.resultadoDezena,
      'resultadoDezena',
      contexto,
    ));
  });

  el.conta.appendChild(criarLinhaMultiplicacaoDificil(linhas.linhaFinal, modelo.colunas));

  modelo.digitosSoma.forEach((_, coluna) => {
    el.conta.appendChild(criarCampoResultadoMultiplicacaoDificil(
      coluna,
      linhas.resultadoSoma,
      'resultadoSoma',
      contexto,
    ));
  });

  modelo.ordemFoco.forEach((alvo, indice) => {
    const campo = el.conta.querySelector(seletorCampoMultiplicacaoDificil(alvo));
    if (campo) {
      campo.tabIndex = indice + 1;
    }
  });

  const primeiro = modelo.ordemFoco[0];
  if (primeiro) {
    setTimeout(() => {
      if (!el.conta.contains(document.activeElement)) {
        focarItemOrdem(el, primeiro);
      }
    }, 0);
  }

  montarTabuadaMultiplicacaoGuiada(
    el,
    estado.questao,
    linhas.resultadoSoma + 1,
  );
}

function criarCelulaOperandoMultiplicacaoDecimal(
  indice,
  digito,
  casasOperando,
  linha,
  modelo,
  nomeLinha,
) {
  const celula = criarCelulaEstaticaMultiplicacaoDificil(
    indice,
    digito,
    linha,
    0,
    nomeLinha,
  );
  celula.style.gridColumn = String(colunaGradeMultiplicacaoDecimal(
    indice,
    casasOperando,
    modelo.colunaVirgula,
  ));
  return celula;
}

function criarZeroDecimalMultiplicacao(posicao, linha, modelo) {
  const zero = document.createElement('span');
  zero.className = 'zero-fantasma-multiplicacao zero-fantasma-decimal';
  zero.textContent = '0';
  zero.setAttribute('aria-hidden', 'true');
  zero.style.gridColumn = String(modelo.colunaVirgula + posicao);
  zero.style.gridRow = String(linha);
  return zero;
}

function criarResultadoDecimalMultiplicacao(
  coluna,
  linha,
  nomeLinha,
  contexto,
  comVirgula,
) {
  const { modelo } = contexto;
  const campo = criarCampoResultadoMultiplicacaoDificil(
    coluna,
    linha,
    nomeLinha,
    contexto,
  );
  campo.setAttribute(
    'aria-label',
    'Resultado da multiplicação: '
      + rotuloColunaDecimal(coluna, modelo.casasDecimais),
  );
  const colunaGrade = colunaGradeMultiplicacaoDecimal(
    coluna,
    modelo.casasDecimais,
    modelo.colunaVirgula,
  );

  if (!comVirgula) {
    campo.style.gridColumn = String(colunaGrade);
    return campo;
  }

  const celula = document.createElement('div');
  celula.className = 'celula-resultado-decimal';
  celula.dataset.linha = nomeLinha;
  celula.dataset.coluna = String(coluna);
  celula.style.gridColumn = String(colunaGrade);
  celula.style.gridRow = String(linha);
  campo.style.gridColumn = '';
  campo.style.gridRow = '';
  celula.appendChild(campo);
  return celula;
}

function resultadoMultiplicacaoDecimalDigitado(el, modelo) {
  if (!el || !el.conta || !modelo) {
    return null;
  }
  const campos = Array.from(el.conta.querySelectorAll(
    '.resultado-input[data-linha="resultadoSoma"]',
  )).sort((a, b) => Number(a.dataset.coluna) - Number(b.dataset.coluna));
  if (campos.length !== modelo.digitosSoma.length) {
    return null;
  }
  const valores = campos.map((campo) => String(campo.value ?? '').trim());
  if (valores.some((valor) => !/^\d$/.test(valor))) {
    return null;
  }
  return comporResultado(valores);
}

function atualizarVirgulaResultadoMultiplicacao(estado, el, modelo, ativo) {
  if (!el || !el.conta) {
    return;
  }
  el.conta
    .querySelectorAll('.virgula-resultado-escolhida')
    .forEach((virgula) => virgula.remove());

  const total = modelo.casasDecimais;
  const casas = Math.max(
    0,
    Math.min(total, Math.trunc(Number(estado.casasDecimaisResultado) || 0)),
  );
  estado.casasDecimaisResultado = casas;

  if (!ativo || casas < 1) {
    return;
  }

  const celula = el.conta.querySelector(
    '.celula-resultado-decimal[data-linha="resultadoSoma"]'
      + '[data-coluna="' + (casas - 1) + '"]',
  );
  if (!celula) {
    return;
  }

  const virgula = document.createElement('span');
  virgula.className = 'virgula-resultado-escolhida virgula-resultado-esquerda';
  virgula.textContent = ',';
  virgula.setAttribute('aria-hidden', 'true');
  celula.appendChild(virgula);
}

function criarControleVirgulaMultiplicacao(estado, el, modelo) {
  const controle = document.createElement('div');
  controle.className = 'controle-virgula-multiplicacao';
  controle.setAttribute('role', 'group');
  controle.setAttribute('aria-label', 'Posição da vírgula no resultado');

  const rotulo = document.createElement('span');
  rotulo.className = 'controle-virgula-rotulo';
  rotulo.textContent = 'Vírgula';

  const botaoMenos = document.createElement('button');
  botaoMenos.type = 'button';
  botaoMenos.className = 'controle-virgula-btn';
  botaoMenos.textContent = '−';
  botaoMenos.setAttribute('aria-label', 'Mover a vírgula para a esquerda');

  const valor = document.createElement('output');
  valor.className = 'controle-virgula-valor';
  valor.setAttribute('aria-live', 'polite');

  const botaoMais = document.createElement('button');
  botaoMais.type = 'button';
  botaoMais.className = 'controle-virgula-btn';
  botaoMais.textContent = '+';
  botaoMais.setAttribute('aria-label', 'Mover a vírgula para a direita');

  const seletor = document.createElement('input');
  seletor.type = 'range';
  seletor.className = 'controle-virgula-seletor';
  seletor.min = '0';
  seletor.max = String(modelo.casasDecimais);
  seletor.step = '1';
  seletor.setAttribute('aria-label', 'Quantidade de casas decimais no resultado');

  const limite = modelo.casasDecimais;
  const atualizarVisual = () => {
    const digitado = resultadoMultiplicacaoDecimalDigitado(el, modelo);
    const ativo = digitado !== null;
    const casas = Math.max(
      0,
      Math.min(limite, Math.trunc(Number(estado.casasDecimaisResultado) || 0)),
    );
    estado.casasDecimaisResultado = casas;

    controle.classList.toggle('controle-virgula-ativo', ativo);
    controle.classList.toggle('controle-virgula-inativo', !ativo);
    controle.setAttribute('aria-disabled', String(!ativo));
    valor.textContent = ativo
      ? (casas === 1 ? '1 casa' : casas + ' casas')
      : 'Aguardando a conta';
    seletor.value = String(casas);
    seletor.disabled = !ativo;
    botaoMenos.disabled = !ativo || casas <= 0;
    botaoMais.disabled = !ativo || casas >= limite;
    atualizarVirgulaResultadoMultiplicacao(estado, el, modelo, ativo);
  };
  const mover = (passo) => {
    if (resultadoMultiplicacaoDecimalDigitado(el, modelo) === null) {
      return;
    }
    estado.casasDecimaisResultado = Math.max(
      0,
      Math.min(limite, estado.casasDecimaisResultado + passo),
    );
    atualizarVisual();
  };

  botaoMenos.addEventListener('click', () => mover(-1));
  botaoMais.addEventListener('click', () => mover(1));
  seletor.addEventListener('input', () => {
    const casas = Number(seletor.value);
    if (!Number.isInteger(casas)) {
      return;
    }
    estado.casasDecimaisResultado = Math.max(0, Math.min(limite, casas));
    atualizarVisual();
  });
  controle.append(rotulo, botaoMenos, valor, botaoMais, seletor);
  controle.atualizar = atualizarVisual;
  atualizarVisual();
  return controle;
}

function renderMultiplicacaoDecimal(estado, el) {
  const questao = estado.questao;
  const modelo = montarModeloMultiplicacaoDecimal(
    questao.numeroA,
    questao.numeroB,
    questao.casasDecimaisA,
    questao.casasDecimaisB,
  );
  const linhas = modelo.linhas;
  const contexto = {
    el,
    modelo,
    ordemFoco: modelo.ordemFoco,
    aoAlterar: null,
  };
  estado.multiplicacaoDecimal = modelo;
  estado.multiplicacaoDificil = modelo;

  el.conta.innerHTML = '';
  el.conta.style.setProperty('--colunas-inteiras', String(modelo.colunasInteiras));
  el.conta.style.setProperty('--casas-decimais', String(modelo.casasDecimais));
  el.conta.style.setProperty('--colunas', String(modelo.colunasGrade - 2));

  Object.entries(modelo.carriesUnidade).forEach(([coluna]) => {
    const caixa = criarCaixaTransporteMultiplicacaoDificil(
      Number(coluna),
      linhas.carryUnidade,
      'carryUnidade',
      contexto,
    );
    caixa.style.gridColumn = String(colunaGradeMultiplicacaoDecimal(
      Number(coluna),
      modelo.casasDecimais,
      modelo.colunaVirgula,
    ));
    caixa.setAttribute(
      'aria-label',
      'Vai um da multiplicação: '
        + rotuloColunaDecimal(Number(coluna), modelo.casasDecimais),
    );
    el.conta.appendChild(caixa);
  });
  Object.entries(modelo.carriesDezena).forEach(([coluna]) => {
    const caixa = criarCaixaTransporteMultiplicacaoDificil(
      Number(coluna),
      linhas.carryDezena,
      'carryDezena',
      contexto,
    );
    caixa.style.gridColumn = String(colunaGradeMultiplicacaoDecimal(
      Number(coluna),
      modelo.casasDecimais,
      modelo.colunaVirgula,
    ));
    caixa.setAttribute(
      'aria-label',
      'Vai um da multiplicação: '
        + rotuloColunaDecimal(Number(coluna), modelo.casasDecimais),
    );
    el.conta.appendChild(caixa);
  });

  const sinal = document.createElement('span');
  sinal.className = 'sinal';
  sinal.textContent = '×';
  sinal.style.gridColumn = '1';
  sinal.style.gridRow = String(linhas.operandoB);
  el.conta.appendChild(sinal);

  modelo.digitosA.forEach((digito, indice) => {
    el.conta.appendChild(criarCelulaOperandoMultiplicacaoDecimal(
      indice,
      digito,
      modelo.casasDecimaisA,
      linhas.operandoA,
      modelo,
      'operandoA',
    ));
  });
  for (let posicao = modelo.casasDecimaisA + 1;
    posicao <= modelo.casasDecimais;
    posicao += 1) {
    el.conta.appendChild(criarZeroDecimalMultiplicacao(
      posicao,
      linhas.operandoA,
      modelo,
    ));
  }

  modelo.digitosB.forEach((digito, indice) => {
    el.conta.appendChild(criarCelulaOperandoMultiplicacaoDecimal(
      indice,
      digito,
      modelo.casasDecimaisB,
      linhas.operandoB,
      modelo,
      'operandoB',
    ));
  });
  for (let posicao = modelo.casasDecimaisB + 1;
    posicao <= modelo.casasDecimais;
    posicao += 1) {
    el.conta.appendChild(criarZeroDecimalMultiplicacao(
      posicao,
      linhas.operandoB,
      modelo,
    ));
  }

  el.conta.appendChild(criarVirgulaDecimal(modelo.colunaVirgula, linhas.operandoA));
  el.conta.appendChild(criarVirgulaDecimal(modelo.colunaVirgula, linhas.operandoB));

  el.conta.appendChild(criarLinhaMultiplicacaoDificil(
    linhas.linhaParcial,
    modelo.colunasGrade - 1,
  ));

  Object.entries(modelo.carriesSoma).forEach(([coluna]) => {
    const caixa = criarCaixaTransporteMultiplicacaoDificil(
      Number(coluna),
      linhas.carrySoma,
      'carrySoma',
      contexto,
    );
    caixa.style.gridColumn = String(colunaGradeMultiplicacaoDecimal(
      Number(coluna),
      modelo.casasDecimais,
      modelo.colunaVirgula,
    ));
    caixa.setAttribute(
      'aria-label',
      'Vai um da soma final: '
        + rotuloColunaDecimal(Number(coluna), modelo.casasDecimais),
    );
    el.conta.appendChild(caixa);
  });

  const colunaZeroUnidade = colunaZeroFantasmaParcelaUnidade(
    modelo.digitosUnidade,
    modelo.colunas,
  );
  if (colunaZeroUnidade !== null) {
    const zero = criarZeroFantasmaMultiplicacaoDificil(
      colunaZeroUnidade,
      linhas.resultadoUnidade,
      modelo.colunas,
    );
    zero.style.gridColumn = String(colunaGradeMultiplicacaoDecimal(
      colunaZeroUnidade,
      modelo.casasDecimais,
      modelo.colunaVirgula,
    ));
    el.conta.appendChild(zero);
  }
  modelo.digitosUnidade.forEach((_, coluna) => {
    el.conta.appendChild(criarResultadoDecimalMultiplicacao(
      coluna,
      linhas.resultadoUnidade,
      'resultadoUnidade',
      contexto,
      false,
    ));
  });

  const zeroDezena = criarZeroFantasmaMultiplicacaoDificil(
    0,
    linhas.resultadoDezena,
    modelo.colunas,
  );
  zeroDezena.style.gridColumn = String(colunaGradeMultiplicacaoDecimal(
    0,
    modelo.casasDecimais,
    modelo.colunaVirgula,
  ));
  el.conta.appendChild(zeroDezena);
  modelo.digitosDezena.forEach((_, coluna) => {
    if (coluna === 0) {
      return;
    }
    el.conta.appendChild(criarResultadoDecimalMultiplicacao(
      coluna,
      linhas.resultadoDezena,
      'resultadoDezena',
      contexto,
      false,
    ));
  });

  el.conta.appendChild(criarLinhaMultiplicacaoDificil(
    linhas.linhaFinal,
    modelo.colunasGrade - 1,
  ));

  modelo.digitosSoma.forEach((_, coluna) => {
    el.conta.appendChild(criarResultadoDecimalMultiplicacao(
      coluna,
      linhas.resultadoSoma,
      'resultadoSoma',
      contexto,
      true,
    ));
  });

  const controle = criarControleVirgulaMultiplicacao(estado, el, modelo);
  contexto.aoAlterar = () => controle.atualizar();
  controle.style.gridColumn = '1 / -1';
  controle.style.gridRow = String(linhas.resultadoSoma + 1);
  el.conta.appendChild(controle);

  modelo.ordemFoco.forEach((alvo, indice) => {
    const campo = el.conta.querySelector(seletorCampoMultiplicacaoDificil(alvo));
    if (campo) {
      campo.tabIndex = indice + 1;
    }
  });

  const primeiro = modelo.ordemFoco[0];
  if (primeiro) {
    setTimeout(() => {
      if (!el.conta.contains(document.activeElement)) {
        focarItemOrdem(el, primeiro);
      }
    }, 0);
  }

  montarTabuadaMultiplicacaoGuiada(
    el,
    estado.questao,
    linhas.resultadoSoma + 2,
  );
}

function criarCaixaVaiUmSoma(indice, colunaGrade, el, ordemFoco, rotulo) {
  const caixa = document.createElement('input');
  caixa.type = 'text';
  caixa.className = 'caixa-vai-um';
  caixa.dataset.tipo = 'vaiUm';
  caixa.dataset.coluna = String(indice);
  caixa.maxLength = 1;
  caixa.inputMode = 'numeric';
  caixa.autocomplete = 'off';
  caixa.placeholder = '·';
  caixa.setAttribute(
    'aria-label',
    'Vai um para a coluna: ' + (rotulo ?? ROTULOS_COLUNA[indice] ?? 'milhares'),
  );
  caixa.style.gridColumn = String(colunaGrade);
  caixa.style.gridRow = '1';

  caixa.addEventListener('focus', () => {
    posicionarCursorNoFim(caixa);
  });

  caixa.addEventListener('input', () => {
    caixa.value = caixa.value.replace(/[^01]/g, '').slice(-1);
    posicionarCursorNoFim(caixa);
    if (caixa.value === '') {
      return;
    }
    const preenchidos = preenchidosNaOrdem(el, ordemFoco);
    let alvo = proximoItemVazioOrdem(
      ordemFoco, { tipo: 'vaiUm', coluna: indice }, preenchidos,
    );
    if (!alvo) {
      alvo = primeiroItemVazioOrdem(ordemFoco, preenchidos);
    }
    if (!focarItemOrdem(el, alvo)) {
      const resultadoAbaixo = el.conta.querySelector(
        '.resultado-input[data-coluna="' + indice + '"]',
      );
      if (resultadoAbaixo && String(resultadoAbaixo.value).trim() === '') {
        resultadoAbaixo.focus();
      }
    }
  });

  caixa.addEventListener('keydown', (evento) => {
    tratarTeclaVaiUm(evento, { el, ordemFoco, indice, caixa });
  });

  return caixa;
}

function criarCaixaVaiUmMultiplicacao(colunaGrade, el, ordemFoco) {
  const caixa = document.createElement('input');
  caixa.type = 'text';
  caixa.className = 'caixa-vai-um';
  caixa.dataset.coluna = '1';
  caixa.maxLength = 1;
  caixa.inputMode = 'numeric';
  caixa.autocomplete = 'off';
  caixa.placeholder = '·';
  caixa.setAttribute('aria-label', 'Vai um da multiplicação das unidades');
  caixa.style.gridColumn = String(colunaGrade);
  caixa.style.gridRow = '1';

  caixa.addEventListener('focus', () => {
    posicionarCursorNoFim(caixa);
  });

  caixa.addEventListener('input', () => {
    caixa.value = caixa.value.replace(/\D/g, '').slice(-1);
    posicionarCursorNoFim(caixa);
    if (caixa.value !== '') {
      focarProximoMultiplicacao(el, ordemFoco, { tipo: 'vaiUm', coluna: 1 });
    }
  });

  return caixa;
}

function criarCelulaOperandoA(
  indice,
  digito,
  colunaGrade,
  podeEmprestar,
  estado,
  el,
  rotuloEmprestimo,
) {
  const celula = podeEmprestar
    ? document.createElement('button')
    : document.createElement('div');
  if (podeEmprestar) {
    celula.type = 'button';
  }
  celula.className = 'celula-digito' + (podeEmprestar ? ' clicavel' : '');
  celula.dataset.tipo = 'operandoA';
  celula.dataset.coluna = String(indice);
  celula.style.gridColumn = String(colunaGrade);
  celula.style.gridRow = '2';

  const conteudo = document.createElement('span');
  conteudo.className = 'digito';

  const umEmprestado = document.createElement('span');
  umEmprestado.className = 'um-emprestado';
  umEmprestado.textContent = '1';
  umEmprestado.setAttribute('aria-hidden', 'true');
  umEmprestado.hidden = true;

  const valorDoDigito = document.createElement('span');
  valorDoDigito.className = 'digito-valor';
  valorDoDigito.textContent = String(digito);

  conteudo.append(umEmprestado, valorDoDigito);
  celula.appendChild(conteudo);

  const risco = document.createElement('span');
  risco.className = 'risco';
  risco.setAttribute('aria-hidden', 'true');
  risco.hidden = true;
  celula.appendChild(risco);

  const valorEmprestado = document.createElement('span');
  valorEmprestado.className = 'valor-emprestado';
  valorEmprestado.setAttribute('aria-hidden', 'true');
  valorEmprestado.hidden = true;
  celula.appendChild(valorEmprestado);

  if (podeEmprestar) {
    celula.setAttribute('aria-pressed', 'false');
    celula.setAttribute(
      'aria-label',
      'Pedir emprestado para a coluna das '
        + (rotuloEmprestimo ?? ROTULOS_COLUNA[indice - 1] ?? 'unidades'),
    );
    celula.addEventListener('click', () => {
      if (estado.emprestimos.has(indice)) {
        estado.emprestimos.delete(indice);
      } else {
        estado.emprestimos.add(indice);
      }
      atualizarEmprestimos(estado, el);
    });
  }

  return celula;
}

function criarCelulaOperandoB(digito, colunaGrade, indice, vazio = false) {
  const celula = document.createElement('div');
  celula.className = 'celula-digito' + (vazio ? ' celula-vazia' : '');
  celula.dataset.tipo = 'operandoB';
  if (Number.isInteger(indice)) {
    celula.dataset.coluna = String(indice);
  }
  celula.style.gridColumn = String(colunaGrade);
  celula.style.gridRow = '3';

  const conteudo = document.createElement('span');
  conteudo.className = 'digito';
  conteudo.textContent = vazio ? '' : String(digito);
  celula.appendChild(conteudo);
  return celula;
}

function criarSinalConta(soma, subtracao) {
  const sinal = document.createElement('span');
  sinal.className = 'sinal';
  sinal.textContent = soma ? '+' : (subtracao ? '−' : '×');
  sinal.style.gridColumn = '1';
  sinal.style.gridRow = '3';
  return sinal;
}

function resultadosPreenchidos(el, colunas) {
  const preenchidas = [];
  for (let coluna = 0; coluna < colunas; coluna += 1) {
    const campo = el.conta.querySelector(
      '.resultado-input[data-coluna="' + coluna + '"]',
    );
    preenchidas.push(Boolean(campo && String(campo.value).trim() !== ''));
  }
  return preenchidas;
}

function posicionarCursorNoFim(campo) {
  if (!campo || typeof campo.setSelectionRange !== 'function') {
    return;
  }
  const fim = String(campo.value ?? '').length;
  campo.setSelectionRange(fim, fim);
}

function configurarEntradaResultado(campo, indice, contexto) {
  const {
    el,
    ordemFoco,
    colunas,
    soma,
    somaDecimal,
    multiplicacao,
    subtracaoDificil,
    multiplicacaoFlexivel,
  } = contexto;

  campo.addEventListener('focus', () => {
    posicionarCursorNoFim(campo);
  });

  campo.addEventListener('input', () => {
    campo.value = campo.value.replace(/\D/g, '').slice(-1);
    posicionarCursorNoFim(campo);
    if (campo.value === '') {
      return;
    }

    if (soma && !somaDecimal && indice > 0) {
      const colunaDireita = proximaColunaResultadoADireita(
        indice,
        resultadosPreenchidos(el, colunas),
      );
      if (colunaDireita !== null) {
        focarResultadoPorColuna(el, colunaDireita);
        return;
      }
    }

    if (soma) {
      const preenchidos = preenchidosNaOrdem(el, ordemFoco);
      let alvo = proximoItemVazioOrdem(
        ordemFoco, { tipo: 'resultado', coluna: indice }, preenchidos,
      );
      if (!alvo) {
        alvo = primeiroItemVazioOrdem(ordemFoco, preenchidos);
      }
      focarItemOrdem(el, alvo);
    } else if (multiplicacao) {
      focarProximoMultiplicacao(
        el,
        ordemFoco,
        { tipo: 'resultado', coluna: indice },
        { flexivel: multiplicacaoFlexivel },
      );
    } else if (subtracaoDificil) {
      const alvo = proximoItemOrdem(
        ordemFoco, { tipo: 'resultado', coluna: indice },
      );
      if (!focarItemOrdem(el, alvo)) {
        focarResultadoPorColuna(el, indice + 1);
      }
    } else {
      focarResultadoPorColuna(el, indice + 1);
    }
  });
}

function configurarTecladoResultado(campo, indice, contexto) {
  const {
    el,
    ordemFoco,
    colunas,
    soma,
    multiplicacao,
    subtracaoDificil,
  } = contexto;

  campo.addEventListener('keydown', (evento) => {
    const tratado = tratarTeclaResultado(evento, {
      el,
      ordemFoco,
      indice,
      colunas,
      usarOrdemFoco: soma || multiplicacao || subtracaoDificil,
      campo,
    });
    if (tratado) {
      return;
    }
    if (evento.key === 'Enter') {
      evento.preventDefault();
      el.btnValidar.click();
    }
  });
}

function criarCampoResultado(indice, colunaGrade, contexto, rotulo) {
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.className = 'resultado-input';
  campo.dataset.tipo = 'resultado';
  campo.dataset.coluna = String(indice);
  campo.maxLength = 1;
  campo.inputMode = 'numeric';
  campo.autocomplete = 'off';
  campo.setAttribute(
    'aria-label',
    'Resultado na coluna: ' + (rotulo ?? ROTULOS_COLUNA[indice] ?? 'milhares'),
  );
  campo.style.gridColumn = String(colunaGrade);
  campo.style.gridRow = '5';

  configurarEntradaResultado(campo, indice, contexto);
  configurarTecladoResultado(campo, indice, contexto);
  return campo;
}

function quantidadeDigitos(valor) {
  return String(Math.abs(Math.trunc(Number(valor) || 0))).length;
}

function focarCampoDivisao(el, campo) {
  const seletor = SELETORES_CAMPOS_DIVISAO[campo];
  if (!seletor) {
    return;
  }
  const input = el.conta.querySelector('[data-campo="' + campo + '"]')
    ?? el.conta.querySelector(seletor);
  if (!input) {
    return;
  }
  input.focus();
  if (typeof input.scrollIntoView === 'function') {
    input.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }
}

function criarCampoDivisao(classe, rotulo, digitos) {
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.className = 'divisao-input ' + classe;
  campo.maxLength = digitos;
  campo.inputMode = 'numeric';
  campo.autocomplete = 'off';
  campo.setAttribute('aria-label', rotulo);
  campo.style.setProperty('--digitos-campo', String(digitos));
  return campo;
}

function configurarCampoDivisao(
  campo,
  nome,
  el,
  ordem = ORDEM_CAMPOS_DIVISAO,
) {
  campo.dataset.campo = nome;
  configurarEntradaCampoDivisao(campo, nome, el, ordem);
  configurarTecladoCampoDivisao(campo, nome, el, ordem);
}

function configurarEntradaCampoDivisao(campo, nome, el, ordem) {
  campo.addEventListener('input', () => {
    campo.value = campo.value.replace(/\D/g, '').slice(0, Number(campo.maxLength));
    if (campo.value.length >= Number(campo.maxLength)) {
      focarCampoDivisao(el, proximoCampoDivisao(nome, ordem));
    }
  });
}

function configurarTecladoCampoDivisao(campo, nome, el, ordem) {
  campo.addEventListener('keydown', (evento) => {
    tratarTeclaDivisao(evento, {
      campo,
      aoFocarAnterior: () => focarCampoDivisao(el, campoAnteriorDivisao(nome, ordem)),
      aoConfirmar: () => el.btnValidar.click(),
    });
  });
}

function criarRotuloDivisao(texto, classe) {
  const rotulo = document.createElement('span');
  rotulo.className = 'divisao-rotulo ' + classe;
  rotulo.textContent = texto;
  return rotulo;
}

function criarOperandoDivisao(valor, nome, rotulo, classeRotulo) {
  const operando = document.createElement('div');
  operando.className = 'divisao-operando divisao-operando-' + nome;
  const numero = document.createElement('div');
  numero.className = 'divisao-' + nome;
  numero.textContent = String(valor);
  numero.setAttribute('aria-label', rotulo + ' ' + valor);
  operando.append(criarRotuloDivisao(rotulo, classeRotulo), numero);
  return operando;
}

function criarPassoDivisaoDecimal(numero, texto, concluido, ativo) {
  const passo = document.createElement('div');
  passo.className = 'divisao-decimal-passo'
    + (concluido ? ' concluido' : '')
    + (ativo ? ' ativo' : '');
  const marcador = document.createElement('span');
  marcador.className = 'divisao-decimal-passo-numero';
  marcador.textContent = concluido ? '✓' : String(numero);
  marcador.setAttribute('aria-hidden', 'true');
  const rotulo = document.createElement('span');
  rotulo.className = 'divisao-decimal-passo-texto';
  rotulo.textContent = texto;
  passo.append(marcador, rotulo);
  return passo;
}

function criarOperandoDivisaoDecimal(valor, rotulo, casasAlvo, semVirgula) {
  const operando = document.createElement('div');
  operando.className = 'divisao-decimal-operando';
  const etiqueta = document.createElement('span');
  etiqueta.className = 'divisao-decimal-operando-rotulo';
  etiqueta.textContent = rotulo;
  const numero = document.createElement('span');
  numero.className = 'divisao-decimal-operando-valor';
  numero.textContent = semVirgula
    ? String(valor)
    : formatarComCasasDecimais(valor, casasAlvo);
  operando.append(etiqueta, numero);
  return operando;
}

function renderDivisaoDecimalGuia(estado, el) {
  const questao = estado.questao;
  const casasOriginaisA = Math.max(1, Number(questao.casasDecimaisA) || 1);
  const casasOriginaisB = Math.max(1, Number(questao.casasDecimaisB) || 1);
  const alvo = Math.max(casasOriginaisA, casasOriginaisB);

  if (!estado.divisaoDecimal || estado.divisaoDecimal.questaoId !== questao.id) {
    estado.divisaoDecimal = {
      questaoId: questao.id,
      casasA: casasOriginaisA,
      casasB: casasOriginaisB,
      alvo,
      equivalenciaVisivel: false,
    };
  }

  const dados = estado.divisaoDecimal;
  const valorA = questao.numeroA * (10 ** (dados.casasA - casasOriginaisA));
  const valorB = questao.numeroB * (10 ** (dados.casasB - casasOriginaisB));
  const casasIguais = dados.casasA === alvo && dados.casasB === alvo;
  const faltaA = alvo - dados.casasA;

  el.conta.innerHTML = '';
  const guia = document.createElement('div');
  guia.className = 'divisao-decimal-guia';

  const titulo = document.createElement('h3');
  titulo.className = 'divisao-decimal-titulo';
  titulo.textContent = 'Vamos preparar a divisão';

  const instrucao = document.createElement('p');
  instrucao.className = 'divisao-decimal-instrucao';
  instrucao.textContent = 'Iguale as casas decimais e elimine a vírgula para dividir.';

  const passos = document.createElement('div');
  passos.className = 'divisao-decimal-passos';
  passos.append(
    criarPassoDivisaoDecimal(1, 'Iguale as casas decimais', casasIguais, !casasIguais),
    criarPassoDivisaoDecimal(2, 'Elimine as vírgulas', dados.equivalenciaVisivel, casasIguais && !dados.equivalenciaVisivel),
    criarPassoDivisaoDecimal(3, 'Resolva a conta inteira', false, dados.equivalenciaVisivel),
  );

  const conta = document.createElement('div');
  conta.className = 'divisao-decimal-conta';
  conta.append(
    criarOperandoDivisaoDecimal(
      valorA,
      'Dividendo',
      dados.casasA,
      dados.equivalenciaVisivel,
    ),
    criarOperandoDivisaoDecimal(
      valorB,
      'Divisor',
      dados.casasB,
      dados.equivalenciaVisivel,
    ),
  );
  const sinal = document.createElement('span');
  sinal.className = 'divisao-decimal-sinal';
  sinal.textContent = '÷';
  sinal.setAttribute('aria-hidden', 'true');
  conta.insertBefore(sinal, conta.children[1]);

  const acoes = document.createElement('div');
  acoes.className = 'divisao-decimal-acoes';

  if (!casasIguais) {
    const btnZero = document.createElement('button');
    btnZero.type = 'button';
    btnZero.className = 'divisao-decimal-btn';
    const alvoZero = faltaA > 0 ? 'dividendo' : 'divisor';
    btnZero.textContent = 'Acrescentar zero no ' + alvoZero;
    btnZero.addEventListener('click', () => {
      if (faltaA > 0) {
        dados.casasA = Math.min(alvo, dados.casasA + 1);
      } else {
        dados.casasB = Math.min(alvo, dados.casasB + 1);
      }
      renderDivisaoDecimalGuia(estado, el);
      estado.dicaProgressiva?.reiniciar();
    });
    acoes.appendChild(btnZero);
  }

  const btnVirgulas = document.createElement('button');
  btnVirgulas.type = 'button';
  btnVirgulas.className = 'divisao-decimal-btn divisao-decimal-btn-principal';
  btnVirgulas.textContent = 'Eliminar as vírgulas';
  btnVirgulas.disabled = !casasIguais || dados.equivalenciaVisivel;
  btnVirgulas.addEventListener('click', () => {
    dados.equivalenciaVisivel = true;
    renderDivisaoDecimalGuia(estado, el);
    estado.dicaProgressiva?.reiniciar();
  });
  acoes.appendChild(btnVirgulas);

  if (dados.equivalenciaVisivel) {
    const equivalente = document.createElement('p');
    equivalente.className = 'divisao-decimal-equivalente';
    equivalente.textContent = 'Agora a conta é ' + valorA + ' ÷ ' + valorB
      + '. As vírgulas sumiram!';

    const btnAbrir = document.createElement('button');
    btnAbrir.type = 'button';
    btnAbrir.className = 'divisao-decimal-btn divisao-decimal-btn-abrir';
    btnAbrir.textContent = 'Abrir a conta';
    btnAbrir.addEventListener('click', () => {
      const original = estado.questao;
      estado.questao = {
        ...original,
        numeroA: Number(original.dividendoEquivalente),
        numeroB: Number(original.divisorEquivalente),
        tipoNumero: 'DECIMAIS',
        divisaoEquivalente: true,
      };
      estado.divisaoDecimal = null;
      renderConta(estado, el);
      atualizarDica(estado, el);
      atualizarControles(estado, el);
      estado.dicaProgressiva?.reiniciar();
    });

    guia.append(titulo, instrucao, passos, conta, equivalente, acoes, btnAbrir);
  } else {
    const nota = document.createElement('p');
    nota.className = 'divisao-decimal-nota';
    nota.textContent = casasIguais
      ? 'As casas decimais já estão iguais. Agora elimine as vírgulas.'
      : 'Complete o número que tem menos casas com zero para igualar.';
    guia.append(titulo, instrucao, passos, conta, nota, acoes);
  }

  el.conta.appendChild(guia);
}

function criarBarraFracao(numerador, denominador, classes, rotulo) {
  const total = Math.max(1, Number(denominador) || 1);
  const barra = document.createElement('div');
  barra.className = 'fracao-barra ' + (classes || '');
  barra.style.setProperty('--partes', String(total));
  barra.setAttribute('role', 'img');
  barra.setAttribute(
    'aria-label',
    rotulo || rotuloBarraFracao(Math.max(0, Number(numerador) || 0), total),
  );

  for (let indice = 0; indice < total; indice += 1) {
    const parte = document.createElement('span');
    parte.className = 'fracao-parte'
      + (indice < Number(numerador) ? ' preenchida' : '');
    parte.style.setProperty('--indice', String(indice));
    parte.setAttribute('aria-hidden', 'true');
    barra.appendChild(parte);
  }
  return barra;
}

function criarBlocoFracao(numerador, denominador, resposta) {
  const bloco = document.createElement('div');
  bloco.className = 'fracao-bloco' + (resposta ? ' fracao-bloco-resposta' : '');

  if (resposta) {
    const campoNumerador = document.createElement('input');
    campoNumerador.type = 'text';
    campoNumerador.className = 'fracao-campo fracao-campo-numerador';
    campoNumerador.inputMode = 'numeric';
    campoNumerador.autocomplete = 'off';
    campoNumerador.maxLength = 2;
    campoNumerador.setAttribute('aria-label', 'Numerador da resposta');
    campoNumerador.setAttribute('placeholder', '?');

    const linha = document.createElement('span');
    linha.className = 'fracao-linha fracao-linha-resposta';
    linha.setAttribute('aria-hidden', 'true');

    const campoDenominador = document.createElement('input');
    campoDenominador.type = 'text';
    campoDenominador.className = 'fracao-campo fracao-campo-denominador';
    campoDenominador.inputMode = 'numeric';
    campoDenominador.autocomplete = 'off';
    campoDenominador.maxLength = 2;
    campoDenominador.setAttribute('aria-label', 'Denominador da resposta');
    campoDenominador.setAttribute('placeholder', '?');

    bloco.append(campoNumerador, linha, campoDenominador);
    return bloco;
  }

  const valorNumerador = document.createElement('span');
  valorNumerador.className = 'fracao-numerador';
  valorNumerador.textContent = String(numerador);
  const linha = document.createElement('span');
  linha.className = 'fracao-linha';
  linha.setAttribute('aria-hidden', 'true');
  const valorDenominador = document.createElement('span');
  valorDenominador.className = 'fracao-denominador';
  valorDenominador.textContent = String(denominador);
  bloco.setAttribute(
    'aria-label',
    numerador + ' sobre ' + denominador,
  );
  bloco.append(valorNumerador, linha, valorDenominador);
  return bloco;
}

const ATRASO_AUTOAVANCO_FRACAO = 800;

function configurarCampoFracao(campo, aoEnter, opcoes = {}) {
  const agendar = opcoes.agendar
    ?? ((fn, atraso) => window.setTimeout(fn, atraso));
  const cancelar = opcoes.cancelar
    ?? ((id) => window.clearTimeout(id));
  const atraso = Number.isFinite(opcoes.atraso)
    ? opcoes.atraso
    : ATRASO_AUTOAVANCO_FRACAO;
  const aoAvancar = opcoes.aoAvancar;
  let temporizador = null;

  const cancelarAvanco = () => {
    if (temporizador !== null) {
      cancelar(temporizador);
      temporizador = null;
    }
  };

  campo.addEventListener('input', () => {
    campo.value = campo.value.replace(/\D/g, '').slice(0, Number(campo.maxLength));
    cancelarAvanco();
    if (campo.value === '' || typeof aoAvancar !== 'function') {
      return;
    }
    temporizador = agendar(() => {
      temporizador = null;
      aoAvancar();
    }, atraso);
  });
  campo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter') {
      return;
    }
    evento.preventDefault();
    cancelarAvanco();
    aoEnter();
  });
  campo.addEventListener('blur', cancelarAvanco);
  campo.addEventListener('focus', cancelarAvanco);
}

/*
- Liga os dois campos da resposta em ciclo: ao terminar de digitar o numerador
- o foco segue para o denominador e, ao terminar o denominador, volta para o
- numerador. O Enter continua validando a resposta a partir do denominador.
 */
function configurarCamposFracaoResposta(campoNumerador, campoDenominador, aoValidar, opcoes = {}) {
  configurarCampoFracao(campoNumerador, () => campoDenominador?.focus(), {
    ...opcoes,
    aoAvancar: () => campoDenominador?.focus(),
  });
  configurarCampoFracao(campoDenominador, aoValidar, {
    ...opcoes,
    aoAvancar: () => campoNumerador?.focus(),
  });
}

function renderFracao(estado, el) {
  const questao = estado.questao;
  const subtracao = ehSubtracaoFracao(questao);
  el.conta.innerHTML = '';

  const lousa = document.createElement('div');
  lousa.className = 'fracao-lousa';

  const cabecalho = document.createElement('div');
  cabecalho.className = 'fracao-cabecalho';
  const titulo = document.createElement('h3');
  titulo.className = 'fracao-titulo';
  titulo.textContent = subtracao ? 'Subtraia as frações' : 'Some as frações';
  const selo = document.createElement('span');
  selo.className = 'fracao-selo';
  selo.textContent = 'Denominadores iguais';
  cabecalho.append(titulo, selo);

  const exercicio = document.createElement('div');
  exercicio.className = 'fracao-exercicio';

  const parcelaA = document.createElement('div');
  parcelaA.className = 'fracao-parcela';
  parcelaA.append(
    criarBlocoFracao(questao.numeroA, questao.denominador, false),
    criarBarraFracao(questao.numeroA, questao.denominador, 'fracao-barra-parcela'),
  );

  const operadorSoma = document.createElement('span');
  operadorSoma.className = 'fracao-operador';
  operadorSoma.textContent = simboloOperacaoFracao(questao);
  operadorSoma.setAttribute('aria-hidden', 'true');

  const parcelaB = document.createElement('div');
  parcelaB.className = 'fracao-parcela';
  parcelaB.append(
    criarBlocoFracao(questao.numeroB, questao.denominador, false),
    criarBarraFracao(questao.numeroB, questao.denominador, 'fracao-barra-parcela'),
  );

  const operadorIgual = document.createElement('span');
  operadorIgual.className = 'fracao-operador';
  operadorIgual.textContent = '=';
  operadorIgual.setAttribute('aria-hidden', 'true');

  const resultado = document.createElement('div');
  resultado.className = 'fracao-resultado';
  const blocoResposta = criarBlocoFracao(0, 0, true);
  const barraResultado = criarBarraFracao(
    0,
    questao.denominador,
    'fracao-barra-resultado',
    'Barra do resultado aguardando resposta',
  );
  const incognita = document.createElement('span');
  incognita.className = 'fracao-incognita';
  incognita.textContent = '?';
  incognita.setAttribute('aria-hidden', 'true');
  barraResultado.appendChild(incognita);
  resultado.append(blocoResposta, barraResultado);

  exercicio.append(parcelaA, operadorSoma, parcelaB, operadorIgual, resultado);

  const nota = document.createElement('p');
  nota.className = 'fracao-nota';
  nota.textContent = subtracao
    ? 'As partes coloridas mostram o numerador. Subtraia as partes e mantenha o mesmo denominador.'
    : 'As partes coloridas mostram o numerador. Some as partes e mantenha o mesmo denominador.';

  lousa.append(cabecalho, exercicio, nota);
  el.conta.appendChild(lousa);

  const campoNumerador = el.conta.querySelector('.fracao-campo-numerador');
  const campoDenominador = el.conta.querySelector('.fracao-campo-denominador');
  configurarCamposFracaoResposta(campoNumerador, campoDenominador, () => {
    if (!el.btnValidar.disabled) {
      el.btnValidar.click();
    }
  });

  if (!estado.questaoRespondida && campoNumerador) {
    window.setTimeout(() => campoNumerador.focus(), 0);
  }
}

function criarEtapaFracao(numero, texto, situacao) {
  const etapa = document.createElement('span');
  etapa.className = 'fracao-etapa ' + (situacao || '');
  etapa.dataset.etapa = String(numero);
  const marcador = document.createElement('span');
  marcador.className = 'fracao-etapa-numero';
  marcador.textContent = situacao === 'concluida' ? '✓' : String(numero);
  marcador.setAttribute('aria-hidden', 'true');
  const rotulo = document.createElement('span');
  rotulo.className = 'fracao-etapa-texto';
  rotulo.textContent = texto;
  etapa.append(marcador, rotulo);
  return etapa;
}

function criarParcelaFracao(numerador, denominador, classeBarra, rotulo) {
  const parcela = document.createElement('div');
  parcela.className = 'fracao-parcela';
  parcela.append(
    criarBlocoFracao(numerador, denominador, false),
    criarBarraFracao(numerador, denominador, classeBarra, rotulo),
  );
  return parcela;
}

function criarOperadorFracao(simbolo) {
  const operador = document.createElement('span');
  operador.className = 'fracao-operador';
  operador.textContent = simbolo;
  operador.setAttribute('aria-hidden', 'true');
  return operador;
}

function criarCabecalhoPassoFracaoMedia(numero, titulo) {
  const cabecalho = document.createElement('div');
  cabecalho.className = 'fracao-passo-cabecalho';
  const marcador = document.createElement('span');
  marcador.className = 'fracao-passo-numero';
  marcador.textContent = String(numero);
  marcador.setAttribute('aria-hidden', 'true');
  const texto = document.createElement('span');
  texto.className = 'fracao-passo-titulo';
  texto.textContent = titulo;
  cabecalho.append(marcador, texto);
  return cabecalho;
}

/*
- Tabela tradicional de fatoração simultânea: os denominadores ficam à
- esquerda de uma barra vertical e o aluno digita o fator primo à direita.
- Cada acerto cria automaticamente a próxima linha, repetindo os números que
- não forem divisíveis pelo fator escolhido.
 */
function criarTabelaFatoracaoFracao(denominadores, aoConcluir) {
  const raiz = document.createElement('div');
  raiz.className = 'fracao-fatoracao';
  raiz.setAttribute('role', 'group');
  raiz.setAttribute('aria-label', 'Fatoração simultânea dos denominadores');

  const instrucao = document.createElement('p');
  instrucao.className = 'fracao-fatoracao-instrucao';
  instrucao.textContent = 'Escreva à direita da barra um fator primo que divida pelo menos um dos números.';

  const linhas = document.createElement('div');
  linhas.className = 'fracao-fatoracao-linhas'
    + ((Array.isArray(denominadores) && denominadores.length >= 3)
      ? ' fracao-fatoracao-linhas-tres'
      : '');

  const resultado = document.createElement('div');
  resultado.className = 'fracao-mmc-resultado';
  resultado.hidden = true;
  resultado.setAttribute('role', 'status');

  const status = document.createElement('p');
  status.className = 'fracao-fatoracao-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  const fatores = [];
  let valores = (Array.isArray(denominadores) ? denominadores : []).map((valor) => {
    const numero = Math.trunc(Number(valor));
    return Number.isFinite(numero) && numero > 1 ? numero : 1;
  });
  let concluido = false;
  let inputAtivo = null;

  const definirStatus = (texto, tipo) => {
    status.textContent = texto;
    status.classList.toggle('correto', tipo === 'correto');
    status.classList.toggle('incorreto', tipo === 'incorreto');
  };

  function criarLinha(numeros, ativa = false) {
    const linha = document.createElement('div');
    linha.className = 'fracao-fatoracao-linha' + (ativa ? ' ativa' : '');

    const blocoNumeros = document.createElement('div');
    blocoNumeros.className = 'fracao-fatoracao-numeros';
    numeros.forEach((numero) => {
      const celula = document.createElement('span');
      celula.className = 'fracao-fatoracao-numero';
      celula.textContent = String(numero);
      blocoNumeros.appendChild(celula);
    });

    const barra = document.createElement('span');
    barra.className = 'fracao-fatoracao-barra';
    barra.setAttribute('aria-hidden', 'true');

    const blocoFator = document.createElement('div');
    blocoFator.className = 'fracao-fatoracao-fator';

    let input = null;
    if (ativa) {
      input = document.createElement('input');
      input.type = 'text';
      input.className = 'fracao-campo fracao-fator-primo';
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.maxLength = 3;
      input.setAttribute('placeholder', '?');
      input.setAttribute('aria-label', 'Fator primo para ' + numeros.join(' e '));
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D+/g, '').slice(0, 3);
        if (concluido || input.readOnly) {
          return;
        }
        const numero = normalizarInteiroFracao(input.value);
        if (numero === null) {
          return;
        }
        if (ehPrimoFracao(numero) && fatorPrimoDivideValoresFracao(valores, numero)) {
          aplicarFator(numero);
        }
      });
      input.addEventListener('keydown', (evento) => {
        if (evento.key !== 'Enter') {
          return;
        }
        evento.preventDefault();
        conferirEntrada(input);
      });
      input.addEventListener('blur', () => {
        if (!concluido && !input.readOnly && input.value.trim() !== '') {
          conferirEntrada(input);
        }
      });
      blocoFator.appendChild(input);
    } else {
      const conclusao = document.createElement('span');
      conclusao.className = 'fracao-fatoracao-conclusao';
      conclusao.textContent = '✓';
      conclusao.setAttribute('aria-hidden', 'true');
      blocoFator.appendChild(conclusao);
    }

    linha.append(blocoNumeros, barra, blocoFator);
    linhas.appendChild(linha);
    return { linha, input };
  }

  function conferirEntrada(input) {
    if (concluido || input.readOnly) {
      return false;
    }
    const numero = normalizarInteiroFracao(input.value);
    if (numero === null) {
      definirStatus('Digite um número inteiro primo.', 'incorreto');
      input.focus();
      return false;
    }
    if (!ehPrimoFracao(numero)) {
      definirStatus('Ainda não. Use um número primo: 2, 3, 5, 7, 11...', 'incorreto');
      input.focus();
      return false;
    }
    if (!fatorPrimoDivideValoresFracao(valores, numero)) {
      definirStatus('Esse primo não divide nenhum dos números desta linha. Tente outro.', 'incorreto');
      input.focus();
      return false;
    }
    aplicarFator(numero);
    return true;
  }

  function aplicarFator(fator) {
    if (concluido || !inputAtivo || inputAtivo.readOnly) {
      return;
    }
    const entrada = inputAtivo;
    const linhaAtual = entrada.closest('.fracao-fatoracao-linha');
    entrada.readOnly = true;
    entrada.classList.add('fracao-fator-aplicado');
    entrada.setAttribute('aria-label', 'Fator primo aplicado: ' + fator);
    linhaAtual?.classList.remove('ativa');
    linhaAtual?.classList.add('aplicada');
    fatores.push(fator);
    valores = proximaLinhaFatoracaoFracao(valores, fator);

    if (fatoracaoFracaoConcluida(valores)) {
      criarLinha(valores, false);
      concluido = true;
      inputAtivo = null;
      const mmc = produtoFatoresFracao(fatores);
      const rotuloResultado = document.createElement('span');
      rotuloResultado.className = 'fracao-mmc-resultado-rotulo';
      rotuloResultado.textContent = 'MMC';
      const contaResultado = document.createElement('span');
      contaResultado.className = 'fracao-mmc-resultado-conta';
      const fatoresTexto = document.createElement('span');
      fatoresTexto.textContent = fatores.join(' × ');
      const igual = document.createElement('span');
      igual.className = 'fracao-mmc-resultado-igual';
      igual.textContent = '=';
      const valor = document.createElement('strong');
      valor.className = 'fracao-mmc-resultado-valor';
      valor.textContent = String(mmc);
      contaResultado.append(fatoresTexto, igual, valor);
      resultado.innerHTML = '';
      resultado.append(rotuloResultado, contaResultado);
      resultado.hidden = false;
      resultado.classList.add('fracao-mmc-encontrado');
      definirStatus(
        'Muito bem! A fatoração chegou em '
          + valores.map(() => '1').join(', ')
          + '. O MMC é ' + mmc + '.',
        'correto',
      );
      aoConcluir?.(mmc, fatores.slice());
      return;
    }

    definirStatus('Boa! ' + fator + ' é primo e foi aplicado. Continue na próxima linha.', 'correto');
    const proxima = criarLinha(valores, true);
    inputAtivo = proxima.input;
    proxima.input?.focus();
  }

  definirStatus('Digite um fator primo à direita da barra.', null);
  raiz.append(instrucao, linhas, resultado, status);
  const primeiraLinha = criarLinha(valores, true);
  inputAtivo = primeiraLinha.input;

  return {
    elemento: raiz,
    focar: () => {
      if (concluido || !inputAtivo || inputAtivo.readOnly) {
        return false;
      }
      inputAtivo.focus();
      return true;
    },
  };
}

function criarCampoConversaoFracaoMedia(fracao, campo, rotulo) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'fracao-campo fracao-conversao-campo fracao-conversao-' + campo;
  input.dataset.fracao = fracao;
  input.inputMode = 'numeric';
  input.autocomplete = 'off';
  input.maxLength = 2;
  input.setAttribute('aria-label', rotulo);
  input.setAttribute('placeholder', '?');
  input.disabled = true;
  return input;
}

const TEMAS_SETAS_CONVERSAO_FRACAO = {
  divisao: 'laranja',
  multiplicacao: 'roxa',
};

function formatarValorFluxoConversaoFracao(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return '?';
  }
  const numero = Number(valor);
  return Number.isFinite(numero) ? String(Math.trunc(numero)) : '?';
}

/*
- Descreve o fluxo visual da conversão: de onde vêm os números da divisão
- (MMC e denominador) e da multiplicação (resultado da divisão e numerador).
 */
function descreverFluxoConversaoFracao(dados = {}) {
  return {
    divisao: {
      tema: TEMAS_SETAS_CONVERSAO_FRACAO.divisao,
      fontes: [
        {
          chave: 'mmc',
          rotulo: 'MMC',
          valor: formatarValorFluxoConversaoFracao(dados.comum),
        },
        {
          chave: 'denominador',
          rotulo: 'denominador',
          valor: formatarValorFluxoConversaoFracao(dados.denominador),
        },
      ],
    },
    multiplicacao: {
      tema: TEMAS_SETAS_CONVERSAO_FRACAO.multiplicacao,
      fontes: [
        {
          chave: 'resultado',
          rotulo: 'resultado',
          valor: formatarValorFluxoConversaoFracao(dados.resultado),
        },
        {
          chave: 'numerador',
          rotulo: 'numerador',
          valor: formatarValorFluxoConversaoFracao(dados.numerador),
        },
      ],
    },
  };
}

function criarSetaFluxoConversaoFracao(tema, rotulo) {
  const seta = document.createElement('span');
  seta.className = 'fracao-fluxo-seta fracao-fluxo-seta-' + tema;
  seta.setAttribute('aria-hidden', 'true');
  seta.setAttribute('title', rotulo || '');
  return seta;
}

function criarFonteFluxoConversaoFracao(fonte, tema) {
  const elemento = document.createElement('span');
  elemento.className = 'fracao-fluxo-fonte fracao-fluxo-fonte-' + tema;
  const rotulo = document.createElement('span');
  rotulo.className = 'fracao-fluxo-fonte-rotulo';
  rotulo.textContent = fonte.rotulo;
  const valor = document.createElement('strong');
  valor.className = 'fracao-fluxo-fonte-valor';
  valor.textContent = fonte.valor;
  elemento.append(rotulo, valor);
  return { elemento, valor };
}

function criarFluxoConversaoFracao(descricao) {
  const fluxo = document.createElement('div');
  fluxo.className = 'fracao-rascunho-fluxo fracao-rascunho-fluxo-' + descricao.tema;
  fluxo.setAttribute('aria-hidden', 'true');
  const fontes = {};
  descricao.fontes.forEach((fonte) => {
    const grupo = document.createElement('span');
    grupo.className = 'fracao-fluxo-grupo';
    const criada = criarFonteFluxoConversaoFracao(fonte, descricao.tema);
    fontes[fonte.chave] = criada;
    grupo.append(
      criada.elemento,
      criarSetaFluxoConversaoFracao(descricao.tema, fonte.rotulo),
    );
    fluxo.appendChild(grupo);
  });
  return { elemento: fluxo, fontes };
}

/*
- Desenha o rascunho de uma fração como no caderno:
- MMC ÷ denominador = fator e fator × numerador = novo numerador.
 */
function criarRascunhoConversaoFracao(dados, opcoes = {}) {
  const {
    fracao,
    numerador,
    denominador,
    comum,
    fator,
    numeradorEquivalente,
  } = dados;
  const comSetas = Boolean(opcoes.comSetas);

  const cartao = document.createElement('div');
  cartao.className = 'fracao-rascunho';
  cartao.dataset.fracao = fracao;

  const titulo = document.createElement('div');
  titulo.className = 'fracao-rascunho-titulo';
  titulo.textContent = 'Fração ' + ({ A: '1', B: '2', C: '3' }[fracao] || fracao);

  const original = document.createElement('div');
  original.className = 'fracao-rascunho-original';
  original.append(
    criarBlocoFracao(numerador, denominador, false),
    criarBarraFracao(
      numerador,
      denominador,
      'fracao-barra-parcela fracao-barra-original',
      rotuloBarraFracao(numerador, denominador),
    ),
  );

  const contas = document.createElement('div');
  contas.className = 'fracao-rascunho-contas';

  const linhaDivisao = document.createElement('div');
  linhaDivisao.className = 'fracao-rascunho-linha';
  const termoDivisao = document.createElement('span');
  termoDivisao.className = 'fracao-rascunho-termo';
  termoDivisao.textContent = comum + ' ÷ ' + denominador + ' =';
  const campoFator = criarCampoConversaoFracaoMedia(
    fracao,
    'fator',
    'Resultado de ' + comum + ' dividido por ' + denominador,
  );
  linhaDivisao.append(termoDivisao, campoFator);

  const linhaMultiplicacao = document.createElement('div');
  linhaMultiplicacao.className = 'fracao-rascunho-linha';
  const espelho = document.createElement('span');
  espelho.className = 'fracao-rascunho-espelho';
  espelho.textContent = '?';
  const termoMultiplicacao = document.createElement('span');
  termoMultiplicacao.className = 'fracao-rascunho-termo';
  termoMultiplicacao.textContent = '× ' + numerador + ' =';
  const campoNumerador = criarCampoConversaoFracaoMedia(
    fracao,
    'numerador',
    'Resultado de ' + fator + ' vezes ' + numerador,
  );
  linhaMultiplicacao.append(espelho, termoMultiplicacao, campoNumerador);

  const status = document.createElement('p');
  status.className = 'fracao-rascunho-status';
  status.setAttribute('role', 'status');
  status.textContent = 'Complete a divisão e a multiplicação.';

  const resultado = document.createElement('div');
  resultado.className = 'fracao-rascunho-resultado';
  resultado.hidden = true;
  const resultadoRotulo = document.createElement('span');
  resultadoRotulo.className = 'fracao-rascunho-resultado-rotulo';
  resultadoRotulo.textContent = 'Fração equivalente:';
  resultado.append(
    resultadoRotulo,
    criarBlocoFracao(numeradorEquivalente, comum, false),
    criarBarraFracao(
      numeradorEquivalente,
      comum,
      'fracao-barra-equivalente',
      rotuloBarraFracao(numeradorEquivalente, comum),
    ),
  );

  let fonteResultado = null;
  if (comSetas) {
    const descricao = descreverFluxoConversaoFracao({
      comum,
      denominador,
      numerador,
      resultado: null,
    });
    const fluxoDivisao = criarFluxoConversaoFracao(descricao.divisao);
    const fluxoMultiplicacao = criarFluxoConversaoFracao(descricao.multiplicacao);
    fonteResultado = fluxoMultiplicacao.fontes.resultado?.valor ?? null;
    cartao.classList.add('fracao-rascunho-com-setas');
    contas.append(
      fluxoDivisao.elemento,
      linhaDivisao,
      fluxoMultiplicacao.elemento,
      linhaMultiplicacao,
      status,
    );
  } else {
    contas.append(linhaDivisao, linhaMultiplicacao, status);
  }
  cartao.append(titulo, original, contas, resultado);

  return {
    elemento: cartao,
    campoFator,
    campoNumerador,
    espelho,
    fonteResultado,
    status,
    resultado,
  };
}

function criarBloqueioFracaoMedia(texto) {
  const bloqueio = document.createElement('div');
  bloqueio.className = 'fracao-etapa-bloqueio';
  const icone = document.createElement('span');
  icone.className = 'fracao-etapa-bloqueio-icone';
  icone.textContent = '🔒';
  icone.setAttribute('aria-hidden', 'true');
  const mensagem = document.createElement('p');
  mensagem.textContent = texto;
  bloqueio.append(icone, mensagem);
  return bloqueio;
}

function renderFracaoMedia(estado, el) {
  const questao = estado.questao;
  const subtracao = ehSubtracaoFracao(questao);
  const equivalentes = fracoesEquivalentes(questao);
  const comum = equivalentes ? equivalentes.denominadorComum : 0;
  el.conta.innerHTML = '';

  const lousa = document.createElement('div');
  lousa.className = 'fracao-lousa fracao-lousa-media fracao-caderno';

  const cabecalho = document.createElement('div');
  cabecalho.className = 'fracao-cabecalho';
  const titulo = document.createElement('h3');
  titulo.className = 'fracao-titulo';
  titulo.textContent = subtracao ? 'Subtraia as frações' : 'Some as frações';
  const selo = document.createElement('span');
  selo.className = 'fracao-selo';
  selo.textContent = 'Denominadores diferentes';
  cabecalho.append(titulo, selo);

  const etapas = document.createElement('div');
  etapas.className = 'fracao-etapas';
  etapas.setAttribute('aria-label', 'Etapas da ' + (subtracao ? 'subtração' : 'soma')
    + ' de frações');
  etapas.append(
    criarEtapaFracao(1, 'Fatoração e MMC', 'ativa'),
    criarEtapaFracao(2, 'Divide e multiplica', 'aguardando'),
    criarEtapaFracao(3, rotuloResultadoFracao(questao), 'aguardando'),
  );

  const painel1 = document.createElement('section');
  painel1.className = 'fracao-etapa-painel fracao-etapa-painel-1 ativa';
  const conteudo1 = document.createElement('div');
  conteudo1.className = 'fracao-etapa-conteudo';
  conteudo1.append(criarCabecalhoPassoFracaoMedia(1, 'Fatoração simultânea'));
  const instrucao1 = document.createElement('p');
  instrucao1.className = 'fracao-etapa-instrucao';
  instrucao1.textContent = 'Fatore os dois denominadores ao mesmo tempo, como na chave de MMC da escola.';
  const exercicioOriginal = document.createElement('div');
  exercicioOriginal.className = 'fracao-exercicio fracao-exercicio-media';
  exercicioOriginal.append(
    criarParcelaFracao(
      questao.numeroA,
      questao.denominadorA,
      'fracao-barra-parcela fracao-barra-original',
      rotuloBarraFracao(questao.numeroA, questao.denominadorA),
    ),
    criarOperadorFracao(simboloOperacaoFracao(questao)),
    criarParcelaFracao(
      questao.numeroB,
      questao.denominadorB,
      'fracao-barra-parcela fracao-barra-original',
      rotuloBarraFracao(questao.numeroB, questao.denominadorB),
    ),
  );

  const blocoComum = document.createElement('div');
  blocoComum.className = 'fracao-comum fracao-mmc fracao-mmc-resultado-comum';
  const rotuloComum = document.createElement('label');
  rotuloComum.className = 'fracao-comum-rotulo';
  rotuloComum.htmlFor = 'fracao-campo-comum';
  rotuloComum.textContent = 'MMC encontrado (denominador comum)';
  const controlesComum = document.createElement('div');
  controlesComum.className = 'fracao-comum-controles';
  const campoComum = document.createElement('input');
  campoComum.type = 'text';
  campoComum.id = 'fracao-campo-comum';
  campoComum.className = 'fracao-campo fracao-campo-comum';
  campoComum.inputMode = 'numeric';
  campoComum.autocomplete = 'off';
  campoComum.maxLength = 3;
  campoComum.readOnly = true;
  campoComum.tabIndex = -1;
  campoComum.setAttribute(
    'aria-label',
    'Denominador comum da ' + (subtracao ? 'subtração' : 'soma'),
  );
  campoComum.setAttribute('placeholder', '?');
  const barraComum = document.createElement('div');
  barraComum.className = 'fracao-comum-barra';
  barraComum.appendChild(criarBarraFracao(
    0,
    Math.max(Number(questao.denominadorA) || 1, Number(questao.denominadorB) || 1),
    'fracao-barra-comum',
    'Barra de fatias do denominador comum',
  ));
  controlesComum.append(campoComum, barraComum);
  blocoComum.append(rotuloComum, controlesComum);

  const blocoFatoracao = document.createElement('div');
  blocoFatoracao.className = 'fracao-mmc fracao-mmc-fatoracao';
  const fatoracao = criarTabelaFatoracaoFracao(
    [questao.denominadorA, questao.denominadorB],
    (mmcEncontrado) => {
      campoComum.value = String(mmcEncontrado);
      recalcular();
    },
  );
  blocoFatoracao.appendChild(fatoracao.elemento);
  conteudo1.append(instrucao1, exercicioOriginal, blocoFatoracao, blocoComum);
  painel1.appendChild(conteudo1);

  const painel2 = document.createElement('section');
  painel2.className = 'fracao-etapa-painel fracao-etapa-painel-2 bloqueada';
  const bloqueio2 = criarBloqueioFracaoMedia(
    'Conclua o Passo 1 para liberar as conversões.',
  );
  const conteudo2 = document.createElement('div');
  conteudo2.className = 'fracao-etapa-conteudo';
  conteudo2.hidden = true;
  conteudo2.append(
    criarCabecalhoPassoFracaoMedia(
      2,
      'Divide pelo de baixo e multiplica pelo de cima',
    ),
  );
  const instrucao2 = document.createElement('p');
  instrucao2.className = 'fracao-etapa-instrucao';
  const mmcInjetado2 = document.createElement('strong');
  mmcInjetado2.className = 'fracao-mmc-injetado';
  mmcInjetado2.textContent = 'MMC ' + comum;
  instrucao2.append(
    'Use o ',
    mmcInjetado2,
    ' em cada fração: divida o MMC pelo denominador e multiplique o resultado pelo numerador.',
  );
  const conversoes = document.createElement('div');
  conversoes.className = 'fracao-conversoes';
  let rascunhoA = null;
  let rascunhoB = null;
  if (equivalentes) {
    rascunhoA = criarRascunhoConversaoFracao({
      fracao: 'A',
      numerador: questao.numeroA,
      denominador: equivalentes.denominadorA,
      comum: equivalentes.denominadorComum,
      fator: equivalentes.fatorA,
      numeradorEquivalente: equivalentes.numeradorEquivalenteA,
    }, { comSetas: true });
    rascunhoB = criarRascunhoConversaoFracao({
      fracao: 'B',
      numerador: questao.numeroB,
      denominador: equivalentes.denominadorB,
      comum: equivalentes.denominadorComum,
      fator: equivalentes.fatorB,
      numeradorEquivalente: equivalentes.numeradorEquivalenteB,
    }, { comSetas: true });
    conversoes.append(rascunhoA.elemento, rascunhoB.elemento);
  }
  const tabuadaConversao = criarTabuadaApoio();
  conteudo2.append(instrucao2, conversoes, tabuadaConversao.elemento);
  painel2.append(bloqueio2, conteudo2);

  const painel3 = document.createElement('section');
  painel3.className = 'fracao-etapa-painel fracao-etapa-painel-3 bloqueada';
  const bloqueio3 = criarBloqueioFracaoMedia(
    'Complete as conversões do Passo 2 para liberar a '
      + (subtracao ? 'subtração final.' : 'soma final.'),
  );
  const conteudo3 = document.createElement('div');
  conteudo3.className = 'fracao-etapa-conteudo';
  conteudo3.hidden = true;
  conteudo3.append(criarCabecalhoPassoFracaoMedia(3, rotuloResultadoFracao(questao)));
  const instrucao3 = document.createElement('p');
  instrucao3.className = 'fracao-etapa-instrucao';
  const mmcInjetado3 = document.createElement('strong');
  mmcInjetado3.className = 'fracao-mmc-injetado';
  mmcInjetado3.textContent = 'MMC ' + comum;
  instrucao3.append(
    'Com os denominadores iguais em ',
    mmcInjetado3,
    ', ' + verboOperacaoFracao(questao) + ' apenas os numeradores e escreva a fração final.',
  );
  const exercicioFinal = document.createElement('div');
  exercicioFinal.className = 'fracao-exercicio fracao-exercicio-final';
  const resultadoFinal = document.createElement('div');
  resultadoFinal.className = 'fracao-resultado';
  const blocoResposta = criarBlocoFracao(0, 0, true);
  const barraResultado = criarBarraFracao(
    0,
    comum,
    'fracao-barra-resultado',
    'Barra do resultado aguardando resposta',
  );
  const incognita = document.createElement('span');
  incognita.className = 'fracao-incognita';
  incognita.textContent = '?';
  incognita.setAttribute('aria-hidden', 'true');
  barraResultado.appendChild(incognita);
  resultadoFinal.append(blocoResposta, barraResultado);
  if (equivalentes) {
    exercicioFinal.append(
      criarParcelaFracao(
        equivalentes.numeradorEquivalenteA,
        equivalentes.denominadorComum,
        'fracao-barra-equivalente',
        rotuloBarraFracao(
          equivalentes.numeradorEquivalenteA,
          equivalentes.denominadorComum,
        ),
      ),
      criarOperadorFracao(simboloOperacaoFracao(questao)),
      criarParcelaFracao(
        equivalentes.numeradorEquivalenteB,
        equivalentes.denominadorComum,
        'fracao-barra-equivalente',
        rotuloBarraFracao(
          equivalentes.numeradorEquivalenteB,
          equivalentes.denominadorComum,
        ),
      ),
      criarOperadorFracao('='),
      resultadoFinal,
    );
  }
  conteudo3.append(instrucao3, exercicioFinal);
  painel3.append(bloqueio3, conteudo3);

  const nota = document.createElement('p');
  nota.className = 'fracao-nota';
  nota.textContent = 'No caderno: encontre o MMC, converta as frações e só então '
    + verboOperacaoFracao(questao) + ' os numeradores.';

  lousa.append(cabecalho, etapas, painel1, painel2, painel3, nota);
  el.conta.appendChild(lousa);

  const campoNumerador = el.conta.querySelector('.fracao-campo-numerador');
  const campoDenominador = el.conta.querySelector('.fracao-campo-denominador');
  const dadosConversoes = {};
  if (rascunhoA) {
    dadosConversoes.A = rascunhoA;
  }
  if (rascunhoB) {
    dadosConversoes.B = rascunhoB;
  }

  let passo1Concluido = false;
  let passo2Concluido = false;

  const focarConversaoPendente = () => {
    const avaliacao = avaliarConversoesFracaoMedia(
      equivalentes,
      lerConversoesFracaoMedia(el),
    );
    if (!avaliacao.pendente) {
      return false;
    }
    const campo = el.conta.querySelector(seletorCampoConversaoFracaoMedia(
      avaliacao.pendente.fracao,
      avaliacao.pendente.campo,
    ));
    if (!campo || campo.disabled) {
      return false;
    }
    campo.focus();
    return true;
  };

  const recalcular = () => {
    const resultado = atualizarEtapasFracaoMedia(estado, el, {
      comum,
      campoComum,
      lousa,
      painel1,
      painel2,
      painel3,
      barraComum,
      conversoes: dadosConversoes,
      campoNumerador,
      campoDenominador,
      equivalentes,
    });
    const conversaoAtiva = resultado.avaliacao?.pendente?.fracao || 'A';
    tabuadaConversao.atualizar({
      fator: equivalentes ? equivalentes['fator' + conversaoAtiva] : null,
      visivel: Boolean(resultado.passo1 && !resultado.passo2),
      chaveEtapa: 'conversao-' + conversaoAtiva,
    });
    const liberouPasso2 = resultado.passo1 && !passo1Concluido;
    const liberouPasso3 = resultado.passo2 && !passo2Concluido;
    passo1Concluido = resultado.passo1;
    passo2Concluido = resultado.passo2;
    if (liberouPasso2) {
      estado.dicaProgressiva?.reiniciar();
      if (!estado.questaoRespondida) {
        window.setTimeout(() => focarConversaoPendente(), 0);
      }
    }
    if (liberouPasso3) {
      estado.dicaProgressiva?.reiniciar();
      if (!estado.questaoRespondida) {
        window.setTimeout(() => campoNumerador?.focus(), 0);
      }
    }
  };

  Object.values(dadosConversoes).forEach((conversao) => {
    const avancar = () => {
      if (!focarConversaoPendente() && !estado.questaoRespondida) {
        campoNumerador?.focus();
      }
    };
    configurarCampoFracao(conversao.campoFator, avancar, { aoAvancar: avancar });
    configurarCampoFracao(conversao.campoNumerador, avancar, { aoAvancar: avancar });
    conversao.campoFator.addEventListener('input', recalcular);
    conversao.campoNumerador.addEventListener('input', recalcular);
  });

  configurarCamposFracaoResposta(campoNumerador, campoDenominador, () => {
    if (!el.btnValidar.disabled) {
      el.btnValidar.click();
    }
  });

  recalcular();
  if (!estado.questaoRespondida) {
    window.setTimeout(() => fatoracao.focar(), 0);
  }
}

function criarBlocoSomaFracao(denominadorComum, questao) {
  const bloco = document.createElement('div');
  bloco.className = 'fracao-bloco fracao-bloco-soma';

  const campoNumerador = document.createElement('input');
  campoNumerador.type = 'text';
  campoNumerador.className = 'fracao-campo fracao-soma-numerador';
  campoNumerador.inputMode = 'numeric';
  campoNumerador.autocomplete = 'off';
  campoNumerador.maxLength = 3;
  campoNumerador.setAttribute(
    'aria-label',
    'Numerador da ' + (ehSubtracaoFracao(questao) ? 'subtração' : 'soma')
      + ' das três frações',
  );
  campoNumerador.setAttribute('placeholder', '?');

  const linha = document.createElement('span');
  linha.className = 'fracao-linha';
  linha.setAttribute('aria-hidden', 'true');

  const valorDenominador = document.createElement('span');
  valorDenominador.className = 'fracao-denominador fracao-soma-denominador';
  valorDenominador.textContent = String(denominadorComum);

  bloco.append(campoNumerador, linha, valorDenominador);
  return { elemento: bloco, campoNumerador };
}

function criarCartaoSimplificacaoFracao(simplificacao, questao) {
  const cartao = document.createElement('div');
  cartao.className = 'fracao-simplificacao';

  const resumo = document.createElement('div');
  resumo.className = 'fracao-simplificacao-resumo';
  const rotuloSoma = document.createElement('span');
  rotuloSoma.className = 'fracao-simplificacao-rotulo';
  rotuloSoma.textContent = ehSubtracaoFracao(questao)
    ? 'Sua subtração:'
    : 'Sua soma:';
  resumo.append(
    rotuloSoma,
    criarBlocoFracao(
      simplificacao.numeradorSoma,
      simplificacao.denominadorComum,
      false,
    ),
  );

  const linhaDivisor = document.createElement('div');
  linhaDivisor.className = 'fracao-simplificacao-divisor';
  const rotuloDivisor = document.createElement('label');
  rotuloDivisor.className = 'fracao-simplificacao-etiqueta';
  rotuloDivisor.textContent = 'Divida os dois números por (MDC)';
  const campoDivisor = document.createElement('input');
  campoDivisor.type = 'text';
  campoDivisor.className = 'fracao-campo fracao-mdc-divisor';
  campoDivisor.inputMode = 'numeric';
  campoDivisor.autocomplete = 'off';
  campoDivisor.maxLength = 2;
  campoDivisor.setAttribute('aria-label', 'Divisor comum para simplificar a fração');
  campoDivisor.setAttribute('placeholder', '?');
  linhaDivisor.append(rotuloDivisor, campoDivisor);

  const status = document.createElement('p');
  status.className = 'fracao-simplificacao-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Procure o maior número que divide o numerador e o denominador.';

  const resultado = document.createElement('div');
  resultado.className = 'fracao-resultado fracao-resultado-simplificado';
  const blocoResposta = criarBlocoFracao(0, 0, true);
  const barraResultado = criarBarraFracao(
    0,
    simplificacao.denominador,
    'fracao-barra-resultado',
    'Barra do resultado simplificado aguardando resposta',
  );
  const incognita = document.createElement('span');
  incognita.className = 'fracao-incognita';
  incognita.textContent = '?';
  incognita.setAttribute('aria-hidden', 'true');
  barraResultado.appendChild(incognita);
  resultado.append(blocoResposta, barraResultado);

  cartao.append(resumo, linhaDivisor, status, resultado);
  return {
    elemento: cartao,
    campoDivisor,
    status,
    barraResultado,
    campoNumerador: blocoResposta.querySelector('.fracao-campo-numerador'),
    campoDenominador: blocoResposta.querySelector('.fracao-campo-denominador'),
  };
}

function renderFracaoDificil(estado, el) {
  const questao = estado.questao;
  const subtracao = ehSubtracaoFracao(questao);
  const equivalentes = fracoesEquivalentes(questao);
  const simplificacao = simplificacaoFracao(questao);
  const comum = equivalentes ? equivalentes.denominadorComum : 0;
  const parcelas = parcelasFracao(questao);
  const precisaSimplificar = Boolean(simplificacao && simplificacao.precisaSimplificar);
  el.conta.innerHTML = '';

  const lousa = document.createElement('div');
  lousa.className = 'fracao-lousa fracao-lousa-media fracao-lousa-dificil fracao-caderno';

  const cabecalho = document.createElement('div');
  cabecalho.className = 'fracao-cabecalho';
  const titulo = document.createElement('h3');
  titulo.className = 'fracao-titulo';
  titulo.textContent = subtracao ? 'Subtraia as três frações' : 'Some as três frações';
  const selo = document.createElement('span');
  selo.className = 'fracao-selo';
  selo.textContent = 'Três denominadores diferentes';
  cabecalho.append(titulo, selo);

  const etapas = document.createElement('div');
  etapas.className = 'fracao-etapas';
  etapas.setAttribute('aria-label', 'Etapas da ' + (subtracao ? 'subtração' : 'soma')
    + ' de frações');
  etapas.append(
    criarEtapaFracao(1, 'Fatoração e MMC', 'ativa'),
    criarEtapaFracao(2, 'Divide e multiplica', 'aguardando'),
    criarEtapaFracao(3, rotuloResultadoFracao(questao), 'aguardando'),
  );
  if (precisaSimplificar) {
    etapas.append(criarEtapaFracao(4, 'Simplificar (MDC)', 'aguardando'));
  }

  const painel1 = document.createElement('section');
  painel1.className = 'fracao-etapa-painel fracao-etapa-painel-1 ativa';
  const conteudo1 = document.createElement('div');
  conteudo1.className = 'fracao-etapa-conteudo';
  conteudo1.append(criarCabecalhoPassoFracaoMedia(1, 'Fatoração simultânea'));
  const instrucao1 = document.createElement('p');
  instrucao1.className = 'fracao-etapa-instrucao';
  instrucao1.textContent = 'Fatore os três denominadores ao mesmo tempo, como na chave de MMC da escola.';
  const exercicioOriginal = document.createElement('div');
  exercicioOriginal.className = 'fracao-exercicio fracao-exercicio-media fracao-exercicio-tres';
  parcelas.forEach((parcela, indice) => {
    if (indice > 0) {
      exercicioOriginal.appendChild(criarOperadorFracao(simboloOperacaoFracao(questao)));
    }
    exercicioOriginal.appendChild(criarParcelaFracao(
      parcela.numerador,
      parcela.denominador,
      'fracao-barra-parcela fracao-barra-original',
      rotuloBarraFracao(parcela.numerador, parcela.denominador),
    ));
  });

  const blocoComum = document.createElement('div');
  blocoComum.className = 'fracao-comum fracao-mmc fracao-mmc-resultado-comum fracao-mmc-limpo';
  const rotuloComum = document.createElement('label');
  rotuloComum.className = 'fracao-comum-rotulo';
  rotuloComum.htmlFor = 'fracao-campo-comum';
  rotuloComum.textContent = 'MMC encontrado';
  const controlesComum = document.createElement('div');
  controlesComum.className = 'fracao-comum-controles';
  const campoComum = document.createElement('input');
  campoComum.type = 'text';
  campoComum.id = 'fracao-campo-comum';
  campoComum.className = 'fracao-campo fracao-campo-comum';
  campoComum.inputMode = 'numeric';
  campoComum.autocomplete = 'off';
  campoComum.maxLength = 3;
  campoComum.readOnly = true;
  campoComum.tabIndex = -1;
  campoComum.setAttribute(
    'aria-label',
    'Denominador comum da ' + (subtracao ? 'subtração' : 'soma'),
  );
  campoComum.setAttribute('placeholder', '?');
  controlesComum.append(campoComum);
  blocoComum.append(rotuloComum, controlesComum);

  const blocoFatoracao = document.createElement('div');
  blocoFatoracao.className = 'fracao-mmc fracao-mmc-fatoracao';
  const fatoracao = criarTabelaFatoracaoFracao(
    parcelas.map((parcela) => parcela.denominador),
    (mmcEncontrado) => {
      campoComum.value = String(mmcEncontrado);
      recalcular();
    },
  );
  blocoFatoracao.appendChild(fatoracao.elemento);
  conteudo1.append(instrucao1, exercicioOriginal, blocoFatoracao, blocoComum);
  painel1.appendChild(conteudo1);

  const painel2 = document.createElement('section');
  painel2.className = 'fracao-etapa-painel fracao-etapa-painel-2 bloqueada';
  const bloqueio2 = criarBloqueioFracaoMedia(
    'Conclua o Passo 1 para liberar as conversões.',
  );
  const conteudo2 = document.createElement('div');
  conteudo2.className = 'fracao-etapa-conteudo';
  conteudo2.hidden = true;
  conteudo2.append(
    criarCabecalhoPassoFracaoMedia(
      2,
      'Divide pelo de baixo e multiplica pelo de cima',
    ),
  );
  const instrucao2 = document.createElement('p');
  instrucao2.className = 'fracao-etapa-instrucao';
  const mmcInjetado2 = document.createElement('strong');
  mmcInjetado2.className = 'fracao-mmc-injetado';
  mmcInjetado2.textContent = 'MMC ' + comum;
  instrucao2.append(
    'Use o ',
    mmcInjetado2,
    ' em cada fração: divida o MMC pelo denominador e multiplique o resultado pelo numerador.',
  );
  const conversoes = document.createElement('div');
  conversoes.className = 'fracao-conversoes fracao-conversoes-tres';
  const dadosConversoes = {};
  if (equivalentes) {
    parcelas.forEach((parcela) => {
      const chave = parcela.chave;
      const chaveFator = 'fator' + chave;
      const chaveNumerador = 'numeradorEquivalente' + chave;
      const chaveDenominador = 'denominador' + chave;
      const rascunho = criarRascunhoConversaoFracao({
        fracao: chave,
        numerador: parcela.numerador,
        denominador: equivalentes[chaveDenominador],
        comum: equivalentes.denominadorComum,
        fator: equivalentes[chaveFator],
        numeradorEquivalente: equivalentes[chaveNumerador],
      }, { comSetas: true });
      dadosConversoes[chave] = rascunho;
      conversoes.appendChild(rascunho.elemento);
    });
  }
  const tabuadaConversao = criarTabuadaApoio();
  conteudo2.append(instrucao2, conversoes, tabuadaConversao.elemento);
  painel2.append(bloqueio2, conteudo2);

  const painel3 = document.createElement('section');
  painel3.className = 'fracao-etapa-painel fracao-etapa-painel-3 bloqueada';
  const bloqueio3 = criarBloqueioFracaoMedia(
    'Complete as conversões do Passo 2 para liberar a '
      + (subtracao ? 'subtração final.' : 'soma final.'),
  );
  const conteudo3 = document.createElement('div');
  conteudo3.className = 'fracao-etapa-conteudo';
  conteudo3.hidden = true;
  conteudo3.append(criarCabecalhoPassoFracaoMedia(3, rotuloResultadoFracao(questao)));
  const instrucao3 = document.createElement('p');
  instrucao3.className = 'fracao-etapa-instrucao';
  const mmcInjetado3 = document.createElement('strong');
  mmcInjetado3.className = 'fracao-mmc-injetado';
  mmcInjetado3.textContent = 'MMC ' + comum;
  instrucao3.append(
    'Com os denominadores iguais em ',
    mmcInjetado3,
    ', ' + verboOperacaoFracao(questao)
      + ' apenas os numeradores e escreva o resultado da '
      + (subtracao ? 'subtração.' : 'soma.'),
  );
  const exercicioFinal = document.createElement('div');
  exercicioFinal.className = 'fracao-exercicio fracao-exercicio-final fracao-exercicio-tres';
  if (equivalentes) {
    parcelas.forEach((parcela, indice) => {
      if (indice > 0) {
        exercicioFinal.appendChild(criarOperadorFracao(simboloOperacaoFracao(questao)));
      }
      exercicioFinal.appendChild(criarParcelaFracao(
        equivalentes['numeradorEquivalente' + parcela.chave],
        equivalentes.denominadorComum,
        'fracao-barra-equivalente',
        rotuloBarraFracao(
          equivalentes['numeradorEquivalente' + parcela.chave],
          equivalentes.denominadorComum,
        ),
      ));
    });
  }
  exercicioFinal.appendChild(criarOperadorFracao('='));

  let blocoResposta = null;
  let barraResultado = null;
  let blocoSoma = null;
  let cartaoSimplificacao = null;

  if (precisaSimplificar) {
    blocoSoma = criarBlocoSomaFracao(comum, questao);
    const statusSoma = document.createElement('p');
    statusSoma.className = 'fracao-soma-status';
    statusSoma.setAttribute('role', 'status');
    statusSoma.textContent = tituloAcaoFracao(questao)
      + ' os três numeradores e mantenha o denominador comum.';
    exercicioFinal.append(blocoSoma.elemento, statusSoma);
    conteudo3.append(instrucao3, exercicioFinal, statusSoma);
  } else {
    const resultadoFinal = document.createElement('div');
    resultadoFinal.className = 'fracao-resultado';
    blocoResposta = criarBlocoFracao(0, 0, true);
    barraResultado = criarBarraFracao(
      0,
      comum,
      'fracao-barra-resultado',
      'Barra do resultado aguardando resposta',
    );
    const incognita = document.createElement('span');
    incognita.className = 'fracao-incognita';
    incognita.textContent = '?';
    incognita.setAttribute('aria-hidden', 'true');
    barraResultado.appendChild(incognita);
    resultadoFinal.append(blocoResposta, barraResultado);
    exercicioFinal.append(resultadoFinal);
    conteudo3.append(instrucao3, exercicioFinal);
  }
  painel3.append(bloqueio3, conteudo3);

  let painel4 = null;
  if (precisaSimplificar) {
    painel4 = document.createElement('section');
    painel4.className = 'fracao-etapa-painel fracao-etapa-painel-4 bloqueada';
    const bloqueio4 = criarBloqueioFracaoMedia(
      'Conclua a ' + (subtracao ? 'subtração' : 'soma')
        + ' do Passo 3 para liberar a simplificação.',
    );
    const conteudo4 = document.createElement('div');
    conteudo4.className = 'fracao-etapa-conteudo';
    conteudo4.hidden = true;
    conteudo4.append(criarCabecalhoPassoFracaoMedia(4, 'Simplificação (MDC)'));
    const instrucao4 = document.createElement('p');
    instrucao4.className = 'fracao-etapa-instrucao';
    instrucao4.textContent = 'O resultado da ' + (subtracao ? 'subtração' : 'soma')
      + ' ainda pode ser simplificado. Divida o numerador e o denominador pelo mesmo divisor comum.';
    cartaoSimplificacao = criarCartaoSimplificacaoFracao(simplificacao, questao);
    conteudo4.append(instrucao4, cartaoSimplificacao.elemento);
    painel4.append(bloqueio4, conteudo4);
  }

  const nota = document.createElement('p');
  nota.className = 'fracao-nota';
  nota.textContent = precisaSimplificar
    ? 'No caderno: encontre o MMC, converta as três frações, '
      + (subtracao ? 'subtraia' : 'some')
      + ' e simplifique o resultado pelo MDC.'
    : 'No caderno: encontre o MMC, converta as três frações e só então '
      + verboOperacaoFracao(questao) + ' os numeradores.';

  lousa.append(cabecalho, etapas, painel1, painel2, painel3);
  if (painel4) {
    lousa.appendChild(painel4);
  }
  lousa.appendChild(nota);
  el.conta.appendChild(lousa);

  const campoNumerador = cartaoSimplificacao?.campoNumerador
    ?? blocoResposta?.querySelector('.fracao-campo-numerador')
    ?? null;
  const campoDenominador = cartaoSimplificacao?.campoDenominador
    ?? blocoResposta?.querySelector('.fracao-campo-denominador')
    ?? null;
  const camposSoma = blocoSoma?.campoNumerador ?? null;
  const campoDivisor = cartaoSimplificacao?.campoDivisor ?? null;
  const statusSoma = el.conta.querySelector('.fracao-soma-status');
  const statusSimplificacao = cartaoSimplificacao?.status ?? null;

  let passo1Concluido = false;
  let passo2Concluido = false;
  let passo3Concluido = false;
  let divisorConcluido = false;

  const focarConversaoPendente = () => {
    const avaliacao = avaliarConversoesFracaoMedia(
      equivalentes,
      lerConversoesFracaoMedia(el),
    );
    if (!avaliacao.pendente) {
      return false;
    }
    const campo = el.conta.querySelector(seletorCampoConversaoFracaoMedia(
      avaliacao.pendente.fracao,
      avaliacao.pendente.campo,
    ));
    if (!campo || campo.disabled) {
      return false;
    }
    campo.focus();
    return true;
  };

  const recalcular = () => {
    const resultado = atualizarEtapasFracaoDificil(estado, el, {
      comum,
      campoComum,
      lousa,
      paineis: [painel1, painel2, painel3, painel4].filter(Boolean),
      conversoes: dadosConversoes,
      parcelas,
      equivalentes,
      simplificacao,
      precisaSimplificar,
      camposSoma,
      statusSoma,
      campoDivisor,
      statusSimplificacao,
      campoNumerador,
      campoDenominador,
      barraResultado,
    });
    const conversaoAtiva = resultado.conversoes?.pendente?.fracao || 'A';
    tabuadaConversao.atualizar({
      fator: equivalentes ? equivalentes['fator' + conversaoAtiva] : null,
      visivel: Boolean(resultado.passo1 && !resultado.passo2),
      chaveEtapa: 'conversao-' + conversaoAtiva,
    });
    const liberouPasso2 = resultado.passo1 && !passo1Concluido;
    const liberouPasso3 = resultado.passo2 && !passo2Concluido;
    const liberouPasso4 = resultado.passo3 && !passo3Concluido;
    const liberouDivisor = resultado.passo4 && !divisorConcluido;
    passo1Concluido = resultado.passo1;
    passo2Concluido = resultado.passo2;
    passo3Concluido = resultado.passo3;
    divisorConcluido = resultado.passo4;

    if (liberouPasso2) {
      estado.dicaProgressiva?.reiniciar();
      if (!estado.questaoRespondida) {
        window.setTimeout(() => focarConversaoPendente(), 0);
      }
    }
    if (liberouPasso3) {
      estado.dicaProgressiva?.reiniciar();
      if (!estado.questaoRespondida) {
        window.setTimeout(() => {
          (precisaSimplificar ? camposSoma : campoNumerador)?.focus();
        }, 0);
      }
    }
    if (liberouPasso4) {
      estado.dicaProgressiva?.reiniciar();
      if (!estado.questaoRespondida) {
        window.setTimeout(() => campoDivisor?.focus(), 0);
      }
    }
    if (liberouDivisor && !estado.questaoRespondida) {
      window.setTimeout(() => campoNumerador?.focus(), 0);
    }
  };

  Object.values(dadosConversoes).forEach((conversao) => {
    const avancar = () => {
      if (!focarConversaoPendente() && !estado.questaoRespondida) {
        (precisaSimplificar ? camposSoma : campoNumerador)?.focus();
      }
    };
    configurarCampoFracao(conversao.campoFator, avancar, { aoAvancar: avancar });
    configurarCampoFracao(conversao.campoNumerador, avancar, { aoAvancar: avancar });
    conversao.campoFator.addEventListener('input', recalcular);
    conversao.campoNumerador.addEventListener('input', recalcular);
  });

  if (camposSoma) {
    configurarCampoFracao(camposSoma, () => {
      if (!estado.questaoRespondida) {
        campoDivisor ? campoDivisor.focus() : campoNumerador?.focus();
      }
    }, {
      aoAvancar: () => {
        if (!estado.questaoRespondida) {
          campoDivisor ? campoDivisor.focus() : campoNumerador?.focus();
        }
      },
    });
    camposSoma.addEventListener('input', recalcular);
  }

  if (campoDivisor) {
    configurarCampoFracao(campoDivisor, () => campoNumerador?.focus(), {
      aoAvancar: () => campoNumerador?.focus(),
    });
    campoDivisor.addEventListener('input', recalcular);
  }

  configurarCamposFracaoResposta(campoNumerador, campoDenominador, () => {
    if (!el.btnValidar.disabled) {
      el.btnValidar.click();
    }
  });

  recalcular();
  if (!estado.questaoRespondida) {
    window.setTimeout(() => fatoracao.focar(), 0);
  }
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

function atualizarEtapasFracaoDificil(estado, el, dados) {
  const questao = estado.questao;
  const comumEsperado = dados.comum ?? denominadorComumFracoes(questao);
  const parcelas = dados.parcelas ?? parcelasFracao(questao);
  const resultado = avaliarEtapasFracaoDificil(
    dados.equivalentes,
    dados.simplificacao,
    {
      comum: dados.campoComum?.value,
      conversoes: lerConversoesFracaoMedia(el),
      soma: dados.camposSoma?.value,
      divisor: dados.campoDivisor?.value,
    },
  );
  const { passo1, passo2, passo3, passo4, precisaSimplificar } = resultado;

  const situacoes = [
    passo1 ? 'concluida' : 'ativa',
    !passo1 ? 'bloqueada' : (passo2 ? 'concluida' : 'ativa'),
    !passo2 ? 'bloqueada' : (passo3 ? 'concluida' : 'ativa'),
  ];
  if (precisaSimplificar) {
    situacoes.push(passo3 ? (passo4 ? 'concluida' : 'ativa') : 'bloqueada');
  }

  dados.paineis.forEach((painel, indice) => {
    const situacao = situacoes[indice] ?? 'bloqueada';
    const situacaoPainel = situacao === 'bloqueada'
      ? 'bloqueada'
      : (situacao === 'concluida' ? 'concluida' : 'ativa');
    aplicarEstadoPainelFracao(painel, situacaoPainel);
  });

  const etapas = el.conta.querySelectorAll('.fracao-etapa');
  etapas.forEach((etapa, indice) => {
    const numero = Number(etapa.dataset.etapa);
    const situacao = situacoes[indice] ?? 'aguardando';
    const situacaoEtapa = situacao === 'bloqueada' ? 'aguardando' : situacao;
    etapa.classList.remove('ativa', 'concluida', 'aguardando');
    etapa.classList.add(situacaoEtapa);
    if (situacaoEtapa === 'ativa') {
      etapa.setAttribute('aria-current', 'step');
    } else {
      etapa.removeAttribute('aria-current');
    }
    const marcador = etapa.querySelector('.fracao-etapa-numero');
    if (marcador) {
      marcador.textContent = situacaoEtapa === 'concluida' ? '✓' : String(numero);
    }
  });

  if (dados.campoComum) {
    dados.campoComum.classList.toggle('fracao-mmc-encontrado', passo1);
    dados.campoComum.setAttribute(
      'aria-label',
      passo1
        ? 'MMC encontrado: ' + comumEsperado
        : 'MMC ainda não encontrado',
    );
  }
  if (dados.lousa) {
    dados.lousa.classList.toggle('fracao-mmc-resolvido', passo1);
  }

  const totalBarra = passo1 && comumEsperado > 0 && comumEsperado <= 40
    ? comumEsperado
    : parcelas.reduce((maior, parcela) => Math.max(maior, parcela.denominador), 1);
  if (dados.barraComum) {
    const barraAtual = dados.barraComum.querySelector('.fracao-barra');
    if (!barraAtual || barraAtual.style.getPropertyValue('--partes') !== String(totalBarra)) {
      dados.barraComum.innerHTML = '';
      dados.barraComum.appendChild(criarBarraFracao(
        0,
        totalBarra,
        'fracao-barra-comum',
        'Barra de fatias do denominador comum',
      ));
    }
  }

  Object.entries(dados.conversoes ?? {}).forEach(([fracao, conversao]) => {
    const cartao = resultado.conversoes.cartoes.find((item) => item.fracao === fracao);
    if (!cartao) {
      return;
    }
    const parcela = parcelas.find((item) => item.chave === fracao);
    const numeradorOriginal = parcela ? parcela.numerador : 0;
    const denominadorOriginal = parcela ? parcela.denominador : 1;
    conversao.campoFator.disabled = !passo1;
    conversao.campoNumerador.disabled = !passo1;
    const fatorTexto = cartao.fator === null ? '?' : String(cartao.fator);
    conversao.espelho.textContent = fatorTexto;
    if (conversao.fonteResultado) {
      conversao.fonteResultado.textContent = fatorTexto;
    }
    conversao.resultado.hidden = !cartao.completa;
    conversao.elemento.classList.toggle('correto', cartao.completa);
    const temErro = (cartao.fator !== null && !cartao.fatorCorreto)
      || (cartao.numerador !== null && !cartao.numeradorCorreto);
    conversao.elemento.classList.toggle('incorreto', passo1 && temErro);
    conversao.status.classList.toggle('correto', cartao.completa);
    conversao.status.classList.toggle('incorreto', passo1 && temErro);
    conversao.status.textContent = descreverConversaoFracaoMedia(
      cartao,
      comumEsperado,
      numeradorOriginal,
      denominadorOriginal,
    );
  });

  if (dados.camposSoma) {
    dados.camposSoma.disabled = !passo2;
    const soma = normalizarInteiroFracao(dados.camposSoma.value);
    const correta = soma === resultado.somaEsperada;
    dados.camposSoma.classList.toggle('fracao-soma-correta', correta);
    if (dados.statusSoma) {
      dados.statusSoma.classList.toggle('correto', correta);
      dados.statusSoma.classList.toggle(
        'incorreto',
        passo2 && soma !== null && !correta,
      );
      if (correta) {
        dados.statusSoma.textContent = 'Isso! Agora simplifique o resultado no próximo passo.';
      } else if (soma === null) {
        dados.statusSoma.textContent = tituloAcaoFracao(questao)
          + ' os três numeradores e mantenha o denominador comum.';
      } else {
        dados.statusSoma.textContent = 'Confira a '
          + (ehSubtracaoFracao(questao) ? 'subtração' : 'soma')
          + ' dos três numeradores.';
      }
    }
  }

  if (dados.campoDivisor) {
    dados.campoDivisor.disabled = !passo3;
    const divisor = normalizarInteiroFracao(dados.campoDivisor.value);
    const divisorCorreto = precisaSimplificar
      && divisor === dados.simplificacao.mdc;
    dados.campoDivisor.classList.toggle('fracao-mdc-correto', divisorCorreto);
    if (dados.statusSimplificacao) {
      dados.statusSimplificacao.classList.toggle('correto', divisorCorreto);
      dados.statusSimplificacao.classList.toggle(
        'incorreto',
        passo3 && divisor !== null && !divisorCorreto,
      );
      if (divisorCorreto) {
        const simplificacao = dados.simplificacao;
        dados.statusSimplificacao.textContent = 'Boa! '
          + simplificacao.numeradorSoma + ' ÷ ' + simplificacao.mdc + ' = '
          + simplificacao.numerador + ' e '
          + simplificacao.denominadorComum + ' ÷ ' + simplificacao.mdc + ' = '
          + simplificacao.denominador + '.';
      } else if (divisor === null) {
        dados.statusSimplificacao.textContent = 'Procure o maior número que divide o numerador e o denominador.';
      } else {
        dados.statusSimplificacao.textContent = 'Ainda não. Procure um divisor comum entre '
          + dados.simplificacao.numeradorSoma + ' e '
          + dados.simplificacao.denominadorComum + '.';
      }
    }
  }

  if (dados.campoNumerador) {
    dados.campoNumerador.disabled = precisaSimplificar ? !passo3 : !passo2;
  }
  if (dados.campoDenominador) {
    dados.campoDenominador.disabled = precisaSimplificar ? !passo3 : !passo2;
  }
  if (dados.barraResultado && precisaSimplificar) {
    dados.barraResultado.setAttribute(
      'aria-label',
      passo3
        ? 'Barra do resultado simplificado aguardando resposta'
        : 'Barra do resultado simplificado bloqueada',
    );
  }

  return resultado;
}

function aplicarEstadoPainelFracao(painel, situacao) {
  if (!painel) {
    return;
  }
  const bloqueada = situacao === 'bloqueada';
  painel.classList.toggle('bloqueada', bloqueada);
  painel.classList.toggle('ativa', situacao === 'ativa');
  painel.classList.toggle('concluida', situacao === 'concluida');
  painel.setAttribute('aria-disabled', String(bloqueada));
  const conteudo = painel.querySelector('.fracao-etapa-conteudo');
  const bloqueio = painel.querySelector('.fracao-etapa-bloqueio');
  if (conteudo) {
    conteudo.hidden = bloqueada;
  }
  if (bloqueio) {
    bloqueio.hidden = !bloqueada;
  }
}

function atualizarEtapasFracaoMedia(estado, el, dados) {
  const questao = estado.questao;
  const comumEsperado = dados.comum ?? denominadorComumFracoes(questao);
  const texto = String(dados.campoComum?.value ?? '').trim();
  const comum = normalizarInteiroFracao(texto);
  const passo1 = comum === comumEsperado;

  const avaliacao = avaliarConversoesFracaoMedia(
    dados.equivalentes,
    lerConversoesFracaoMedia(el),
  );
  const passo2 = passo1 && avaliacao.completa;

  aplicarEstadoPainelFracao(dados.painel1, passo1 ? 'concluida' : 'ativa');
  aplicarEstadoPainelFracao(
    dados.painel2,
    !passo1 ? 'bloqueada' : (passo2 ? 'concluida' : 'ativa'),
  );
  aplicarEstadoPainelFracao(dados.painel3, passo2 ? 'ativa' : 'bloqueada');

  const situacoes = [
    passo1 ? 'concluida' : 'ativa',
    !passo1 ? 'aguardando' : (passo2 ? 'concluida' : 'ativa'),
    passo2 ? 'ativa' : 'aguardando',
  ];
  const etapas = el.conta.querySelectorAll('.fracao-etapa');
  etapas.forEach((etapa, indice) => {
    const numero = Number(etapa.dataset.etapa);
    const situacao = situacoes[indice] ?? 'aguardando';
    etapa.classList.remove('ativa', 'concluida', 'aguardando');
    etapa.classList.add(situacao);
    if (situacao === 'ativa') {
      etapa.setAttribute('aria-current', 'step');
    } else {
      etapa.removeAttribute('aria-current');
    }
    const marcador = etapa.querySelector('.fracao-etapa-numero');
    if (marcador) {
      marcador.textContent = situacao === 'concluida' ? '✓' : String(numero);
    }
  });

  if (dados.campoComum) {
    dados.campoComum.classList.toggle('fracao-mmc-encontrado', passo1);
    dados.campoComum.setAttribute(
      'aria-label',
      passo1
        ? 'MMC encontrado: ' + comumEsperado
        : 'MMC ainda não encontrado',
    );
  }

  if (dados.lousa) {
    dados.lousa.classList.toggle('fracao-mmc-resolvido', passo1);
  }

  const totalBarra = passo1 && comumEsperado > 0 && comumEsperado <= 20
    ? comumEsperado
    : Math.max(Number(questao.denominadorA) || 1, Number(questao.denominadorB) || 1);
  if (dados.barraComum) {
    const barraAtual = dados.barraComum.querySelector('.fracao-barra');
    if (!barraAtual || barraAtual.style.getPropertyValue('--partes') !== String(totalBarra)) {
      dados.barraComum.innerHTML = '';
      dados.barraComum.appendChild(criarBarraFracao(
        0,
        totalBarra,
        'fracao-barra-comum',
        'Barra de fatias do denominador comum',
      ));
    }
  }

  Object.entries(dados.conversoes ?? {}).forEach(([fracao, conversao]) => {
    const cartao = avaliacao.cartoes.find((item) => item.fracao === fracao);
    if (!cartao) {
      return;
    }
    const numeradorOriginal = fracao === 'A'
      ? Number(questao.numeroA)
      : Number(questao.numeroB);
    const denominadorOriginal = fracao === 'A'
      ? Number(questao.denominadorA)
      : Number(questao.denominadorB);
    conversao.campoFator.disabled = !passo1;
    conversao.campoNumerador.disabled = !passo1;
    conversao.espelho.textContent = cartao.fator === null
      ? '?'
      : String(cartao.fator);
    conversao.resultado.hidden = !cartao.completa;
    conversao.elemento.classList.toggle('correto', cartao.completa);
    const temErro = (cartao.fator !== null && !cartao.fatorCorreto)
      || (cartao.numerador !== null && !cartao.numeradorCorreto);
    conversao.elemento.classList.toggle('incorreto', passo1 && temErro);
    conversao.status.classList.toggle('correto', cartao.completa);
    conversao.status.classList.toggle('incorreto', passo1 && temErro);
    conversao.status.textContent = descreverConversaoFracaoMedia(
      cartao,
      comumEsperado,
      numeradorOriginal,
      denominadorOriginal,
    );
  });

  if (dados.campoNumerador) {
    dados.campoNumerador.disabled = !passo2;
  }
  if (dados.campoDenominador) {
    dados.campoDenominador.disabled = !passo2;
  }

  return { passo1, passo2, avaliacao };
}

function animarFracaoCorreta(questao, el) {
  const lousa = el.conta.querySelector('.fracao-lousa');
  const barra = el.conta.querySelector('.fracao-barra-resultado');
  const guiada = ehFracaoGuiada(questao);
  const equivalentes = guiada ? fracoesEquivalentes(questao) : null;
  const simplificacao = ehFracaoDificil(questao)
    ? simplificacaoFracao(questao)
    : null;
  const total = guiada
    ? Math.max(
      1,
      Number(simplificacao && simplificacao.precisaSimplificar
        ? simplificacao.denominador
        : (equivalentes && equivalentes.denominadorComum)) || 1,
    )
    : Math.max(1, Number(questao.denominador) || 1);
  const preenchidas = guiada
    ? Number(simplificacao && simplificacao.precisaSimplificar
      ? simplificacao.numerador
      : (equivalentes && equivalentes.numeradorSoma)) || 0
    : (ehSubtracaoFracao(questao)
      ? Number(questao.numeroA) - Number(questao.numeroB)
      : Number(questao.numeroA) + Number(questao.numeroB));

  if (lousa) {
    lousa.classList.add('fracao-acerto');
  }
  if (barra) {
    barra.classList.add('fracao-uniao');
    barra.querySelectorAll('.fracao-parte').forEach((parte, indice) => {
      parte.classList.toggle('preenchida', indice < preenchidas);
      parte.style.setProperty('--indice', String(indice));
    });
    const incognita = barra.querySelector('.fracao-incognita');
    if (incognita) {
      incognita.hidden = true;
    }
    barra.setAttribute('aria-label', rotuloBarraFracao(preenchidas, total));
  }

  const reduzirMovimento = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduzirMovimento) {
    return Promise.resolve();
  }
  return new Promise((resolver) => window.setTimeout(resolver, 700));
}

function renderDivisao(estado, el) {
  if (ehDivisaoDificil(estado.questao)) {
    renderDivisaoDificil(estado, el);
    return;
  }
  if (ehDivisaoMedia(estado.questao)) {
    renderDivisaoMedia(estado, el);
    return;
  }

  const questao = estado.questao;
  const digitosDividendo = Math.max(1, digitosDe(questao.numeroA).length);
  const quocienteEsperado = questao.quociente != null
    ? questao.quociente
    : Math.floor(questao.numeroA / questao.numeroB);
  const restoEsperado = questao.resto != null ? questao.resto : 0;
  const digitosQuociente = Math.max(1, quantidadeDigitos(quocienteEsperado));
  const digitosResto = Math.max(1, quantidadeDigitos(restoEsperado));

  el.conta.innerHTML = '';

  const divisao = document.createElement('div');
  divisao.className = 'divisao';

  const dividendo = criarOperandoDivisao(
    questao.numeroA,
    'dividendo',
    ROTULOS_DIVISAO.dividendo,
    'divisao-rotulo-dividendo',
  );

  const chave = document.createElement('div');
  chave.className = 'divisao-chave';
  chave.setAttribute('aria-hidden', 'true');

  const divisor = criarOperandoDivisao(
    questao.numeroB,
    'divisor',
    ROTULOS_DIVISAO.divisor,
    'divisao-rotulo-divisor',
  );

  const linhaSubtracao = document.createElement('div');
  linhaSubtracao.className = 'divisao-subtracao';
  const sinal = document.createElement('span');
  sinal.className = 'divisao-sinal';
  sinal.textContent = '−';
  sinal.setAttribute('aria-hidden', 'true');

  const campoSubtracao = criarCampoDivisao(
    'divisao-subtracao-input',
    'Subtração intermediária',
    digitosDividendo,
  );
  linhaSubtracao.append(sinal, campoSubtracao);

  const campoQuociente = criarCampoDivisao('divisao-quociente', 'Quociente', digitosQuociente);
  const camposQuociente = document.createElement('div');
  camposQuociente.className = 'divisao-quocientes-campos';
  camposQuociente.appendChild(campoQuociente);
  const areaQuociente = document.createElement('div');
  areaQuociente.className = 'divisao-quocientes';
  areaQuociente.append(
    camposQuociente,
    criarRotuloDivisao(ROTULOS_DIVISAO.quociente, 'divisao-rotulo-quociente'),
  );

  const campoResto = criarCampoDivisao('divisao-resto-input', 'Resto', digitosResto);
  const linhaResto = document.createElement('div');
  linhaResto.className = 'divisao-resto';
  linhaResto.append(
    campoResto,
    criarRotuloDivisao(ROTULOS_DIVISAO.resto, 'divisao-rotulo-resto'),
  );

  configurarCampoDivisao(campoQuociente, 'quociente', el);
  configurarCampoDivisao(campoSubtracao, 'subtracao', el);
  configurarCampoDivisao(campoResto, 'resto', el);

  divisao.append(dividendo, chave, divisor, linhaSubtracao, areaQuociente, linhaResto);
  el.conta.appendChild(divisao);
}

function renderDivisaoMedia(estado, el) {
  const questao = estado.questao;
  const digitosProduto = Math.max(1, quantidadeDigitos(questao.numeroB * 9));
  const digitosRestoParcial = Math.max(1, quantidadeDigitos(questao.dividendoParcial));
  const digitosRestoFinal = Math.max(1, quantidadeDigitos(questao.dividendoAbaixado));

  estado.divisaoMedia = {
    etapa: 1,
    fase: 'quociente',
    emprestimos: { 1: new Set(), 2: new Set() },
    produto: { 1: null, 2: null },
    status: { 1: 'neutro', 2: 'neutro' },
    abaixado: null,
  };

  el.conta.innerHTML = '';

  const divisao = document.createElement('div');
  divisao.className = 'divisao divisao-longa';

  const dividendo = criarOperandoDivisao(
    questao.numeroA,
    'dividendo',
    ROTULOS_DIVISAO.dividendo,
    'divisao-rotulo-dividendo',
  );

  const chave = document.createElement('div');
  chave.className = 'divisao-chave';
  chave.setAttribute('aria-hidden', 'true');

  const divisor = criarOperandoDivisao(
    questao.numeroB,
    'divisor',
    ROTULOS_DIVISAO.divisor,
    'divisao-rotulo-divisor',
  );

  const parcialPrimeiraEtapa = criarDividendoParcialDivisao(
    questao.dividendoParcial,
    1,
    estado,
    el,
  );

  const sinalParcial = document.createElement('span');
  sinalParcial.className = 'divisao-sinal';
  sinalParcial.textContent = '−';
  sinalParcial.setAttribute('aria-hidden', 'true');

  const campoSubtracaoParcial = criarCampoProdutoDivisao(
    'divisao-subtracao-parcial',
    'Produto da primeira etapa',
    digitosProduto,
  );

  const linhaSubtracaoParcial = document.createElement('div');
  linhaSubtracaoParcial.className = 'divisao-subtracao divisao-subtracao-etapa-1';
  linhaSubtracaoParcial.append(sinalParcial, campoSubtracaoParcial);

  const campoQuocienteParcial = criarCampoDivisao(
    'divisao-quociente divisao-quociente-parcial',
    'Dezena do quociente',
    1,
  );
  configurarQuocienteDivisaoMedia(campoQuocienteParcial, 1, estado, el);

  const campoRestoParcial = criarCampoDivisao(
    'divisao-resto-input divisao-resto-parcial-input',
    'Resultado da primeira subtração',
    digitosRestoParcial,
  );
  configurarResultadoDivisaoMedia(campoRestoParcial, 1, estado, el);
  bloquearCampoDivisao(campoRestoParcial);

  const seta = document.createElement('span');
  seta.className = 'divisao-abaixado-seta';
  seta.textContent = '↓';
  seta.setAttribute('aria-hidden', 'true');
  seta.hidden = true;

  const linhaRestoParcial = document.createElement('div');
  linhaRestoParcial.className = 'divisao-linha-resto divisao-linha-resto-parcial';
  linhaRestoParcial.append(campoRestoParcial, seta);

  const abaixado = document.createElement('div');
  abaixado.className = 'divisao-abaixado';
  abaixado.hidden = true;
  const parcialSegundaEtapa = criarDividendoParcialDivisao(0, 2, estado, el);
  abaixado.appendChild(parcialSegundaEtapa);

  const campoQuocienteFinal = criarCampoDivisao(
    'divisao-quociente-final',
    'Unidade do quociente',
    1,
  );
  configurarQuocienteDivisaoMedia(campoQuocienteFinal, 2, estado, el);
  campoQuocienteFinal.hidden = true;

  const camposQuociente = document.createElement('div');
  camposQuociente.className = 'divisao-quocientes-campos';
  camposQuociente.append(campoQuocienteParcial, campoQuocienteFinal);
  const areaQuociente = document.createElement('div');
  areaQuociente.className = 'divisao-quocientes';
  areaQuociente.append(
    camposQuociente,
    criarRotuloDivisao(ROTULOS_DIVISAO.quociente, 'divisao-rotulo-quociente'),
  );

  const sinalFinal = document.createElement('span');
  sinalFinal.className = 'divisao-sinal';
  sinalFinal.textContent = '−';
  sinalFinal.setAttribute('aria-hidden', 'true');

  const campoSubtracaoFinal = criarCampoProdutoDivisao(
    'divisao-subtracao-final',
    'Produto da segunda etapa',
    digitosProduto,
  );

  const linhaSubtracaoFinal = document.createElement('div');
  linhaSubtracaoFinal.className = 'divisao-subtracao divisao-subtracao-etapa-2';
  linhaSubtracaoFinal.append(sinalFinal, campoSubtracaoFinal);
  linhaSubtracaoFinal.hidden = true;

  const campoResto = criarCampoDivisao(
    'divisao-resto-input divisao-resto-final-input',
    'Resto final',
    digitosRestoFinal,
  );
  configurarResultadoDivisaoMedia(campoResto, 2, estado, el);
  bloquearCampoDivisao(campoResto);

  const linhaRestoFinal = document.createElement('div');
  linhaRestoFinal.className = 'divisao-linha-resto divisao-linha-resto-final';
  linhaRestoFinal.append(
    campoResto,
    criarRotuloDivisao(ROTULOS_DIVISAO.resto, 'divisao-rotulo-resto'),
  );
  linhaRestoFinal.hidden = true;

  divisao.append(
    dividendo,
    chave,
    divisor,
    parcialPrimeiraEtapa,
    linhaSubtracaoParcial,
    areaQuociente,
    linhaRestoParcial,
    abaixado,
    linhaSubtracaoFinal,
    linhaRestoFinal,
  );
  el.conta.appendChild(divisao);
  el.conta.appendChild(criarApoioDivisao(estado, el));
  atualizarEmprestimosDivisao(estado, el, 1);
  atualizarGuiaDivisaoMedia(estado, el);
  renderApoioDivisao(estado, el);
}

function campoQuocienteDivisaoDificil(el, etapa) {
  return el.conta.querySelector(seletorQuocienteDivisaoDificil(etapa));
}

function campoProdutoDivisaoDificil(el, etapa) {
  return el.conta.querySelector(seletorProdutoDivisaoDificil(etapa));
}

function campoResultadoDivisaoDificil(el, etapa) {
  return el.conta.querySelector(seletorRestoDivisaoDificil(etapa));
}

function alvoEtapaDivisaoDificil(estado, etapa) {
  const dados = estado.divisaoDificil;
  const estagio = dados && Array.isArray(dados.etapas)
    ? dados.etapas[etapa - 1]
    : null;
  return estagio ? Number(estagio.dividendoParcial) || 0 : 0;
}

function definirVisibilidadeEtapaDivisaoDificil(estado, el, etapa, visivel) {
  if (!estado.divisaoDificil) {
    return;
  }
  const seletorEtapa = '[data-etapa="' + etapa + '"]';
  [
    '.divisao-linha-parcial-etapa-' + etapa,
    '.divisao-subtracao-etapa-' + etapa,
    '.divisao-linha-resto-etapa-' + etapa,
  ].forEach((seletor) => {
    const elemento = el.conta.querySelector(seletor);
    if (elemento) {
      elemento.hidden = !visivel;
    }
  });
  el.conta.querySelectorAll('.divisao-quociente' + seletorEtapa).forEach((campo) => {
    campo.hidden = !visivel;
  });
}

function recolherEtapasDivisaoDificil(estado, el, etapaAtual) {
  const dados = estado.divisaoDificil;
  if (!dados) {
    return;
  }
  for (let etapa = etapaAtual + 1; etapa <= dados.etapas.length; etapa += 1) {
    dados.produto[etapa] = null;
    dados.status[etapa] = 'neutro';
    dados.emprestimos[etapa].clear();
    definirVisibilidadeEtapaDivisaoDificil(estado, el, etapa, false);
  }
  dados.etapa = etapaAtual;
  dados.fase = dados.status[etapaAtual] === 'valido' ? 'subtracao' : 'quociente';
}

function ajustarQuocienteDivisaoDificil(estado, el, passo) {
  const dados = estado.divisaoDificil;
  if (!dados) {
    return;
  }
  const campo = campoQuocienteDivisaoDificil(el, dados.etapa);
  if (!campo || campo.hidden) {
    return;
  }
  const atual = normalizarDigitoQuociente(campo.value) ?? 0;
  campo.value = String(ajustarMultiplicador(atual, passo));
  atualizarQuocienteDivisaoDificil(estado, el, dados.etapa, campo.value);
}

function configurarQuocienteDivisaoDificil(campo, etapa, estado, el) {
  const nomes = nomesCamposEtapaDivisao(etapa, estado.divisaoDificil.etapas.length);
  campo.dataset.campo = nomes.quociente;
  campo.dataset.tipo = 'quociente';
  campo.dataset.etapa = String(etapa);
  campo.addEventListener('input', () => {
    campo.value = campo.value.replace(/\D/g, '').slice(-1);
    atualizarQuocienteDivisaoDificil(estado, el, etapa, campo.value);
  });
  campo.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowUp' || evento.key === 'ArrowDown') {
      evento.preventDefault();
      campo.value = String(ajustarMultiplicador(
        normalizarDigitoQuociente(campo.value) ?? 0,
        evento.key === 'ArrowUp' ? 1 : -1,
      ));
      atualizarQuocienteDivisaoDificil(estado, el, etapa, campo.value);
      return;
    }
    if (evento.key === 'Enter') {
      evento.preventDefault();
      const resultado = campoResultadoDivisaoDificil(el, etapa);
      if (resultado && !resultado.disabled) {
        resultado.focus();
      }
    }
  });
}

function atualizarQuocienteDivisaoDificil(estado, el, etapa, valor) {
  const dados = estado.divisaoDificil;
  if (!dados || !estado.questao) {
    return;
  }
  if (dados.etapa !== etapa) {
    recolherEtapasDivisaoDificil(estado, el, etapa);
  }

  const alvo = alvoEtapaDivisaoDificil(estado, etapa);
  const avaliacao = avaliarEtapaDivisaoMedia(estado.questao.numeroB, valor, alvo);
  const campoQuociente = campoQuocienteDivisaoDificil(el, etapa);
  const campoProduto = campoProdutoDivisaoDificil(el, etapa);
  const campoResultado = campoResultadoDivisaoDificil(el, etapa);
  const mudouProduto = dados.produto[etapa] !== avaliacao.produto;

  dados.produto[etapa] = avaliacao.produto;
  dados.status[etapa] = avaliacao.status;

  if (mudouProduto) {
    dados.emprestimos[etapa].clear();
    bloquearCampoDivisao(campoResultado);
    atualizarEmprestimosDivisao(estado, el, etapa, 'divisaoDificil');
  }

  if (campoProduto) {
    campoProduto.value = avaliacao.produto === null ? '' : String(avaliacao.produto);
    aplicarCorDivisao(campoProduto, avaliacao.status);
  }
  if (campoQuociente) {
    aplicarCorDivisao(campoQuociente, avaliacao.status);
  }

  if (avaliacao.status === 'valido') {
    liberarCampoDivisao(campoResultado);
    dados.fase = 'subtracao';
  } else {
    bloquearCampoDivisao(campoResultado);
    dados.fase = 'quociente';
  }

  atualizarGuiaDivisaoDificil(estado, el);
  renderApoioDivisaoDificil(estado, el);
}

function configurarResultadoDivisaoDificil(campo, etapa, estado, el) {
  const nomes = nomesCamposEtapaDivisao(etapa, estado.divisaoDificil.etapas.length);
  campo.dataset.campo = nomes.resto;
  campo.dataset.tipo = 'resto';
  campo.dataset.etapa = String(etapa);
  campo.dataset.valorAnterior = '';
  campo.addEventListener('input', (evento) => {
    const valor = normalizarEntradaResultadoDivisao(
      campo.dataset.valorAnterior ?? '',
      campo.value,
      evento.data,
      evento.inputType,
      Number(campo.maxLength),
    );
    campo.value = valor;
    campo.dataset.valorAnterior = valor;
    campo.setSelectionRange(campo.value.length, campo.value.length);
    atualizarResultadoDivisaoDificil(estado, el, etapa, campo);
  });
  campo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      if (!campo.disabled) {
        el.btnValidar.click();
      }
    }
  });
}

function atualizarResultadoDivisaoDificil(estado, el, etapa, campo) {
  const dados = estado.divisaoDificil;
  if (!dados) {
    return;
  }
  if (dados.etapa !== etapa) {
    recolherEtapasDivisaoDificil(estado, el, etapa);
  }

  const alvo = alvoEtapaDivisaoDificil(estado, etapa);
  const produto = dados.produto[etapa];
  if (produto === null || dados.status[etapa] !== 'valido') {
    bloquearCampoDivisao(campo);
    atualizarGuiaDivisaoDificil(estado, el);
    return;
  }

  const preenchido = String(campo.value).trim() !== '';
  const correto = subtracaoDivisaoConfere(campo.value, alvo, produto);
  aplicarCorDivisao(campo, preenchido ? (correto ? 'correto' : 'incorreto') : 'neutro');

  if (correto) {
    if (etapa < dados.etapas.length) {
      avancarEtapaDivisaoDificil(estado, el, etapa);
      return;
    }
    dados.fase = 'concluido';
  } else {
    dados.fase = 'resto';
  }

  atualizarGuiaDivisaoDificil(estado, el);
  renderApoioDivisaoDificil(estado, el);
}

function avancarEtapaDivisaoDificil(estado, el, etapaAtual) {
  const dados = estado.divisaoDificil;
  const proxima = etapaAtual + 1;
  if (!dados || proxima > dados.etapas.length) {
    return;
  }

  dados.etapa = proxima;
  dados.fase = 'quociente';
  dados.produto[proxima] = null;
  dados.status[proxima] = 'neutro';
  dados.emprestimos[proxima].clear();

  definirVisibilidadeEtapaDivisaoDificil(estado, el, proxima, true);

  const campoQuociente = campoQuocienteDivisaoDificil(el, proxima);
  if (campoQuociente) {
    campoQuociente.disabled = false;
    campoQuociente.value = '';
    limparCorDivisao(campoQuociente);
  }
  const campoProduto = campoProdutoDivisaoDificil(el, proxima);
  if (campoProduto) {
    campoProduto.value = '';
    limparCorDivisao(campoProduto);
  }
  const campoResto = campoResultadoDivisaoDificil(el, proxima);
  if (campoResto) {
    bloquearCampoDivisao(campoResto);
  }

  atualizarEmprestimosDivisao(estado, el, proxima, 'divisaoDificil');
  atualizarGuiaDivisaoDificil(estado, el);
  renderApoioDivisaoDificil(estado, el);
  focarCampoDivisao(el, nomesCamposEtapaDivisao(proxima, dados.etapas.length).quociente);
}

function campoAtivoGuiaDivisaoDificil(estado, el) {
  const dados = estado.divisaoDificil;
  if (!dados || dados.fase === 'concluido') {
    return null;
  }
  return dados.fase === 'quociente'
    ? campoQuocienteDivisaoDificil(el, dados.etapa)
    : campoResultadoDivisaoDificil(el, dados.etapa);
}

function textoGuiaDivisaoDificil(estado) {
  const dados = estado.divisaoDificil;
  if (!dados) {
    return '';
  }
  const total = dados.etapas.length;
  if (dados.fase === 'concluido') {
    return 'Muito bem! Confira sua resposta quando estiver pronto.';
  }
  if (dados.fase === 'quociente') {
    return 'Etapa ' + dados.etapa + ' de ' + total
      + ': ajuste o dígito do quociente até o produto caber no dividendo parcial.';
  }
  return 'Etapa ' + dados.etapa + ' de ' + total
    + ': subtraia o produto do dividendo parcial e escreva o resto.';
}

function atualizarGuiaDivisaoDificil(estado, el) {
  const dados = estado.divisaoDificil;
  if (!dados) {
    return;
  }
  el.conta.querySelectorAll('.divisao-input').forEach((campo) => {
    campo.classList.remove('campo-guia');
  });
  const ativo = campoAtivoGuiaDivisaoDificil(estado, el);
  if (ativo && !ativo.hidden && !ativo.disabled) {
    ativo.classList.add('campo-guia');
  }

  el.conta.querySelectorAll('.dividendo-parcial[data-etapa]').forEach((container) => {
    const etapa = Number(container.dataset.etapa);
    const ativa = etapa === dados.etapa && dados.status[etapa] === 'valido';
    container.classList.toggle('ativa', ativa);
    container.querySelectorAll('button.celula-digito').forEach((celula) => {
      celula.disabled = !ativa;
    });
  });

  const instrucao = el.conta.querySelector('.apoio-instrucao');
  if (instrucao) {
    instrucao.textContent = textoGuiaDivisaoDificil(estado);
  }
}

function criarApoioDivisaoDificil(estado, el) {
  return criarApoioDivisao(estado, el, (passo) => (
    ajustarQuocienteDivisaoDificil(estado, el, passo)
  ));
}

function renderApoioDivisaoDificil(estado, el) {
  if (!estado.questao || !estado.divisaoDificil) {
    return;
  }
  const painel = el.conta.querySelector('.apoio-divisao');
  if (!painel) {
    return;
  }

  const etapa = estado.divisaoDificil.etapa;
  const campoQuociente = campoQuocienteDivisaoDificil(el, etapa);
  const alvo = alvoEtapaDivisaoDificil(estado, etapa);
  const avaliacao = descreverApoioDivisao(
    estado.questao.numeroB,
    campoQuociente ? campoQuociente.value : '',
    alvo,
    etapa,
  );
  const calculo = painel.querySelector('.apoio-calculo');
  const expressao = painel.querySelector('.apoio-expressao');

  painel.querySelector('.apoio-divisor-valor').textContent = String(estado.questao.numeroB);
  if (expressao) {
    expressao.textContent = avaliacao.expressao;
  }
  if (calculo) {
    calculo.classList.toggle('excedeu', avaliacao.excedeu);
    calculo.classList.toggle('correto', avaliacao.correto);
  }
  const instrucao = painel.querySelector('.apoio-instrucao');
  if (instrucao) {
    instrucao.textContent = textoGuiaDivisaoDificil(estado);
  }
}

function renderDivisaoDificil(estado, el) {
  const questao = estado.questao;
  const modelo = montarModeloDivisaoDificil(questao);
  const totalEtapas = Math.max(2, modelo.etapas.length);
  const digitosProduto = Math.max(1, quantidadeDigitos(questao.numeroB * 9));

  estado.divisaoDificil = {
    ...modelo,
    etapa: 1,
    fase: 'quociente',
    emprestimos: {},
    produto: {},
    status: {},
  };
  modelo.etapas.forEach((etapa) => {
    estado.divisaoDificil.emprestimos[etapa.indice] = new Set();
    estado.divisaoDificil.produto[etapa.indice] = null;
    estado.divisaoDificil.status[etapa.indice] = 'neutro';
  });

  el.conta.innerHTML = '';

  const divisao = document.createElement('div');
  divisao.className = 'divisao divisao-longa divisao-dificil divisao-dinamica';
  divisao.style.setProperty('--total-etapas-divisao', String(totalEtapas));

  const dividendo = criarOperandoDivisao(
    questao.numeroA,
    'dividendo',
    ROTULOS_DIVISAO.dividendo,
    'divisao-rotulo-dividendo',
  );
  dividendo.style.gridRow = '1';
  dividendo.style.gridColumn = '1';

  const chave = document.createElement('div');
  chave.className = 'divisao-chave';
  chave.setAttribute('aria-hidden', 'true');
  chave.style.gridRow = '1 / span ' + (totalEtapas * 3 + 2);
  chave.style.gridColumn = '2';

  const divisor = criarOperandoDivisao(
    questao.numeroB,
    'divisor',
    ROTULOS_DIVISAO.divisor,
    'divisao-rotulo-divisor',
  );
  divisor.style.gridRow = '1';
  divisor.style.gridColumn = '3';

  const camposQuociente = document.createElement('div');
  camposQuociente.className = 'divisao-quocientes-campos';
  const camposQuocientePorEtapa = [];

  modelo.etapas.forEach((etapa) => {
    const campo = criarCampoDivisao(
      'divisao-quociente divisao-quociente-dificil',
      'Dígito ' + etapa.indice + ' do quociente',
      1,
    );
    configurarQuocienteDivisaoDificil(campo, etapa.indice, estado, el);
    campo.hidden = etapa.indice > 1;
    camposQuociente.appendChild(campo);
    camposQuocientePorEtapa.push(campo);
  });

  const areaQuociente = document.createElement('div');
  areaQuociente.className = 'divisao-quocientes';
  areaQuociente.style.gridRow = '2';
  areaQuociente.style.gridColumn = '3';
  areaQuociente.append(
    camposQuociente,
    criarRotuloDivisao(ROTULOS_DIVISAO.quociente, 'divisao-rotulo-quociente'),
  );

  divisao.append(dividendo, chave, divisor, areaQuociente);

  modelo.etapas.forEach((etapa) => {
    const linhaBase = 3 + (etapa.indice - 1) * 3;
    const oculta = etapa.indice > 1;

    const parcial = criarDividendoParcialDivisao(
      etapa.dividendoParcial,
      etapa.indice,
      estado,
      el,
      'divisaoDificil',
    );
    const linhaParcial = document.createElement('div');
    linhaParcial.className = 'divisao-linha-parcial divisao-linha-parcial-etapa-'
      + etapa.indice;
    linhaParcial.style.gridRow = String(linhaBase);
    linhaParcial.style.gridColumn = '1';
    if (etapa.indice > 1) {
      linhaParcial.appendChild(criarDesceDivisaoDificil(etapa));
    }
    linhaParcial.appendChild(parcial);
    linhaParcial.hidden = oculta;

    const sinal = document.createElement('span');
    sinal.className = 'divisao-sinal';
    sinal.textContent = '−';
    sinal.setAttribute('aria-hidden', 'true');

    const campoProduto = criarCampoProdutoDivisao(
      'divisao-subtracao-etapa-' + etapa.indice,
      'Produto da etapa ' + etapa.indice,
      digitosProduto,
    );
    campoProduto.dataset.campo = nomesCamposEtapaDivisao(
      etapa.indice,
      modelo.etapas.length,
    ).subtracao;
    campoProduto.dataset.tipo = 'subtracao';
    campoProduto.dataset.etapa = String(etapa.indice);

    const linhaSubtracao = document.createElement('div');
    linhaSubtracao.className = 'divisao-subtracao divisao-subtracao-etapa-'
      + etapa.indice;
    linhaSubtracao.style.gridRow = String(linhaBase + 1);
    linhaSubtracao.style.gridColumn = '1';
    linhaSubtracao.append(sinal, campoProduto);
    linhaSubtracao.hidden = oculta;

    const campoResto = criarCampoDivisao(
      'divisao-resto-input divisao-resto-dificil',
      'Resto da etapa ' + etapa.indice,
      Math.max(1, quantidadeDigitos(etapa.dividendoParcial)),
    );
    configurarResultadoDivisaoDificil(campoResto, etapa.indice, estado, el);
    bloquearCampoDivisao(campoResto);

    const linhaResto = document.createElement('div');
    linhaResto.className = 'divisao-linha-resto divisao-linha-resto-etapa-'
      + etapa.indice;
    linhaResto.style.gridRow = String(linhaBase + 2);
    linhaResto.style.gridColumn = '1';
    linhaResto.style.justifySelf = 'end';
    linhaResto.append(campoResto);
    if (etapa.indice === modelo.etapas.length) {
      linhaResto.classList.add('divisao-linha-resto-final');
      linhaResto.append(
        criarRotuloDivisao(ROTULOS_DIVISAO.resto, 'divisao-rotulo-resto'),
      );
    }
    linhaResto.hidden = oculta;

    divisao.append(linhaParcial, linhaSubtracao, linhaResto);
  });

  el.conta.appendChild(divisao);
  el.conta.appendChild(criarApoioDivisaoDificil(estado, el));
  atualizarEmprestimosDivisao(estado, el, 1, 'divisaoDificil');
  atualizarGuiaDivisaoDificil(estado, el);
  renderApoioDivisaoDificil(estado, el);
}

function criarDesceDivisaoDificil(etapa) {
  const digito = digitoAbaixadoDivisaoDificil(etapa);
  const indicador = document.createElement('span');
  indicador.className = 'divisao-desce';
  indicador.dataset.etapa = String(etapa.indice);
  indicador.setAttribute('role', 'img');
  indicador.setAttribute(
    'aria-label',
    'Desça o dígito ' + digito + ' do dividendo para a etapa ' + etapa.indice,
  );

  const seta = document.createElement('span');
  seta.className = 'divisao-desce-seta';
  seta.textContent = '↓';
  seta.setAttribute('aria-hidden', 'true');

  const valor = document.createElement('span');
  valor.className = 'divisao-desce-digito';
  valor.textContent = String(digito);
  valor.setAttribute('aria-hidden', 'true');

  indicador.append(seta, valor);
  return indicador;
}

function criarCampoProdutoDivisao(classe, rotulo, digitos) {
  const campo = criarCampoDivisao(
    'divisao-subtracao-input ' + classe + ' divisao-produto',
    rotulo,
    digitos,
  );
  campo.readOnly = true;
  campo.tabIndex = -1;
  campo.setAttribute('aria-live', 'polite');
  return campo;
}

function criarDividendoParcialDivisao(
  valor,
  etapa,
  estado,
  el,
  chaveEstado = 'divisaoMedia',
) {
  const container = document.createElement('div');
  container.className = 'dividendo-parcial divisao-parcial-etapa-' + etapa;
  container.dataset.etapa = String(etapa);
  container.dataset.valor = String(valor);

  const digitos = digitosDe(valor);
  for (let coluna = digitos.length - 1; coluna >= 0; coluna -= 1) {
    container.appendChild(
      criarCelulaDividendoDivisao(coluna, digitos[coluna], etapa, estado, el, chaveEstado),
    );
  }
  return container;
}

function criarCelulaDividendoDivisao(coluna, digito, etapa, estado, el, chaveEstado = 'divisaoMedia') {
  const clicavel = coluna > 0;
  const celula = clicavel
    ? document.createElement('button')
    : document.createElement('div');
  if (clicavel) {
    celula.type = 'button';
  }
  celula.className = 'celula-digito celula-dividendo'
    + (clicavel ? ' clicavel' : '');
  celula.dataset.coluna = String(coluna);
  celula.dataset.etapa = String(etapa);

  const conteudo = document.createElement('span');
  conteudo.className = 'digito';

  const umEmprestado = document.createElement('span');
  umEmprestado.className = 'um-emprestado';
  umEmprestado.textContent = '1';
  umEmprestado.setAttribute('aria-hidden', 'true');
  umEmprestado.hidden = true;

  const valorDoDigito = document.createElement('span');
  valorDoDigito.className = 'digito-valor';
  valorDoDigito.textContent = String(digito);

  conteudo.append(umEmprestado, valorDoDigito);
  celula.appendChild(conteudo);

  const risco = document.createElement('span');
  risco.className = 'risco';
  risco.setAttribute('aria-hidden', 'true');
  risco.hidden = true;
  celula.appendChild(risco);

  const valorEmprestado = document.createElement('span');
  valorEmprestado.className = 'valor-emprestado';
  valorEmprestado.setAttribute('aria-hidden', 'true');
  valorEmprestado.hidden = true;
  celula.appendChild(valorEmprestado);

  if (clicavel) {
    celula.disabled = true;
    celula.setAttribute('aria-pressed', 'false');
    celula.addEventListener('click', () => {
      const conjunto = estado[chaveEstado]?.emprestimos?.[etapa];
      if (!conjunto) {
        return;
      }
      if (conjunto.has(coluna)) {
        conjunto.delete(coluna);
      } else {
        conjunto.add(coluna);
      }
      atualizarEmprestimosDivisao(estado, el, etapa, chaveEstado);
    });
  }

  return celula;
}

function atualizarEmprestimosDivisao(
  estado,
  el,
  etapa,
  chaveEstado = 'divisaoMedia',
) {
  const container = el.conta.querySelector(
    '.dividendo-parcial[data-etapa="' + etapa + '"]',
  );
  const dados = estado[chaveEstado];
  if (!container || !dados) {
    return;
  }
  const digitos = digitosDe(Number(container.dataset.valor) || 0);
  const conjunto = dados.emprestimos[etapa];

  container.querySelectorAll('.celula-digito[data-coluna]').forEach((celula) => {
    const indice = Number(celula.dataset.coluna);
    const digitoBase = digitos[indice] ?? 0;
    const empresta = conjunto.has(indice);
    const recebe = conjunto.has(indice + 1);
    const novoValor = Math.max(0, digitoBase + (recebe ? 10 : 0) - 1);

    celula.classList.toggle('empresta', empresta);
    celula.classList.toggle('recebe', recebe);

    const risco = celula.querySelector('.risco');
    if (risco) {
      risco.hidden = !empresta;
    }

    const valorEmprestado = celula.querySelector('.valor-emprestado');
    if (valorEmprestado) {
      valorEmprestado.hidden = !empresta;
      valorEmprestado.textContent = empresta ? String(novoValor) : '';
    }

    const umEmprestado = celula.querySelector('.um-emprestado');
    if (umEmprestado) {
      umEmprestado.hidden = !(recebe && !empresta);
    }

    if (celula.tagName === 'BUTTON') {
      const destino = ROTULOS_COLUNA[indice - 1] ?? 'unidades';
      const rotulo = 'Emprestar para a coluna das ' + destino
        + (empresta ? ' (emprestando 1)' : '');
      celula.setAttribute('aria-label', rotulo);
      celula.setAttribute('aria-pressed', String(empresta));
    }
  });
}

function alvoEtapaDivisaoMedia(estado, etapa) {
  if (etapa === 2) {
    return Number(estado.divisaoMedia?.abaixado ?? estado.questao.dividendoAbaixado) || 0;
  }
  return Number(estado.questao.dividendoParcial) || 0;
}

function campoQuocienteDivisaoMedia(el, etapa) {
  const seletor = etapa === 2
    ? SELETORES_CAMPOS_DIVISAO.quocienteFinal
    : SELETORES_CAMPOS_DIVISAO.quocienteParcial;
  return el.conta.querySelector(seletor);
}

function campoProdutoDivisaoMedia(el, etapa) {
  const seletor = etapa === 2
    ? SELETORES_CAMPOS_DIVISAO.subtracaoFinal
    : SELETORES_CAMPOS_DIVISAO.subtracaoParcial;
  return el.conta.querySelector(seletor);
}

function campoResultadoDivisaoMedia(el, etapa) {
  const seletor = etapa === 2
    ? SELETORES_CAMPOS_DIVISAO.restoFinal
    : SELETORES_CAMPOS_DIVISAO.restoParcial;
  return el.conta.querySelector(seletor);
}

function aplicarCorDivisao(campo, status) {
  if (!campo) {
    return;
  }
  campo.classList.toggle('correto', status === 'valido' || status === 'correto');
  campo.classList.toggle('incorreto', status === 'invalido' || status === 'incorreto');
}

function limparCorDivisao(campo) {
  if (!campo) {
    return;
  }
  campo.classList.remove('correto', 'incorreto');
}

function bloquearCampoDivisao(campo) {
  campo.disabled = true;
  campo.value = '';
  campo.dataset.valorAnterior = '';
  campo.classList.add('campo-bloqueado');
  limparCorDivisao(campo);
}

function liberarCampoDivisao(campo) {
  campo.disabled = false;
  campo.classList.remove('campo-bloqueado');
}

function configurarQuocienteDivisaoMedia(campo, etapa, estado, el) {
  campo.dataset.campo = etapa === 2 ? 'quocienteFinal' : 'quocienteParcial';
  campo.addEventListener('input', () => {
    campo.value = campo.value.replace(/\D/g, '').slice(-1);
    atualizarQuocienteDivisaoMedia(estado, el, etapa, campo.value);
  });
  campo.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowUp' || evento.key === 'ArrowDown') {
      evento.preventDefault();
      ajustarQuocienteDivisaoMedia(
        estado,
        el,
        evento.key === 'ArrowUp' ? 1 : -1,
        etapa,
      );
      return;
    }
    if (evento.key === 'Enter') {
      evento.preventDefault();
      const resultado = campoResultadoDivisaoMedia(el, estado.divisaoMedia?.etapa ?? etapa);
      if (resultado && !resultado.disabled) {
        resultado.focus();
      }
    }
  });
}

function configurarResultadoDivisaoMedia(campo, etapa, estado, el) {
  campo.dataset.campo = etapa === 2 ? 'restoFinal' : 'restoParcial';
  campo.dataset.valorAnterior = '';
  campo.addEventListener('input', (evento) => {
    const valor = normalizarEntradaResultadoDivisao(
      campo.dataset.valorAnterior ?? '',
      campo.value,
      evento.data,
      evento.inputType,
      Number(campo.maxLength),
    );
    campo.value = valor;
    campo.dataset.valorAnterior = valor;
    campo.setSelectionRange(campo.value.length, campo.value.length);
    atualizarResultadoDivisaoMedia(estado, el, etapa, campo);
  });
  campo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      if (!campo.disabled) {
        el.btnValidar.click();
      }
    }
  });
}

function ajustarQuocienteDivisaoMedia(estado, el, passo, etapaAtiva) {
  if (!estado.divisaoMedia) {
    return;
  }
  const etapa = etapaAtiva ?? (estado.divisaoMedia.etapa === 2 ? 2 : 1);
  const campo = campoQuocienteDivisaoMedia(el, etapa);
  if (!campo || campo.hidden) {
    return;
  }
  const atual = normalizarDigitoQuociente(campo.value) ?? 0;
  campo.value = String(ajustarMultiplicador(atual, passo));
  atualizarQuocienteDivisaoMedia(estado, el, etapa, campo.value);
}

function atualizarQuocienteDivisaoMedia(estado, el, etapa, valor) {
  if (!estado.divisaoMedia || !estado.questao) {
    return;
  }
  const dados = estado.divisaoMedia;
  const alvo = alvoEtapaDivisaoMedia(estado, etapa);
  const avaliacao = avaliarEtapaDivisaoMedia(estado.questao.numeroB, valor, alvo);
  const campoQuociente = campoQuocienteDivisaoMedia(el, etapa);
  const campoProduto = campoProdutoDivisaoMedia(el, etapa);
  const campoResultado = campoResultadoDivisaoMedia(el, etapa);
  const mudouProduto = dados.produto[etapa] !== avaliacao.produto;

  dados.produto[etapa] = avaliacao.produto;
  dados.status[etapa] = avaliacao.status;

  if (mudouProduto) {
    dados.emprestimos[etapa].clear();
    if (etapa === 1) {
      bloquearCampoDivisao(campoResultado);
      if (dados.etapa === 2) {
        recolherUnidadeDivisaoMedia(estado, el);
      }
    } else {
      bloquearCampoDivisao(campoResultado);
    }
    atualizarEmprestimosDivisao(estado, el, etapa);
  }

  if (campoProduto) {
    campoProduto.value = avaliacao.produto === null ? '' : String(avaliacao.produto);
    aplicarCorDivisao(campoProduto, avaliacao.status);
  }
  if (campoQuociente) {
    aplicarCorDivisao(campoQuociente, avaliacao.status);
  }

  if (avaliacao.status === 'valido') {
    liberarCampoDivisao(campoResultado);
    dados.fase = etapa === 2 ? 'resto' : 'subtracao';
  } else {
    bloquearCampoDivisao(campoResultado);
    dados.fase = 'quociente';
  }

  atualizarGuiaDivisaoMedia(estado, el);
  renderApoioDivisao(estado, el);
}

function atualizarResultadoDivisaoMedia(estado, el, etapa, campo) {
  if (!estado.divisaoMedia) {
    return;
  }
  const dados = estado.divisaoMedia;
  if (etapa === 1 && dados.etapa === 2) {
    recolherUnidadeDivisaoMedia(estado, el);
  }

  const alvo = alvoEtapaDivisaoMedia(estado, etapa);
  const produto = dados.produto[etapa];
  if (produto === null || dados.status[etapa] !== 'valido') {
    bloquearCampoDivisao(campo);
    atualizarGuiaDivisaoMedia(estado, el);
    return;
  }

  const preenchido = String(campo.value).trim() !== '';
  const correto = subtracaoDivisaoConfere(campo.value, alvo, produto);
  aplicarCorDivisao(campo, preenchido ? (correto ? 'correto' : 'incorreto') : 'neutro');

  if (correto) {
    if (etapa === 1) {
      avancarParaUnidadeDivisaoMedia(estado, el, Number(campo.value));
      return;
    }
    dados.fase = 'concluido';
  } else if (etapa === 2) {
    dados.fase = 'resto';
  }

  atualizarGuiaDivisaoMedia(estado, el);
  renderApoioDivisao(estado, el);
}

function avancarParaUnidadeDivisaoMedia(estado, el, restoParcial) {
  const dados = estado.divisaoMedia;
  const unidadeDividendo = Math.abs(Math.trunc(Number(estado.questao.numeroA) || 0)) % 10;
  const abaixado = proximoNumeroAbaixado(restoParcial, unidadeDividendo);

  dados.etapa = 2;
  dados.fase = 'quociente';
  dados.abaixado = abaixado;
  dados.produto[2] = null;
  dados.status[2] = 'neutro';
  dados.emprestimos[2].clear();

  montarDividendoAbaixadoDivisaoMedia(estado, el, abaixado);
  const containerAbaixado = el.conta.querySelector('.divisao-abaixado');
  if (containerAbaixado) {
    containerAbaixado.hidden = false;
    containerAbaixado.setAttribute(
      'aria-label',
      'Número formado após descer o próximo dígito: ' + abaixado,
    );
  }
  const setaAbaixado = el.conta.querySelector('.divisao-abaixado-seta');
  if (setaAbaixado) {
    setaAbaixado.hidden = false;
  }

  const campoQuocienteFinal = el.conta.querySelector(
    SELETORES_CAMPOS_DIVISAO.quocienteFinal,
  );
  if (campoQuocienteFinal) {
    campoQuocienteFinal.hidden = false;
    campoQuocienteFinal.disabled = false;
    campoQuocienteFinal.value = '';
    limparCorDivisao(campoQuocienteFinal);
  }

  const campoProdutoFinal = campoProdutoDivisaoMedia(el, 2);
  if (campoProdutoFinal) {
    campoProdutoFinal.value = '';
    limparCorDivisao(campoProdutoFinal);
  }

  const campoRestoFinal = campoResultadoDivisaoMedia(el, 2);
  if (campoRestoFinal) {
    bloquearCampoDivisao(campoRestoFinal);
    campoRestoFinal.hidden = false;
  }

  const linhaSubtracaoFinal = el.conta.querySelector('.divisao-subtracao-etapa-2');
  if (linhaSubtracaoFinal) {
    linhaSubtracaoFinal.hidden = false;
  }
  const linhaRestoFinal = el.conta.querySelector('.divisao-linha-resto-final');
  if (linhaRestoFinal) {
    linhaRestoFinal.hidden = false;
  }

  atualizarEmprestimosDivisao(estado, el, 2);
  atualizarGuiaDivisaoMedia(estado, el);
  renderApoioDivisao(estado, el);
  focarCampoDivisao(el, 'quocienteFinal');
}

function recolherUnidadeDivisaoMedia(estado, el) {
  const dados = estado.divisaoMedia;
  if (!dados) {
    return;
  }
  dados.etapa = 1;
  dados.fase = dados.status[1] === 'valido' ? 'subtracao' : 'quociente';
  dados.abaixado = null;
  dados.produto[2] = null;
  dados.status[2] = 'neutro';
  dados.emprestimos[2].clear();

  const containerAbaixado = el.conta.querySelector('.divisao-abaixado');
  if (containerAbaixado) {
    containerAbaixado.hidden = true;
    containerAbaixado.removeAttribute('aria-label');
  }
  const setaAbaixado = el.conta.querySelector('.divisao-abaixado-seta');
  if (setaAbaixado) {
    setaAbaixado.hidden = true;
  }

  const campoQuocienteFinal = el.conta.querySelector(
    SELETORES_CAMPOS_DIVISAO.quocienteFinal,
  );
  if (campoQuocienteFinal) {
    campoQuocienteFinal.value = '';
    campoQuocienteFinal.hidden = true;
    limparCorDivisao(campoQuocienteFinal);
  }

  const campoProdutoFinal = campoProdutoDivisaoMedia(el, 2);
  if (campoProdutoFinal) {
    campoProdutoFinal.value = '';
    limparCorDivisao(campoProdutoFinal);
  }

  const campoRestoFinal = campoResultadoDivisaoMedia(el, 2);
  if (campoRestoFinal) {
    bloquearCampoDivisao(campoRestoFinal);
    campoRestoFinal.hidden = true;
  }

  const linhaSubtracaoFinal = el.conta.querySelector('.divisao-subtracao-etapa-2');
  if (linhaSubtracaoFinal) {
    linhaSubtracaoFinal.hidden = true;
  }
  const linhaRestoFinal = el.conta.querySelector('.divisao-linha-resto-final');
  if (linhaRestoFinal) {
    linhaRestoFinal.hidden = true;
  }
}

function montarDividendoAbaixadoDivisaoMedia(estado, el, valor) {
  const anterior = el.conta.querySelector('.dividendo-parcial[data-etapa="2"]');
  if (!anterior) {
    return;
  }
  const novo = criarDividendoParcialDivisao(valor, 2, estado, el);
  anterior.replaceWith(novo);
}

function campoAtivoGuiaDivisaoMedia(estado, el) {
  const dados = estado.divisaoMedia;
  if (!dados || dados.fase === 'concluido') {
    return null;
  }
  if (dados.etapa === 2) {
    return dados.fase === 'resto'
      ? campoResultadoDivisaoMedia(el, 2)
      : campoQuocienteDivisaoMedia(el, 2);
  }
  return dados.fase === 'subtracao'
    ? campoResultadoDivisaoMedia(el, 1)
    : campoQuocienteDivisaoMedia(el, 1);
}

function textoGuiaDivisaoMedia(estado) {
  const dados = estado.divisaoMedia;
  if (!dados) {
    return '';
  }
  if (dados.fase === 'concluido') {
    return 'Muito bem! Confira sua resposta quando estiver pronto.';
  }
  if (dados.etapa === 2) {
    return dados.fase === 'resto'
      ? 'Etapa 4: faça a subtração final e escreva o resto.'
      : 'Etapa 3: ajuste a unidade do quociente até o produto caber no número abaixado.';
  }
  return dados.fase === 'subtracao'
    ? 'Etapa 2: subtraia o produto do dividendo parcial. Se precisar, toque no dígito de cima para pedir emprestado.'
    : 'Etapa 1: ajuste a dezena do quociente até o produto caber no dividendo parcial.';
}

function atualizarGuiaDivisaoMedia(estado, el) {
  if (!estado.divisaoMedia) {
    return;
  }
  el.conta.querySelectorAll('.divisao-input').forEach((campo) => {
    campo.classList.remove('campo-guia');
  });
  const ativo = campoAtivoGuiaDivisaoMedia(estado, el);
  if (ativo && !ativo.hidden && !ativo.disabled) {
    ativo.classList.add('campo-guia');
  }

  const instrucao = el.conta.querySelector('.apoio-instrucao');
  if (instrucao) {
    instrucao.textContent = textoGuiaDivisaoMedia(estado);
  }

  const dados = estado.divisaoMedia;
  el.conta.querySelectorAll('.dividendo-parcial[data-etapa]').forEach((container) => {
    const etapa = Number(container.dataset.etapa);
    const ativa = etapa === dados.etapa && dados.status[etapa] === 'valido';
    container.classList.toggle('ativa', ativa);
    container.querySelectorAll('button.celula-digito').forEach((celula) => {
      celula.disabled = !ativa;
    });
  });
}

function criarApoioDivisao(estado, el, ajustarQuociente) {
  const ajustar = typeof ajustarQuociente === 'function'
    ? ajustarQuociente
    : (passo) => ajustarQuocienteDivisaoMedia(estado, el, passo);
  const painel = document.createElement('aside');
  painel.className = 'apoio-divisao';
  painel.setAttribute('aria-label', 'Ajuste do quociente');

  const divisor = document.createElement('p');
  divisor.className = 'apoio-divisor';
  const rotuloDivisor = document.createElement('span');
  rotuloDivisor.className = 'apoio-divisor-rotulo';
  rotuloDivisor.textContent = 'Divisor';
  const valorDivisor = document.createElement('strong');
  valorDivisor.className = 'apoio-divisor-valor';
  valorDivisor.textContent = String(estado.questao.numeroB);
  divisor.append(rotuloDivisor, valorDivisor);

  const instrucao = document.createElement('p');
  instrucao.className = 'apoio-instrucao';
  instrucao.setAttribute('aria-live', 'polite');

  const calculo = document.createElement('div');
  calculo.className = 'apoio-calculo';
  const menos = document.createElement('button');
  menos.type = 'button';
  menos.className = 'apoio-menos';
  menos.textContent = '−';
  menos.setAttribute('aria-label', 'Diminuir dígito do quociente');
  menos.addEventListener('click', () => {
    ajustar(-1);
  });
  const expressao = document.createElement('span');
  expressao.className = 'apoio-expressao';
  expressao.setAttribute('aria-live', 'polite');
  const mais = document.createElement('button');
  mais.type = 'button';
  mais.className = 'apoio-mais';
  mais.textContent = '+';
  mais.setAttribute('aria-label', 'Aumentar dígito do quociente');
  mais.addEventListener('click', () => {
    ajustar(1);
  });
  calculo.append(menos, expressao, mais);

  painel.append(divisor, instrucao, calculo);
  return painel;
}

function renderApoioDivisao(estado, el) {
  if (!estado.questao || !estado.divisaoMedia) {
    return;
  }
  const painel = el.conta.querySelector('.apoio-divisao');
  if (!painel) {
    return;
  }

  const etapa = estado.divisaoMedia.etapa === 2 ? 2 : 1;
  const campoQuociente = campoQuocienteDivisaoMedia(el, etapa);
  const alvo = alvoEtapaDivisaoMedia(estado, etapa);
  const avaliacao = descreverApoioDivisao(
    estado.questao.numeroB,
    campoQuociente ? campoQuociente.value : '',
    alvo,
    etapa,
  );
  const calculo = painel.querySelector('.apoio-calculo');
  const expressao = painel.querySelector('.apoio-expressao');

  painel.querySelector('.apoio-divisor-valor').textContent = String(estado.questao.numeroB);
  if (expressao) {
    expressao.textContent = avaliacao.expressao;
  }
  if (calculo) {
    calculo.classList.toggle('excedeu', avaliacao.excedeu);
    calculo.classList.toggle('correto', avaliacao.correto);
  }
  const instrucao = painel.querySelector('.apoio-instrucao');
  if (instrucao) {
    instrucao.textContent = textoGuiaDivisaoMedia(estado);
  }
}

function atualizarEmprestimos(estado, el) {
  const questao = estado.questao;
  if (!questao) {
    return;
  }
  const digitosA = digitosDe(questao.numeroA);

  el.conta.querySelectorAll('.celula-digito[data-tipo="operandoA"][data-coluna]')
    .forEach((celula) => {
      const indice = Number(celula.dataset.coluna);
      const digitoBase = digitosA[indice] ?? 0;
      const empresta = estado.emprestimos.has(indice);
      const recebe = estado.emprestimos.has(indice + 1);
      const novoValor = Math.max(0, digitoBase + (recebe ? 10 : 0) - 1);

      celula.classList.toggle('empresta', empresta);
      celula.classList.toggle('recebe', recebe);

      const risco = celula.querySelector('.risco');
      if (risco) {
        risco.hidden = !empresta;
      }

      const valorEmprestado = celula.querySelector('.valor-emprestado');
      if (valorEmprestado) {
        valorEmprestado.hidden = !empresta;
        valorEmprestado.textContent = empresta ? String(novoValor) : '';
      }

      const umEmprestado = celula.querySelector('.um-emprestado');
      if (umEmprestado) {
        umEmprestado.hidden = !(recebe && !empresta);
      }

      if (celula.tagName === 'BUTTON') {
        const destino = ehSubtracaoDecimal(questao)
          ? rotuloColunaDecimal(indice - 1, casasDecimaisMaximas(questao))
          : (ROTULOS_COLUNA[indice - 1] ?? 'unidades');
        const rotulo = 'Emprestar para a coluna das ' + destino
          + (empresta ? ' (emprestando 1)' : '');
        celula.setAttribute('aria-label', rotulo);
        celula.setAttribute('aria-pressed', String(empresta));
      }
    });
}

function atualizarDica(estado, el) {
  if (!estado.questao) {
    return;
  }
  if (ehFracao(estado.questao)) {
    const subtracao = ehSubtracaoFracao(estado.questao);
    if (ehFracaoDificil(estado.questao)) {
      el.dica.textContent = 'Siga o caderno: no Passo 1 fatore os três denominadores juntos para achar o MMC; no Passo 2 divida o MMC por cada denominador e multiplique pelo numerador; no Passo 3 '
        + (subtracao ? 'subtraia' : 'some')
        + ' os três numeradores e, se a fração puder ser simplificada, use o MDC no Passo 4.';
    } else if (ehFracaoMedia(estado.questao)) {
      el.dica.textContent = 'Siga o caderno: no Passo 1 encontre o MMC nas listas de múltiplos; no Passo 2 divida o MMC pelo denominador e multiplique pelo numerador; no Passo 3 '
        + (subtracao ? 'subtraia' : 'some') + ' os numeradores.';
    } else {
      el.dica.textContent = (subtracao ? 'Subtraia' : 'Some')
        + ' os numeradores e mantenha o mesmo denominador. As partes coloridas das barras mostram quantas partes cada fração tem.';
    }
  } else if (estado.questao.operacao === 'SOMA') {
    el.dica.textContent = ehSomaDecimal(estado.questao)
      ? 'Alinhe os números pela vírgula e some da direita para a esquerda. Complete as casas decimais com zero quando precisar e suba o 1 ao passar de 9.'
      : 'Some os números que estão um embaixo do outro, da direita para a esquerda: se passar de 9, deixe o último número embaixo e suba o 1.';
  } else if (estado.questao.operacao === 'MULTIPLICACAO') {
    if (ehMultiplicacaoDecimal(estado.questao)) {
      const casas = casasDecimaisMultiplicacao(estado.questao);
      el.dica.textContent = 'Multiplique como se não houvesse vírgula, complete as casas decimais com zero e conte as casas dos dois fatores. Depois, use os botões da vírgula para marcar '
        + casas + (casas === 1 ? ' casa decimal' : ' casas decimais') + ' no resultado.';
    } else if (estado.questao.dificuldade === 'DIFICIL') {
      el.dica.textContent = 'Multiplique primeiro pela unidade do número de baixo, depois pela dezena (deslocando uma casa). No fim, some as duas parcelas da direita para a esquerda.';
    } else if (estado.questao.dificuldade === 'MEDIO') {
      el.dica.textContent = 'Multiplique o número de baixo pelo de cima (da direita para a esquerda): se passar de 9, deixe a unidade embaixo e suba o outro número para somar no vizinho';
    } else {
      el.dica.textContent = 'Dica: multiplique ' + estado.questao.numeroA + ' × ' + estado.questao.numeroB
        + '. Pense em grupos iguais: somar ' + estado.questao.numeroA
        + ' por ' + estado.questao.numeroB + ' vezes dá o mesmo resultado.';
    }
  } else if (estado.questao.operacao === 'DIVISAO') {
    if (ehDivisaoDecimal(estado.questao) && !divisaoDecimalEquivalente(estado.questao)) {
      el.dica.textContent = 'Iguale as casas decimais e elimine a vírgula para dividir. Acrescente zeros quando um número tiver menos casas que o outro.';
    } else if (estado.questao.dificuldade === 'DIFICIL') {
      el.dica.textContent = 'Dica: resolva etapa por etapa. Ajuste o dígito do quociente com os botões + e −, confira o produto, subtraia e desça o próximo algarismo. Se ficar parado, os dígitos ativos recebem destaque em amarelo.';
    } else if (estado.questao.dificuldade === 'MEDIO') {
      el.dica.textContent = 'Dica: ajuste a dezena do quociente com os botões + e −; o produto aparece sozinho. Subtraia, abaixe o próximo número e repita com a unidade.';
    } else {
      el.dica.textContent = 'Dica: procure quantas vezes o divisor cabe no dividendo. Escreva o quociente embaixo do divisor, multiplique e subtraia para encontrar o resto.';
    }
  } else if (estado.questao.operacao === 'SUBTRACAO') {
    if (ehSubtracaoDecimal(estado.questao)) {
      el.dica.textContent = 'Alinhe os números pela vírgula e subtraia da direita para a esquerda. Complete as casas decimais com zero quando precisar e peça emprestado ao vizinho quando o número de cima for menor.';
    } else if (estado.questao.dificuldade === 'DIFICIL') {
      el.dica.textContent = 'Dica: resolva da direita para a esquerda. Se o número de cima for menor, toque no vizinho da esquerda para pedir emprestado: ele diminui 1 e a coluna atual ganha 10. Empréstimos podem se encadear por várias colunas.';
    } else {
      el.dica.textContent = 'Dica: se o número de cima for menor, toque no número da esquerda para pedir emprestado. Ele diminui 1 e o vizinho ganha 10.';
    }
  } else {
    el.dica.textContent = 'Dica: se o número de cima for menor, toque no número da esquerda para pedir emprestado. Ele diminui 1 e o vizinho ganha 10.';
  }
}

function lerVaiUm(el) {
  return Array.from(el.conta.querySelectorAll('.caixa-vai-um'))
    .sort((a, b) => Number(a.dataset.coluna) - Number(b.dataset.coluna))
    .map((caixa) => caixa.value);
}

function lerResultados(el) {
  return Array.from(el.conta.querySelectorAll('.resultado-input'))
    .sort((a, b) => Number(a.dataset.coluna) - Number(b.dataset.coluna))
    .map((campo) => campo.value);
}

function lerResultadosLinha(el, linha) {
  return Array.from(el.conta.querySelectorAll(
    '.resultado-input[data-linha="' + linha + '"]',
  ))
    .sort((a, b) => Number(a.dataset.coluna) - Number(b.dataset.coluna))
    .map((campo) => campo.value);
}

function lerCampoInteiro(el, seletor) {
  const campo = el.conta.querySelector(seletor);
  const texto = String(campo?.value ?? '').trim();
  if (texto === '') {
    return null;
  }
  const numero = Number(texto);
  return Number.isInteger(numero) ? numero : null;
}

async function validarResposta(estado, el) {
  if (!podeValidarResposta(estado)) {
    return;
  }

  const questao = estado.questao;
  let requisicao;

  if (ehFracao(questao)) {
    const numerador = lerCampoInteiro(el, '.fracao-campo-numerador');
    const denominador = lerCampoInteiro(el, '.fracao-campo-denominador');

    if (ehFracaoGuiada(questao)) {
      const comum = lerCampoInteiro(el, '.fracao-campo-comum');
      const comumEsperado = denominadorComumFracoes(questao);
      const quantos = ehFracaoDificil(questao) ? 'três' : 'dois';

      if (comum === null) {
        mostrarAviso(
          el,
          'Descubra o denominador comum antes de '
            + verboOperacaoFracao(questao) + '. ✏️',
        );
        el.conta.querySelector('.fracao-campo-comum')?.focus();
        return;
      }
      if (comum !== comumEsperado) {
        mostrarAviso(
          el,
          'Confira o denominador comum: ele precisa ser o menor múltiplo dos '
            + quantos + ' denominadores. ✏️',
        );
        el.conta.querySelector('.fracao-campo-comum')?.focus();
        return;
      }

      const avaliacao = avaliarConversoesFracaoMedia(
        fracoesEquivalentes(questao),
        lerConversoesFracaoMedia(el),
      );
      if (!avaliacao.completa) {
        mostrarAviso(
          el,
          'Complete as contas do Passo 2: divida pelo de baixo e multiplique pelo de cima. ✏️',
        );
        if (avaliacao.pendente) {
          el.conta.querySelector(seletorCampoConversaoFracaoMedia(
            avaliacao.pendente.fracao,
            avaliacao.pendente.campo,
          ))?.focus();
        }
        return;
      }

      if (ehFracaoDificil(questao)) {
        const simplificacao = simplificacaoFracao(questao);
        const equivalentes = fracoesEquivalentes(questao);
        if (simplificacao && simplificacao.precisaSimplificar) {
          const soma = lerCampoInteiro(el, '.fracao-soma-numerador');
          if (soma === null || soma !== equivalentes.numeradorSoma) {
            mostrarAviso(
              el,
              tituloAcaoFracao(questao)
                + ' os três numeradores no Passo 3 antes de simplificar. ✏️',
            );
            el.conta.querySelector('.fracao-soma-numerador')?.focus();
            return;
          }
          const divisor = lerCampoInteiro(el, '.fracao-mdc-divisor');
          if (divisor === null || divisor !== simplificacao.mdc) {
            mostrarAviso(
              el,
              'Encontre o MDC e divida o numerador e o denominador pelo mesmo número. ✏️',
            );
            el.conta.querySelector('.fracao-mdc-divisor')?.focus();
            return;
          }
        }
      }
    }

    if (numerador === null) {
      mostrarAviso(el, 'Escreva o numerador da resposta antes de conferir. ✏️');
      el.conta.querySelector('.fracao-campo-numerador')?.focus();
      return;
    }
    if (denominador === null || denominador <= 0) {
      mostrarAviso(el, 'Escreva o denominador da resposta antes de conferir. ✏️');
      el.conta.querySelector('.fracao-campo-denominador')?.focus();
      return;
    }

    requisicao = montarRequisicao(questao, {
      resultadoDigitado: numerador,
      denominadorResultado: denominador,
      denominadorComum: ehFracaoGuiada(questao)
        ? lerCampoInteiro(el, '.fracao-campo-comum')
        : null,
      mdcSimplificacao: ehFracaoDificil(questao)
        ? lerCampoInteiro(el, '.fracao-mdc-divisor')
        : null,
    });
  } else if (questao.operacao === 'DIVISAO') {
    if (ehDivisaoDificil(questao)) {
      const dados = estado.divisaoDificil
        ?? { ...montarModeloDivisaoDificil(questao), etapa: 1 };
      const quocientes = [];
      const subtracoes = [];
      const restos = [];

      for (const etapa of dados.etapas) {
        const campoQuociente = campoQuocienteDivisaoDificil(el, etapa.indice);
        const campoProduto = campoProdutoDivisaoDificil(el, etapa.indice);
        const campoResto = campoResultadoDivisaoDificil(el, etapa.indice);
        const quociente = normalizarDigitoQuociente(campoQuociente?.value);
        const produto = lerCampoInteiro(
          el,
          seletorProdutoDivisaoDificil(etapa.indice),
        );
        const resto = lerCampoInteiro(
          el,
          seletorRestoDivisaoDificil(etapa.indice),
        );

        if (quociente === null) {
          mostrarAviso(
            el,
            'Escreva o dígito da etapa ' + etapa.indice + ' do quociente. ✏️',
          );
          focarCampoDivisao(el, nomesCamposEtapaDivisao(
            etapa.indice,
            dados.etapas.length,
          ).quociente);
          return;
        }
        if (produto === null) {
          mostrarAviso(
            el,
            'Ajuste o quociente da etapa ' + etapa.indice + ' antes de conferir. ✏️',
          );
          focarCampoDivisao(el, nomesCamposEtapaDivisao(
            etapa.indice,
            dados.etapas.length,
          ).quociente);
          return;
        }
        if (resto === null) {
          mostrarAviso(
            el,
            'Escreva o resto da etapa ' + etapa.indice + ' antes de conferir. ✏️',
          );
          focarCampoDivisao(el, nomesCamposEtapaDivisao(
            etapa.indice,
            dados.etapas.length,
          ).resto);
          return;
        }

        quocientes.push(quociente);
        subtracoes.push(produto);
        restos.push(resto);
      }

      requisicao = montarRequisicao(questao, {
        resultadoDigitado: comporQuocienteDivisaoEtapas(quocientes),
        quocientesParciaisDigitados: quocientes,
        subtracoesParciaisDigitadas: subtracoes,
        restosParciaisDigitados: restos,
        restoDigitado: restos[restos.length - 1],
      });
    } else if (ehDivisaoLonga(questao)) {
      const quocienteParcial = lerCampoInteiro(
        el,
        SELETORES_CAMPOS_DIVISAO.quocienteParcial,
      );
      const subtracaoParcial = lerCampoInteiro(
        el,
        SELETORES_CAMPOS_DIVISAO.subtracaoParcial,
      );
      const restoParcial = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.restoParcial);
      const quocienteFinal = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.quocienteFinal);
      const subtracaoFinal = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.subtracaoFinal);
      const resto = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.restoFinal);

      if (quocienteParcial === null) {
        mostrarAviso(el, 'Escreva o quociente da primeira etapa antes de conferir. ✏️');
        focarCampoDivisao(el, 'quocienteParcial');
        return;
      }
      if (subtracaoParcial === null) {
        mostrarAviso(el, 'Escreva a subtração da primeira etapa antes de conferir. ✏️');
        focarCampoDivisao(el, 'subtracaoParcial');
        return;
      }
      if (restoParcial === null) {
        mostrarAviso(el, 'Escreva o resto da primeira etapa antes de conferir. ✏️');
        focarCampoDivisao(el, 'restoParcial');
        return;
      }
      if (quocienteFinal === null) {
        mostrarAviso(el, 'Escreva o quociente da segunda etapa antes de conferir. ✏️');
        focarCampoDivisao(el, 'quocienteFinal');
        return;
      }
      if (subtracaoFinal === null) {
        mostrarAviso(el, 'Escreva a subtração da segunda etapa antes de conferir. ✏️');
        focarCampoDivisao(el, 'subtracaoFinal');
        return;
      }
      if (resto === null) {
        mostrarAviso(el, 'Escreva o resto final antes de conferir. ✏️');
        focarCampoDivisao(el, 'restoFinal');
        return;
      }

      requisicao = montarRequisicao(questao, {
        resultadoDigitado: comporQuocienteDivisaoMedia(quocienteParcial, quocienteFinal),
        quocienteParcialDigitado: quocienteParcial,
        subtracaoParcialDigitada: subtracaoParcial,
        restoParcialDigitado: restoParcial,
        quocienteFinalDigitado: quocienteFinal,
        subtracaoFinalDigitada: subtracaoFinal,
        restoDigitado: resto,
      });
    } else {
      const quociente = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.quociente);
      const subtracao = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.subtracao);
      const resto = lerCampoInteiro(el, SELETORES_CAMPOS_DIVISAO.resto);

      if (quociente === null) {
        mostrarAviso(el, 'Escreva o quociente antes de conferir. ✏️');
        focarCampoDivisao(el, 'quociente');
        return;
      }
      if (subtracao === null) {
        mostrarAviso(el, 'Escreva a subtração intermediária antes de conferir. ✏️');
        focarCampoDivisao(el, 'subtracao');
        return;
      }
      if (resto === null) {
        mostrarAviso(el, 'Escreva o resto antes de conferir. ✏️');
        focarCampoDivisao(el, 'resto');
        return;
      }

      requisicao = montarRequisicao(questao, {
        resultadoDigitado: quociente,
        subtracaoDigitada: subtracao,
        restoDigitado: resto,
      });
    }
  } else {
    const multiplicacao = questao.operacao === 'MULTIPLICACAO';
    const multiplicacaoGuiada = ehMultiplicacaoGuiada(questao);
    const resultadoDigitado = comporResultado(
      multiplicacaoGuiada
        ? lerResultadosLinha(el, 'resultadoSoma')
        : lerResultados(el),
    );
    if (resultadoDigitado === null) {
      mostrarAviso(
        el,
        multiplicacaoGuiada
          ? 'Complete a soma final antes de conferir. ✏️'
          : 'Escreva o resultado nas caixas antes de conferir. ✏️',
      );
      const unidades = el.conta.querySelector(
        multiplicacaoGuiada
          ? '.resultado-input[data-linha="resultadoSoma"][data-coluna="0"]'
          : '.resultado-input[data-coluna="0"]',
      );
      if (unidades) {
        unidades.focus();
      }
      return;
    }

    const soma = questao.operacao === 'SOMA';
    const subtracao = questao.operacao === 'SUBTRACAO';
    const decimal = ehOperacaoDecimal(questao);
    const casas = casasDecimaisMaximas(questao);
    const digitos = digitosDosOperandos(questao.dificuldade, questao.operacao);
    const digitosCalculo = decimal
      ? (subtracao
        ? (estado.subtracaoDificil?.digitos
          ?? colunasInteirasDecimais(questao.numeroA, questao.numeroB) + casas)
        : digitosSomaDecimal(questao.dificuldade, casas))
      : digitos;
    const caixasVaiUm = lerVaiUm(el);
    requisicao = montarRequisicao(questao, {
      resultadoDigitado,
      vaiUm: soma
        ? montarArrayVaiUm(
          caixasVaiUm,
          digitosCalculo,
          calcularVaiUm(questao.numeroA, questao.numeroB),
        )
        : null,
      emprestados: subtracao
        ? montarArrayEmprestimos(estado.emprestimos, digitosCalculo)
        : null,
      vaiUmMultiplicacao: multiplicacao && !multiplicacaoGuiada
        ? lerVaiUmMultiplicacao(caixasVaiUm)
        : null,
      casasDecimaisResultado: estado.casasDecimaisResultado,
    });
  }

  estado.dicaProgressiva?.parar();
  estado.validando = true;
  atualizarControles(estado, el);
  el.btnValidar.textContent = 'Conferindo...';
  const concluirAviso = estado.avisoServidor.iniciar();

  try {
    const resposta = await fetch(API_BASE + '/validar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requisicao),
    });

    if (!resposta.ok) {
      throw new Error('O servidor respondeu ' + resposta.status);
    }

    const dados = await resposta.json();
    estado.questaoRespondida = true;
    if (ehFracao(questao) && dados.correto) {
      estado.dicaProgressiva?.parar();
      await animarFracaoCorreta(questao, el);
    }
    const resolucao = atualizarPlacar(estado, el, dados);
    abrirFeedback(el, dados, resolucao, estado.jogador);
    if (dados.correto) {
      estado.dicaProgressiva?.parar();
    } else {
      estado.dicaProgressiva?.acionarErro();
    }
  } catch (erro) {
    console.error(erro);
    mostrarAviso(el, 'Não consegui conferir agora. O servidor está rodando na porta 8080?');
    if (estado.questao) {
      estado.dicaProgressiva?.reiniciar();
    }
  } finally {
    concluirAviso();
    estado.validando = false;
    atualizarControles(estado, el);
    el.btnValidar.textContent = 'Conferir resposta';
  }
}

function carregarPlacar(estado, el) {
  try {
    const salvoAtual = localStorage.getItem(CHAVE_PLACAR);
    const salvoLegado = localStorage.getItem(CHAVE_PLACAR_LEGADA);
    const salvo = JSON.parse(salvoAtual || salvoLegado || 'null');
    if (salvo) {
      estado.pontos = Math.max(0, Number(salvo.pontos) || 0);
      estado.sequencia = Math.min(Math.max(0, Number(salvo.sequencia) || 0), META_NIVEL);
      if (!salvoAtual && salvoLegado) {
        localStorage.setItem(CHAVE_PLACAR, JSON.stringify({
          pontos: estado.pontos,
          sequencia: estado.sequencia,
        }));
        localStorage.removeItem(CHAVE_PLACAR_LEGADA);
      }
    }
  } catch (erro) {
    console.warn('Placar salvo indisponível.', erro);
  }
  estado.progresso = calcularProgresso(estado.sequencia);
  atualizarPlacarVisual(estado, el);
  atualizarBarraProgresso(estado, el);
}

function salvarPlacar(estado) {
  try {
    localStorage.setItem(CHAVE_PLACAR, JSON.stringify({
      pontos: estado.pontos,
      sequencia: estado.sequencia,
    }));
  } catch (erro) {
    console.warn('Não foi possível salvar o placar.', erro);
  }
}

function atualizarPlacar(estado, el, dados) {
  const resolucao = resolverProgresso(
    estado.sequencia,
    estado.dificuldade,
    dados.correto,
    META_NIVEL,
    estado.questao?.operacao,
    estado.questao?.tipoNumero,
  );

  estado.pontos += dados.pontosGanhos;
  estado.sequencia = resolucao.sequencia;
  estado.progresso = resolucao.progresso;

  if (resolucao.dificuldade !== estado.dificuldade) {
    estado.dificuldade = resolucao.dificuldade;
    atualizarNiveisDificuldade(estado, el);
  }

  salvarPlacar(estado);
  atualizarPlacarVisual(estado, el);
  atualizarBarraProgresso(estado, el, resolucao);

  if (dados.pontosGanhos > 0) {
    el.pontos.classList.remove('pulsar');
    void el.pontos.offsetWidth;
    el.pontos.classList.add('pulsar');
  }

  return resolucao;
}

function atualizarBarraProgresso(estado, el, resolucao) {
  const progresso = Math.min(Math.max(Number(estado.progresso) || 0, 0), 1);
  const acertos = Math.round(progresso * META_NIVEL);
  const porcentagem = Math.round(progresso * 100);

  if (el.progressoPreenchimento) {
    el.progressoPreenchimento.style.width = porcentagem + '%';
  }
  if (el.barraProgresso) {
    el.barraProgresso.setAttribute('aria-valuenow', String(acertos));
    el.barraProgresso.setAttribute(
      'aria-valuetext',
      acertos + ' de ' + META_NIVEL + ' acertos seguidos',
    );
  }
  if (el.progressoNivel) {
    el.progressoNivel.textContent = ROTULOS_DIFICULDADE[estado.dificuldade] ?? estado.dificuldade;
  }
  if (el.progressoAcertos) {
    el.progressoAcertos.textContent = String(acertos);
  }
  if (el.progressoLegenda) {
    if (resolucao && resolucao.subiuNivel) {
      const rotulo = ROTULOS_DIFICULDADE[resolucao.dificuldade] ?? resolucao.dificuldade;
      el.progressoLegenda.textContent = 'Nível ' + rotulo + ' desbloqueado!';
    } else if (resolucao && resolucao.nivelMaximo) {
      el.progressoLegenda.textContent = ehFracao(estado.questao)
        ? 'Rodada concluída! Continue praticando as frações.'
        : 'Nível máximo alcançado! Continue praticando.';
    } else {
      el.progressoLegenda.textContent = ehFracao(estado.questao)
        ? 'Acerte ' + META_NIVEL + ' seguidas para concluir a rodada!'
        : 'Acerte ' + META_NIVEL + ' seguidas para subir de nível!';
    }
  }
  if (el.progresso) {
    el.progresso.classList.remove('nivel-novo');
    if (resolucao && (resolucao.subiuNivel || resolucao.nivelMaximo)) {
      void el.progresso.offsetWidth;
      el.progresso.classList.add('nivel-novo');
    }
  }
}

function atualizarPlacarVisual(estado, el) {
  el.pontos.textContent = String(estado.pontos);
  el.sequencia.textContent = String(estado.sequencia);
}

function abrirFeedback(el, dados, resolucao, nomeJogador) {
  if (resolucao && resolucao.subiuNivel) {
    el.modalEmoji.textContent = '🚀';
  } else if (resolucao && resolucao.nivelMaximo) {
    el.modalEmoji.textContent = '🏆';
  } else if (dados.correto) {
    el.modalEmoji.textContent = '🎉';
  } else if (dados.pontosGanhos > 0) {
    el.modalEmoji.textContent = '💡';
  } else {
    el.modalEmoji.textContent = '🌱';
  }

  el.modalTitulo.textContent = montarTituloFeedback(nomeJogador, dados, resolucao);

  let mensagemNivel = '';
  if (resolucao && resolucao.subiuNivel) {
    const rotulo = ROTULOS_DIFICULDADE[resolucao.dificuldade] ?? resolucao.dificuldade;
    mensagemNivel = 'Agora o desafio é no nível ' + rotulo + '. ';
  } else if (resolucao && resolucao.nivelMaximo) {
    mensagemNivel = 'Você completou mais uma rodada no nível máximo! ';
  }

  el.modalMensagem.textContent = mensagemNivel + dados.mensagem;
  el.modalPontos.textContent = dados.pontosGanhos > 0
    ? '+' + dados.pontosGanhos + ' ponto' + (dados.pontosGanhos === 1 ? '' : 's')
    : '0 pontos desta vez';

  el.modal.hidden = false;
  el.modalProxima.focus();

  if (dados.correto) {
    dispararConfete(el.confete);
  }
}

function fecharModal(el) {
  el.modal.hidden = true;
  const alvo = el.btnValidar && !el.btnValidar.disabled
    ? el.btnValidar
    : el.btnNovaQuestao;
  if (alvo) {
    alvo.focus();
  }
}

function mostrarAviso(el, texto) {
  window.clearTimeout(el.avisoTemporizador);
  el.aviso.textContent = texto;
  el.aviso.hidden = false;
  el.avisoTemporizador = window.setTimeout(() => {
    el.aviso.hidden = true;
  }, 3600);
}

function dispararConfete(canvas) {
  if (!canvas || typeof window === 'undefined') {
    return;
  }
  const reduzirMovimento = window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduzirMovimento) {
    return;
  }

  const contexto = canvas.getContext('2d');
  if (!contexto) {
    return;
  }

  const largura = window.innerWidth;
  const altura = window.innerHeight;
  const escala = window.devicePixelRatio || 1;
  canvas.width = largura * escala;
  canvas.height = altura * escala;
  canvas.style.width = largura + 'px';
  canvas.style.height = altura + 'px';
  contexto.setTransform(escala, 0, 0, escala, 0, 0);

  const cores = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'];
  const pecas = Array.from({ length: 130 }, () => ({
    x: Math.random() * largura,
    y: -20 - Math.random() * altura * 0.4,
    tamanho: 6 + Math.random() * 8,
    velocidadeX: (Math.random() - 0.5) * 2.4,
    velocidadeY: 2.2 + Math.random() * 3.2,
    rotacao: Math.random() * Math.PI,
    giro: (Math.random() - 0.5) * 0.3,
    cor: cores[Math.floor(Math.random() * cores.length)],
  }));

  const inicio = performance.now();
  const duracao = 2600;

  function animar(agora) {
    const decorrido = agora - inicio;
    contexto.clearRect(0, 0, largura, altura);

    pecas.forEach((peca) => {
      peca.x += peca.velocidadeX;
      peca.y += peca.velocidadeY;
      peca.velocidadeY += 0.045;
      peca.rotacao += peca.giro;

      contexto.save();
      contexto.translate(peca.x, peca.y);
      contexto.rotate(peca.rotacao);
      contexto.fillStyle = peca.cor;
      contexto.fillRect(-peca.tamanho / 2, -peca.tamanho / 2, peca.tamanho, peca.tamanho * 0.6);
      contexto.restore();
    });

    if (decorrido < duracao) {
      window.requestAnimationFrame(animar);
    } else {
      contexto.clearRect(0, 0, largura, altura);
    }
  }

  window.requestAnimationFrame(animar);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TEMAS_POR_OPERACAO,
    TEMA_OPERACAO_PADRAO,
    temaDaOperacao,
    aplicarTemaOperacao,
    digitosDe,
    quantidadeColunas,
    digitosDosOperandos,
    digitosDoMultiplicador,
    calcularVaiUmMultiplicacao,
    resultadoDezenaMultiplicacao,
    multiplicacaoPrecisaCentena,
    ehMultiplicacaoDificil,
    ehMultiplicacaoDecimal,
    ehMultiplicacaoGuiada,
    normalizarFatorTabuada,
    linhasTabuada,
    fatorTabuadaEtapaMultiplicacao,
    grupoEtapaTabuadaMultiplicacao,
    criarTabuadaApoio,
    casasDecimaisMultiplicacao,
    digitosParteInteiraEscalada,
    montarModeloMultiplicacaoDecimal,
    colunaGradeMultiplicacaoDecimal,
    formatarComCasasDecimais,
    resultadoMultiplicacaoDecimalDigitado,
    atualizarVirgulaResultadoMultiplicacao,
    criarControleVirgulaMultiplicacao,
    calcularParcialMultiplicacaoDificil,
    somarParcelasMultiplicacaoDificil,
    ordemFocoMultiplicacaoDificil,
    montarModeloMultiplicacaoDificil,
    colunaZeroFantasmaParcelaUnidade,
    seletoresOperandosDicaMultiplicacaoDificil,
    seletoresCarryDicaMultiplicacaoDificil,
    colunaOrigemDicaMultiplicacaoDificil,
    seletoresDicaMultiplicacaoDificil,
    resolverAlvoDicaMultiplicacaoDificil,
    alvoDoCampoMultiplicacaoDificil,
    seletoresDicaAtualMultiplicacaoDificil,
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
    seletoresDicaSomaDificil,
    resolverAlvoDicaSomaDificil,
    alvoDoCampoResultadoSoma,
    valorEsperadoSomaDificil,
    alvoIncorretoSomaDificil,
    seletoresDicaAtualSomaDificil,
    ehSubtracaoDificil,
    ordemFocoSubtracaoDificil,
    montarModeloSubtracaoDificil,
    montarModeloSubtracaoDecimal,
    seletoresDicaSubtracaoDificil,
    resolverAlvoDicaSubtracaoDificil,
    alvoDoCampoResultadoSubtracao,
    valorEsperadoSubtracaoDificil,
    alvoIncorretoSubtracaoDificil,
    seletoresDicaAtualSubtracaoDificil,
    seletoresDicaAtual,
    ehDivisaoDificil,
    ehDivisaoDecimal,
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
    avaliarEtapasFracaoDificil,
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
    TEMAS_SETAS_CONVERSAO_FRACAO,
    formatarValorFluxoConversaoFracao,
    descreverFluxoConversaoFracao,
    tipoNumeroDisponivel,
    rotuloBarraFracao,
    seletoresDicaFracao,
    seletoresDicaFracaoMedia,
    seletoresDicaAtualFracao,
    seletoresDicaAtualFracaoMedia,
    seletoresDicaAtualFracaoDificil,
    divisaoDecimalEquivalente,
    casasDecimaisDivisao,
    ehDivisaoLongaGuiada,
    calcularEtapasDivisaoLonga,
    montarModeloDivisaoLonga,
    montarModeloDivisaoDificil,
    modeloDivisaoDaQuestao,
    nomesCamposEtapaDivisao,
    ordemCamposDivisaoDificil,
    comporQuocienteDivisaoEtapas,
    seletorQuocienteDivisaoDificil,
    seletorDivisorDivisaoDificil,
    seletorProdutoDivisaoDificil,
    seletorRestoDivisaoDificil,
    seletorParcialDivisaoDificil,
    seletorDesceDivisaoDificil,
    digitoAbaixadoDivisaoDificil,
    alvoDoCampoDivisaoDificil,
    valorEsperadoDivisaoDificil,
    alvoIncorretoDivisaoDificil,
    seletoresDicaDivisaoDificil,
    seletoresDicaAtualDivisaoDificil,
    ORDEM_CAMPOS_DIVISAO_DIFICIL,
    ESTAGIOS_MAXIMOS_DIVISAO,
    TEMPO_INATIVIDADE_DICA,
    TIPOS_NUMERO,
    TIPO_NUMERO_PADRAO,
    ROTULOS_TIPO_NUMERO,
    CASAS_DECIMAIS_SOMA,
    CLASSE_DICA_CARRY,
    LINHAS_MULTIPLICACAO_DIFICIL,
    quantidadeCaixasVaiUm,
    niveisDificuldade,
    dificuldadePermitida,
    proximaDificuldade,
    calcularProgresso,
    resolverProgresso,
    normalizarPasso,
    normalizarPassos,
    normalizarVaiUmMultiplicacao,
    lerVaiUmMultiplicacao,
    ordemFocoMultiplicacao,
    ordemCalculoSoma,
    ordemCasasFinaisSoma,
    ordemFocoSoma,
    proximaColunaResultadoADireita,
    configurarEntradaResultado,
    configurarCampoFracao,
    configurarCamposFracaoResposta,
    ATRASO_AUTOAVANCO_FRACAO,
    proximoItemOrdem,
    itemAnteriorOrdem,
    chaveAlvoFoco,
    proximoItemVazioOrdem,
    primeiroItemVazioOrdem,
    preenchidosNaOrdem,
    proximoFocoMultiplicacao,
    focarProximoMultiplicacao,
    focarResultadoPorColuna,
    focarVaiUmPorColuna,
    tratarTeclaResultado,
    tratarTeclaFluxoFoco,
    tratarTeclaVaiUm,
    tratarTeclaDivisao,
    ORDEM_CAMPOS_DIVISAO_MEDIA,
    ROTULOS_DIVISAO,
    ehDivisaoLonga,
    ehDivisaoMedia,
    etapaDoCampoDivisao,
    alvoApoioDivisao,
    ajustarMultiplicador,
    avaliarMultiploDivisao,
    normalizarDigitoQuociente,
    avaliarEtapaDivisaoMedia,
    proximoNumeroAbaixado,
    descreverApoioDivisao,
    preencherResultadoDivisaoDireita,
    normalizarEntradaResultadoDivisao,
    subtracaoDivisaoConfere,
    comporQuocienteDivisaoMedia,
    proximoCampoDivisao,
    campoAnteriorDivisao,
    calcularVaiUm,
    calcularEmprestimos,
    montarArrayVaiUm,
    montarArrayEmprestimos,
    comporResultado,
    montarRequisicao,
    aplicarPreferencias,
    atualizarTipoNumero,
    atualizarSegmentado,
    atualizarControles,
    podeIniciarQuestao,
    podeValidarResposta,
    normalizarNomeJogador,
    nomeJogadorValido,
    lerNomeJogador,
    salvarNomeJogador,
    montarTituloFeedback,
    criarAvisoServidor,
  };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarInterface);
  } else {
    iniciarInterface();
  }
}