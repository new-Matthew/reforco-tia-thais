'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Tutor = require('../../main/resources/static/tutor.js');
const app = require('../../main/resources/static/app.js');

const RAIZ_ESTATICA = path.resolve(__dirname, '../../main/resources/static');
const RAIZ_DOCS = path.resolve(__dirname, '../../../docs');

function questaoSoma() {
  return {
    operacao: 'SOMA',
    dificuldade: 'FACIL',
    tipoNumero: 'INTEIROS',
    numeroA: 27,
    numeroB: 15,
  };
}

function diagnosticoSoma() {
  return {
    itens: [
      {
        chave: 'resultado:0',
        categoria: 'unidade',
        rotulo: 'o resultado final na unidade',
        valor: '2',
      },
      {
        chave: 'resultado:1',
        categoria: 'dezena',
        rotulo: 'o resultado final na dezena',
        valor: '3',
      },
    ],
    divergentes: [
      {
        chave: 'resultado:1',
        categoria: 'dezena',
        rotulo: 'o resultado final na dezena',
        valor: '3',
      },
    ],
    mensagem: 'A unidade está certa! Confira a dezena.',
  };
}

function criarElementos() {
  return {
    btnExplicarErro: { hidden: true, disabled: true },
    btnTutorial: { hidden: false, disabled: false },
    tutorStatus: { textContent: '', hidden: true },
    tutorConteudo: { hidden: true },
    tutorExplicacao: { textContent: '', hidden: true },
    tutorPassos: { hidden: true },
    tutorPassoTexto: { textContent: '' },
    tutorPassoIndicador: { textContent: '' },
    tutorAnterior: { disabled: true },
    tutorProximo: { disabled: true },
  };
}

function respostaFalsa(dados, ok = true, status = 200) {
  return {
    ok,
    status,
    async json() {
      return dados;
    },
  };
}

test('montarRequisicaoTutor envia operação, números, valores digitados e diagnóstico', () => {
  const requisicao = Tutor.montarRequisicaoTutor(
    questaoSoma(),
    diagnosticoSoma(),
    'EXPLICAR_ERRO',
  );

  assert.equal(requisicao.modo, 'EXPLICAR_ERRO');
  assert.equal(requisicao.operacao, 'SOMA');
  assert.equal(requisicao.dificuldade, 'FACIL');
  assert.equal(requisicao.tipoNumero, 'INTEIROS');
  assert.equal(requisicao.numeroA, 27);
  assert.equal(requisicao.numeroB, 15);
  assert.deepEqual(requisicao.valoresDigitados, [
    { rotulo: 'o resultado final na unidade', categoria: 'unidade', valor: '2' },
    { rotulo: 'o resultado final na dezena', categoria: 'dezena', valor: '3' },
  ]);
  assert.deepEqual(requisicao.divergentes, [
    {
      rotulo: 'o resultado final na dezena',
      categoria: 'dezena',
      valorDigitado: '3',
    },
  ]);
  assert.equal(requisicao.mensagemDiagnostico, 'A unidade está certa! Confira a dezena.');
});

test('montarRequisicaoTutor ignora campos vazios e inclui números de fração', () => {
  const requisicao = Tutor.montarRequisicaoTutor({
    operacao: 'SUBTRACAO',
    dificuldade: 'MEDIO',
    tipoNumero: 'FRACOES',
    numeroA: 1,
    numeroB: 2,
    denominadorA: 2,
    denominadorB: 4,
    denominadorComum: 4,
  }, { itens: [{ rotulo: 'denominador', valor: '' }], divergentes: [] }, 'TUTORIAL');

  assert.equal(requisicao.modo, 'TUTORIAL');
  assert.equal(requisicao.denominadorA, 2);
  assert.equal(requisicao.denominadorB, 4);
  assert.equal(requisicao.denominadorComum, 4);
  assert.deepEqual(requisicao.valoresDigitados, []);
  assert.equal(requisicao.numeroC, undefined);
});

test('montarRequisicaoTutor rejeita questão ou modo inválido', () => {
  assert.throws(() => Tutor.montarRequisicaoTutor(null, {}, 'TUTORIAL'), TypeError);
  assert.throws(() => Tutor.montarRequisicaoTutor(questaoSoma(), {}, 'OUTRO'), RangeError);
});

