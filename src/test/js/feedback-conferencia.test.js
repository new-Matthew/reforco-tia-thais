'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const Feedback = require(path.resolve(
  __dirname,
  '../../main/resources/static/feedback-conferencia.js',
));
const app = require(path.resolve(
  __dirname,
  '../../main/resources/static/app.js',
));

function item(valor, esperado, categoria, rotulo, extras = {}) {
  return {
    chave: categoria + ':' + rotulo,
    categoria,
    rotulo,
    valor,
    esperado,
    casas: 0,
    ...extras,
  };
}

function classesDe(...iniciais) {
  const conjunto = new Set(iniciais);
  return {
    conjunto,
    classList: {
      contains: (nome) => conjunto.has(nome),
      remove: (nome) => conjunto.delete(nome),
      add: (nome) => conjunto.add(nome),
    },
  };
}

test('valoresIguais aceita inteiros, vírgula decimal e casas fixas', () => {
  assert.equal(Feedback.valoresIguais('7', 7), true);
  assert.equal(Feedback.valoresIguais(' 12,5 ', 12.5), true);
  assert.equal(Feedback.valoresIguais('12,5', '12,50'), true);
  assert.equal(Feedback.valoresIguais('12,5', '12,50', 1), true);
  assert.equal(Feedback.valoresIguais('12,4', '12,50', 1), false);
  assert.equal(Feedback.valoresIguais('', 0), false);
  assert.equal(Feedback.valoresIguais('abc', 0), false);
});

test('rotuloResultado nomeia casas decimais e colunas inteiras', () => {
  assert.equal(Feedback.rotuloResultado(0, 2), 'os centésimos');
  assert.equal(Feedback.rotuloResultado(1, 2), 'os décimos');
  assert.equal(Feedback.rotuloResultado(2, 2), 'a unidade');
  assert.equal(Feedback.rotuloResultado(3, 2), 'a dezena');
  assert.equal(Feedback.rotuloResultado(0, 0), 'a unidade');
  assert.equal(Feedback.rotuloResultado(2, 0), 'a centena');
  assert.equal(Feedback.categoriaResultado(0, 2), 'casa');
  assert.equal(Feedback.categoriaResultado(2, 2), 'unidade');
});

test('diagnosticar marca tudo certo quando todos os campos conferem', () => {
  const diagnostico = Feedback.diagnosticar([
    item('5', 5, 'unidade', 'a unidade'),
    item('2', 2, 'dezena', 'a dezena'),
  ], { operacao: 'SOMA', tipoNumero: 'INTEIROS', dificuldade: 'FACIL' });

  assert.equal(diagnostico.todosCorretos, true);
  assert.equal(diagnostico.divergentes.length, 0);
  assert.equal(diagnostico.corretos.length, 2);
  assert.equal(diagnostico.mensagem, null);
});

test('diagnosticar ignora campos em branco e não considera tudo certo', () => {
  const diagnostico = Feedback.diagnosticar([
    item('5', 5, 'unidade', 'a unidade'),
    item('', 2, 'dezena', 'a dezena'),
  ], {});

  assert.equal(diagnostico.todosCorretos, false);
  assert.equal(diagnostico.pendentes.length, 1);
  assert.equal(diagnostico.divergentes.length, 0);
  assert.equal(diagnostico.mensagem, null);
});

test('mensagem elogia a unidade correta e aponta a coluna divergente', () => {
  const diagnostico = Feedback.diagnosticar([
    item('5', 5, 'unidade', 'a unidade'),
    item('2', 3, 'dezena', 'a dezena'),
  ], { operacao: 'SOMA', tipoNumero: 'INTEIROS', dificuldade: 'FACIL' });

  assert.equal(diagnostico.mensagem, 'A unidade está certa! Confira a dezena.');
});

test('mensagem de fração elogia o denominador comum correto', () => {
  const diagnostico = Feedback.diagnosticar([
    item('12', 12, 'mmc', 'o denominador comum'),
    item('5', 7, 'numerador', 'o numerador convertido da fração A'),
  ], { operacao: 'SOMA', tipoNumero: 'FRACOES', dificuldade: 'MEDIO' });

  assert.equal(
    diagnostico.mensagem,
    'O denominador comum está certo! Confira o numerador convertido da fração A.',
  );
});

test('mensagem de divisão elogia o quociente correto', () => {
  const diagnostico = Feedback.diagnosticar([
    item('12', 12, 'quociente', 'o quociente'),
    item('1', 0, 'resto', 'o resto'),
  ], { operacao: 'DIVISAO', tipoNumero: 'INTEIROS', dificuldade: 'FACIL' });

  assert.equal(
    diagnostico.mensagem,
    'O quociente está certo! Confira o resto.',
  );
});

