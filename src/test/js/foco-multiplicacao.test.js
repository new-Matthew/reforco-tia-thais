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
  calcularVaiUmMultiplicacao,
  multiplicacaoPrecisaCentena,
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

function montarMedio({ numeroA, numeroB }) {
  const transporteNecessario = calcularVaiUmMultiplicacao(numeroA, numeroB);
  const precisaCentena = multiplicacaoPrecisaCentena(
    numeroA,
    numeroB,
    transporteNecessario,
  );
  const unidade = campoInterativo();
  const transporte = campoInterativo();
  const dezena = campoInterativo();
  const centena = campoInterativo();
  unidade.dataset.coluna = '0';
  transporte.dataset.coluna = '1';
  dezena.dataset.coluna = '1';
  centena.dataset.coluna = '2';

  const mapa = {
    '.resultado-input[data-coluna="0"]': unidade,
    '.resultado-input[data-coluna="1"]': dezena,
    '.resultado-input[data-coluna="2"]': centena,
  };
  if (transporteNecessario > 0) {
    mapa['.caixa-vai-um[data-coluna="1"]'] = transporte;
  }

  const el = {
    conta: contaComCampos(mapa),
    btnValidar: {
      cliques: 0,
      click() {
        this.cliques += 1;
      },
    },
  };
  const ordemFoco = ordemFocoMultiplicacao(
    3,
    transporteNecessario > 0,
    precisaCentena,
  );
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

  if (transporteNecessario > 0) {
    const documentOriginal = global.document;
    global.document = {
      createElement: () => transporte,
    };
    try {
      criarCaixaVaiUmMultiplicacao(6, el, ordemFoco);
    } finally {
      global.document = documentOriginal;
    }
  }

  const digitar = (campo, valor) => {
    campo.value = valor;
    campo.disparar('input');
  };

  return {
    unidade,
    transporte,
    dezena,
    centena,
    el,
    ordemFoco,
    precisaCentena,
    transporteNecessario,
    digitar,
  };
}

test('multiplicação média: 54 × 2 precisa de centena e unidade avança para a centena', () => {
  const conta = montarMedio({ numeroA: 54, numeroB: 2 });

  assert.equal(conta.transporteNecessario, 0);
  assert.equal(conta.precisaCentena, true);
  assert.deepEqual(conta.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 1 },
  ]);

  conta.digitar(conta.unidade, '8');
  assert.equal(conta.centena.focado, true);
  assert.equal(conta.dezena.focado, false);

  conta.digitar(conta.centena, '1');
  assert.equal(conta.dezena.focado, true);

  conta.digitar(conta.dezena, '0');
  assert.equal(comporResultado(lerResultados(conta.el)), 108);
});

test('multiplicação média: 32 × 2 não precisa de centena e unidade avança para a dezena', () => {
  const conta = montarMedio({ numeroA: 32, numeroB: 2 });

  assert.equal(conta.transporteNecessario, 0);
  assert.equal(conta.precisaCentena, false);
  assert.deepEqual(conta.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
  ]);

  conta.digitar(conta.unidade, '4');
  assert.equal(conta.dezena.focado, true);
  assert.equal(conta.centena.focado, false);

  conta.digitar(conta.dezena, '6');
  assert.equal(comporResultado(lerResultados(conta.el)), 64);
});

test('multiplicação média: 34 × 6 com transporte e centena segue unidade -> vaiUm -> centena -> dezena', () => {
  const conta = montarMedio({ numeroA: 34, numeroB: 6 });

  assert.equal(conta.transporteNecessario, 2);
  assert.equal(conta.precisaCentena, true);
  assert.deepEqual(conta.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 1 },
  ]);

  conta.digitar(conta.unidade, '4');
  assert.equal(conta.transporte.focado, true);

  conta.digitar(conta.transporte, '2');
  assert.equal(conta.centena.focado, true);

  conta.digitar(conta.centena, '2');
  assert.equal(conta.dezena.focado, true);

  conta.digitar(conta.dezena, '0');
  assert.equal(comporResultado(lerResultados(conta.el)), 204);
});

test('multiplicação média: 16 × 2 com transporte e sem centena segue unidade -> vaiUm -> dezena', () => {
  const conta = montarMedio({ numeroA: 16, numeroB: 2 });

  assert.equal(conta.transporteNecessario, 1);
  assert.equal(conta.precisaCentena, false);
  assert.deepEqual(conta.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
  ]);

  conta.digitar(conta.unidade, '2');
  assert.equal(conta.transporte.focado, true);

  conta.digitar(conta.transporte, '1');
  assert.equal(conta.dezena.focado, true);

  conta.digitar(conta.dezena, '3');
  assert.equal(comporResultado(lerResultados(conta.el)), 32);
});

test('multiplicação média: Backspace volta dezena -> centena -> unidade', () => {
  const conta = montarMedio({ numeroA: 54, numeroB: 2 });
  let prevencoes = 0;
  const evento = (key) => ({ key, preventDefault() { prevencoes += 1; } });

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el: conta.el,
      ordemFoco: conta.ordemFoco,
      indice: 1,
      colunas: 3,
      usarOrdemFoco: true,
      campo: conta.dezena,
    }),
    true,
  );
  assert.equal(conta.centena.focado, true);

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el: conta.el,
      ordemFoco: conta.ordemFoco,
      indice: 2,
      colunas: 3,
      usarOrdemFoco: true,
      campo: conta.centena,
    }),
    true,
  );
  assert.equal(conta.unidade.focado, true);
  assert.equal(prevencoes, 2);
});

test('multiplicação média: Backspace volta dezena -> centena -> transporte -> unidade', () => {
  const conta = montarMedio({ numeroA: 34, numeroB: 6 });
  let prevencoes = 0;
  const evento = (key) => ({ key, preventDefault() { prevencoes += 1; } });

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el: conta.el,
      ordemFoco: conta.ordemFoco,
      indice: 1,
      colunas: 3,
      usarOrdemFoco: true,
      campo: conta.dezena,
    }),
    true,
  );
  assert.equal(conta.centena.focado, true);

  assert.equal(
    tratarTeclaResultado(evento('Backspace'), {
      el: conta.el,
      ordemFoco: conta.ordemFoco,
      indice: 2,
      colunas: 3,
      usarOrdemFoco: true,
      campo: conta.centena,
    }),
    true,
  );
  assert.equal(conta.transporte.focado, true);

  conta.unidade.focado = false;
  conta.transporte.value = '';
  conta.transporte.disparar('keydown', evento('Backspace'));
  assert.equal(conta.unidade.focado, true);
  assert.equal(prevencoes, 3);
});

test('multiplicação média: Enter no transporte valida a resposta', () => {
  const conta = montarMedio({ numeroA: 34, numeroB: 6 });
  let prevencoes = 0;

  conta.transporte.disparar('keydown', {
    key: 'Enter',
    preventDefault() {
      prevencoes += 1;
    },
  });

  assert.equal(conta.el.btnValidar.cliques, 1);
  assert.equal(prevencoes, 1);
});
