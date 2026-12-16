'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ_ESTATICA = path.resolve(__dirname, '../../main/resources/static');
const RAIZ_DOCS = path.resolve(__dirname, '../../../docs');

const MODULOS = [
  {
    arquivo: 'calculos.js',
    global: 'Calculos',
    amostra: ['digitosDe', 'montarArrayVaiUm', 'montarArrayEmprestimos', 'comporResultado', 'quantidadeDigitos'],
  },
  {
    arquivo: 'multiplicacao.js',
    global: 'Multiplicacao',
    amostra: ['montarModeloMultiplicacaoDificil', 'calcularVaiUmMultiplicacao', 'seletoresDicaAtualMultiplicacaoDificil'],
  },
  {
    arquivo: 'divisao.js',
    global: 'Divisao',
    amostra: ['montarModeloDivisaoDificil', 'comporQuocienteDivisaoEtapas', 'ehDivisaoDificil'],
  },
  {
    arquivo: 'adicao-subtracao.js',
    global: 'AdicaoSubtracao',
    amostra: ['montarModeloSomaDificil', 'montarModeloSubtracaoDificil', 'seletoresDicaAtualSomaDificil'],
  },
  {
    arquivo: 'fracao.js',
    global: 'Fracao',
    amostra: ['denominadorComumFracoes', 'fracoesEquivalentes', 'avaliarEtapasFracaoDificil'],
  },
  {
    arquivo: 'progressao.js',
    global: 'Progressao',
    amostra: ['niveisDificuldade', 'resolverProgresso', 'seletoresDicaAtual'],
  },
  {
    arquivo: 'feedback-conferencia.js',
    global: 'FeedbackConferencia',
    amostra: ['diagnosticar', 'montarMensagem', 'valoresIguais', 'limparDestaque'],
  },
  {
    arquivo: 'tutor.js',
    global: 'Tutor',
    amostra: ['montarRequisicaoTutor', 'normalizarRespostaTutor', 'criarNavegacaoTutorial', 'resolverUrlTutor'],
  },
];

function scriptsDe(html) {
  return [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1].split('?')[0]);
}

function carregarNoNavegador() {
  const janela = {
    location: { protocol: 'https:', hostname: 'localhost' },
  };
  const contexto = vm.createContext({ window: janela });
  const html = fs.readFileSync(path.join(RAIZ_ESTATICA, 'index.html'), 'utf8');
  for (const arquivo of scriptsDe(html)) {
    const codigo = fs.readFileSync(path.join(RAIZ_ESTATICA, arquivo), 'utf8');
    vm.runInContext(codigo, contexto, { filename: arquivo });
  }
  return janela;
}

test('os módulos extraídos expõem as funções usadas pelo app.js', () => {
  for (const modulo of MODULOS) {
    const api = require(path.join(RAIZ_ESTATICA, modulo.arquivo));
    for (const nome of modulo.amostra) {
      assert.equal(typeof api[nome], 'function', `${modulo.arquivo} deve exportar ${nome}`);
    }
  }
});

test('o app.js continua reexportando tudo o que os módulos exportam', () => {
  const app = require(path.join(RAIZ_ESTATICA, 'app.js'));
  for (const modulo of MODULOS) {
    const api = require(path.join(RAIZ_ESTATICA, modulo.arquivo));
    for (const nome of Object.keys(api)) {
      assert.equal(app[nome], api[nome], `app.js deve reexportar ${nome} de ${modulo.arquivo}`);
    }
  }
});

test('o index.html carrega os módulos na ordem de dependência antes do app.js', () => {
  const ordem = scriptsDe(fs.readFileSync(path.join(RAIZ_ESTATICA, 'index.html'), 'utf8'));
  const posicao = (arquivo) => {
    const indice = ordem.indexOf(arquivo);
    assert.notEqual(indice, -1, `index.html deve carregar ${arquivo}`);
    return indice;
  };
  assert.ok(posicao('lousa-foco.js') < posicao('calculos.js'));
  assert.ok(posicao('calculos.js') < posicao('multiplicacao.js'));
  assert.ok(posicao('calculos.js') < posicao('divisao.js'));
  assert.ok(posicao('divisao.js') < posicao('adicao-subtracao.js'));
  assert.ok(posicao('adicao-subtracao.js') < posicao('progressao.js'));
  assert.ok(posicao('miniplayer.js') < posicao('app.js'));
  assert.ok(posicao('feedback-conferencia.js') < posicao('tutor.js'));
  assert.ok(posicao('tutor.js') < posicao('app.js'));
  for (const modulo of MODULOS) {
    assert.ok(posicao(modulo.arquivo) < posicao('app.js'));
  }
});

test('a versão em docs repete exatamente os scripts da versão estática', () => {
  const estatica = scriptsDe(fs.readFileSync(path.join(RAIZ_ESTATICA, 'index.html'), 'utf8'));
  const docs = scriptsDe(fs.readFileSync(path.join(RAIZ_DOCS, 'index.html'), 'utf8'));
  assert.deepEqual(docs, estatica);
});

test('docs mantém cópias idênticas dos arquivos estáticos', () => {
  const arquivos = [
    'app.js',
    'calculos.js',
    'multiplicacao.js',
    'divisao.js',
    'adicao-subtracao.js',
    'fracao.js',
    'progressao.js',
    'lousa-foco.js',
    'dica-progressiva.js',
    'miniplayer.js',
    'feedback-conferencia.js',
    'tutor.js',
    'index.html',
    'style.css',
  ];
  for (const arquivo of arquivos) {
    const estatico = fs.readFileSync(path.join(RAIZ_ESTATICA, arquivo), 'utf8');
    const docs = fs.readFileSync(path.join(RAIZ_DOCS, arquivo), 'utf8');
    assert.equal(docs, estatico, `docs/${arquivo} deve ser idêntico ao estático`);
  }
});

test('os módulos funcionam no navegador sem require, respeitando a ordem do HTML', () => {
  const janela = carregarNoNavegador();
  for (const modulo of MODULOS) {
    assert.ok(janela[modulo.global], `window.${modulo.global} deve existir`);
    for (const nome of modulo.amostra) {
      assert.equal(typeof janela[modulo.global][nome], 'function');
    }
  }
  assert.equal(janela.Calculos.quantidadeDigitos(1234), 4);
  assert.equal(janela.Calculos.comporResultado(['6', '2', '1']), 126);
  assert.deepEqual(
    Array.from(janela.Calculos.montarArrayVaiUm(['1'], 2, [1, 1])),
    [1, 1, 0],
  );
  assert.equal(typeof janela.Multiplicacao.montarModeloMultiplicacaoDificil, 'function');
  assert.equal(janela.Progressao.niveisDificuldade('MULTIPLICACAO').includes('MEDIO'), true);
  assert.equal(janela.Tutor.resolverUrlTutor('/api/jogo'), '/api/tutor/explicar');
});