test('resolverUrlTutor deriva o endpoint dedicado a partir da API do jogo', () => {
  assert.equal(Tutor.resolverUrlTutor('/api/jogo'), '/api/tutor/explicar');
  assert.equal(Tutor.resolverUrlTutor('/api/jogo/'), '/api/tutor/explicar');
  assert.equal(
    Tutor.resolverUrlTutor('https://reforco-tia-thais.onrender.com/api/jogo'),
    'https://reforco-tia-thais.onrender.com/api/tutor/explicar',
  );
  assert.equal(Tutor.resolverUrlTutor('https://exemplo.test/api'), 'https://exemplo.test/api/tutor/explicar');
  assert.equal(Tutor.resolverUrlTutor('/api/tutor'), '/api/tutor/explicar');
  assert.equal(Tutor.resolverUrlTutor(''), '/api/tutor/explicar');
});

test('dividirPassosTutorial remove numeração e limita a quatro passos', () => {
  const passos = Tutor.dividirPassosTutorial(
    '1. Alinhe os números.\n2) Some a unidade.\nPasso 3: Some a dezena.\n4. Confira.\n5. Extra.',
  );
  assert.deepEqual(passos, [
    'Alinhe os números.',
    'Some a unidade.',
    'Some a dezena.',
    'Confira.',
  ]);
});

test('normalizarRespostaTutor aceita explicação e tutorial do backend', () => {
  const requisicao = Tutor.montarRequisicaoTutor(
    questaoSoma(), diagnosticoSoma(), 'EXPLICAR_ERRO');

  const explicacao = Tutor.normalizarRespostaTutor({
    modo: 'EXPLICAR_ERRO',
    explicacao: 'Você esqueceu o vai um na dezena. Tente somar com calma!',
    fallback: false,
    origem: 'OPENROUTER',
  }, requisicao, 'EXPLICAR_ERRO');
  assert.equal(explicacao.fallback, false);
  assert.equal(explicacao.origem, 'OPENROUTER');
  assert.equal(explicacao.explicacao, 'Você esqueceu o vai um na dezena. Tente somar com calma!');

  const tutorial = Tutor.normalizarRespostaTutor({
    modo: 'TUTORIAL',
    passos: ['Alinhe os números.', 'Some a unidade.', 'Some a dezena.'],
    fallback: false,
    origem: 'OPENROUTER',
  }, requisicao, 'TUTORIAL');
  assert.equal(tutorial.modo, 'TUTORIAL');
  assert.equal(tutorial.passos.length, 3);
  assert.equal(tutorial.explicacao, null);
});

test('normalizarRespostaTutor cai no fallback local em resposta inválida', () => {
  const requisicao = Tutor.montarRequisicaoTutor(
    questaoSoma(), diagnosticoSoma(), 'EXPLICAR_ERRO');

  const resposta = Tutor.normalizarRespostaTutor(null, requisicao, 'EXPLICAR_ERRO');
  assert.equal(resposta.fallback, true);
  assert.equal(resposta.origem, 'LOCAL');
  assert.match(resposta.explicacao, /Vamos entender juntos!/);
  assert.match(resposta.explicacao, /resultado final na dezena/);
  assert.match(resposta.explicacao, /Dica:/);
  assert.doesNotMatch(resposta.explicacao, /\b42\b/);
});

test('respostaFallbackTutor monta tutorial com 2 a 4 passos por operação', () => {
  for (const operacao of ['SOMA', 'SUBTRACAO', 'MULTIPLICACAO', 'DIVISAO']) {
    const requisicao = {
      modo: 'TUTORIAL',
      operacao,
      tipoNumero: 'INTEIROS',
      numeroA: 27,
      numeroB: 15,
    };
    const resposta = Tutor.respostaFallbackTutor(requisicao);
    assert.equal(resposta.modo, 'TUTORIAL');
    assert.equal(resposta.fallback, true);
    assert.ok(resposta.passos.length >= 2 && resposta.passos.length <= 4);
    assert.match(resposta.passos[0], /27/);
    assert.match(resposta.passos[0], /15/);
  }
});