test('mensagem de subtração difícil lembra do empréstimo', () => {
  const diagnostico = Feedback.diagnosticar([
    item('5', 5, 'unidade', 'a unidade'),
    item('0', '1', 'emprestimo', 'o empréstimo da dezena'),
  ], { operacao: 'SUBTRACAO', tipoNumero: 'INTEIROS', dificuldade: 'DIFICIL' });

  assert.match(diagnostico.mensagem, /A unidade está certa!/);
  assert.match(diagnostico.mensagem, /Confira o empréstimo da dezena\./);
  assert.match(diagnostico.mensagem, /pedir emprestado à casa vizinha da esquerda/);
});

test('mensagem de multiplicação sugere a tabuada e avisa sobre a vírgula', () => {
  const diagnostico = Feedback.diagnosticar([
    item('3', 4, 'linhaParcial', 'a linha do produto pelas unidades', {
      sugestaoTabuada: 7,
    }),
    item('1', 2, 'virgula', 'a vírgula'),
  ], { operacao: 'MULTIPLICACAO', tipoNumero: 'DECIMAIS', dificuldade: 'DIFICIL' });

  assert.match(diagnostico.mensagem, /Confira a linha do produto pelas unidades/);
  assert.match(diagnostico.mensagem, /desloque uma casa para a esquerda/);
  assert.match(diagnostico.mensagem, /Some as casas decimais/);
  assert.match(diagnostico.mensagem, /abra a tabuada do 7/);
  assert.equal(diagnostico.sugestaoTabuada, 7);
});

test('mensagem agrupa três rótulos diferentes com vírgulas e "e"', () => {
  const mensagem = Feedback.montarMensagem([
    item('1', 2, 'unidade', 'a unidade'),
    item('1', 2, 'dezena', 'a dezena'),
    item('1', 2, 'centena', 'a centena'),
  ], [], { operacao: 'SOMA' });

  assert.equal(mensagem, 'Confira a unidade, a dezena e a centena.');
});

test('limparDestaque remove a classe divergente apenas uma vez', () => {
  const campo = classesDe('resultado-input', Feedback.CLASSE_DIVERGENTE);

  assert.equal(Feedback.limparDestaque(campo), true);
  assert.equal(campo.conjunto.has(Feedback.CLASSE_DIVERGENTE), false);
  assert.equal(Feedback.limparDestaque(campo), false);
  assert.equal(Feedback.limparDestaque(null), false);
});

test('limparDestaqueConferencia esconde a mensagem ao editar o último campo', () => {
  const campo = classesDe(Feedback.CLASSE_DIVERGENTE);
  const el = {
    conta: { querySelector: () => null },
    feedback: { textContent: 'Confira a dezena.', hidden: false },
  };

  assert.equal(app.limparDestaqueConferencia(campo, el), true);
  assert.equal(el.feedback.hidden, true);
  assert.equal(el.feedback.textContent, '');
});

test('sugerirTabuada ignora fatores inválidos', () => {
  assert.equal(Feedback.sugerirTabuada(7), 'Se quiser, abra a tabuada do 7.');
  assert.equal(Feedback.sugerirTabuada(0), '');
  assert.equal(Feedback.sugerirTabuada('x'), '');
});

function campoFalso(valor, extras = {}) {
  return { value: String(valor), disabled: false, ...extras };
}

function criarConta(campos = {}, listas = {}) {
  return {
    querySelector(seletor) {
      return campos[seletor] ?? null;
    },
    querySelectorAll(seletor) {
      return listas[seletor] ?? [];
    },
  };
}

test('diagnosticarConferencia confere a soma coluna a coluna', () => {
  const unidade = campoFalso('8', { dataset: { coluna: '0' } });
  const dezena = campoFalso('3', { dataset: { coluna: '1' } });
  const el = {
    conta: criarConta({}, { '.resultado-input[data-coluna]': [unidade, dezena] }),
  };
  const estado = {
    questao: {
      operacao: 'SOMA',
      dificuldade: 'FACIL',
      tipoNumero: 'INTEIROS',
      numeroA: 23,
      numeroB: 15,
    },
    emprestimos: new Set(),
  };

  const correto = app.diagnosticarConferencia(estado, el);
  assert.equal(correto.todosCorretos, true);

  dezena.value = '4';
  const errado = app.diagnosticarConferencia(estado, el);
  assert.equal(errado.todosCorretos, false);
  assert.equal(errado.divergentes.length, 1);
  assert.equal(
    errado.mensagem,
    'A unidade está certa! Confira o resultado final na dezena.',
  );
});

