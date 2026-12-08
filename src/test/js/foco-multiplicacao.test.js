'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  ordemFocoMultiplicacao,
  configurarEntradaResultado,
  criarCaixaVaiUmMultiplicacao,
  tratarTeclaResultado,
  lerResultados,
  comporResultado,
} = require('../../main/resources/static/app.js');

function campoInterativo(valor = '') {
  return {
    value: valor,
    focado: false,
    selecoes: [],
    ouvintes: {},
    dataset: {},
    style: {},
    className: '',
    setAttribute(nome, conteudo) {
      this[nome] = conteudo;
    },
    addEventListener(tipo, ouvinte) {
      (this.ouvintes[tipo] ||= []).push(ouvinte);
    },
    focus() {
      this.focado = true;
    },
    setSelectionRange(inicio, fim) {
      this.selecoes.push([inicio, fim]);
    },
    disparar(tipo, evento = {}) {
      for (const ouvinte of this.ouvintes[tipo] ?? []) {
        ouvinte({ preventDefault() {}, ...evento });
      }
    },
  };
}

function contaComCampos(mapa) {
  const camposResultado = Object.entries(mapa)
    .filter(([seletor]) => seletor.startsWith('.resultado-input'))
    .map(([, campo]) => campo);
  const caixasVaiUm = Object.entries(mapa)
    .filter(([seletor]) => seletor.startsWith('.caixa-vai-um'))
    .map(([, campo]) => campo);
  return {
    querySelector(seletor) {
      return Object.prototype.hasOwnProperty.call(mapa, seletor)
        ? mapa[seletor]
        : null;
    },
    querySelectorAll(seletor) {
      if (seletor === '.resultado-input') {
        return camposResultado;
      }
      if (seletor === '.caixa-vai-um') {
        return caixasVaiUm;
      }
      return [];
    },
  };
}

function montarFacil() {
  const unidade = campoInterativo();
  const dezena = campoInterativo();
  unidade.dataset.coluna = '0';
  dezena.dataset.coluna = '1';
  const el = {
    conta: contaComCampos({
      '.resultado-input[data-coluna="0"]': unidade,
      '.resultado-input[data-coluna="1"]': dezena,
    }),
  };
  const contexto = {
    el,
    ordemFoco: ordemFocoMultiplicacao(2, false),
    colunas: 2,
    soma: false,
    multiplicacao: true,
    subtracaoDificil: false,
    multiplicacaoFlexivel: true,
  };
  configurarEntradaResultado(unidade, 0, contexto);
  configurarEntradaResultado(dezena, 1, contexto);
  return { unidade, dezena, el };
}

test('multiplicação fácil: unidade avança para a dezena sem inverter a leitura', () => {
  const { unidade, dezena, el } = montarFacil();

  unidade.value = '4';
  unidade.disparar('input');
  assert.equal(dezena.focado, true);

  dezena.value = '2';
  dezena.disparar('input');

  assert.equal(comporResultado(lerResultados(el)), 24);
});

test('multiplicação fácil: dezena avança para a unidade vazia', () => {
  const { unidade, dezena, el } = montarFacil();

  dezena.value = '2';
  dezena.disparar('input');
  assert.equal(unidade.focado, true);

  unidade.value = '4';
  unidade.disparar('input');

  assert.equal(comporResultado(lerResultados(el)), 24);
});

test('multiplicação fácil: Backspace e setas navegam sem prender o foco', () => {
  const { unidade, dezena, el } = montarFacil();
  let prevencoes = 0;
  const evento = (key) => ({ key, preventDefault() { prevencoes += 1; } });

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el,
      ordemFoco: ordemFocoMultiplicacao(2, false),
      indice: 1,
      colunas: 2,
      usarOrdemFoco: true,
      campo: dezena,
    }),
    true,
  );
  assert.equal(unidade.focado, true);
  assert.equal(prevencoes, 1);

  assert.equal(
    tratarTeclaResultado(evento('ArrowLeft'), {
      el, ordemFoco: [], indice: 0, colunas: 2, usarOrdemFoco: false, campo: unidade,
    }),
    true,
  );
  assert.equal(dezena.focado, true);
  assert.equal(
    tratarTeclaResultado(evento('ArrowRight'), {
      el, ordemFoco: [], indice: 1, colunas: 2, usarOrdemFoco: false, campo: dezena,
    }),
    true,
  );
  assert.equal(unidade.focado, true);
});