test('criarNavegacaoTutorial navega sem sair dos limites', () => {
  const navegacao = Tutor.criarNavegacaoTutorial(['Um', 'Dois', 'Três']);

  assert.equal(navegacao.atual(), 'Um');
  assert.deepEqual(navegacao.posicao(), { atual: 1, total: 3 });
  assert.equal(navegacao.temAnterior(), false);
  assert.equal(navegacao.temProximo(), true);

  assert.equal(navegacao.proximo(), 'Dois');
  assert.equal(navegacao.proximo(), 'Três');
  assert.equal(navegacao.proximo(), 'Três');
  assert.equal(navegacao.temProximo(), false);
  assert.equal(navegacao.anterior(), 'Dois');
  assert.equal(navegacao.anterior(), 'Um');
  assert.equal(navegacao.anterior(), 'Um');
  assert.equal(navegacao.indice, 0);
});

test('botões do tutor ficam clicáveis e Explicar destaca quando há erro', () => {
  const el = criarElementos();
  el.btnExplicarErro.classList = {
    classes: new Set(),
    toggle(nome, ativo) {
      if (ativo) this.classes.add(nome);
      else this.classes.delete(nome);
    },
  };
  const estado = {
    questao: questaoSoma(),
    carregando: false,
    validando: false,
    questaoRespondida: false,
    podeExplicarErro: false,
    tutorCarregando: false,
    tutorNavegacao: null,
  };

  app.atualizarBotoesTutor(estado, el);
  assert.equal(el.btnExplicarErro.hidden, false);
  assert.equal(el.btnExplicarErro.disabled, false);
  assert.equal(el.btnTutorial.disabled, false);
  assert.match(el.btnExplicarErro.title, /Conferir resposta/);
  assert.equal(el.btnExplicarErro.classList.classes.has('tutor-btn-pronto'), false);

  estado.podeExplicarErro = true;
  app.atualizarBotoesTutor(estado, el);
  assert.equal(el.btnExplicarErro.disabled, false);
  assert.equal(el.btnExplicarErro.classList.classes.has('tutor-btn-pronto'), true);
  assert.match(el.btnExplicarErro.title, /Explicar o erro/);

  estado.questaoRespondida = true;
  app.atualizarBotoesTutor(estado, el);
  assert.equal(el.btnExplicarErro.classList.classes.has('tutor-btn-pronto'), false);

  estado.tutorCarregando = true;
  app.atualizarBotoesTutor(estado, el);
  assert.equal(el.btnExplicarErro.disabled, true);
  assert.equal(el.btnTutorial.disabled, true);
});

test('botões do tutor continuam clicáveis sem questão para orientar o aluno', () => {
  const el = criarElementos();
  const estado = {
    questao: null,
    carregando: false,
    validando: false,
    tutorCarregando: false,
    tutorNavegacao: null,
  };

  app.atualizarBotoesTutor(estado, el);
  assert.equal(el.btnExplicarErro.hidden, false);
  assert.equal(el.btnExplicarErro.disabled, false);
  assert.equal(el.btnTutorial.disabled, false);
  assert.match(el.btnTutorial.title, /Carregue uma questão/);
});

test('pedirAjudaTutor orienta o aluno e não chama o servidor antes de um erro', async () => {
  const el = criarElementos();
  const estado = {
    questao: questaoSoma(),
    carregando: false,
    validando: false,
    tutorCarregando: false,
    podeExplicarErro: false,
    ultimoDiagnostico: diagnosticoSoma(),
  };
  let chamadas = 0;

  const resposta = await app.pedirAjudaTutor(estado, el, 'EXPLICAR_ERRO', {
    fetch: async () => {
      chamadas += 1;
      return respostaFalsa({});
    },
  });

  assert.equal(resposta, null);
  assert.equal(chamadas, 0);
  assert.match(el.tutorStatus.textContent, /Conferir resposta/);
  assert.equal(el.tutorStatus.hidden, false);
});

test('pedirAjudaTutor explica que é preciso carregar uma questão antes de usar', async () => {
  const el = criarElementos();
  const estado = {
    questao: null,
    carregando: false,
    validando: false,
    tutorCarregando: false,
    tutorNavegacao: null,
  };
  let chamadas = 0;

  const resposta = await app.pedirAjudaTutor(estado, el, 'TUTORIAL', {
    fetch: async () => {
      chamadas += 1;
      return respostaFalsa({});
    },
  });

  assert.equal(resposta, null);
  assert.equal(chamadas, 0);
  assert.match(el.tutorStatus.textContent, /Carregue uma questão primeiro/);
  assert.match(el.tutorStatus.textContent, /spring-boot:run/);
  assert.equal(el.tutorStatus.hidden, false);
});