test('diagnosticarConferencia aponta a coluna errada na multiplicação simples', () => {
  const unidade = campoFalso('6', { dataset: { coluna: '0' } });
  const dezena = campoFalso('3', { dataset: { coluna: '1' } });
  const el = {
    conta: criarConta({}, { '.resultado-input[data-coluna]': [unidade, dezena] }),
  };
  const estado = {
    questao: {
      operacao: 'MULTIPLICACAO',
      dificuldade: 'MEDIO',
      tipoNumero: 'INTEIROS',
      numeroA: 12,
      numeroB: 3,
    },
    emprestimos: new Set(),
  };

  assert.equal(app.diagnosticarConferencia(estado, el).todosCorretos, true);

  dezena.value = '4';
  const diagnostico = app.diagnosticarConferencia(estado, el);
  assert.equal(diagnostico.divergentes.length, 1);
  assert.match(diagnostico.mensagem, /Confira o resultado final na dezena\./);
  assert.equal(diagnostico.sugestaoTabuada, 3);
  assert.match(diagnostico.mensagem, /abra a tabuada do 3/);
});

test('diagnosticarConferencia valida quociente, subtração e resto da divisão média', () => {
  const campos = {
    '.divisao-quociente-parcial': campoFalso('1'),
    '.divisao-subtracao-parcial': campoFalso('12'),
    '.divisao-resto-parcial-input': campoFalso('2'),
    '.divisao-quociente-final': campoFalso('2'),
    '.divisao-subtracao-final': campoFalso('24'),
    '.divisao-resto-final-input': campoFalso('1'),
  };
  const el = { conta: criarConta(campos) };
  const estado = {
    questao: {
      operacao: 'DIVISAO',
      dificuldade: 'MEDIO',
      tipoNumero: 'INTEIROS',
      numeroA: 145,
      numeroB: 12,
    },
    emprestimos: new Set(),
  };

  assert.equal(app.diagnosticarConferencia(estado, el).todosCorretos, true);

  campos['.divisao-resto-final-input'].value = '0';
  const diagnostico = app.diagnosticarConferencia(estado, el);
  assert.equal(diagnostico.divergentes.length, 1);
  assert.equal(
    diagnostico.mensagem,
    'O quociente está certo! Confira o resto final.',
  );
});

test('diagnosticarConferencia valida MMC, conversões e resultado da fração', () => {
  const campos = {
    '.fracao-campo-comum': campoFalso('6'),
    '.fracao-conversao-fator[data-fracao="A"]': campoFalso('3'),
    '.fracao-conversao-numerador[data-fracao="A"]': campoFalso('3'),
    '.fracao-conversao-fator[data-fracao="B"]': campoFalso('2'),
    '.fracao-conversao-numerador[data-fracao="B"]': campoFalso('2'),
    '.fracao-campo-numerador': campoFalso('5'),
    '.fracao-campo-denominador': campoFalso('6'),
  };
  const el = { conta: criarConta(campos) };
  const estado = {
    questao: {
      operacao: 'SOMA',
      dificuldade: 'MEDIO',
      tipoNumero: 'FRACOES',
      numeroA: 1,
      denominadorA: 2,
      numeroB: 1,
      denominadorB: 3,
      denominador: 6,
      denominadorComum: 6,
      numeradorEquivalenteA: 3,
      numeradorEquivalenteB: 2,
    },
    emprestimos: new Set(),
  };

  assert.equal(app.diagnosticarConferencia(estado, el).todosCorretos, true);

  campos['.fracao-campo-numerador'].value = '4';
  const diagnostico = app.diagnosticarConferencia(estado, el);
  assert.equal(diagnostico.divergentes.length, 1);
  assert.equal(
    diagnostico.mensagem,
    'O denominador comum está certo! Confira o numerador final.',
  );
});

test('aplicarDiagnosticoFeedback destaca o campo divergente e mostra a mensagem', () => {
  const campo = classesDe('resultado-input');
  const el = {
    conta: {
      querySelectorAll() {
        return [];
      },
      querySelector(seletor) {
        return seletor === '.resultado-input[data-coluna="1"]' ? campo : null;
      },
    },
    feedback: { textContent: '', hidden: true },
    dica: { textContent: '', hidden: false },
  };
  const diagnostico = Feedback.diagnosticar([
    item('5', 5, 'unidade', 'a unidade'),
    item('2', 3, 'dezena', 'a dezena', {
      seletor: '.resultado-input[data-coluna="1"]',
    }),
  ], { operacao: 'SOMA', tipoNumero: 'INTEIROS', dificuldade: 'FACIL' });

  app.aplicarDiagnosticoFeedback(el, diagnostico);

  assert.equal(campo.conjunto.has(Feedback.CLASSE_DIVERGENTE), true);
  assert.equal(el.feedback.hidden, false);
  assert.equal(el.feedback.textContent, 'A unidade está certa! Confira a dezena.');
  assert.equal(el.dica.hidden, true);
});

