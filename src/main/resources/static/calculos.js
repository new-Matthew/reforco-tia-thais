'use strict';

(function (raiz) {
  const LousaFoco = (typeof module !== 'undefined' && module.exports)
    ? require('./lousa-foco.js')
    : raiz.LousaFoco;

  const {
    normalizarPasso,
  } = LousaFoco;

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


function quantidadeDigitos(valor) {
  return String(Math.abs(Math.trunc(Number(valor) || 0))).length;
}


  const exportacoes = {
    DIGITOS_POR_DIFICULDADE,
    ROTULOS_COLUNA,
    CHAVE_PLACAR,
    CHAVE_PLACAR_LEGADA,
    CHAVE_JOGADOR,
    LIMITE_NOME_JOGADOR,
    LIMITE_AVISO_SERVIDOR,
    META_NIVEL,
    CLASSE_DICA_CARRY,
    NIVEIS_DIFICULDADE,
    NIVEIS_DIFICULDADE_SOMA,
    TIPOS_NUMERO,
    TIPO_NUMERO_PADRAO,
    ROTULOS_TIPO_NUMERO,
    CASAS_DECIMAIS_SOMA,
    NIVEIS_DIFICULDADE_SUBTRACAO,
    NIVEIS_DIFICULDADE_MULTIPLICACAO,
    NIVEIS_DIFICULDADE_DIVISAO,
    NIVEIS_DIFICULDADE_FRACOES,
    ROTULOS_DIFICULDADE,
    ORDEM_CAMPOS_DIVISAO,
    ORDEM_CAMPOS_DIVISAO_MEDIA,
    ORDEM_CAMPOS_DIVISAO_DIFICIL,
    ESTAGIOS_MAXIMOS_DIVISAO,
    CAMPOS_ETAPA_DIVISAO,
    SELETORES_CAMPOS_DIVISAO,
    ROTULOS_DIVISAO,
    TEMAS_POR_OPERACAO,
    TEMA_POR_TIPO_NUMERO,
    TEMA_OPERACAO_PADRAO,
    temaDaOperacao,
    aplicarTemaOperacao,
    digitosDe,
    quantidadeColunas,
    digitosDosOperandos,
    digitosDoMultiplicador,
    normalizarPassos,
    normalizarVaiUmMultiplicacao,
    lerVaiUmMultiplicacao,
    preencherAte,
    calcularVaiUm,
    calcularEmprestimos,
    montarArrayVaiUm,
    montarArrayEmprestimos,
    comporResultado,
    quantidadeDigitos,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.Calculos = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