test('ativo Explicar por que errei envia o diagnóstico e mostra a explicação', async () => {
  const el = criarElementos();
  const estado = {
    questao: questaoSoma(),
    carregando: false,
    validando: false,
    questaoRespondida: false,
    tutorCarregando: false,
    tutorNavegacao: null,
    podeExplicarErro: true,
    ultimoDiagnostico: diagnosticoSoma(),
  };
  const chamadas = [];

  const resposta = await app.pedirAjudaTutor(estado, el, 'EXPLICAR_ERRO', {
    fetch: async (url, opcoes) => {
      chamadas.push({ url, opcoes });
      return respostaFalsa({
        modo: 'EXPLICAR_ERRO',
        explicacao: 'Confira o vai um que vai para a dezena.',
        fallback: false,
        origem: 'OPENROUTER',
      });
    },
  });

  assert.equal(chamadas.length, 1);
  assert.equal(chamadas[0].url, '/api/tutor/explicar');
  assert.equal(chamadas[0].opcoes.method, 'POST');
  const corpo = JSON.parse(chamadas[0].opcoes.body);
  assert.equal(corpo.modo, 'EXPLICAR_ERRO');
  assert.equal(corpo.numeroA, 27);
  assert.equal(corpo.divergentes[0].rotulo, 'o resultado final na dezena');
  assert.equal(resposta.fallback, false);
  assert.equal(el.tutorExplicacao.textContent, 'Confira o vai um que vai para a dezena.');
  assert.equal(el.tutorExplicacao.hidden, false);
  assert.equal(el.tutorConteudo.hidden, false);
  assert.equal(el.tutorPassos.hidden, true);
  assert.equal(el.tutorStatus.hidden, true);
});

test('fallback local assume quando o OpenRouter responde 429 ou o servidor falha', async () => {
  for (const falha of [
    async () => respostaFalsa({ erro: 'limite' }, false, 429),
    async () => {
      throw new Error('rede indisponível');
    },
  ]) {
    const el = criarElementos();
    const estado = {
      questao: questaoSoma(),
      carregando: false,
      validando: false,
      questaoRespondida: false,
      tutorCarregando: false,
      tutorNavegacao: null,
      podeExplicarErro: true,
      ultimoDiagnostico: diagnosticoSoma(),
    };

    const resposta = await app.pedirAjudaTutor(estado, el, 'EXPLICAR_ERRO', {
      fetch: falha,
    });

    assert.equal(resposta.fallback, true);
    assert.equal(resposta.origem, 'LOCAL');
    assert.match(el.tutorExplicacao.textContent, /Vamos entender juntos!/);
    assert.match(el.tutorExplicacao.textContent, /resultado final na dezena/);
    assert.equal(el.tutorConteudo.hidden, false);
    assert.match(el.tutorStatus.textContent, /explicação local/);
  }
});

test('tutorial didático busca uma vez e navega pelos passos sem recarregar a lousa', async () => {
  const el = criarElementos();
  const questao = questaoSoma();
  const estado = {
    questao,
    carregando: false,
    validando: false,
    questaoRespondida: false,
    tutorCarregando: false,
    tutorNavegacao: null,
    podeExplicarErro: false,
    ultimoDiagnostico: diagnosticoSoma(),
  };
  let chamadas = 0;

  const resposta = await app.pedirAjudaTutor(estado, el, 'TUTORIAL', {
    fetch: async () => {
      chamadas += 1;
      return respostaFalsa({
        modo: 'TUTORIAL',
        passos: ['Alinhe os números.', 'Some a unidade.', 'Confira o vai um.'],
        fallback: false,
        origem: 'OPENROUTER',
      });
    },
  });

  assert.equal(chamadas, 1);
  assert.equal(resposta.passos.length, 3);
  assert.equal(el.tutorPassos.hidden, false);
  assert.equal(el.tutorExplicacao.hidden, true);
  assert.equal(el.tutorPassoTexto.textContent, 'Alinhe os números.');
  assert.equal(el.tutorPassoIndicador.textContent, 'Passo 1 de 3');
  assert.equal(el.tutorAnterior.disabled, true);
  assert.equal(el.tutorProximo.disabled, false);

  assert.equal(app.navegarTutorial(estado, el, 1), 'Some a unidade.');
  assert.equal(el.tutorPassoIndicador.textContent, 'Passo 2 de 3');
  assert.equal(el.tutorAnterior.disabled, false);
  assert.equal(app.navegarTutorial(estado, el, 1), 'Confira o vai um.');
  assert.equal(el.tutorPassoIndicador.textContent, 'Passo 3 de 3');
  assert.equal(el.tutorProximo.disabled, true);
  assert.equal(app.navegarTutorial(estado, el, -1), 'Some a unidade.');
  assert.equal(chamadas, 1);
  assert.equal(estado.questao, questao);
});