test('multiplicação fácil: leitura usa data-coluna mesmo com DOM fora de ordem', () => {
  const unidade = campoInterativo('6');
  const dezena = campoInterativo('2');
  const centena = campoInterativo('1');
  unidade.dataset.coluna = '0';
  dezena.dataset.coluna = '1';
  centena.dataset.coluna = '2';
  const el = {
    conta: {
      querySelectorAll(seletor) {
        return seletor === '.resultado-input'
          ? [centena, unidade, dezena]
          : [];
      },
    },
  };

  assert.deepEqual(lerResultados(el), ['6', '2', '1']);
  assert.equal(comporResultado(lerResultados(el)), 126);
});

function montarMedioComTransporte() {
  const unidade = campoInterativo();
  const transporte = campoInterativo();
  const dezena = campoInterativo();
  const centena = campoInterativo();
  unidade.dataset.coluna = '0';
  transporte.dataset.coluna = '1';
  dezena.dataset.coluna = '1';
  centena.dataset.coluna = '2';
  const el = {
    conta: contaComCampos({
      '.resultado-input[data-coluna="0"]': unidade,
      '.caixa-vai-um[data-coluna="1"]': transporte,
      '.resultado-input[data-coluna="1"]': dezena,
      '.resultado-input[data-coluna="2"]': centena,
    }),
    btnValidar: {
      cliques: 0,
      click() {
        this.cliques += 1;
      },
    },
  };
  const ordemFoco = ordemFocoMultiplicacao(3, true, true);
  const contexto = {
    el,
    ordemFoco,
    colunas: 3,
    soma: false,
    multiplicacao: true,
    subtracaoDificil: false,
    multiplicacaoFlexivel: false,
  };
  configurarEntradaResultado(unidade, 0, contexto);
  configurarEntradaResultado(dezena, 1, contexto);
  configurarEntradaResultado(centena, 2, contexto);

  const documentOriginal = global.document;
  global.document = {
    createElement: () => transporte,
  };
  try {
    criarCaixaVaiUmMultiplicacao(6, el, ordemFoco);
  } finally {
    global.document = documentOriginal;
  }

  return {
    unidade, transporte, dezena, centena, el, ordemFoco,
  };
}

test('multiplicação média: unidade -> transporte -> dezena -> centena', () => {
  const {
    unidade, transporte, dezena, centena, el,
  } = montarMedioComTransporte();

  unidade.value = '6';
  unidade.disparar('input');
  assert.equal(transporte.focado, true);

  transporte.value = '1';
  transporte.disparar('input');
  assert.equal(dezena.focado, true);

  dezena.value = '2';
  dezena.disparar('input');
  assert.equal(centena.focado, true);

  centena.value = '1';
  centena.disparar('input');

  assert.equal(comporResultado(lerResultados(el)), 126);
});

test('multiplicação média: Backspace volta centena -> dezena -> transporte -> unidade', () => {
  const {
    unidade, transporte, dezena, centena, el, ordemFoco,
  } = montarMedioComTransporte();
  let prevencoes = 0;
  const evento = (key) => ({ key, preventDefault() { prevencoes += 1; } });

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el, ordemFoco, indice: 2, colunas: 3, usarOrdemFoco: true, campo: centena,
    }),
    true,
  );
  assert.equal(dezena.focado, true);

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el, ordemFoco, indice: 1, colunas: 3, usarOrdemFoco: true, campo: dezena,
    }),
    true,
  );
  assert.equal(transporte.focado, true);

  dezena.focado = false;
  transporte.value = '';
  transporte.disparar('keydown', evento('Backspace'));
  assert.equal(unidade.focado, true);
  assert.equal(prevencoes, 3);
});

test('multiplicação média: Enter no transporte valida a resposta', () => {
  const { transporte, el } = montarMedioComTransporte();
  let prevencoes = 0;

  transporte.disparar('keydown', {
    key: 'Enter',
    preventDefault() {
      prevencoes += 1;
    },
  });

  assert.equal(el.btnValidar.cliques, 1);
  assert.equal(prevencoes, 1);
});