test('pedir dica restaura a dica geral escondida pela conferência', () => {
  const dica = { textContent: '', hidden: true };
  const el = {
    conta: {
      querySelectorAll() {
        return [];
      },
      querySelector() {
        return null;
      },
    },
    feedback: { textContent: '', hidden: true },
    dica,
  };
  const estado = {
    questao: {
      operacao: 'SOMA',
      dificuldade: 'FACIL',
      tipoNumero: 'INTEIROS',
      numeroA: 23,
      numeroB: 15,
    },
  };

  app.mostrarDicaGeral(estado, el);

  assert.equal(dica.hidden, false);
  assert.match(dica.textContent, /Some os números/);
});

test('diagnosticarConferencia nomeia a origem e o destino do vai um', () => {
  const carry = campoFalso('0', { dataset: { coluna: '1' } });
  const el = {
    conta: criarConta({}, { '.caixa-vai-um[data-coluna]': [carry] }),
  };
  const estado = {
    questao: {
      operacao: 'SOMA',
      dificuldade: 'FACIL',
      tipoNumero: 'INTEIROS',
      numeroA: 27,
      numeroB: 15,
    },
  };

  const diagnostico = app.diagnosticarConferencia(estado, el);

  assert.equal(diagnostico.divergentes.length, 1);
  assert.equal(
    diagnostico.mensagem,
    "Confira o 'vai um' da unidade para a dezena.",
  );
});

test('diagnosticarConferencia nomeia a coluna do empréstimo', () => {
  const celula = campoFalso('', { dataset: { tipo: 'operandoA', coluna: '1' } });
  const el = {
    conta: criarConta(
      {},
      { '.celula-digito[data-tipo="operandoA"][data-coluna]': [celula] },
    ),
  };
  const estado = {
    questao: {
      operacao: 'SUBTRACAO',
      dificuldade: 'DIFICIL',
      tipoNumero: 'INTEIROS',
      numeroA: 52,
      numeroB: 28,
    },
    emprestimos: new Set(),
  };

  const diagnostico = app.diagnosticarConferencia(estado, el);

  assert.equal(diagnostico.divergentes.length, 1);
  assert.match(diagnostico.mensagem, /Confira o empréstimo da dezena\./);
});

test('diagnosticarConferencia separa as linhas e o resultado da multiplicação guiada', () => {
  const linhaUnidade = campoFalso('99', {
    dataset: { linha: 'resultadoUnidade', coluna: '1' },
  });
  const linhaDezena = campoFalso('99', {
    dataset: { linha: 'resultadoDezena', coluna: '1' },
  });
  const linhaSoma = campoFalso('99', {
    dataset: { linha: 'resultadoSoma', coluna: '0' },
  });
  const el = {
    conta: criarConta({}, {
      '.resultado-input-dificil[data-linha="resultadoUnidade"]': [linhaUnidade],
      '.resultado-input-dificil[data-linha="resultadoDezena"]': [linhaDezena],
      '.resultado-input-dificil[data-linha="resultadoSoma"]': [linhaSoma],
    }),
  };
  const estado = {
    questao: {
      operacao: 'MULTIPLICACAO',
      dificuldade: 'DIFICIL',
      tipoNumero: 'INTEIROS',
      numeroA: 986,
      numeroB: 48,
    },
  };

  const diagnostico = app.diagnosticarConferencia(estado, el);
  const mensagem = diagnostico.mensagem;

  assert.match(mensagem, /1ª linha parcial \(produto pela unidade\), na dezena/);
  assert.match(mensagem, /2ª linha parcial \(produto pela dezena\), na dezena/);
  assert.match(mensagem, /resultado final \(soma das parcelas\), na unidade/);
  assert.equal(diagnostico.sugestaoTabuada, 8);
});

test('diagnosticarConferencia diferencia os vai um da multiplicação guiada', () => {
  const carregar = (linha, coluna) => campoFalso('99', {
    dataset: { linha, coluna },
  });
  const el = {
    conta: criarConta({}, {
      '.caixa-vai-um[data-linha][data-coluna]': [
        carregar('carryUnidade', '1'),
        carregar('carryDezena', '1'),
        carregar('carrySoma', '1'),
      ],
    }),
  };
  const estado = {
    questao: {
      operacao: 'MULTIPLICACAO',
      dificuldade: 'DIFICIL',
      tipoNumero: 'INTEIROS',
      numeroA: 986,
      numeroB: 48,
    },
  };

  const mensagem = app.diagnosticarConferencia(estado, el).mensagem;

  assert.match(mensagem, /'vai um' da multiplicação pela unidade, na dezena/);
  assert.match(mensagem, /'vai um' da multiplicação pela dezena, na dezena/);
  assert.match(mensagem, /'vai um' da soma das parcelas, na dezena/);
});