test('tutorial didático também usa passos locais quando o servidor falha', async () => {
  const el = criarElementos();
  const estado = {
    questao: questaoSoma(),
    carregando: false,
    validando: false,
    questaoRespondida: false,
    tutorCarregando: false,
    tutorNavegacao: null,
    podeExplicarErro: false,
    ultimoDiagnostico: diagnosticoSoma(),
  };

  const resposta = await app.pedirAjudaTutor(estado, el, 'TUTORIAL', {
    fetch: async () => respostaFalsa({ erro: 'indisponível' }, false, 500),
  });

  assert.equal(resposta.fallback, true);
  assert.ok(resposta.passos.length >= 2 && resposta.passos.length <= 4);
  assert.match(el.tutorPassoTexto.textContent, /27/);
  assert.match(el.tutorStatus.textContent, /explicação local/);
});

test('reiniciarTutor esconde o botão de erro e limpa o conteúdo ao trocar de questão', () => {
  const el = criarElementos();
  const estado = {
    questao: questaoSoma(),
    carregando: false,
    validando: false,
    questaoRespondida: false,
    podeExplicarErro: true,
    ultimoDiagnostico: diagnosticoSoma(),
    tutorCarregando: false,
    tutorNavegacao: TutorialNavegacao(),
    tutorPedido: 3,
  };

  app.reiniciarTutor(estado, el);

  assert.equal(estado.podeExplicarErro, false);
  assert.equal(estado.ultimoDiagnostico, null);
  assert.equal(estado.tutorNavegacao, null);
  assert.equal(estado.tutorPedido, 4);
  assert.equal(el.btnExplicarErro.hidden, false);
  assert.equal(el.btnExplicarErro.disabled, false);
  assert.equal(el.tutorConteudo.hidden, true);
  assert.equal(el.tutorStatus.hidden, true);
});

function TutorialNavegacao() {
  return {
    atual: () => 'Um',
    temAnterior: () => false,
    temProximo: () => false,
  };
}

test('index.html e docs expõem o painel do tutor sem chaves de API', () => {
  const html = fs.readFileSync(path.join(RAIZ_ESTATICA, 'index.html'), 'utf8');
  for (const id of [
    'tutor-painel',
    'btn-explicar-erro',
    'btn-tutorial',
    'tutor-status',
    'tutor-conteudo',
    'tutor-explicacao',
    'tutor-passos',
    'tutor-passo-texto',
    'tutor-passo-indicador',
    'tutor-passos-anterior',
    'tutor-passos-proximo',
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html deve ter #${id}`);
  }
  assert.doesNotMatch(html, /id="btn-explicar-erro"[^>]*hidden/);
  assert.doesNotMatch(html, /id="btn-tutorial"[^>]*disabled/);
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((match) => match[1].split('?')[0]);
  assert.ok(scripts.indexOf('tutor.js') >= 0);
  assert.ok(scripts.indexOf('tutor.js') < scripts.indexOf('app.js'));

  for (const raiz of [RAIZ_ESTATICA, RAIZ_DOCS]) {
    for (const arquivo of ['index.html', 'app.js', 'tutor.js']) {
      const conteudo = fs.readFileSync(path.join(raiz, arquivo), 'utf8');
      assert.doesNotMatch(conteudo, /OPENROUTER_API_KEY/);
      assert.doesNotMatch(conteudo, /Authorization:\s*Bearer\s+sk-/);
    }
  }
});
