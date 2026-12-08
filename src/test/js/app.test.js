'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  TEMAS_POR_OPERACAO,
  TEMA_OPERACAO_PADRAO,
  temaDaOperacao,
  aplicarTemaOperacao,
  digitosDe,
  quantidadeColunas,
  quantidadeCaixasVaiUm,
  proximaDificuldade,
  niveisDificuldade,
  dificuldadePermitida,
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
  tratarTeclaVaiUm,
  tratarTeclaDivisao,
  ORDEM_CAMPOS_DIVISAO_MEDIA,
  ROTULOS_DIVISAO,
  ehDivisaoLonga,
  ehDivisaoMedia,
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
  TEMPO_INATIVIDADE_DICA,
  CLASSE_DICA_CARRY,
  LINHAS_MULTIPLICACAO_DIFICIL,
  tratarTeclaFluxoFoco,
} = require('../../main/resources/static/app.js');

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('temaDaOperacao mapeia cada operação para sua cor temática', () => {
  assert.equal(temaDaOperacao('SOMA'), 'verde');
  assert.equal(temaDaOperacao('SUBTRACAO'), 'rosa');
  assert.equal(temaDaOperacao('MULTIPLICACAO'), 'roxo');
  assert.equal(temaDaOperacao('DIVISAO'), 'laranja');
  assert.equal(temaDaOperacao('SOMA', 'FRACOES'), 'turquesa');
});

test('lousa da subtração decimal mantém colunas compactas e sem trilhas flexíveis', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /--largura-virgula:\s*16px/);
  assert.match(css, /repeat\(var\(--colunas-inteiras, 3\), minmax\(34px, 48px\)\)/);
  assert.match(css, /repeat\(var\(--casas-decimais, 2\), minmax\(28px, 36px\)\)/);
  assert.doesNotMatch(
    css,
    /\.conta\.conta-decimal\s*\{[^}]*?repeat\([^}]*?1fr/,
  );
});

test('tema rosa da subtração está definido no CSS com o tom pink bubblegum', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /body\[data-tema="rosa"\]\s*\{/);
  assert.match(css, /--tema-cor:\s*#ff69b4/);
});

test('temaDaOperacao usa o tema verde como padrão para operações desconhecidas', () => {
  assert.equal(temaDaOperacao('DESCONHECIDA'), TEMA_OPERACAO_PADRAO);
  assert.equal(temaDaOperacao(undefined), TEMA_OPERACAO_PADRAO);
  assert.equal(temaDaOperacao(null), TEMA_OPERACAO_PADRAO);
  assert.deepEqual(Object.keys(TEMAS_POR_OPERACAO), [
    'SOMA',
    'SUBTRACAO',
    'MULTIPLICACAO',
    'DIVISAO',
  ]);
});

test('aplicarTemaOperacao grava o tema no data attribute da raiz', () => {
  const raiz = { dataset: {} };

  assert.equal(aplicarTemaOperacao('DIVISAO', raiz), 'laranja');
  assert.equal(raiz.dataset.tema, 'laranja');

  aplicarTemaOperacao('MULTIPLICACAO', raiz);
  assert.equal(raiz.dataset.tema, 'roxo');

  assert.equal(aplicarTemaOperacao('SOMA', raiz, 'FRACOES'), 'turquesa');
  assert.equal(raiz.dataset.tema, 'turquesa');
});

test('aplicarTemaOperacao não falha quando a raiz não tem dataset', () => {
  assert.equal(aplicarTemaOperacao('SUBTRACAO', {}), 'rosa');
  assert.equal(aplicarTemaOperacao('SUBTRACAO', null), 'rosa');
});

test('normalizarPasso converte campos vazios e inválidos em zero', () => {
  assert.equal(normalizarPasso(''), 0);
  assert.equal(normalizarPasso('   '), 0);
  assert.equal(normalizarPasso(null), 0);
  assert.equal(normalizarPasso(undefined), 0);
  assert.equal(normalizarPasso('0'), 0);
  assert.equal(normalizarPasso(0), 0);
  assert.equal(normalizarPasso('texto'), 0);
});

test('normalizarPasso converte transporte presente em um', () => {
  assert.equal(normalizarPasso('1'), 1);
  assert.equal(normalizarPasso(' 1 '), 1);
  assert.equal(normalizarPasso(1), 1);
  assert.equal(normalizarPasso(true), 1);
});

test('normalizarPassos devolve inteiros 0/1 e preserva null', () => {
  assert.deepEqual(normalizarPassos(['1', '', ' ', undefined, '0']), [1, 0, 0, 0, 0]);
  assert.deepEqual(normalizarPassos([1, 0, '1']), [1, 0, 1]);
  assert.equal(normalizarPassos(null), null);
  assert.equal(normalizarPassos(undefined), null);
});

test('calcularVaiUm reproduz os passos esperados pelo backend', () => {
  assert.deepEqual(calcularVaiUm(38, 25), [1, 0]);
  assert.deepEqual(calcularVaiUm(98, 35), [1, 1, 0]);
  assert.deepEqual(calcularVaiUm(99, 1), [1, 1, 0]);
  assert.deepEqual(calcularVaiUm(12, 23), [0, 0]);
});

test('montarArrayVaiUm calcula o transporte final a partir das caixinhas internas', () => {
  assert.deepEqual(montarArrayVaiUm(['1'], 2, calcularVaiUm(98, 35)), [1, 1, 0]);
  assert.deepEqual(montarArrayVaiUm(['1'], 2, calcularVaiUm(38, 25)), [1, 0]);
  assert.deepEqual(montarArrayVaiUm(['1', '1'], 3, calcularVaiUm(987, 654)), [1, 1, 1, 0]);
});

test('montarArrayVaiUm não completa uma caixinha interna deixada em branco', () => {
  assert.deepEqual(montarArrayVaiUm([''], 2, calcularVaiUm(98, 35)), [0, 1, 0]);
});

test('montarArrayVaiUm preenche caixinhas ausentes com zero', () => {
  assert.deepEqual(montarArrayVaiUm(['1'], 3), [1, 0, 0]);
  assert.deepEqual(montarArrayVaiUm([], 2), [0, 0]);
  assert.deepEqual(montarArrayVaiUm([''], 2), [0, 0]);
});

test('montarArrayEmprestimos trata conjunto ausente como nenhum empréstimo', () => {
  assert.deepEqual(montarArrayEmprestimos(null, 3), [0, 0, 0]);
  assert.deepEqual(montarArrayEmprestimos(undefined, 2), [0, 0]);
});

test('montarRequisicao normaliza arrays com campos vazios antes do envio', () => {
  const questao = { id: 'id-3', operacao: 'SOMA', numeroA: 95, numeroB: 15 };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 110,
    vaiUm: ['1', '1', ''],
    emprestados: null,
  });

  assert.deepEqual(requisicao.vaiUm, [1, 1, 0]);
  assert.equal(requisicao.emprestados, null);
});

test('digitosDe devolve os dígitos da direita para a esquerda', () => {
  assert.deepEqual(digitosDe(38), [8, 3]);
  assert.deepEqual(digitosDe(7), [7]);
  assert.deepEqual(digitosDe(100), [0, 0, 1]);
});

test('quantidadeColunas acrescenta uma coluna extra somente na soma', () => {
  assert.equal(quantidadeColunas('FACIL', 'SOMA'), 3);
  assert.equal(quantidadeColunas('MEDIO', 'SOMA'), 4);
  assert.equal(quantidadeColunas('FACIL', 'SUBTRACAO'), 2);
  assert.equal(quantidadeColunas('MEDIO', 'SUBTRACAO'), 3);
});

test('quantidadeColunas rejeita dificuldade desconhecida', () => {
  assert.throws(() => quantidadeColunas('IMPOSSIVEL', 'SOMA'), /Dificuldade inválida/);
});

test('quantidadeCaixasVaiUm só cria caixinhas entre as colunas dos operandos', () => {
  assert.equal(quantidadeCaixasVaiUm('FACIL'), 1);
  assert.equal(quantidadeCaixasVaiUm('MEDIO'), 2);
  assert.equal(quantidadeCaixasVaiUm('DIFICIL'), 3);
  assert.throws(() => quantidadeCaixasVaiUm('IMPOSSIVEL'), /Dificuldade inválida/);
});

test('proximaDificuldade percorre os níveis disponíveis e para no topo', () => {
  assert.equal(proximaDificuldade('FACIL'), 'MEDIO');
  assert.equal(proximaDificuldade('MEDIO'), 'DIFICIL');
  assert.equal(proximaDificuldade('DIFICIL'), null);
  assert.equal(proximaDificuldade('MEDIO', 'SUBTRACAO'), 'DIFICIL');
  assert.equal(proximaDificuldade('DIFICIL', 'SUBTRACAO'), null);
  assert.throws(() => proximaDificuldade('IMPOSSIVEL'), /Dificuldade inválida/);
});

test('calcularProgresso limita a barra entre 0 e 1', () => {
  assert.equal(calcularProgresso(0), 0);
  assert.equal(calcularProgresso(2), 0.4);
  assert.equal(calcularProgresso(5), 1);
  assert.equal(calcularProgresso(9), 1);
  assert.equal(calcularProgresso(-3), 0);
  assert.equal(calcularProgresso(3, 0), 0);
});

test('resolverProgresso zera o streak em erro ou acerto parcial', () => {
  assert.deepEqual(resolverProgresso(3, 'FACIL', false), {
    sequencia: 0,
    progresso: 0,
    subiuNivel: false,
    nivelMaximo: false,
    dificuldade: 'FACIL',
  });
});

test('resolverProgresso enche a barra a cada acerto', () => {
  const resultado = resolverProgresso(0, 'FACIL', true);
  assert.equal(resultado.sequencia, 1);
  assert.equal(resultado.progresso, 0.2);
  assert.equal(resultado.subiuNivel, false);
  assert.equal(resultado.dificuldade, 'FACIL');
});

test('resolverProgresso sobe de nível ao completar cinco acertos', () => {
  const resultado = resolverProgresso(4, 'FACIL', true);
  assert.equal(resultado.sequencia, 0);
  assert.equal(resultado.progresso, 1);
  assert.equal(resultado.subiuNivel, true);
  assert.equal(resultado.nivelMaximo, false);
  assert.equal(resultado.dificuldade, 'MEDIO');
});

test('resolverProgresso comemora a rodada no nível máximo sem subir mais', () => {
  const resultado = resolverProgresso(4, 'DIFICIL', true, 5, 'DIVISAO');
  assert.equal(resultado.sequencia, 0);
  assert.equal(resultado.progresso, 1);
  assert.equal(resultado.subiuNivel, false);
  assert.equal(resultado.nivelMaximo, true);
  assert.equal(resultado.dificuldade, 'DIFICIL');
});

test('montarArrayVaiUm recebe só as caixinhas internas e calcula o transporte final', () => {
  assert.deepEqual(montarArrayVaiUm(['1'], 2, calcularVaiUm(98, 35)), [1, 1, 0]);
  assert.deepEqual(montarArrayVaiUm(['1', '1'], 3, calcularVaiUm(987, 654)), [1, 1, 1, 0]);
  assert.deepEqual(montarArrayVaiUm(['1'], 2, calcularVaiUm(38, 25)), [1, 0]);
});

test('montarArrayVaiUm normaliza as caixinhas e não acrescenta coluna sem transporte', () => {
  assert.deepEqual(montarArrayVaiUm(['1', '']), [1, 0]);
  assert.deepEqual(montarArrayVaiUm(['0', '0']), [0, 0]);
  assert.deepEqual(montarArrayVaiUm(['', '']), [0, 0]);
});

test('montarArrayVaiUm acrescenta o transporte final quando a última caixa é 1', () => {
  assert.deepEqual(montarArrayVaiUm(['1', '1']), [1, 1, 0]);
  assert.deepEqual(montarArrayVaiUm(['0', '0', '1']), [0, 0, 1, 0]);
  assert.deepEqual(montarArrayVaiUm([]), []);
});

test('montarArrayEmprestimos converte as colunas que emprestam', () => {
  assert.deepEqual(montarArrayEmprestimos(new Set([1]), 2), [1, 0]);
  assert.deepEqual(montarArrayEmprestimos(new Set([1, 2]), 3), [1, 1, 0]);
  assert.deepEqual(montarArrayEmprestimos(new Set(), 2), [0, 0]);
  assert.deepEqual(montarArrayEmprestimos(new Set([2]), 3), [0, 1, 0]);
});

test('comporResultado monta o número a partir das colunas da direita para a esquerda', () => {
  assert.equal(comporResultado(['3', '6']), 63);
  assert.equal(comporResultado(['3', '6', '']), 63);
  assert.equal(comporResultado(['0', '0', '1']), 100);
  assert.equal(comporResultado(['5']), 5);
});

test('comporResultado devolve null quando nenhuma coluna foi preenchida', () => {
  assert.equal(comporResultado(['', '', '']), null);
  assert.equal(comporResultado([]), null);
});

test('montarRequisicao envia vaiUm apenas na soma', () => {
  const questao = { id: 'id-1', operacao: 'SOMA', numeroA: 38, numeroB: 25 };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 63,
    vaiUm: [1, 0],
    emprestados: null,
    vaiUmMultiplicacao: null,
  });

  assert.deepEqual(requisicao, {
    idQuestao: 'id-1',
    operacao: 'SOMA',
    numeroA: 38,
    numeroB: 25,
    resultadoDigitado: 63,
    vaiUm: [1, 0],
    emprestados: null,
    vaiUmMultiplicacao: null,
  });
});

test('montarRequisicao envia emprestados apenas na subtração', () => {
  const questao = { id: 'id-2', operacao: 'SUBTRACAO', numeroA: 52, numeroB: 37 };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 15,
    vaiUm: null,
    emprestados: [1, 0],
    vaiUmMultiplicacao: null,
  });

  assert.deepEqual(requisicao, {
    idQuestao: 'id-2',
    operacao: 'SUBTRACAO',
    numeroA: 52,
    numeroB: 37,
    resultadoDigitado: 15,
    vaiUm: null,
    emprestados: [1, 0],
    vaiUmMultiplicacao: null,
  });
});

test('aplicarPreferencias lê operação e dificuldade da URL', () => {
  const estado = { operacao: 'SOMA', dificuldade: 'FACIL' };
  aplicarPreferencias(estado, '?operacao=SUBTRACAO&dificuldade=MEDIO');
  assert.deepEqual(estado, {
    operacao: 'SUBTRACAO',
    dificuldade: 'MEDIO',
    tipoNumero: 'INTEIROS',
  });
});

test('aplicarPreferencias ignora valores desconhecidos', () => {
  const estado = { operacao: 'SOMA', dificuldade: 'FACIL' };
  aplicarPreferencias(estado, '?operacao=RADICIACAO&dificuldade=IMPOSSIVEL');
  assert.deepEqual(estado, {
    operacao: 'SOMA',
    dificuldade: 'FACIL',
    tipoNumero: 'INTEIROS',
  });
  aplicarPreferencias(estado, '');
  assert.deepEqual(estado, {
    operacao: 'SOMA',
    dificuldade: 'FACIL',
    tipoNumero: 'INTEIROS',
  });
});

test('aplicarPreferencias lê o tipo de número na soma, subtração e multiplicação', () => {
  const estado = { operacao: 'SOMA', dificuldade: 'FACIL' };
  aplicarPreferencias(estado, '?operacao=SOMA&dificuldade=MEDIO&tipoNumero=DECIMAIS');
  assert.equal(estado.tipoNumero, 'DECIMAIS');

  const subtracao = { operacao: 'SOMA', dificuldade: 'FACIL' };
  aplicarPreferencias(
    subtracao,
    '?operacao=SUBTRACAO&dificuldade=MEDIO&tipoNumero=DECIMAIS',
  );
  assert.equal(subtracao.tipoNumero, 'DECIMAIS');

  const multiplicacao = { operacao: 'SOMA', dificuldade: 'FACIL' };
  aplicarPreferencias(
    multiplicacao,
    '?operacao=MULTIPLICACAO&dificuldade=MEDIO&tipoNumero=DECIMAIS',
  );
  assert.equal(multiplicacao.tipoNumero, 'DECIMAIS');
});

test('atualizarSegmentado marca o botão do tipo de número selecionado', () => {
  const botoes = ['INTEIROS', 'DECIMAIS'].map((tipoNumero) => {
    const classes = new Set(['seg-btn']);
    return {
      dataset: { tipoNumero },
      classes,
      classList: {
        toggle(classe, ativo) {
          if (ativo) {
            classes.add(classe);
          } else {
            classes.delete(classe);
          }
        },
      },
      ariaPressed: null,
      setAttribute(nome, valor) {
        if (nome === 'aria-pressed') {
          this.ariaPressed = valor;
        }
      },
    };
  });
  const container = {
    id: 'seletor-tipo-numero',
    querySelectorAll(seletor) {
      return seletor === '[data-tipo-numero]' ? botoes : [];
    },
  };

  atualizarSegmentado(container, 'DECIMAIS');

  assert.equal(botoes[0].classes.has('ativo'), false);
  assert.equal(botoes[0].ariaPressed, 'false');
  assert.equal(botoes[1].classes.has('ativo'), true);
  assert.equal(botoes[1].ariaPressed, 'true');
});

test('atualizarTipoNumero exibe o seletor e libera frações na adição e subtração', () => {
  const criarEl = () => {
    const botaoFracao = { disabled: false, title: '' };
    return {
      botaoFracao,
      grupoTipoNumero: { hidden: true },
      seletorTipoNumero: {
        id: 'seletor-tipo-numero',
        querySelector(seletor) {
          return seletor === '[data-tipo-numero="FRACOES"]' ? botaoFracao : null;
        },
        querySelectorAll() {
          return [];
        },
      },
    };
  };

  const soma = criarEl();
  atualizarTipoNumero({ operacao: 'SOMA', tipoNumero: 'FRACOES' }, soma);
  assert.equal(soma.grupoTipoNumero.hidden, false);
  assert.equal(soma.botaoFracao.disabled, false);

  const subtracao = criarEl();
  atualizarTipoNumero(
    { operacao: 'SUBTRACAO', tipoNumero: 'FRACOES' },
    subtracao,
  );
  assert.equal(subtracao.grupoTipoNumero.hidden, false);
  assert.equal(subtracao.botaoFracao.disabled, false);
  assert.equal(subtracao.botaoFracao.title, 'Frações na adição e subtração');

  const multiplicacao = criarEl();
  atualizarTipoNumero(
    { operacao: 'MULTIPLICACAO', tipoNumero: 'DECIMAIS' },
    multiplicacao,
  );
  assert.equal(multiplicacao.grupoTipoNumero.hidden, false);
  assert.equal(multiplicacao.botaoFracao.disabled, true);

  const divisao = criarEl();
  atualizarTipoNumero({ operacao: 'DIVISAO', tipoNumero: 'DECIMAIS' }, divisao);
  assert.equal(divisao.grupoTipoNumero.hidden, false);
  assert.equal(divisao.botaoFracao.disabled, true);
});

test('atualizarControles mantém frações disponíveis na adição e subtração', () => {
  const criarBotao = (dataset) => ({ dataset, disabled: false });
  const botoes = {
    operacao: [
      criarBotao({ operacao: 'SOMA' }),
      criarBotao({ operacao: 'SUBTRACAO' }),
    ],
    dificuldade: [criarBotao({ dificuldade: 'FACIL' })],
    tipo: [
      criarBotao({ tipoNumero: 'INTEIROS' }),
      criarBotao({ tipoNumero: 'FRACOES' }),
    ],
  };
  const el = {
    seletorOperacao: {
      querySelectorAll: () => botoes.operacao,
    },
    seletorDificuldade: {
      querySelectorAll: () => botoes.dificuldade,
    },
    seletorTipoNumero: {
      querySelectorAll: () => botoes.tipo,
    },
    btnNovaQuestao: { disabled: false },
    btnRecarregar: { disabled: false },
    btnValidar: { disabled: false },
    conta: {
      querySelectorAll: () => [],
    },
  };
  const estado = {
    operacao: 'SUBTRACAO',
    questao: null,
    carregando: false,
    validando: false,
    questaoRespondida: false,
  };

  atualizarControles(estado, el);
  assert.equal(botoes.tipo[0].disabled, false);
  assert.equal(botoes.tipo[1].disabled, false);

  estado.carregando = true;
  atualizarControles(estado, el);
  assert.equal(botoes.tipo[0].disabled, true);
  assert.equal(botoes.tipo[1].disabled, true);
});

test('montarRequisicao envia tipo e casas decimais nas operações decimais', () => {
  const questao = {
    id: 'id-decimal',
    operacao: 'SOMA',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 1,
    casasDecimaisB: 2,
    numeroA: 1275,
    numeroB: 348,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 1623,
    vaiUm: [1, 1, 0, 0],
    emprestados: null,
    vaiUmMultiplicacao: null,
  });

  assert.equal(requisicao.tipoNumero, 'DECIMAIS');
  assert.equal(requisicao.casasDecimais, 2);
  assert.equal(requisicao.resultadoDigitado, 1623);

  const subtracao = montarRequisicao(
    { ...questao, operacao: 'SUBTRACAO' },
    {
      resultadoDigitado: 927,
      vaiUm: null,
      emprestados: [1, 0, 1, 0],
      vaiUmMultiplicacao: null,
    },
  );

  assert.equal(subtracao.tipoNumero, 'DECIMAIS');
  assert.equal(subtracao.casasDecimais, 2);
  assert.equal(subtracao.resultadoDigitado, 927);
});

test('ehMultiplicacaoDecimal e ehMultiplicacaoGuiada reconhecem a multiplicação com vírgula', () => {
  const decimal = { operacao: 'MULTIPLICACAO', dificuldade: 'DIFICIL', tipoNumero: 'DECIMAIS' };
  const inteiroDificil = { operacao: 'MULTIPLICACAO', dificuldade: 'DIFICIL' };
  const inteiroMedio = { operacao: 'MULTIPLICACAO', dificuldade: 'MEDIO' };

  assert.equal(ehMultiplicacaoDecimal(decimal), true);
  assert.equal(ehMultiplicacaoGuiada(decimal), true);
  assert.equal(ehMultiplicacaoDificil(decimal), false);
  assert.equal(ehMultiplicacaoDecimal(inteiroDificil), false);
  assert.equal(ehMultiplicacaoGuiada(inteiroDificil), true);
  assert.equal(ehMultiplicacaoGuiada(inteiroMedio), false);
  assert.equal(ehMultiplicacaoDecimal(null), false);
});

test('casasDecimaisMultiplicacao soma as casas dos dois fatores', () => {
  assert.equal(casasDecimaisMultiplicacao({
    operacao: 'MULTIPLICACAO',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 1,
    casasDecimaisB: 1,
  }), 2);
  assert.equal(casasDecimaisMultiplicacao({
    operacao: 'MULTIPLICACAO',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 2,
    casasDecimaisB: 1,
  }), 3);
  assert.equal(casasDecimaisMultiplicacao({ operacao: 'MULTIPLICACAO' }), 0);
});

test('digitosParteInteiraEscalada desconta as casas decimais do valor', () => {
  assert.equal(digitosParteInteiraEscalada(125, 1), 2);
  assert.equal(digitosParteInteiraEscalada(1250, 2), 2);
  assert.equal(digitosParteInteiraEscalada(25, 2), 1);
  assert.equal(digitosParteInteiraEscalada(0, 2), 1);
});

test('montarModeloMultiplicacaoDecimal alinha 12,5 por 3,4 e mantém o produto inteiro', () => {
  const modelo = montarModeloMultiplicacaoDecimal(125, 34, 1, 1);

  assert.equal(modelo.numeroA, 125);
  assert.equal(modelo.numeroB, 34);
  assert.equal(modelo.resultado, 4250);
  assert.equal(modelo.casasDecimaisA, 1);
  assert.equal(modelo.casasDecimaisB, 1);
  assert.equal(modelo.casasDecimais, 2);
  assert.equal(modelo.colunasInteiras, 2);
  assert.equal(modelo.colunaVirgula, 4);
  assert.equal(modelo.colunasGrade, 6);
  assert.deepEqual(modelo.digitosSoma, [0, 5, 2, 4]);
});

test('colunaGradeMultiplicacaoDecimal posiciona fatores e produto pela vírgula', () => {
  assert.deepEqual(
    [0, 1, 2].map((indice) => colunaGradeMultiplicacaoDecimal(indice, 1, 4)),
    [5, 3, 2],
  );
  assert.deepEqual(
    [0, 1, 2, 3].map((indice) => colunaGradeMultiplicacaoDecimal(indice, 2, 4)),
    [6, 5, 3, 2],
  );
});

test('formatarComCasasDecimais monta a prévia do produto com vírgula móvel', () => {
  assert.equal(formatarComCasasDecimais(4250, 0), '4250');
  assert.equal(formatarComCasasDecimais(4250, 1), '425,0');
  assert.equal(formatarComCasasDecimais(4250, 2), '42,50');
  assert.equal(formatarComCasasDecimais(5, 2), '0,05');
});

function contaComResultadosFinais(valores) {
  const campos = valores.map((valor, coluna) => ({
    value: valor,
    dataset: { coluna: String(coluna) },
  }));
  return {
    querySelectorAll(seletor) {
      return seletor === '.resultado-input[data-linha="resultadoSoma"]' ? campos : [];
    },
  };
}

test('resultadoMultiplicacaoDecimalDigitado só devolve o produto após completar a linha final', () => {
  const modelo = montarModeloMultiplicacaoDecimal(125, 34, 1, 1);

  assert.equal(
    resultadoMultiplicacaoDecimalDigitado(
      { conta: contaComResultadosFinais(['0', '5', '2', '4']) },
      modelo,
    ),
    4250,
  );
  assert.equal(
    resultadoMultiplicacaoDecimalDigitado(
      { conta: contaComResultadosFinais(['0', '5', '', '4']) },
      modelo,
    ),
    null,
  );
  assert.equal(
    resultadoMultiplicacaoDecimalDigitado(
      { conta: contaComResultadosFinais(['0', '5', '2', 'x']) },
      modelo,
    ),
    null,
  );
  assert.equal(resultadoMultiplicacaoDecimalDigitado(null, modelo), null);
});

function elementoFalso(tag = 'div') {
  const classes = new Set();
  const elemento = {
    tag,
    children: [],
    listeners: {},
    attributes: {},
    dataset: {},
    style: {},
    hidden: false,
    disabled: false,
    value: '',
    textContent: '',
    className: '',
    classList: {
      toggle(nome, ativo) {
        if (ativo) {
          classes.add(nome);
        } else {
          classes.delete(nome);
        }
      },
      contains(nome) {
        return classes.has(nome);
      },
    },
    setAttribute(nome, valor) {
      this.attributes[nome] = String(valor);
    },
    addEventListener(tipo, ouvinte) {
      (this.listeners[tipo] ||= []).push(ouvinte);
    },
    append(...filhos) {
      filhos.forEach((filho) => this.children.push(filho));
    },
    appendChild(filho) {
      filho.parent = this;
      this.children.push(filho);
      return filho;
    },
    remove() {
      this.removido = true;
    },
  };
  return elemento;
}

function criarControleVirgulaFalso(modelo) {
  const documentOriginal = global.document;
  const criados = [];
  global.document = {
    createElement(tag) {
      const elemento = elementoFalso(tag);
      criados.push(elemento);
      return elemento;
    },
  };
  const campos = modelo.digitosSoma.map((_, coluna) => {
    const campo = elementoFalso('input');
    campo.dataset.coluna = String(coluna);
    return campo;
  });
  const celulas = {};
  modelo.digitosSoma.forEach((_, coluna) => {
    celulas[String(coluna)] = elementoFalso('div');
  });
  const conta = {
    querySelectorAll(seletor) {
      if (seletor === '.resultado-input[data-linha="resultadoSoma"]') {
        return campos;
      }
      if (seletor === '.virgula-resultado-escolhida') {
        return criados.filter((elemento) => elemento.className
          .includes('virgula-resultado-escolhida') && !elemento.removido);
      }
      return [];
    },
    querySelector(seletor) {
      if (seletor.includes('celula-resultado-decimal')) {
        const encontrado = seletor.match(/data-coluna="(\d+)"/);
        return encontrado ? celulas[encontrado[1]] ?? null : null;
      }
      return null;
    },
  };
  const estado = { casasDecimaisResultado: 0 };
  const el = { conta };
  const controle = criarControleVirgulaMultiplicacao(estado, el, modelo);

  return {
    documentOriginal, campos, celulas, estado, controle,
  };
}

test('controle da vírgula fica inativo até a soma final e move a vírgula entre as células', () => {
  const modelo = montarModeloMultiplicacaoDecimal(125, 34, 1, 1);
  const cenario = criarControleVirgulaFalso(modelo);

  try {
    const {
      campos, celulas, estado, controle,
    } = cenario;
    const botaoMenos = controle.children.find((filho) => filho.textContent === '−');
    const botaoMais = controle.children.find((filho) => filho.textContent === '+');
    const seletor = controle.children.find(
      (filho) => filho.className === 'controle-virgula-seletor',
    );

    assert.equal(controle.attributes['aria-disabled'], 'true');
    assert.equal(controle.classList.contains('controle-virgula-inativo'), true);
    assert.equal(botaoMenos.disabled, true);
    assert.equal(botaoMais.disabled, true);
    assert.equal(seletor.disabled, true);
    assert.equal(
      controle.children.some((filho) => filho.className === 'controle-virgula-previa'),
      false,
    );
    assert.equal(celulas['1'].children.length, 0);

    modelo.digitosSoma.forEach((digito, coluna) => {
      campos[coluna].value = String(digito);
    });
    controle.atualizar();

    assert.equal(controle.attributes['aria-disabled'], 'false');
    assert.equal(controle.classList.contains('controle-virgula-ativo'), true);
    assert.equal(botaoMenos.disabled, true);
    assert.equal(botaoMais.disabled, false);
    assert.equal(seletor.disabled, false);
    assert.equal(
      controle.children.map((filho) => String(filho.textContent ?? '')).join(' ').includes('4250'),
      false,
    );

    botaoMais.listeners.click[0]();
    assert.equal(estado.casasDecimaisResultado, 1);
    assert.match(celulas['0'].children[0].className, /virgula-resultado-escolhida/);

    botaoMais.listeners.click[0]();
    assert.equal(estado.casasDecimaisResultado, 2);
    assert.equal(celulas['0'].children[0].removido, true);
    assert.match(celulas['1'].children[0].className, /virgula-resultado-escolhida/);

    seletor.value = '1';
    seletor.listeners.input[0]();
    assert.equal(estado.casasDecimaisResultado, 1);

    campos[3].value = '';
    controle.atualizar();
    assert.equal(controle.attributes['aria-disabled'], 'true');
    assert.equal(seletor.disabled, true);
    assert.equal(celulas['1'].children[0].removido, true);
  } finally {
    global.document = cenario.documentOriginal;
  }
});

test('montarRequisicao envia as casas dos fatores e a posição da vírgula', () => {
  const questao = {
    id: 'id-mult-decimal',
    operacao: 'MULTIPLICACAO',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 1,
    casasDecimaisB: 1,
    numeroA: 125,
    numeroB: 34,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 4250,
    vaiUmMultiplicacao: null,
    casasDecimaisResultado: 2,
  });

  assert.equal(requisicao.tipoNumero, 'DECIMAIS');
  assert.equal(requisicao.casasDecimais, 2);
  assert.equal(requisicao.casasDecimaisResultado, 2);
  assert.equal(requisicao.resultadoDigitado, 4250);
});

test('tabuada contextual lista apenas o fator relevante de 1 a 10', () => {
  assert.equal(normalizarFatorTabuada(3), 3);
  assert.equal(normalizarFatorTabuada('4'), 4);
  assert.equal(normalizarFatorTabuada(0), null);
  assert.equal(normalizarFatorTabuada(-2), null);
  assert.equal(normalizarFatorTabuada('x'), null);

  const linhas = linhasTabuada(3);
  assert.equal(linhas.length, 10);
  assert.deepEqual(linhas[0], { multiplicador: 1, produto: 3, texto: '3 × 1 = 3' });
  assert.equal(linhas[9].texto, '3 × 10 = 30');
  assert.deepEqual(linhasTabuada(null), []);
});

test('fator da tabuada acompanha a etapa da multiplicação guiada', () => {
  assert.equal(fatorTabuadaEtapaMultiplicacao(34, 'resultadoUnidade'), 4);
  assert.equal(fatorTabuadaEtapaMultiplicacao(34, 'carryUnidade'), 4);
  assert.equal(fatorTabuadaEtapaMultiplicacao(34, 'resultadoDezena'), 3);
  assert.equal(fatorTabuadaEtapaMultiplicacao(34, 'carryDezena'), 3);
  assert.equal(fatorTabuadaEtapaMultiplicacao(34, 'resultadoSoma'), null);
  assert.equal(fatorTabuadaEtapaMultiplicacao(20, 'resultadoUnidade'), 2);
  assert.equal(grupoEtapaTabuadaMultiplicacao('resultadoUnidade'), 'unidade');
  assert.equal(grupoEtapaTabuadaMultiplicacao('carryDezena'), 'dezena');
  assert.equal(grupoEtapaTabuadaMultiplicacao('resultadoSoma'), 'soma');
});

test('tabuada de apoio começa fechada e só abre ao clicar no chip', () => {
  const documentOriginal = global.document;
  global.document = { createElement: (tag) => elementoFalso(tag) };

  try {
    const tabuada = criarTabuadaApoio();
    assert.equal(tabuada.elemento.hidden, true);

    tabuada.atualizar({ fator: 3, chaveEtapa: 'unidade' });
    assert.equal(tabuada.elemento.hidden, false);
    assert.equal(tabuada.botao.textContent, 'Ver tabuada do 3');
    assert.equal(tabuada.botao.attributes['aria-expanded'], 'false');
    assert.equal(tabuada.painel.hidden, true);
    assert.equal(tabuada.grade.children.length, 10);

    tabuada.botao.listeners.click[0]();
    assert.equal(tabuada.painel.hidden, false);
    assert.equal(tabuada.botao.textContent, 'Fechar tabuada do 3');
    assert.equal(tabuada.botao.attributes['aria-expanded'], 'true');

    tabuada.atualizar({ fator: 3, chaveEtapa: 'unidade' });
    assert.equal(tabuada.painel.hidden, false);

    tabuada.atualizar({ fator: 4, chaveEtapa: 'dezena' });
    assert.equal(tabuada.painel.hidden, true);
    assert.equal(tabuada.botao.textContent, 'Ver tabuada do 4');

    tabuada.atualizar({ fator: 4, visivel: false, chaveEtapa: 'dezena' });
    assert.equal(tabuada.elemento.hidden, true);
    assert.equal(tabuada.botao.attributes['aria-expanded'], 'false');
  } finally {
    global.document = documentOriginal;
  }
});

test('estilos da tabuada contextual acompanham a lousa', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /\.tabuada-apoio/);
  assert.match(css, /\.tabuada-chip/);
  assert.match(css, /\.tabuada-grade/);
});

test('ehDivisaoDecimal reconhece a divisão com vírgula e a equivalência inteira', () => {
  const questao = {
    operacao: 'DIVISAO',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 2,
    casasDecimaisB: 1,
  };

  assert.equal(ehDivisaoDecimal(questao), true);
  assert.equal(divisaoDecimalEquivalente(questao), false);
  assert.equal(casasDecimaisDivisao(questao), 2);
  assert.equal(divisaoDecimalEquivalente({ ...questao, divisaoEquivalente: true }), true);
  assert.equal(casasDecimaisDivisao({ operacao: 'DIVISAO', tipoNumero: 'INTEIROS' }), 0);
});

test('montarRequisicao envia os números equivalentes da divisão decimal', () => {
  const questao = {
    id: 'id-div-decimal',
    operacao: 'DIVISAO',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 2,
    casasDecimaisB: 1,
    numeroA: 1250,
    numeroB: 5,
    dividendoEquivalente: 1250,
    divisorEquivalente: 50,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 25,
    subtracaoDigitada: 1250,
    restoDigitado: 0,
  });

  assert.equal(requisicao.tipoNumero, 'DECIMAIS');
  assert.equal(requisicao.casasDecimais, 2);
  assert.equal(requisicao.dividendoEquivalente, 1250);
  assert.equal(requisicao.divisorEquivalente, 50);
  assert.equal(requisicao.resultadoDigitado, 25);
});

test('aplicarPreferencias aceita divisão decimal pela URL', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'FACIL', tipoNumero: 'INTEIROS' },
    '?operacao=DIVISAO&dificuldade=DIFICIL&tipoNumero=DECIMAIS',
  );

  assert.equal(estado.operacao, 'DIVISAO');
  assert.equal(estado.dificuldade, 'DIFICIL');
  assert.equal(estado.tipoNumero, 'DECIMAIS');
});

test('estilos da divisão decimal usam o cartão guiado do tema laranja', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /\.divisao-decimal-guia/);
  assert.match(css, /\.divisao-decimal-passos/);
  assert.match(css, /\.conta\.conta-divisao-decimal/);
});

test('frações são um tipo de número da adição e subtração com níveis fácil, médio e difícil', () => {
  assert.equal(ehFracao({ operacao: 'SOMA', tipoNumero: 'FRACOES' }), true);
  assert.equal(ehFracao({ operacao: 'SOMA', tipoNumero: 'INTEIROS' }), false);
  assert.equal(ehFracaoMedia({ tipoNumero: 'FRACOES', dificuldade: 'MEDIO' }), true);
  assert.equal(ehFracaoMedia({ tipoNumero: 'FRACOES', dificuldade: 'FACIL' }), false);
  assert.equal(ehFracaoDificil({ tipoNumero: 'FRACOES', dificuldade: 'DIFICIL' }), true);
  assert.equal(ehFracaoGuiada({ tipoNumero: 'FRACOES', dificuldade: 'DIFICIL' }), true);
  assert.equal(tipoNumeroDisponivel('SOMA', 'FRACOES'), true);
  assert.equal(tipoNumeroDisponivel('SUBTRACAO', 'FRACOES'), true);
  assert.equal(tipoNumeroDisponivel('MULTIPLICACAO', 'FRACOES'), false);
  assert.deepEqual(
    niveisDificuldade('SOMA', 'FRACOES'),
    ['FACIL', 'MEDIO', 'DIFICIL'],
  );
  assert.equal(dificuldadePermitida('DIFICIL', 'SOMA', 'FRACOES'), 'DIFICIL');
  assert.equal(temaDaOperacao('SOMA', 'FRACOES'), 'turquesa');
  assert.equal(proximaDificuldade('FACIL', 'SOMA', 'FRACOES'), 'MEDIO');
  assert.equal(proximaDificuldade('MEDIO', 'SOMA', 'FRACOES'), 'DIFICIL');
  assert.equal(proximaDificuldade('DIFICIL', 'SOMA', 'FRACOES'), null);

  const progresso = resolverProgresso(4, 'FACIL', true, 5, 'SOMA', 'FRACOES');
  assert.equal(progresso.subiuNivel, true);
  assert.equal(progresso.nivelMaximo, false);
  assert.equal(progresso.dificuldade, 'MEDIO');

  const progressoMedio = resolverProgresso(4, 'MEDIO', true, 5, 'SOMA', 'FRACOES');
  assert.equal(progressoMedio.subiuNivel, true);
  assert.equal(progressoMedio.nivelMaximo, false);
  assert.equal(progressoMedio.dificuldade, 'DIFICIL');

  const progressoMaximo = resolverProgresso(4, 'DIFICIL', true, 5, 'SOMA', 'FRACOES');
  assert.equal(progressoMaximo.subiuNivel, false);
  assert.equal(progressoMaximo.nivelMaximo, true);
  assert.equal(progressoMaximo.dificuldade, 'DIFICIL');

  const html = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/index.html'),
    'utf8',
  );
  assert.doesNotMatch(html, /data-operacao="FRACOES"/);
  assert.deepEqual(
    Array.from(html.matchAll(/data-operacao="([^"]+)"/g), (item) => item[1]),
    ['SOMA', 'SUBTRACAO', 'MULTIPLICACAO', 'DIVISAO'],
  );
  assert.match(html, /data-tipo-numero="FRACOES"/);
  assert.match(html, /Frações/);
});

test('aplicarPreferencias preserva frações no nível difícil', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'FACIL', tipoNumero: 'INTEIROS' },
    '?operacao=SOMA&dificuldade=DIFICIL&tipoNumero=FRACOES',
  );

  assert.equal(estado.operacao, 'SOMA');
  assert.equal(estado.dificuldade, 'DIFICIL');
  assert.equal(estado.tipoNumero, 'FRACOES');
});

test('aplicarPreferencias converte a antiga operação de frações em tipo de número', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'FACIL', tipoNumero: 'INTEIROS' },
    '?operacao=FRACOES&dificuldade=DIFICIL',
  );

  assert.equal(estado.operacao, 'SOMA');
  assert.equal(estado.dificuldade, 'DIFICIL');
  assert.equal(estado.tipoNumero, 'FRACOES');
});

test('aplicarPreferencias preserva frações na subtração', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'FACIL', tipoNumero: 'INTEIROS' },
    '?operacao=SUBTRACAO&tipoNumero=FRACOES',
  );

  assert.equal(estado.operacao, 'SUBTRACAO');
  assert.equal(estado.tipoNumero, 'FRACOES');
});

test('aplicarPreferencias descarta frações fora da adição e subtração', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'FACIL', tipoNumero: 'INTEIROS' },
    '?operacao=MULTIPLICACAO&tipoNumero=FRACOES',
  );

  assert.equal(estado.operacao, 'MULTIPLICACAO');
  assert.equal(estado.tipoNumero, 'INTEIROS');
});

test('montarRequisicao envia numeradores e denominadores das frações', () => {
  const questao = {
    id: 'id-fracao',
    operacao: 'SOMA',
    tipoNumero: 'FRACOES',
    numeroA: 1,
    numeroB: 3,
    denominador: 6,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 4,
    denominadorResultado: 6,
  });

  assert.equal(requisicao.numeroA, 1);
  assert.equal(requisicao.numeroB, 3);
  assert.equal(requisicao.denominador, 6);
  assert.equal(requisicao.denominadorResultado, 6);
  assert.equal(requisicao.resultadoDigitado, 4);
  assert.equal(requisicao.tipoNumero, 'FRACOES');
});

test('montarRequisicao envia denominadores e MMC da fração média', () => {
  const questao = {
    id: 'id-fracao-media',
    operacao: 'SOMA',
    dificuldade: 'MEDIO',
    tipoNumero: 'FRACOES',
    numeroA: 1,
    numeroB: 1,
    denominadorA: 2,
    denominadorB: 4,
    denominadorComum: 4,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 3,
    denominadorResultado: 4,
    denominadorComum: 4,
  });

  assert.equal(requisicao.tipoNumero, 'FRACOES');
  assert.equal(requisicao.denominadorA, 2);
  assert.equal(requisicao.denominadorB, 4);
  assert.equal(requisicao.denominadorComum, 4);
  assert.equal(requisicao.denominadorResultado, 4);
  assert.equal(requisicao.resultadoDigitado, 3);
  assert.equal(requisicao.denominador, undefined);
});

test('montarRequisicao envia as três frações e o MDC da fração difícil', () => {
  const questao = {
    id: 'id-fracao-dificil',
    operacao: 'SOMA',
    dificuldade: 'DIFICIL',
    tipoNumero: 'FRACOES',
    numeroA: 1,
    numeroB: 1,
    numeroC: 1,
    denominadorA: 2,
    denominadorB: 3,
    denominadorC: 4,
    denominadorComum: 12,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 7,
    denominadorResultado: 12,
    denominadorComum: 12,
    mdcSimplificacao: 1,
  });

  assert.equal(requisicao.tipoNumero, 'FRACOES');
  assert.equal(requisicao.numeroC, 1);
  assert.equal(requisicao.denominadorA, 2);
  assert.equal(requisicao.denominadorB, 3);
  assert.equal(requisicao.denominadorC, 4);
  assert.equal(requisicao.denominadorComum, 12);
  assert.equal(requisicao.denominadorResultado, 12);
  assert.equal(requisicao.mdcSimplificacao, 1);
  assert.equal(requisicao.denominador, undefined);
});

test('frações de subtração usam diferença dos numeradores e textos próprios', () => {
  const facil = {
    operacao: 'SUBTRACAO',
    tipoNumero: 'FRACOES',
    dificuldade: 'FACIL',
    numeroA: 3,
    numeroB: 1,
    denominador: 5,
  };
  assert.equal(ehSubtracaoFracao(facil), true);
  assert.equal(ehSubtracaoFracao({ operacao: 'SOMA', tipoNumero: 'FRACOES' }), false);
  assert.equal(simboloOperacaoFracao(facil), '−');
  assert.equal(tituloAcaoFracao(facil), 'Subtraia');
  assert.equal(rotuloResultadoFracao(facil), 'Subtração final');
  assert.deepEqual(fracoesEquivalentes(facil), {
    denominadorA: 5,
    denominadorB: 5,
    denominadorComum: 5,
    fatorA: 1,
    fatorB: 1,
    numeradorEquivalenteA: 3,
    numeradorEquivalenteB: 1,
    numeradorSoma: 2,
  });

  const media = {
    operacao: 'SUBTRACAO',
    tipoNumero: 'FRACOES',
    dificuldade: 'MEDIO',
    numeroA: 3,
    numeroB: 1,
    denominadorA: 4,
    denominadorB: 6,
  };
  assert.equal(fracoesEquivalentes(media).numeradorSoma, 7);

  const dificil = {
    operacao: 'SUBTRACAO',
    tipoNumero: 'FRACOES',
    dificuldade: 'DIFICIL',
    numeroA: 3,
    numeroB: 1,
    numeroC: 1,
    denominadorA: 4,
    denominadorB: 3,
    denominadorC: 4,
  };
  assert.equal(fracoesEquivalentes(dificil).numeradorSoma, 2);
});

test('frações difíceis calculam MMC triplo, parcelas e simplificação', () => {
  assert.equal(calcularMmcListaFracao([2, 3, 4]), 12);
  assert.equal(calcularMmcListaFracao([4, 6, 10]), 60);
  assert.equal(calcularMmcListaFracao([]), 0);

  const questao = {
    tipoNumero: 'FRACOES',
    dificuldade: 'DIFICIL',
    numeroA: 2,
    numeroB: 1,
    numeroC: 3,
    denominadorA: 5,
    denominadorB: 2,
    denominadorC: 10,
    denominadorComum: 10,
    numeradorEquivalenteA: 4,
    numeradorEquivalenteB: 5,
    numeradorEquivalenteC: 3,
  };
  assert.deepEqual(parcelasFracao(questao), [
    { chave: 'A', numerador: 2, denominador: 5 },
    { chave: 'B', numerador: 1, denominador: 2 },
    { chave: 'C', numerador: 3, denominador: 10 },
  ]);
  assert.deepEqual(fracoesEquivalentes(questao), {
    denominadorA: 5,
    denominadorB: 2,
    denominadorComum: 10,
    fatorA: 2,
    fatorB: 5,
    numeradorEquivalenteA: 4,
    numeradorEquivalenteB: 5,
    numeradorSoma: 12,
    denominadorC: 10,
    fatorC: 1,
    numeradorEquivalenteC: 3,
  });
  assert.deepEqual(simplificacaoFracao(questao), {
    mdc: 2,
    precisaSimplificar: true,
    numeradorSoma: 12,
    denominadorComum: 10,
    numerador: 6,
    denominador: 5,
  });

  const semSimplificacao = simplificacaoFracao({
    tipoNumero: 'FRACOES',
    dificuldade: 'DIFICIL',
    numeroA: 1,
    numeroB: 1,
    numeroC: 1,
    denominadorA: 2,
    denominadorB: 3,
    denominadorC: 4,
  });
  assert.equal(semSimplificacao.precisaSimplificar, false);
  assert.equal(semSimplificacao.numerador, 13);
  assert.equal(semSimplificacao.denominador, 12);
});

test('conversões da fração difícil incluem a terceira fração e as etapas', () => {
  const equivalentes = {
    denominadorComum: 12,
    fatorA: 6,
    fatorB: 4,
    fatorC: 3,
    numeradorEquivalenteA: 6,
    numeradorEquivalenteB: 4,
    numeradorEquivalenteC: 3,
    numeradorSoma: 13,
  };
  const avaliacao = avaliarConversoesFracaoMedia(equivalentes, {
    A: { fator: '6', numerador: '6' },
    B: { fator: '4', numerador: '4' },
    C: { fator: '3', numerador: '3' },
  });
  assert.equal(avaliacao.cartoes.length, 3);
  assert.equal(avaliacao.cartoes[2].fracao, 'C');
  assert.equal(avaliacao.completa, true);

  const simplificacao = {
    precisaSimplificar: true,
    mdc: 2,
    numeradorSoma: 10,
    denominadorComum: 12,
    numerador: 5,
    denominador: 6,
  };
  const etapas = avaliarEtapasFracaoDificil(equivalentes, simplificacao, {
    comum: '12',
    conversoes: {
      A: { fator: '6', numerador: '6' },
      B: { fator: '4', numerador: '4' },
      C: { fator: '3', numerador: '3' },
    },
    soma: '13',
    divisor: '2',
  });
  assert.equal(etapas.passo1, true);
  assert.equal(etapas.passo2, true);
  assert.equal(etapas.passo3, true);
  assert.equal(etapas.passo4, true);

  const semSoma = avaliarEtapasFracaoDificil(equivalentes, simplificacao, {
    comum: '12',
    conversoes: {
      A: { fator: '6', numerador: '6' },
      B: { fator: '4', numerador: '4' },
      C: { fator: '3', numerador: '3' },
    },
    soma: '',
    divisor: '',
  });
  assert.equal(semSoma.passo2, true);
  assert.equal(semSoma.passo3, false);
  assert.equal(semSoma.passo4, false);
});

test('fluxo de conversão da fração difícil usa setas laranja e roxa', () => {
  assert.deepEqual(TEMAS_SETAS_CONVERSAO_FRACAO, {
    divisao: 'laranja',
    multiplicacao: 'roxa',
  });
  assert.equal(formatarValorFluxoConversaoFracao(60), '60');
  assert.equal(formatarValorFluxoConversaoFracao('4'), '4');
  assert.equal(formatarValorFluxoConversaoFracao(null), '?');
  assert.equal(formatarValorFluxoConversaoFracao(''), '?');
  assert.equal(formatarValorFluxoConversaoFracao('x'), '?');

  const fluxo = descreverFluxoConversaoFracao({
    comum: 60,
    denominador: 4,
    numerador: 2,
    resultado: null,
  });
  assert.deepEqual(fluxo.divisao, {
    tema: 'laranja',
    fontes: [
      { chave: 'mmc', rotulo: 'MMC', valor: '60' },
      { chave: 'denominador', rotulo: 'denominador', valor: '4' },
    ],
  });
  assert.deepEqual(fluxo.multiplicacao, {
    tema: 'roxa',
    fontes: [
      { chave: 'resultado', rotulo: 'resultado', valor: '?' },
      { chave: 'numerador', rotulo: 'numerador', valor: '2' },
    ],
  });

  const comResultado = descreverFluxoConversaoFracao({
    comum: 12,
    denominador: 3,
    numerador: 2,
    resultado: 4,
  });
  assert.equal(comResultado.multiplicacao.fontes[0].valor, '4');
});

test('estilos do fluxo de conversão e do card de MMC limpo', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /\.fracao-rascunho-com-setas/);
  assert.match(css, /\.fracao-rascunho-fluxo/);
  assert.match(css, /\.fracao-fluxo-fonte-laranja\s*\{[^}]*#fb923c/s);
  assert.match(css, /\.fracao-fluxo-fonte-roxa\s*\{[^}]*#c084fc/s);
  assert.match(css, /\.fracao-fluxo-seta-laranja\s*\{[^}]*#f97316/s);
  assert.match(css, /\.fracao-fluxo-seta-roxa\s*\{[^}]*#a855f7/s);
  assert.match(css, /\.fracao-mmc-resultado-comum\.fracao-mmc-limpo/);
  assert.match(css, /\.fracao-mmc-limpo\s+\.fracao-campo-comum/);
});

test('fatoração simultânea conclui com três números e destaca o MMC', () => {
  let valores = [2, 3, 4];
  const fatores = [];
  [[2, [1, 3, 2]], [3, [1, 1, 2]], [2, [1, 1, 1]]].forEach(([fator, esperado]) => {
    assert.equal(fatorPrimoDivideValoresFracao(valores, fator), true);
    valores = proximaLinhaFatoracaoFracao(valores, fator);
    fatores.push(fator);
    assert.deepEqual(valores, esperado);
  });
  assert.equal(fatoracaoFracaoConcluida(valores), true);
  assert.equal(produtoFatoresFracao(fatores), 12);
});

test('dica da fração difícil percorre soma e simplificação', () => {
  const questao = {
    tipoNumero: 'FRACOES',
    dificuldade: 'DIFICIL',
    numeroA: 2,
    numeroB: 1,
    numeroC: 3,
    denominadorA: 5,
    denominadorB: 2,
    denominadorC: 10,
    denominadorComum: 10,
  };
  const criarEl = (comum, soma, divisor, conversoes = {}) => ({
    conta: {
      querySelector(seletor) {
        if (seletor === '.fracao-campo-comum') {
          return { value: comum };
        }
        if (seletor === '.fracao-soma-numerador') {
          return { value: soma };
        }
        if (seletor === '.fracao-mdc-divisor') {
          return { value: divisor };
        }
        if (seletor === '.fracao-campo-numerador') {
          return { value: '' };
        }
        if (seletor === '.fracao-campo-denominador') {
          return { value: '' };
        }
        const conversao = seletor.match(
          /^\.fracao-conversao-(fator|numerador)\[data-fracao="(A|B|C)"\]$/,
        );
        if (conversao) {
          return { value: conversoes[conversao[2]]?.[conversao[1]] ?? '' };
        }
        return null;
      },
    },
  });
  const completas = {
    A: { fator: '2', numerador: '4' },
    B: { fator: '5', numerador: '5' },
    C: { fator: '1', numerador: '3' },
  };

  assert.deepEqual(
    seletoresDicaAtualFracaoDificil(
      { questao, questaoRespondida: false },
      criarEl('', '', ''),
    ),
    ['.fracao-fatoracao-linha.ativa .fracao-fator-primo'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoDificil(
      { questao, questaoRespondida: false },
      criarEl('10', '', '', completas),
    ),
    ['.fracao-soma-numerador'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoDificil(
      { questao, questaoRespondida: false },
      criarEl('10', '12', '', completas),
    ),
    ['.fracao-mdc-divisor'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoDificil(
      { questao, questaoRespondida: false },
      criarEl('10', '12', '2', completas),
    ),
    ['.fracao-campo-numerador', '.fracao-barra-resultado'],
  );
});

test('frações médias calculam MMC e frações equivalentes', () => {
  assert.equal(calcularMdcFracao(12, 18), 6);
  assert.equal(calcularMmcFracao(2, 4), 4);
  assert.equal(calcularMmcFracao(3, 6), 6);
  assert.equal(calcularMmcFracao(5, 10), 10);
  assert.equal(calcularMmcFracao(4, 6), 12);
  assert.equal(calcularMmcFracao(0, 5), 0);

  const questao = {
    tipoNumero: 'FRACOES',
    dificuldade: 'MEDIO',
    numeroA: 1,
    numeroB: 1,
    denominadorA: 2,
    denominadorB: 4,
    denominadorComum: 4,
    numeradorEquivalenteA: 2,
    numeradorEquivalenteB: 1,
  };
  assert.equal(denominadorComumFracoes(questao), 4);
  assert.deepEqual(fracoesEquivalentes(questao), {
    denominadorA: 2,
    denominadorB: 4,
    denominadorComum: 4,
    fatorA: 2,
    fatorB: 1,
    numeradorEquivalenteA: 2,
    numeradorEquivalenteB: 1,
    numeradorSoma: 3,
  });

  const semEquivalentes = fracoesEquivalentes({
    tipoNumero: 'FRACOES',
    dificuldade: 'MEDIO',
    numeroA: 2,
    numeroB: 1,
    denominadorA: 5,
    denominadorB: 10,
  });
  assert.equal(semEquivalentes.denominadorComum, 10);
  assert.equal(semEquivalentes.numeradorEquivalenteA, 4);
  assert.equal(semEquivalentes.numeradorEquivalenteB, 1);
  assert.equal(semEquivalentes.numeradorSoma, 5);
});

test('dica da fração média prioriza o denominador comum', () => {
  const questao = {
    tipoNumero: 'FRACOES',
    dificuldade: 'MEDIO',
    numeroA: 1,
    numeroB: 1,
    denominadorA: 2,
    denominadorB: 4,
    denominadorComum: 4,
  };
  const criarEl = (comum, numerador, denominador, conversoes = {}) => ({
    conta: {
      querySelector(seletor) {
        if (seletor === '.fracao-campo-comum') {
          return { value: comum };
        }
        if (seletor === '.fracao-campo-numerador') {
          return { value: numerador };
        }
        if (seletor === '.fracao-campo-denominador') {
          return { value: denominador };
        }
        const conversao = seletor.match(
          /^\.fracao-conversao-(fator|numerador)\[data-fracao="(A|B)"\]$/,
        );
        if (conversao) {
          return { value: conversoes[conversao[2]]?.[conversao[1]] ?? '' };
        }
        return null;
      },
    },
  });

  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: false },
      criarEl('', '', ''),
    ),
    ['.fracao-fatoracao-linha.ativa .fracao-fator-primo'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: false },
      criarEl('4', '', ''),
    ),
    ['.fracao-conversao-fator[data-fracao="A"]'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: false },
      criarEl('4', '', '', { A: { fator: '2' } }),
    ),
    ['.fracao-conversao-numerador[data-fracao="A"]'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: false },
      criarEl('4', '', '', { A: { fator: '2', numerador: '2' } }),
    ),
    ['.fracao-conversao-fator[data-fracao="B"]'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: false },
      criarEl('4', '', '', {
        A: { fator: '2', numerador: '2' },
        B: { fator: '1' },
      }),
    ),
    ['.fracao-conversao-numerador[data-fracao="B"]'],
  );
  const conversoesCompletas = {
    A: { fator: '2', numerador: '2' },
    B: { fator: '1', numerador: '1' },
  };
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: false },
      criarEl('4', '', '', conversoesCompletas),
    ),
    ['.fracao-campo-numerador', '.fracao-barra-resultado'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: true },
      criarEl('4', '2', '4', conversoesCompletas),
    ),
    ['.fracao-campo-numerador', '.fracao-barra-resultado'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: true },
      criarEl('4', '3', '5', conversoesCompletas),
    ),
    ['.fracao-campo-denominador', '.fracao-barra-resultado'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracaoMedia(
      { questao, questaoRespondida: true },
      criarEl('4', '3', '4', conversoesCompletas),
    ),
    [],
  );
});

test('fatoração simultânea repete números não divisíveis e calcula o MMC', () => {
  assert.equal(ehPrimoFracao(2), true);
  assert.equal(ehPrimoFracao(3), true);
  assert.equal(ehPrimoFracao(11), true);
  assert.equal(ehPrimoFracao(1), false);
  assert.equal(ehPrimoFracao(4), false);
  assert.equal(ehPrimoFracao(9), false);

  assert.equal(fatorPrimoDivideValoresFracao([21, 4], 2), true);
  assert.equal(fatorPrimoDivideValoresFracao([21, 1], 2), false);
  assert.equal(fatorPrimoDivideValoresFracao([21, 1], 3), true);
  assert.equal(fatorPrimoDivideValoresFracao([21, 1], 4), false);

  assert.deepEqual(proximaLinhaFatoracaoFracao([48, 84], 2), [24, 42]);
  assert.deepEqual(proximaLinhaFatoracaoFracao([21, 4], 2), [21, 2]);
  assert.deepEqual(proximaLinhaFatoracaoFracao([1, 7], 7), [1, 1]);

  let valores = [48, 84];
  const fatores = [];
  const passos = [
    [2, [24, 42]],
    [2, [12, 21]],
    [2, [6, 21]],
    [2, [3, 21]],
    [3, [1, 7]],
    [7, [1, 1]],
  ];
  passos.forEach(([fator, esperado]) => {
    assert.equal(fatorPrimoDivideValoresFracao(valores, fator), true);
    valores = proximaLinhaFatoracaoFracao(valores, fator);
    fatores.push(fator);
    assert.deepEqual(valores, esperado);
  });
  assert.equal(fatoracaoFracaoConcluida(valores), true);
  assert.equal(fatoracaoFracaoConcluida([1, 2]), false);
  assert.equal(produtoFatoresFracao(fatores), 336);
});

test('produtoFatoresFracao ignora fatores inválidos e lida com lista vazia', () => {
  assert.equal(produtoFatoresFracao([]), 1);
  assert.equal(produtoFatoresFracao([2, null, 3]), 6);
  assert.equal(produtoFatoresFracao([2, 1, 5]), 10);
});

test('avaliarConversoesFracaoMedia encontra o próximo campo pendente', () => {
  const equivalentes = {
    denominadorComum: 12,
    fatorA: 4,
    fatorB: 3,
    numeradorEquivalenteA: 8,
    numeradorEquivalenteB: 3,
    numeradorSoma: 11,
  };

  assert.deepEqual(avaliarConversoesFracaoMedia(equivalentes, {}), {
    cartoes: [
      {
        fracao: 'A',
        fator: null,
        numerador: null,
        fatorEsperado: 4,
        numeradorEsperado: 8,
        fatorCorreto: false,
        numeradorCorreto: false,
        completa: false,
      },
      {
        fracao: 'B',
        fator: null,
        numerador: null,
        fatorEsperado: 3,
        numeradorEsperado: 3,
        fatorCorreto: false,
        numeradorCorreto: false,
        completa: false,
      },
    ],
    completa: false,
    pendente: { fracao: 'A', campo: 'fator' },
  });

  assert.equal(
    avaliarConversoesFracaoMedia(equivalentes, { A: { fator: '4' } }).pendente.campo,
    'numerador',
  );
  assert.equal(
    avaliarConversoesFracaoMedia(equivalentes, {
      A: { fator: '4', numerador: '8' },
    }).pendente.fracao,
    'B',
  );
  assert.deepEqual(
    avaliarConversoesFracaoMedia(equivalentes, {
      A: { fator: '4', numerador: '8' },
      B: { fator: '3', numerador: '3' },
    }),
    {
      cartoes: [
        {
          fracao: 'A',
          fator: 4,
          numerador: 8,
          fatorEsperado: 4,
          numeradorEsperado: 8,
          fatorCorreto: true,
          numeradorCorreto: true,
          completa: true,
        },
        {
          fracao: 'B',
          fator: 3,
          numerador: 3,
          fatorEsperado: 3,
          numeradorEsperado: 3,
          fatorCorreto: true,
          numeradorCorreto: true,
          completa: true,
        },
      ],
      completa: true,
      pendente: null,
    },
  );
  assert.deepEqual(avaliarConversoesFracaoMedia(null, {}), {
    cartoes: [],
    completa: false,
    pendente: null,
  });
});

test('descreverConversaoFracaoMedia orienta cada tentativa', () => {
  assert.equal(
    descreverConversaoFracaoMedia(
      { completa: false, fator: null, fatorCorreto: false, numerador: null },
      12,
      2,
      3,
    ),
    'Comece dividindo 12 por 3.',
  );
  assert.equal(
    descreverConversaoFracaoMedia(
      { completa: false, fator: 5, fatorCorreto: false, numerador: null },
      12,
      2,
      3,
    ),
    'Ainda não. Quantas vezes 3 cabe em 12?',
  );
  assert.equal(
    descreverConversaoFracaoMedia(
      { completa: false, fator: 4, fatorCorreto: true, numerador: null },
      12,
      2,
      3,
    ),
    'Boa! Agora multiplique 4 por 2.',
  );
  assert.equal(
    descreverConversaoFracaoMedia(
      {
        completa: false,
        fator: 4,
        fatorCorreto: true,
        numerador: 6,
        numeradorCorreto: false,
      },
      12,
      2,
      3,
    ),
    'Confira a multiplicação: 4 × 2.',
  );
  assert.equal(
    descreverConversaoFracaoMedia(
      {
        completa: true,
        fatorEsperado: 4,
        numeradorEsperado: 8,
      },
      12,
      2,
      3,
    ),
    'Isso! 12 ÷ 3 = 4 e 4 × 2 = 8.',
  );
});

test('normalizarInteiroFracao e o seletor dos campos de conversão', () => {
  assert.equal(normalizarInteiroFracao(' 12 '), 12);
  assert.equal(normalizarInteiroFracao(''), null);
  assert.equal(normalizarInteiroFracao('2,5'), null);
  assert.equal(
    seletorCampoConversaoFracaoMedia('A', 'fator'),
    '.fracao-conversao-fator[data-fracao="A"]',
  );
});

test('barras de fração têm rótulo acessível e dicas por etapa', () => {
  assert.equal(rotuloBarraFracao(3, 6), '3 de 6 partes preenchidas');
  assert.deepEqual(seletoresDicaFracao('numerador'), [
    '.fracao-campo-numerador',
    '.fracao-barra-parcela',
  ]);
  assert.deepEqual(seletoresDicaFracao('denominador'), [
    '.fracao-campo-denominador',
    '.fracao-barra-resultado',
  ]);
  assert.deepEqual(seletoresDicaFracao('desconhecido'), []);
});

test('seletoresDicaAtualFracao aponta numerador, denominador e erros', () => {
  const criarEl = (numerador, denominador) => ({
    conta: {
      querySelector(seletor) {
        if (seletor === '.fracao-campo-numerador') {
          return { value: numerador };
        }
        if (seletor === '.fracao-campo-denominador') {
          return { value: denominador };
        }
        return null;
      },
    },
  });
  const questao = {
    id: 'q-fracao',
    operacao: 'SOMA',
    tipoNumero: 'FRACOES',
    numeroA: 1,
    numeroB: 3,
    denominador: 6,
  };

  assert.deepEqual(
    seletoresDicaAtualFracao({ questao, questaoRespondida: false }, criarEl('', '')),
    ['.fracao-campo-numerador', '.fracao-barra-parcela'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracao({ questao, questaoRespondida: false }, criarEl('4', '')),
    ['.fracao-campo-denominador', '.fracao-barra-resultado'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracao({ questao, questaoRespondida: true }, criarEl('3', '6')),
    ['.fracao-campo-numerador', '.fracao-barra-resultado'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracao({ questao, questaoRespondida: true }, criarEl('4', '5')),
    ['.fracao-campo-denominador', '.fracao-barra-resultado'],
  );
  assert.deepEqual(
    seletoresDicaAtualFracao({ questao, questaoRespondida: true }, criarEl('4', '6')),
    [],
  );
});

function criarCampoFracaoFalso() {
  const ouvintes = {};
  return {
    value: '',
    maxLength: 2,
    focado: 0,
    addEventListener(nome, fn) {
      ouvintes[nome] = ouvintes[nome] ?? [];
      ouvintes[nome].push(fn);
    },
    disparar(nome, evento = {}) {
      (ouvintes[nome] ?? []).forEach((fn) => fn(evento));
    },
    focus() {
      this.focado += 1;
    },
  };
}

function criarAgendadorFalso() {
  let proximoId = 1;
  const tarefas = [];
  return {
    agendar(fn) {
      const tarefa = { id: proximoId, fn, cancelada: false, executada: false };
      proximoId += 1;
      tarefas.push(tarefa);
      return tarefa.id;
    },
    cancelar(id) {
      const tarefa = tarefas.find((item) => item.id === id);
      if (tarefa) {
        tarefa.cancelada = true;
      }
    },
    pendentes() {
      return tarefas.filter((item) => !item.cancelada && !item.executada);
    },
    executarPendentes() {
      const ativas = this.pendentes();
      ativas.forEach((item) => {
        item.executada = true;
        item.fn();
      });
      return ativas.length;
    },
  };
}

test('configurarCampoFracao avança após pausa e mantém apenas dígitos', () => {
  const campo = criarCampoFracaoFalso();
  const agenda = criarAgendadorFalso();
  let avancos = 0;
  let enters = 0;

  configurarCampoFracao(campo, () => {
    enters += 1;
  }, {
    agendar: agenda.agendar,
    cancelar: agenda.cancelar,
    atraso: ATRASO_AUTOAVANCO_FRACAO,
    aoAvancar: () => {
      avancos += 1;
    },
  });

  campo.value = 'a1b2c3';
  campo.disparar('input');
  assert.equal(campo.value, '12');

  campo.value = '1';
  campo.disparar('input');
  campo.value = '12';
  campo.disparar('input');
  assert.equal(agenda.pendentes().length, 1);
  assert.equal(avancos, 0);

  agenda.executarPendentes();
  assert.equal(avancos, 1);

  campo.value = '';
  campo.disparar('input');
  agenda.executarPendentes();
  assert.equal(avancos, 1);

  campo.value = '7';
  campo.disparar('input');
  campo.disparar('blur');
  agenda.executarPendentes();
  assert.equal(avancos, 1);

  campo.disparar('keydown', {
    key: 'Enter',
    preventDefault() {},
  });
  assert.equal(enters, 1);
});

test('configurarCamposFracaoResposta alterna numerador e denominador', () => {
  const numerador = criarCampoFracaoFalso();
  const denominador = criarCampoFracaoFalso();
  const agenda = criarAgendadorFalso();
  let validacoes = 0;

  configurarCamposFracaoResposta(
    numerador,
    denominador,
    () => {
      validacoes += 1;
    },
    {
      agendar: agenda.agendar,
      cancelar: agenda.cancelar,
    },
  );

  numerador.value = '3';
  numerador.disparar('input');
  agenda.executarPendentes();
  assert.equal(denominador.focado, 1);
  assert.equal(numerador.focado, 0);

  denominador.value = '4';
  denominador.disparar('input');
  agenda.executarPendentes();
  assert.equal(numerador.focado, 1);

  denominador.disparar('keydown', {
    key: 'Enter',
    preventDefault() {},
  });
  assert.equal(validacoes, 1);
});

test('estilos das frações usam o tema turquesa e o bloco vertical', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /body\[data-tema="turquesa"\]/);
  assert.match(css, /--tema-cor:\s*#06b6d4/);
  assert.match(css, /\.fracao-barra/);
  assert.match(css, /\.fracao-campo/);
  assert.match(css, /\.fracao-linha-resposta/);
  assert.match(css, /\.fracao-barra\.dica-ativa/);
  assert.match(css, /\.conta\.conta-fracao-media/);
  assert.match(css, /\.fracao-etapas/);
  assert.match(css, /\.fracao-campo-comum/);
  assert.match(css, /\.fracao-equivalente/);
  assert.match(css, /\.fracao-barra-equivalente/);
  assert.match(css, /\.fracao-caderno/);
  assert.match(css, /\.fracao-fatoracao-linha/);
  assert.match(css, /\.fracao-fatoracao-barra/);
  assert.match(css, /\.fracao-fator-primo/);
  assert.match(css, /\.fracao-mmc-resultado/);
  assert.match(css, /\.fracao-mmc-injetado/);
  assert.match(css, /\.fracao-rascunho/);
  assert.match(css, /\.fracao-etapa-painel\.bloqueada/);
  assert.match(css, /\.fracao-etapa\.ativa\s*\{[^}]*var\(--dica-ambar\)/s);
  assert.match(css, /\.conta\.conta-fracao-dificil/);
  assert.match(css, /\.fracao-fatoracao-linhas-tres/);
  assert.match(css, /\.fracao-conversoes-tres/);
  assert.match(css, /\.fracao-simplificacao/);
  assert.match(css, /\.fracao-mdc-divisor/);
  assert.match(css, /\.fracao-soma-status/);
});

test('estilos da multiplicação decimal reservam vírgula e controle próprio', () => {
  const css = fs.readFileSync(
    path.join(__dirname, '../../main/resources/static/style.css'),
    'utf8',
  );

  assert.match(css, /\.conta-multiplicacao-decimal/);
  assert.match(css, /\.virgula-resultado-escolhida/);
  assert.match(css, /\.controle-virgula-multiplicacao/);
  assert.match(css, /\.controle-virgula-inativo/);
  assert.match(css, /\.controle-virgula-seletor/);
  assert.doesNotMatch(css, /\.controle-virgula-previa/);
});

test('comporResultado trata as casas decimais vazias como zero alinhado', () => {
  assert.equal(comporResultado(['', '9', '5', '1', '']), 1590);
  assert.equal(comporResultado(['2', '9', '5', '1', '']), 1592);
  assert.equal(comporResultado(['', '', '5', '1', '']), 1500);
});

test('criarAvisoServidor mostra o aviso após o limite e o remove ao concluir', async () => {
  const el = { avisoServidor: { hidden: true } };
  const aviso = criarAvisoServidor(el, 10);
  const concluir = aviso.iniciar();

  assert.equal(el.avisoServidor.hidden, true);
  await esperar(25);
  assert.equal(el.avisoServidor.hidden, false);

  concluir();
  assert.equal(el.avisoServidor.hidden, true);
});

test('criarAvisoServidor não mostra o aviso quando a requisição termina antes do limite', async () => {
  const el = { avisoServidor: { hidden: true } };
  const aviso = criarAvisoServidor(el, 40);
  const concluir = aviso.iniciar();

  concluir();
  await esperar(55);

  assert.equal(el.avisoServidor.hidden, true);
});

test('criarAvisoServidor mantém o aviso enquanto houver requisições simultâneas', async () => {
  const el = { avisoServidor: { hidden: true } };
  const aviso = criarAvisoServidor(el, 10);
  const concluirPrimeira = aviso.iniciar();
  const concluirSegunda = aviso.iniciar();

  await esperar(25);
  assert.equal(el.avisoServidor.hidden, false);

  concluirPrimeira();
  concluirPrimeira();
  assert.equal(el.avisoServidor.hidden, false);

  concluirSegunda();
  assert.equal(el.avisoServidor.hidden, true);
});

test('podeIniciarQuestao bloqueia uma nova carga enquanto a anterior está em andamento', () => {
  assert.equal(podeIniciarQuestao({ carregando: false, validando: false }), true);
  assert.equal(podeIniciarQuestao({ carregando: true, validando: false }), false);
  assert.equal(podeIniciarQuestao({ carregando: false, validando: true }), false);
});

test('podeValidarResposta exige questão ativa e bloqueia resposta duplicada', () => {
  const questao = { id: 'q-1' };
  const base = {
    questao,
    carregando: false,
    validando: false,
    questaoRespondida: false,
  };

  assert.equal(podeValidarResposta(base), true);
  assert.equal(podeValidarResposta({ ...base, questao: null }), false);
  assert.equal(podeValidarResposta({ ...base, questaoRespondida: true }), false);
  assert.equal(podeValidarResposta({ ...base, carregando: true }), false);
  assert.equal(podeValidarResposta({ ...base, validando: true }), false);

  const divisaoDecimal = {
    ...base,
    questao: { id: 'q-dec', operacao: 'DIVISAO', tipoNumero: 'DECIMAIS' },
  };
  assert.equal(podeValidarResposta(divisaoDecimal), false);
  assert.equal(podeValidarResposta({
    ...divisaoDecimal,
    questao: { ...divisaoDecimal.questao, divisaoEquivalente: true },
  }), true);
});

test('normalizarNomeJogador remove espaços extras e limita o tamanho', () => {
  assert.equal(normalizarNomeJogador('  Ana   Maria  '), 'Ana Maria');
  assert.equal(normalizarNomeJogador(null), '');
  assert.equal(normalizarNomeJogador('   '), '');
  assert.equal(Array.from(normalizarNomeJogador('a'.repeat(40))).length, 30);
  assert.equal(Array.from(normalizarNomeJogador('😀'.repeat(31))).length, 30);
});

test('nomeJogadorValido exige pelo menos um caractere visível', () => {
  assert.equal(nomeJogadorValido('Ana'), true);
  assert.equal(nomeJogadorValido('  A  '), true);
  assert.equal(nomeJogadorValido('    '), false);
  assert.equal(nomeJogadorValido(null), false);
});

test('lerNomeJogador recupera o nome da sessão e tolera falhas de acesso', () => {
  const armazenamento = {
    valor: '  Bia  ',
    getItem() {
      return this.valor;
    },
  };
  assert.equal(lerNomeJogador(armazenamento), 'Bia');

  armazenamento.getItem = () => {
    throw new Error('indisponível');
  };
  assert.equal(lerNomeJogador(armazenamento), '');
  assert.equal(lerNomeJogador(null), '');
});

test('salvarNomeJogador grava apenas o nome normalizado na sessão', () => {
  const armazenamento = {
    valor: null,
    setItem(chave, valor) {
      this.chave = chave;
      this.valor = valor;
    },
  };

  assert.equal(salvarNomeJogador('  João   Pedro  ', armazenamento), 'João Pedro');
  assert.equal(armazenamento.valor, 'João Pedro');
  assert.equal(salvarNomeJogador('   ', armazenamento), '');
  assert.equal(armazenamento.valor, 'João Pedro');
});

test('montarTituloFeedback personaliza os feedbacks com o nome do jogador', () => {
  const acerto = { correto: true, pontosGanhos: 10 };
  const parcial = { correto: false, pontosGanhos: 4 };
  const erro = { correto: false, pontosGanhos: 0 };

  assert.equal(montarTituloFeedback('Ana', acerto, {}), 'Parabéns, Ana!');
  assert.equal(montarTituloFeedback('Ana', parcial, {}), 'Quase lá, Ana!');
  assert.equal(montarTituloFeedback('Ana', erro, {}), 'Tente novamente, Ana!');
  assert.equal(montarTituloFeedback('', acerto, {}), 'Muito bem!');
  assert.equal(montarTituloFeedback('', parcial, {}), 'Quase perfeito!');
  assert.equal(montarTituloFeedback('', erro, {}), 'Vamos tentar de novo!');
  assert.equal(
    montarTituloFeedback('Ana', acerto, { subiuNivel: true }),
    'Parabéns, Ana!',
  );
  assert.equal(
    montarTituloFeedback('', acerto, { subiuNivel: true }),
    'Subiu de nível!',
  );
  assert.equal(
    montarTituloFeedback('', acerto, { nivelMaximo: true }),
    'Nível máximo!',
  );
});

test('salvarNomeJogador mantém o nome em memória se a sessão estiver indisponível', () => {
  const armazenamento = {
    setItem() {
      throw new Error('indisponível');
    },
  };
  const avisoOriginal = console.warn;
  console.warn = () => {};
  try {
    assert.equal(salvarNomeJogador('  Lia  ', armazenamento), 'Lia');
  } finally {
    console.warn = avisoOriginal;
  }
});

test('quantidadeColunas reserva colunas suficientes para o resultado da multiplicação', () => {
  assert.equal(quantidadeColunas('FACIL', 'MULTIPLICACAO'), 2);
  assert.equal(quantidadeColunas('MEDIO', 'MULTIPLICACAO'), 3);
});

test('digitosDosOperandos usa um ou dois dígitos no multiplicando', () => {
  assert.equal(digitosDosOperandos('FACIL', 'MULTIPLICACAO'), 1);
  assert.equal(digitosDosOperandos('MEDIO', 'MULTIPLICACAO'), 2);
  assert.equal(digitosDosOperandos('FACIL', 'SOMA'), 2);
  assert.equal(digitosDosOperandos('MEDIO', 'SUBTRACAO'), 3);
});

test('digitosDoMultiplicador usa sempre um dígito na multiplicação', () => {
  assert.equal(digitosDoMultiplicador('FACIL', 'MULTIPLICACAO'), 1);
  assert.equal(digitosDoMultiplicador('MEDIO', 'MULTIPLICACAO'), 1);
  assert.equal(digitosDoMultiplicador('MEDIO', 'SOMA'), 3);
});

test('normalizarVaiUmMultiplicacao preserva transportes maiores que um', () => {
  assert.equal(normalizarVaiUmMultiplicacao('7'), 7);
  assert.equal(normalizarVaiUmMultiplicacao('9'), 9);
  assert.equal(normalizarVaiUmMultiplicacao('4'), 4);
  assert.equal(normalizarVaiUmMultiplicacao('0'), 0);
  assert.equal(normalizarVaiUmMultiplicacao(7), 7);
  assert.equal(normalizarVaiUmMultiplicacao(''), null);
  assert.equal(normalizarVaiUmMultiplicacao(null), null);
  assert.equal(normalizarVaiUmMultiplicacao('10'), null);
  assert.equal(normalizarVaiUmMultiplicacao('x'), null);
});

test('lerVaiUmMultiplicacao envia o valor real da caixinha', () => {
  assert.equal(lerVaiUmMultiplicacao(['7']), 7);
  assert.equal(lerVaiUmMultiplicacao(['4']), 4);
  assert.equal(lerVaiUmMultiplicacao(['0']), 0);
  assert.equal(lerVaiUmMultiplicacao(['']), null);
  assert.equal(lerVaiUmMultiplicacao([]), null);
});

test('normalizarPasso não pode ser usado no transporte da multiplicação', () => {
  assert.equal(normalizarPasso('7'), 1);
  assert.equal(lerVaiUmMultiplicacao(['7']), 7);
});

test('ordemFocoMultiplicacao no nível fácil mantém unidade e dezena disponíveis', () => {
  assert.deepEqual(ordemFocoMultiplicacao(2, false), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('ordemFocoMultiplicacao no nível médio sem transporte segue para a dezena', () => {
  assert.deepEqual(ordemFocoMultiplicacao(3, false, false), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('ordemFocoMultiplicacao no nível médio coloca o transporte antes da dezena', () => {
  assert.deepEqual(ordemFocoMultiplicacao(3, true, false), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('ordemFocoMultiplicacao no nível médio coloca o transporte após a unidade e a centena antes da dezena', () => {
  assert.deepEqual(ordemFocoMultiplicacao(3, false, true), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 1 },
  ]);
  assert.deepEqual(ordemFocoMultiplicacao(3, true, true), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('multiplicacaoPrecisaCentena considera a dezena somada ao transporte', () => {
  assert.equal(resultadoDezenaMultiplicacao(34, 3, 1), 10);
  assert.equal(multiplicacaoPrecisaCentena(34, 3, 1), true);
  assert.equal(resultadoDezenaMultiplicacao(42, 3, 0), 12);
  assert.equal(multiplicacaoPrecisaCentena(42, 3, 0), true);
  assert.equal(resultadoDezenaMultiplicacao(14, 3, 1), 4);
  assert.equal(multiplicacaoPrecisaCentena(14, 3, 1), false);
  assert.equal(multiplicacaoPrecisaCentena(12, 3, 0), false);
});

test('multiplicação fácil mantém o dígito na casa escolhida nas duas direções', () => {
  const criarCampoComEventos = (valor = '') => ({
    value: valor,
    focado: false,
    ouvintes: {},
    focus() {
      this.focado = true;
    },
    addEventListener(tipo, ouvinte) {
      this.ouvintes[tipo] = ouvinte;
    },
  });

  const montarConta = () => {
    const unidade = criarCampoComEventos('');
    const dezena = criarCampoComEventos('');
    const el = {
      conta: contaFalsa({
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
      multiplicacaoFlexivel: true,
    };
    configurarEntradaResultado(unidade, 0, contexto);
    configurarEntradaResultado(dezena, 1, contexto);
    const digitar = (campo, valor) => {
      campo.value = valor;
      campo.ouvintes.input();
    };
    return { unidade, dezena, digitar };
  };

  let conta = montarConta();
  conta.digitar(conta.dezena, '2');
  assert.equal(conta.dezena.value, '2');
  assert.equal(conta.unidade.value, '');
  assert.equal(conta.unidade.focado, true);
  conta.digitar(conta.unidade, '4');
  assert.equal(comporResultado([conta.unidade.value, conta.dezena.value]), 24);

  conta = montarConta();
  conta.digitar(conta.unidade, '4');
  assert.equal(conta.unidade.value, '4');
  assert.equal(conta.dezena.value, '');
  assert.equal(conta.dezena.focado, true);
  conta.digitar(conta.dezena, '2');
  assert.equal(comporResultado([conta.unidade.value, conta.dezena.value]), 24);
});

test('multiplicação média preenche a unidade, a centena e a dezena sem inverter as casas', () => {
  const criarCampoComEventos = (valor = '') => ({
    value: valor,
    focado: false,
    selecoes: [],
    ouvintes: {},
    focus() {
      this.focado = true;
    },
    setSelectionRange(inicio, fim) {
      this.selecoes.push([inicio, fim]);
    },
    addEventListener(tipo, ouvinte) {
      this.ouvintes[tipo] = ouvinte;
    },
  });

  const montarConta = () => {
    const unidade = criarCampoComEventos('');
    const dezena = criarCampoComEventos('');
    const centena = criarCampoComEventos('');
    const el = {
      conta: contaFalsa({
        '.resultado-input[data-coluna="0"]': unidade,
        '.resultado-input[data-coluna="1"]': dezena,
        '.resultado-input[data-coluna="2"]': centena,
      }),
    };
    const contexto = {
      el,
      ordemFoco: ordemFocoMultiplicacao(3, false, true),
      colunas: 3,
      soma: false,
      multiplicacao: true,
      multiplicacaoFlexivel: false,
    };
    configurarEntradaResultado(unidade, 0, contexto);
    configurarEntradaResultado(dezena, 1, contexto);
    configurarEntradaResultado(centena, 2, contexto);
    const digitar = (campo, valor) => {
      campo.value = valor;
      campo.ouvintes.input();
    };
    const valor = () => comporResultado([
      unidade.value,
      dezena.value,
      centena.value,
    ]);
    return { unidade, dezena, centena, digitar, valor };
  };

  let conta = montarConta();
  conta.digitar(conta.unidade, '6');
  assert.equal(conta.unidade.value, '6');
  assert.equal(conta.dezena.focado, false);
  assert.equal(conta.centena.focado, true);
  assert.deepEqual(conta.unidade.selecoes.at(-1), [1, 1]);
  conta.digitar(conta.centena, '1');
  assert.equal(conta.centena.value, '1');
  assert.equal(conta.dezena.focado, true);
  conta.digitar(conta.dezena, '2');
  assert.equal(conta.valor(), 126);

  conta = montarConta();
  conta.digitar(conta.dezena, '2');
  assert.equal(conta.dezena.value, '2');
  assert.equal(conta.unidade.focado, false);
  assert.equal(conta.centena.focado, false);
  conta.digitar(conta.unidade, '6');
  assert.equal(conta.centena.focado, true);
  conta.digitar(conta.centena, '1');
  assert.equal(conta.valor(), 126);
});

test('proximoFocoMultiplicacao flexível alterna as casas vazias no nível fácil', () => {
  const ordem = ordemFocoMultiplicacao(2, false);
  const unidade = { tipo: 'resultado', coluna: 0 };
  const dezena = { tipo: 'resultado', coluna: 1 };

  assert.deepEqual(
    proximoFocoMultiplicacao(ordem, dezena, ['resultado:1'], true),
    unidade,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(ordem, unidade, ['resultado:0'], true),
    dezena,
  );
  assert.equal(
    proximoFocoMultiplicacao(ordem, dezena, ['resultado:0', 'resultado:1'], true),
    null,
  );
  assert.equal(
    proximoFocoMultiplicacao(ordem, dezena, ['resultado:1'], false),
    null,
  );
});

test('proximoFocoMultiplicacao no nível médio segue a ordem natural das casas', () => {
  const unidade = { tipo: 'resultado', coluna: 0 };
  const vaiUm = { tipo: 'vaiUm', coluna: 1 };
  const dezena = { tipo: 'resultado', coluna: 1 };
  const centena = { tipo: 'resultado', coluna: 2 };

  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, false, false),
      unidade,
      ['resultado:0'],
      false,
    ),
    dezena,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, false, true),
      unidade,
      ['resultado:0'],
      false,
    ),
    centena,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, false, true),
      unidade,
      ['resultado:0', 'resultado:1'],
      false,
    ),
    centena,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, false, true),
      centena,
      ['resultado:0', 'resultado:2'],
      false,
    ),
    dezena,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, true, false),
      vaiUm,
      ['resultado:0', 'vaiUm:1'],
      false,
    ),
    dezena,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, true, true),
      unidade,
      ['resultado:0'],
      false,
    ),
    vaiUm,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, true, true),
      vaiUm,
      ['resultado:0', 'vaiUm:1'],
      false,
    ),
    centena,
  );
  assert.deepEqual(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, true, true),
      centena,
      ['resultado:0', 'resultado:2'],
      false,
    ),
    dezena,
  );
  assert.equal(
    proximoFocoMultiplicacao(
      ordemFocoMultiplicacao(3, false, true),
      dezena,
      ['resultado:1'],
      false,
    ),
    null,
  );
});

test('focarProximoMultiplicacao permite começar pela dezena no nível fácil', () => {
  const unidade = campoFalso('');
  const dezena = campoFalso('5');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': unidade,
      '.resultado-input[data-coluna="1"]': dezena,
    }),
  };
  const ordem = ordemFocoMultiplicacao(2, false);

  const focou = focarProximoMultiplicacao(
    el,
    ordem,
    { tipo: 'resultado', coluna: 1 },
    { flexivel: true },
  );

  assert.equal(focou, true);
  assert.equal(unidade.focado, true);
  assert.equal(dezena.focado, false);
});

test('focarProximoMultiplicacao permite começar pela unidade no nível fácil', () => {
  const unidade = campoFalso('7');
  const dezena = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': unidade,
      '.resultado-input[data-coluna="1"]': dezena,
    }),
  };
  const ordem = ordemFocoMultiplicacao(2, false);

  const focou = focarProximoMultiplicacao(
    el,
    ordem,
    { tipo: 'resultado', coluna: 0 },
    { flexivel: true },
  );

  assert.equal(focou, true);
  assert.equal(dezena.focado, true);
});

test('foco da multiplicação média percorre unidade, transporte, centena e dezena', () => {
  const unidade = campoFalso('4');
  const transporte = campoFalso('');
  const dezena = campoFalso('');
  const centena = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': unidade,
      '.caixa-vai-um[data-coluna="1"]': transporte,
      '.resultado-input[data-coluna="1"]': dezena,
      '.resultado-input[data-coluna="2"]': centena,
    }),
  };
  const ordem = ordemFocoMultiplicacao(3, true, true);

  assert.equal(
    focarProximoMultiplicacao(el, ordem, { tipo: 'resultado', coluna: 0 }),
    true,
  );
  assert.equal(transporte.focado, true);

  transporte.value = '2';
  assert.equal(
    focarProximoMultiplicacao(el, ordem, { tipo: 'vaiUm', coluna: 1 }),
    true,
  );
  assert.equal(centena.focado, true);

  centena.value = '2';
  assert.equal(
    focarProximoMultiplicacao(el, ordem, { tipo: 'resultado', coluna: 2 }),
    true,
  );
  assert.equal(dezena.focado, true);

  dezena.value = '0';
  assert.equal(
    focarProximoMultiplicacao(el, ordem, { tipo: 'resultado', coluna: 1 }),
    false,
  );
  assert.equal(comporResultado([unidade.value, dezena.value, centena.value]), 204);
});

test('foco da multiplicação média permite começar pela dezena sem saltar para a centena', () => {
  const unidade = campoFalso('');
  const dezena = campoFalso('');
  const centena = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': unidade,
      '.resultado-input[data-coluna="1"]': dezena,
      '.resultado-input[data-coluna="2"]': centena,
    }),
  };
  const ordem = ordemFocoMultiplicacao(3, false, true);

  dezena.value = '2';
  assert.equal(
    focarProximoMultiplicacao(el, ordem, { tipo: 'resultado', coluna: 1 }),
    false,
  );
  assert.equal(unidade.focado, false);
  assert.equal(centena.focado, false);

  unidade.value = '6';
  assert.equal(
    focarProximoMultiplicacao(el, ordem, { tipo: 'resultado', coluna: 0 }),
    true,
  );
  assert.equal(centena.focado, true);

  centena.value = '1';
  assert.equal(
    comporResultado([unidade.value, dezena.value, centena.value]),
    126,
  );
});

test('ordemFocoSoma começa na unidade e segue para a dezena sem transporte', () => {
  assert.deepEqual(ordemFocoSoma(2, [0, 0]), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('ordemFocoSoma sobe para o vai um e completa as casas finais da esquerda para a direita', () => {
  const passos = calcularVaiUm(98, 35);

  assert.deepEqual(ordemFocoSoma(2, passos), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('ordemCalculoSoma percorre as colunas dos operandos com seus vai um', () => {
  assert.deepEqual(ordemCalculoSoma(2, [1, 1, 0]), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
  ]);
  assert.deepEqual(ordemCalculoSoma(3, [1, 1, 0]), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'vaiUm', coluna: 2 },
  ]);
});

test('ordemCasasFinaisSoma preenche as últimas casas da esquerda para a direita', () => {
  assert.deepEqual(ordemCasasFinaisSoma(2, [1, 1, 0]), [
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 1 },
  ]);
  assert.deepEqual(ordemCasasFinaisSoma(2, [0, 0]), [
    { tipo: 'resultado', coluna: 1 },
  ]);
  assert.deepEqual(ordemCasasFinaisSoma(3, [1, 1, 1, 0]), [
    { tipo: 'resultado', coluna: 3 },
    { tipo: 'resultado', coluna: 2 },
  ]);
  assert.deepEqual(ordemCasasFinaisSoma(3, [1, 1, 0]), [
    { tipo: 'resultado', coluna: 2 },
  ]);
});

test('ordemFocoSoma respeita a geometria dos dois vai uns no nível médio', () => {
  const passos = calcularVaiUm(342, 178);

  assert.deepEqual(ordemFocoSoma(3, passos), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'vaiUm', coluna: 2 },
    { tipo: 'resultado', coluna: 2 },
  ]);
});

test('ordemFocoSoma preenche a casa extra antes da última coluna quando há transporte final', () => {
  const comTransporteFinal = calcularVaiUm(999, 999);
  const semTransporteFinal = calcularVaiUm(342, 178);

  assert.deepEqual(ordemFocoSoma(3, comTransporteFinal), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'vaiUm', coluna: 2 },
    { tipo: 'resultado', coluna: 3 },
    { tipo: 'resultado', coluna: 2 },
  ]);
  assert.deepEqual(ordemFocoSoma(3, semTransporteFinal), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'vaiUm', coluna: 2 },
    { tipo: 'resultado', coluna: 2 },
  ]);
});

test('ordemFocoSoma trata transportes ausentes como zero', () => {
  assert.deepEqual(ordemFocoSoma(2, []), [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
  ]);
});

test('proximaColunaResultadoADireita apoia a digitação da esquerda para a direita', () => {
  assert.equal(proximaColunaResultadoADireita(2, [false, false, true]), 1);
  assert.equal(proximaColunaResultadoADireita(2, [true, false, true]), 1);
  assert.equal(proximaColunaResultadoADireita(2, [false, true, true]), 0);
  assert.equal(proximaColunaResultadoADireita(2, [true, true, true]), null);
  assert.equal(proximaColunaResultadoADireita(0, [true]), null);
  assert.equal(proximaColunaResultadoADireita(3, [false, true, true, true]), 0);
});

test('chaveAlvoFoco identifica cada passo do fluxo', () => {
  assert.equal(chaveAlvoFoco({ tipo: 'resultado', coluna: 0 }), 'resultado:0');
  assert.equal(chaveAlvoFoco({ tipo: 'vaiUm', coluna: 1 }), 'vaiUm:1');
  assert.equal(chaveAlvoFoco(null), null);
});

test('proximoItemVazioOrdem pula casas já preenchidas', () => {
  const ordem = ordemFocoSoma(2, calcularVaiUm(98, 35));
  const unidade = { tipo: 'resultado', coluna: 0 };
  const vaiUm = { tipo: 'vaiUm', coluna: 1 };

  assert.deepEqual(proximoItemVazioOrdem(ordem, unidade, []), vaiUm);
  assert.deepEqual(
    proximoItemVazioOrdem(ordem, unidade, ['vaiUm:1']),
    { tipo: 'resultado', coluna: 2 },
  );
  assert.deepEqual(
    proximoItemVazioOrdem(ordem, unidade, ['vaiUm:1', 'resultado:2']),
    { tipo: 'resultado', coluna: 1 },
  );
  assert.equal(
    proximoItemVazioOrdem(
      ordem,
      unidade,
      ['vaiUm:1', 'resultado:2', 'resultado:1'],
    ),
    null,
  );
});

test('primeiroItemVazioOrdem retoma os passos que faltaram', () => {
  const ordem = ordemFocoSoma(2, calcularVaiUm(98, 35));

  assert.deepEqual(primeiroItemVazioOrdem(ordem, []), {
    tipo: 'resultado',
    coluna: 0,
  });
  assert.deepEqual(
    primeiroItemVazioOrdem(ordem, ['resultado:0']),
    { tipo: 'vaiUm', coluna: 1 },
  );
  assert.equal(
    primeiroItemVazioOrdem(
      ordem,
      ['resultado:0', 'vaiUm:1', 'resultado:2', 'resultado:1'],
    ),
    null,
  );
});

test('proximoItemOrdem e itemAnteriorOrdem percorrem o fluxo sem travar', () => {
  const ordem = ordemFocoSoma(2, calcularVaiUm(98, 35));
  const unidade = { tipo: 'resultado', coluna: 0 };
  const vaiUm = { tipo: 'vaiUm', coluna: 1 };
  const dezena = { tipo: 'resultado', coluna: 1 };
  const centena = { tipo: 'resultado', coluna: 2 };

  assert.deepEqual(proximoItemOrdem(ordem, unidade), vaiUm);
  assert.deepEqual(proximoItemOrdem(ordem, vaiUm), centena);
  assert.deepEqual(proximoItemOrdem(ordem, centena), dezena);
  assert.equal(proximoItemOrdem(ordem, dezena), null);
  assert.deepEqual(itemAnteriorOrdem(ordem, dezena), centena);
  assert.equal(itemAnteriorOrdem(ordem, unidade), null);
  assert.equal(proximoItemOrdem(ordem, { tipo: 'resultado', coluna: 9 }), null);
});

test('calcularVaiUmMultiplicacao usa o transporte das unidades', () => {
  assert.equal(calcularVaiUmMultiplicacao(35, 3), 1);
  assert.equal(calcularVaiUmMultiplicacao(24, 4), 1);
  assert.equal(calcularVaiUmMultiplicacao(12, 3), 0);
  assert.equal(calcularVaiUmMultiplicacao(98, 9), 7);
});

test('montarRequisicao envia o vai um da multiplicação média', () => {
  const questao = {
    id: 'id-mult',
    operacao: 'MULTIPLICACAO',
    dificuldade: 'MEDIO',
    numeroA: 35,
    numeroB: 3,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 105,
    vaiUm: ['1'],
    emprestados: new Set([0]),
    vaiUmMultiplicacao: 1,
  });

  assert.deepEqual(requisicao, {
    idQuestao: 'id-mult',
    operacao: 'MULTIPLICACAO',
    numeroA: 35,
    numeroB: 3,
    resultadoDigitado: 105,
    vaiUm: null,
    emprestados: null,
    vaiUmMultiplicacao: 1,
  });
});

test('montarRequisicao envia o transporte 7 da multiplicação intacto', () => {
  const questao = {
    id: 'id-mult-carry-alto',
    operacao: 'MULTIPLICACAO',
    numeroA: 98,
    numeroB: 9,
  };

  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 882,
    vaiUm: null,
    emprestados: null,
    vaiUmMultiplicacao: lerVaiUmMultiplicacao(['7']),
  });

  assert.equal(requisicao.vaiUmMultiplicacao, 7);
});

test('montarRequisicao não envia passos de soma ou subtração na multiplicação', () => {
  const questao = {
    id: 'id-mult-facil',
    operacao: 'MULTIPLICACAO',
    dificuldade: 'FACIL',
    numeroA: 7,
    numeroB: 8,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 56,
    vaiUm: ['1'],
    emprestados: new Set([0]),
    vaiUmMultiplicacao: null,
  });

  assert.equal(requisicao.vaiUm, null);
  assert.equal(requisicao.emprestados, null);
  assert.equal(requisicao.vaiUmMultiplicacao, null);
});

test('aplicarPreferencias aceita multiplicação no nível médio', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'FACIL' },
    '?operacao=MULTIPLICACAO&dificuldade=MEDIO',
  );

  assert.equal(estado.operacao, 'MULTIPLICACAO');
  assert.equal(estado.dificuldade, 'MEDIO');
});

test('aplicarPreferencias aceita divisão', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'MEDIO' },
    '?operacao=DIVISAO&dificuldade=FACIL',
  );

  assert.equal(estado.operacao, 'DIVISAO');
  assert.equal(estado.dificuldade, 'FACIL');
});

test('aplicarPreferencias aceita a divisão difícil', () => {
  const estado = aplicarPreferencias(
    { operacao: 'SOMA', dificuldade: 'MEDIO' },
    '?operacao=DIVISAO&dificuldade=DIFICIL',
  );

  assert.equal(estado.operacao, 'DIVISAO');
  assert.equal(estado.dificuldade, 'DIFICIL');
});

test('proximoCampoDivisao segue quociente, subtração e resto', () => {
  assert.equal(proximoCampoDivisao('quociente'), 'subtracao');
  assert.equal(proximoCampoDivisao('subtracao'), 'resto');
  assert.equal(proximoCampoDivisao('resto'), null);
  assert.equal(proximoCampoDivisao('desconhecido'), null);
});

test('campoAnteriorDivisao volta do resto para o quociente', () => {
  assert.equal(campoAnteriorDivisao('quociente'), null);
  assert.equal(campoAnteriorDivisao('subtracao'), 'quociente');
  assert.equal(campoAnteriorDivisao('resto'), 'subtracao');
  assert.equal(campoAnteriorDivisao('desconhecido'), null);
});

test('montarRequisicao envia quociente, subtração e resto da divisão', () => {
  const questao = {
    id: 'id-div',
    operacao: 'DIVISAO',
    numeroA: 36,
    numeroB: 4,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 9,
    vaiUm: null,
    emprestados: null,
    vaiUmMultiplicacao: null,
    subtracaoDigitada: 36,
    restoDigitado: 0,
  });

  assert.deepEqual(requisicao, {
    idQuestao: 'id-div',
    operacao: 'DIVISAO',
    numeroA: 36,
    numeroB: 4,
    resultadoDigitado: 9,
    vaiUm: null,
    emprestados: null,
    vaiUmMultiplicacao: null,
    subtracaoDigitada: 36,
    restoDigitado: 0,
  });
});

test('montarRequisicao não envia campos de divisão nas outras operações', () => {
  const questao = { id: 'id-soma', operacao: 'SOMA', numeroA: 38, numeroB: 25 };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 63,
    vaiUm: [1, 0],
    emprestados: null,
    vaiUmMultiplicacao: null,
  });

  assert.equal('subtracaoDigitada' in requisicao, false);
  assert.equal('restoDigitado' in requisicao, false);
});

test('os rótulos da divisão nomeiam os termos matemáticos da lousa', () => {
  assert.deepEqual(ROTULOS_DIVISAO, {
    dividendo: 'DIVIDENDO',
    divisor: 'DIVISOR',
    quociente: 'QUOCIENTE',
    resto: 'RESTO',
  });
});

test('a ordem guiada da divisão média segue quociente, subtração e descida', () => {
  assert.deepEqual(ORDEM_CAMPOS_DIVISAO_MEDIA, [
    'quocienteParcial',
    'restoParcial',
    'quocienteFinal',
    'restoFinal',
  ]);
  assert.equal(
    proximoCampoDivisao('quocienteParcial', ORDEM_CAMPOS_DIVISAO_MEDIA),
    'restoParcial',
  );
  assert.equal(
    proximoCampoDivisao('restoParcial', ORDEM_CAMPOS_DIVISAO_MEDIA),
    'quocienteFinal',
  );
  assert.equal(
    proximoCampoDivisao('quocienteFinal', ORDEM_CAMPOS_DIVISAO_MEDIA),
    'restoFinal',
  );
  assert.equal(
    proximoCampoDivisao('restoFinal', ORDEM_CAMPOS_DIVISAO_MEDIA),
    null,
  );
  assert.equal(
    campoAnteriorDivisao('restoParcial', ORDEM_CAMPOS_DIVISAO_MEDIA),
    'quocienteParcial',
  );
  assert.equal(
    campoAnteriorDivisao('quocienteFinal', ORDEM_CAMPOS_DIVISAO_MEDIA),
    'restoParcial',
  );
  assert.equal(
    campoAnteriorDivisao('restoFinal', ORDEM_CAMPOS_DIVISAO_MEDIA),
    'quocienteFinal',
  );
  assert.equal(
    campoAnteriorDivisao('quocienteParcial', ORDEM_CAMPOS_DIVISAO_MEDIA),
    null,
  );
});

test('etapaDoCampoDivisao associa cada campo à sua etapa', () => {
  assert.equal(etapaDoCampoDivisao('quocienteParcial'), 1);
  assert.equal(etapaDoCampoDivisao('subtracaoParcial'), 1);
  assert.equal(etapaDoCampoDivisao('restoParcial'), 1);
  assert.equal(etapaDoCampoDivisao('quocienteFinal'), 2);
  assert.equal(etapaDoCampoDivisao('subtracaoFinal'), 2);
  assert.equal(etapaDoCampoDivisao('restoFinal'), 2);
  assert.equal(etapaDoCampoDivisao('quociente'), null);
});

test('alvoApoioDivisao usa os alvos de cada etapa da divisão média', () => {
  const questao = { dividendoParcial: 79, dividendoAbaixado: 113 };

  assert.equal(alvoApoioDivisao(questao, 1), 79);
  assert.equal(alvoApoioDivisao(questao, 2), 113);
  assert.equal(alvoApoioDivisao(null, 1), 0);
  assert.equal(alvoApoioDivisao({}, 2), 0);
});

test('ajustarMultiplicador soma o passo e respeita os limites de 0 a 9', () => {
  assert.equal(ajustarMultiplicador(4, 1), 5);
  assert.equal(ajustarMultiplicador(4, -1), 3);
  assert.equal(ajustarMultiplicador(9, 1), 9);
  assert.equal(ajustarMultiplicador(0, -1), 0);
  assert.equal(ajustarMultiplicador('4', '2'), 6);
  assert.equal(ajustarMultiplicador(5, 10, 1, 7), 7);
});

test('avaliarMultiploDivisao indica quando o produto fica abaixo do alvo', () => {
  const avaliacao = avaliarMultiploDivisao(17, 4, 79);

  assert.equal(avaliacao.produto, 68);
  assert.equal(avaliacao.comparacao, 'abaixo');
  assert.equal(avaliacao.excedeu, false);
  assert.equal(avaliacao.expressao, '17 × 4 = 68');
  assert.match(avaliacao.texto, /falta 11/);
});

test('avaliarMultiploDivisao marca em vermelho quando o produto passa do alvo', () => {
  const avaliacao = avaliarMultiploDivisao(17, 5, 79);

  assert.equal(avaliacao.produto, 85);
  assert.equal(avaliacao.comparacao, 'acima');
  assert.equal(avaliacao.excedeu, true);
  assert.equal(avaliacao.expressao, '17 × 5 = 85');
  assert.match(avaliacao.texto, /passou de 79/);
});

test('avaliarMultiploDivisao reconhece quando o produto é exatamente o alvo', () => {
  const avaliacao = avaliarMultiploDivisao(17, 0, 0);

  assert.equal(avaliacao.produto, 0);
  assert.equal(avaliacao.comparacao, 'igual');
  assert.equal(avaliacao.excedeu, false);
  assert.match(avaliacao.texto, /é o alvo/);
});

test('normalizarDigitoQuociente aceita apenas um dígito de 0 a 9', () => {
  assert.equal(normalizarDigitoQuociente('4'), 4);
  assert.equal(normalizarDigitoQuociente(0), 0);
  assert.equal(normalizarDigitoQuociente('9'), 9);
  assert.equal(normalizarDigitoQuociente(''), null);
  assert.equal(normalizarDigitoQuociente('10'), null);
  assert.equal(normalizarDigitoQuociente('x'), null);
  assert.equal(normalizarDigitoQuociente(null), null);
});

test('avaliarEtapaDivisaoMedia preenche o produto e valida contra o alvo', () => {
  const valido = avaliarEtapaDivisaoMedia(17, 4, 79);
  assert.equal(valido.digito, 4);
  assert.equal(valido.produto, 68);
  assert.equal(valido.alvo, 79);
  assert.equal(valido.resto, 11);
  assert.equal(valido.status, 'valido');
  assert.equal(valido.valido, true);
  assert.equal(valido.excedeu, false);

  const invalido = avaliarEtapaDivisaoMedia(17, 5, 79);
  assert.equal(invalido.produto, 85);
  assert.equal(invalido.resto, null);
  assert.equal(invalido.status, 'invalido');
  assert.equal(invalido.valido, false);
  assert.equal(invalido.excedeu, true);

  const neutro = avaliarEtapaDivisaoMedia(17, '', 79);
  assert.equal(neutro.produto, null);
  assert.equal(neutro.resto, null);
  assert.equal(neutro.status, 'neutro');
  assert.equal(neutro.valido, false);
});

test('avaliarEtapaDivisaoMedia considera o alvo após descer o próximo dígito', () => {
  const avaliacao = avaliarEtapaDivisaoMedia(17, 6, 113);

  assert.equal(avaliacao.produto, 102);
  assert.equal(avaliacao.resto, 11);
  assert.equal(avaliacao.status, 'valido');
});

test('descreverApoioDivisao sincroniza expressão e cores com o quociente', () => {
  const valido = descreverApoioDivisao(17, '4', 79);
  assert.equal(valido.expressao, '17 × 4 = 68');
  assert.equal(valido.correto, true);
  assert.equal(valido.excedeu, false);

  const excedeu = descreverApoioDivisao(17, '5', 79);
  assert.equal(excedeu.expressao, '17 × 5 = 85');
  assert.equal(excedeu.correto, false);
  assert.equal(excedeu.excedeu, true);

  const neutro = descreverApoioDivisao(17, '', 79);
  assert.equal(neutro.expressao, '17 × · = ·');
  assert.equal(neutro.correto, false);
  assert.equal(neutro.excedeu, false);

  const segundaEtapa = descreverApoioDivisao(17, '6', 113, 2);
  assert.equal(segundaEtapa.etapa, 2);
  assert.equal(segundaEtapa.expressao, '17 × 6 = 102');
  assert.equal(segundaEtapa.correto, true);
});

test('proximoNumeroAbaixado anexa o dígito do dividendo ao resto', () => {
  assert.equal(proximoNumeroAbaixado(11, 3), 113);
  assert.equal(proximoNumeroAbaixado(7, 3), 73);
  assert.equal(proximoNumeroAbaixado(0, 3), 3);
});

test('preencherResultadoDivisaoDireita completa a unidade antes da dezena', () => {
  assert.equal(preencherResultadoDivisaoDireita('', '8', 2), '8');
  assert.equal(preencherResultadoDivisaoDireita('8', '1', 2), '18');
  assert.equal(preencherResultadoDivisaoDireita('', '0', 2), '0');
  assert.equal(preencherResultadoDivisaoDireita('0', '1', 2), '10');
  assert.equal(preencherResultadoDivisaoDireita('18', '5', 2), '18');
  assert.equal(preencherResultadoDivisaoDireita('8', '12', 2), '12');
  assert.equal(preencherResultadoDivisaoDireita('7', 'x', 2), '7');
  assert.equal(preencherResultadoDivisaoDireita(null, '4', 1), '4');
});

test('normalizarEntradaResultadoDivisao remonta dígitos digitados pela unidade', () => {
  assert.equal(normalizarEntradaResultadoDivisao('', '8', '8', 'insertText', 2), '8');
  assert.equal(normalizarEntradaResultadoDivisao('8', '81', '1', 'insertText', 2), '18');
  assert.equal(normalizarEntradaResultadoDivisao('', '18', '18', 'insertFromPaste', 2), '18');
  assert.equal(normalizarEntradaResultadoDivisao('', '11', undefined, '', 2), '11');
  assert.equal(normalizarEntradaResultadoDivisao('18', '1', null, 'deleteContentBackward', 2), '1');
  assert.equal(normalizarEntradaResultadoDivisao('18', '81', '2', 'insertText', 2), '18');
});

test('subtracaoDivisaoConfere valida o resultado digitado em cada etapa', () => {
  assert.equal(subtracaoDivisaoConfere('11', 79, 68), true);
  assert.equal(subtracaoDivisaoConfere(11, 79, 68), true);
  assert.equal(subtracaoDivisaoConfere('12', 79, 68), false);
  assert.equal(subtracaoDivisaoConfere('', 79, 68), false);
  assert.equal(subtracaoDivisaoConfere('28', 79, 51), true);
  assert.equal(subtracaoDivisaoConfere('5', 73, 68), true);
});

test('comporQuocienteDivisaoMedia junta os dois dígitos do quociente', () => {
  assert.equal(comporQuocienteDivisaoMedia(4, 6), 46);
  assert.equal(comporQuocienteDivisaoMedia(1, 0), 10);
  assert.equal(comporQuocienteDivisaoMedia(null, 6), null);
  assert.equal(comporQuocienteDivisaoMedia(4, null), null);
  assert.equal(comporQuocienteDivisaoMedia(4.5, 6), null);
});

test('ehDivisaoLonga identifica divisões longas com divisor de dois ou três dígitos', () => {
  assert.equal(ehDivisaoLonga({ operacao: 'DIVISAO', numeroA: 793, numeroB: 17 }), true);
  assert.equal(ehDivisaoLonga({ operacao: 'DIVISAO', numeroA: 6898, numeroB: 15 }), true);
  assert.equal(ehDivisaoLonga({ operacao: 'DIVISAO', numeroA: 8004, numeroB: 360 }), true);
  assert.equal(ehDivisaoLonga({ operacao: 'DIVISAO', numeroA: 36, numeroB: 4 }), false);
  assert.equal(ehDivisaoLonga({ operacao: 'DIVISAO', numeroA: 105, numeroB: 99 }), false);
  assert.equal(ehDivisaoLonga({ operacao: 'SOMA', numeroA: 793, numeroB: 17 }), false);
  assert.equal(ehDivisaoLonga(null), false);
});

test('ehDivisaoMedia exige a operação de divisão no nível médio', () => {
  assert.equal(ehDivisaoMedia({ operacao: 'DIVISAO', dificuldade: 'MEDIO' }), true);
  assert.equal(ehDivisaoMedia({ operacao: 'DIVISAO', dificuldade: 'FACIL' }), false);
  assert.equal(ehDivisaoMedia({ operacao: 'SOMA', dificuldade: 'MEDIO' }), false);
  assert.equal(ehDivisaoMedia(null), false);
});

test('ehDivisaoDificil exige a operação de divisão no nível difícil', () => {
  assert.equal(ehDivisaoDificil({ operacao: 'DIVISAO', dificuldade: 'DIFICIL' }), true);
  assert.equal(ehDivisaoDificil({ operacao: 'DIVISAO', dificuldade: 'MEDIO' }), false);
  assert.equal(ehDivisaoDificil({ operacao: 'SOMA', dificuldade: 'DIFICIL' }), false);
  assert.equal(ehDivisaoDificil(null), false);
});

test('calcularEtapasDivisaoLonga monta as três etapas de 6898 por 15', () => {
  assert.deepEqual(calcularEtapasDivisaoLonga(6898, 15), [
    {
      indice: 1,
      dividendoParcial: 68,
      quociente: 4,
      subtracao: 60,
      resto: 8,
      dividendoAbaixado: 89,
      digitos: 2,
    },
    {
      indice: 2,
      dividendoParcial: 89,
      quociente: 5,
      subtracao: 75,
      resto: 14,
      dividendoAbaixado: 148,
      digitos: 2,
    },
    {
      indice: 3,
      dividendoParcial: 148,
      quociente: 9,
      subtracao: 135,
      resto: 13,
      dividendoAbaixado: null,
      digitos: 3,
    },
  ]);
  assert.deepEqual(calcularEtapasDivisaoLonga(0, 15), []);
  assert.deepEqual(calcularEtapasDivisaoLonga(100, 0), []);
});

test('calcularEtapasDivisaoLonga produz duas etapas quando o divisor cabe nos três primeiros dígitos', () => {
  const etapas = calcularEtapasDivisaoLonga(1234, 56);

  assert.equal(etapas.length, 2);
  assert.equal(etapas[0].dividendoParcial, 123);
  assert.equal(etapas[0].dividendoAbaixado, 114);
  assert.equal(etapas[1].dividendoParcial, 114);
  assert.equal(etapas[1].resto, 2);
});

test('montarModeloDivisaoDificil expõe a etapa intermediária e a ordem de foco', () => {
  const modelo = montarModeloDivisaoDificil(6898, 15);

  assert.equal(modelo.quociente, 459);
  assert.equal(modelo.resto, 13);
  assert.equal(modelo.quocienteIntermediario, 5);
  assert.equal(modelo.subtracaoIntermediaria, 75);
  assert.equal(modelo.restoIntermediario, 14);
  assert.equal(modelo.dividendoAbaixadoFinal, 148);
  assert.equal(modelo.quocienteFinal, 9);
  assert.equal(modelo.subtracaoFinal, 135);
  assert.deepEqual(modelo.ordemFoco, [
    { tipo: 'quociente', etapa: 1 },
    { tipo: 'resto', etapa: 1 },
    { tipo: 'quociente', etapa: 2 },
    { tipo: 'resto', etapa: 2 },
    { tipo: 'quociente', etapa: 3 },
    { tipo: 'resto', etapa: 3 },
  ]);
});

test('modeloDivisaoDaQuestao usa os números da questão de divisão', () => {
  const modelo = modeloDivisaoDaQuestao({
    operacao: 'DIVISAO',
    numeroA: 6898,
    numeroB: 15,
  });

  assert.equal(modelo.quociente, 459);
  assert.equal(modelo.etapas.length, 3);
  assert.equal(modeloDivisaoDaQuestao({ operacao: 'SOMA', numeroA: 2, numeroB: 3 }), null);
});

test('nomesCamposEtapaDivisao distribui início, intermediária e etapa final', () => {
  assert.deepEqual(nomesCamposEtapaDivisao(1, 3), {
    quociente: 'quocienteParcial',
    subtracao: 'subtracaoParcial',
    resto: 'restoParcial',
  });
  assert.deepEqual(nomesCamposEtapaDivisao(2, 3), {
    quociente: 'quocienteIntermediario',
    subtracao: 'subtracaoIntermediaria',
    resto: 'restoIntermediario',
  });
  assert.deepEqual(nomesCamposEtapaDivisao(3, 3), {
    quociente: 'quocienteFinal',
    subtracao: 'subtracaoFinal',
    resto: 'restoFinal',
  });
  assert.deepEqual(nomesCamposEtapaDivisao(2, 2), {
    quociente: 'quocienteFinal',
    subtracao: 'subtracaoFinal',
    resto: 'restoFinal',
  });
});

test('ordemCamposDivisaoDificil respeita a quantidade de etapas', () => {
  assert.deepEqual(ordemCamposDivisaoDificil(2), [
    'quocienteParcial',
    'restoParcial',
    'quocienteFinal',
    'restoFinal',
  ]);
  assert.deepEqual(ordemCamposDivisaoDificil(3), ORDEM_CAMPOS_DIVISAO_DIFICIL);
  assert.equal(ESTAGIOS_MAXIMOS_DIVISAO, 3);
});

test('comporQuocienteDivisaoEtapas compõe os dígitos das etapas', () => {
  assert.equal(comporQuocienteDivisaoEtapas([4, 5, 9]), 459);
  assert.equal(comporQuocienteDivisaoEtapas(['4', '5', '9']), 459);
  assert.equal(comporQuocienteDivisaoEtapas([]), null);
  assert.equal(comporQuocienteDivisaoEtapas([4, 10, 9]), null);
  assert.equal(comporQuocienteDivisaoEtapas(null), null);
});

test('alvoDoCampoDivisaoDificil lê o tipo e a etapa do campo', () => {
  assert.deepEqual(
    alvoDoCampoDivisaoDificil({ dataset: { tipo: 'quociente', etapa: '2' } }),
    { tipo: 'quociente', etapa: 2 },
  );
  assert.deepEqual(
    alvoDoCampoDivisaoDificil({ dataset: { tipo: 'resto', etapa: '3' } }),
    { tipo: 'resto', etapa: 3 },
  );
  assert.equal(alvoDoCampoDivisaoDificil({ dataset: { tipo: 'outro', etapa: '1' } }), null);
  assert.equal(alvoDoCampoDivisaoDificil({ dataset: { tipo: 'resto', etapa: '0' } }), null);
  assert.equal(alvoDoCampoDivisaoDificil(null), null);
});

test('valorEsperadoDivisaoDificil devolve o valor da etapa e do tipo', () => {
  const modelo = montarModeloDivisaoDificil(6898, 15);

  assert.equal(valorEsperadoDivisaoDificil(modelo, { tipo: 'quociente', etapa: 2 }), 5);
  assert.equal(valorEsperadoDivisaoDificil(modelo, { tipo: 'subtracao', etapa: 3 }), 135);
  assert.equal(valorEsperadoDivisaoDificil(modelo, { tipo: 'resto', etapa: 1 }), 8);
  assert.equal(valorEsperadoDivisaoDificil(modelo, { tipo: 'resto', etapa: 99 }), 13);
  assert.equal(valorEsperadoDivisaoDificil(null, { tipo: 'resto', etapa: 1 }), null);
});

test('seletoresDicaDivisaoDificil aponta para os números da etapa atual', () => {
  const modelo = montarModeloDivisaoDificil(6898, 15);

  assert.deepEqual(seletoresDicaDivisaoDificil(modelo, { tipo: 'quociente', etapa: 2 }), [
    seletorParcialDivisaoDificil(2),
    seletorDivisorDivisaoDificil(),
    seletorQuocienteDivisaoDificil(2),
  ]);
  assert.deepEqual(seletoresDicaDivisaoDificil(modelo, { tipo: 'subtracao', etapa: 3 }), [
    seletorParcialDivisaoDificil(3),
    seletorProdutoDivisaoDificil(3),
    seletorRestoDivisaoDificil(3),
  ]);
  assert.deepEqual(seletoresDicaDivisaoDificil(modelo, { tipo: 'resto', etapa: 1 }), [
    seletorParcialDivisaoDificil(1),
    seletorProdutoDivisaoDificil(1),
    seletorRestoDivisaoDificil(1),
  ]);
  assert.deepEqual(seletoresDicaDivisaoDificil(null, { tipo: 'resto', etapa: 1 }), []);
});

test('digitoAbaixadoDivisaoDificil revela apenas o dígito que desce em cada etapa', () => {
  const modelo = montarModeloDivisaoDificil(6898, 15);

  assert.equal(digitoAbaixadoDivisaoDificil(modelo.etapas[0]), null);
  assert.equal(digitoAbaixadoDivisaoDificil(modelo.etapas[1]), 9);
  assert.equal(digitoAbaixadoDivisaoDificil(modelo.etapas[2]), 8);
  assert.equal(digitoAbaixadoDivisaoDificil(null), null);
  assert.equal(digitoAbaixadoDivisaoDificil({ indice: 2, dividendoParcial: 140 }), 0);
  assert.match(seletorDesceDivisaoDificil(2), /data-etapa="2"/);
});

test('alvoIncorretoDivisaoDificil prioriza o primeiro resto preenchido errado', () => {
  const modelo = montarModeloDivisaoDificil(6898, 15);
  const el = {
    conta: contaFalsa({
      [seletorQuocienteDivisaoDificil(1)]: { value: '4' },
      [seletorRestoDivisaoDificil(1)]: { value: '9', disabled: false },
    }),
  };

  assert.deepEqual(alvoIncorretoDivisaoDificil(modelo, el), { tipo: 'resto', etapa: 1 });
  assert.equal(alvoIncorretoDivisaoDificil(null, el), null);
});

test('seletoresDicaAtualDivisaoDificil usa a fase e a etapa em andamento', () => {
  const modelo = montarModeloDivisaoDificil(6898, 15);
  const estado = {
    questao: { operacao: 'DIVISAO', dificuldade: 'DIFICIL', numeroA: 6898, numeroB: 15 },
    divisaoDificil: { ...modelo, etapa: 2, fase: 'resto' },
  };

  estado.divisaoDificil.fase = 'quociente';
  assert.deepEqual(seletoresDicaAtualDivisaoDificil(estado, { conta: {} }), [
    seletorParcialDivisaoDificil(2),
    seletorDivisorDivisaoDificil(),
    seletorQuocienteDivisaoDificil(2),
  ]);
  estado.divisaoDificil.fase = 'resto';
  assert.deepEqual(seletoresDicaAtualDivisaoDificil(estado, { conta: {} }), [
    seletorParcialDivisaoDificil(2),
    seletorProdutoDivisaoDificil(2),
    seletorRestoDivisaoDificil(2),
  ]);

  estado.divisaoDificil.fase = 'subtracao';
  assert.deepEqual(seletoresDicaAtualDivisaoDificil(estado, { conta: {} }), [
    seletorParcialDivisaoDificil(2),
    seletorProdutoDivisaoDificil(2),
    seletorRestoDivisaoDificil(2),
  ]);
  estado.divisaoDificil.fase = 'concluido';
  assert.deepEqual(seletoresDicaAtualDivisaoDificil(estado, { conta: {} }), []);
  estado.questaoRespondida = true;
  assert.deepEqual(seletoresDicaAtualDivisaoDificil(estado, {
    conta: { querySelector: () => null },
  }), []);
  assert.deepEqual(seletoresDicaAtualDivisaoDificil({
    questao: { operacao: 'DIVISAO', dificuldade: 'MEDIO' },
  }, { conta: {} }), []);
  assert.deepEqual(seletoresDicaAtualDivisaoDificil(estado, null), []);
});

test('montarRequisicao envia todas as etapas da divisão média', () => {
  const questao = {
    id: 'id-div-media',
    operacao: 'DIVISAO',
    dificuldade: 'MEDIO',
    numeroA: 793,
    numeroB: 17,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 46,
    quocienteParcialDigitado: 4,
    subtracaoParcialDigitada: 68,
    restoParcialDigitado: 11,
    quocienteFinalDigitado: 6,
    subtracaoFinalDigitada: 102,
    restoDigitado: 11,
  });

  assert.deepEqual(requisicao, {
    idQuestao: 'id-div-media',
    operacao: 'DIVISAO',
    numeroA: 793,
    numeroB: 17,
    resultadoDigitado: 46,
    vaiUm: null,
    emprestados: null,
    vaiUmMultiplicacao: null,
    subtracaoDigitada: null,
    restoDigitado: 11,
    quocienteParcialDigitado: 4,
    subtracaoParcialDigitada: 68,
    restoParcialDigitado: 11,
    quocienteFinalDigitado: 6,
    subtracaoFinalDigitada: 102,
  });
});

test('montarRequisicao envia as listas de etapas da divisão difícil', () => {
  const questao = {
    id: 'id-div-dificil',
    operacao: 'DIVISAO',
    dificuldade: 'DIFICIL',
    numeroA: 6898,
    numeroB: 15,
  };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 459,
    quocientesParciaisDigitados: [4, 5, 9],
    subtracoesParciaisDigitadas: [60, 75, 135],
    restosParciaisDigitados: [8, 14, 13],
    restoDigitado: 13,
  });

  assert.deepEqual(requisicao, {
    idQuestao: 'id-div-dificil',
    operacao: 'DIVISAO',
    numeroA: 6898,
    numeroB: 15,
    resultadoDigitado: 459,
    vaiUm: null,
    emprestados: null,
    vaiUmMultiplicacao: null,
    subtracaoDigitada: null,
    restoDigitado: 13,
    quocientesParciaisDigitados: [4, 5, 9],
    subtracoesParciaisDigitadas: [60, 75, 135],
    restosParciaisDigitados: [8, 14, 13],
  });
  assert.equal('quocienteParcialDigitado' in requisicao, false);
  assert.equal('quocienteIntermediarioDigitado' in requisicao, false);
  assert.equal('quocienteFinalDigitado' in requisicao, false);
});

test('montarRequisicao não envia etapas médias na divisão fácil', () => {
  const questao = { id: 'id-div-facil', operacao: 'DIVISAO', numeroA: 36, numeroB: 4 };
  const requisicao = montarRequisicao(questao, {
    resultadoDigitado: 9,
    subtracaoDigitada: 36,
    restoDigitado: 0,
  });

  assert.equal('quocienteParcialDigitado' in requisicao, false);
  assert.equal('subtracaoParcialDigitada' in requisicao, false);
  assert.equal('restoParcialDigitado' in requisicao, false);
  assert.equal('quocienteFinalDigitado' in requisicao, false);
  assert.equal('subtracaoFinalDigitada' in requisicao, false);
});

function campoFalso(valor = '') {
  return {
    value: valor,
    focado: false,
    focus() {
      this.focado = true;
    },
  };
}

function contaFalsa(mapa) {
  return {
    querySelector(seletor) {
      return Object.prototype.hasOwnProperty.call(mapa, seletor) ? mapa[seletor] : null;
    },
  };
}

test('focarResultadoPorColuna e focarVaiUmPorColuna focam o campo da coluna', () => {
  const resultado = campoFalso();
  const vaiUm = campoFalso();
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="2"]': resultado,
      '.caixa-vai-um[data-coluna="1"]': vaiUm,
    }),
  };

  assert.equal(focarResultadoPorColuna(el, 2), true);
  assert.equal(resultado.focado, true);
  assert.equal(focarVaiUmPorColuna(el, 1), true);
  assert.equal(vaiUm.focado, true);
  assert.equal(focarResultadoPorColuna(el, 9), false);
  assert.equal(focarResultadoPorColuna(null, 0), false);
});

test('preenchidosNaOrdem marca apenas os passos com valor preenchido', () => {
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': campoFalso('5'),
      '.caixa-vai-um[data-coluna="1"]': campoFalso('   '),
      '.resultado-input[data-coluna="1"]': campoFalso(' 7 '),
    }),
  };
  const ordem = ordemFocoSoma(2, [1, 0]);

  assert.deepEqual(Array.from(preenchidosNaOrdem(el, ordem)), [
    'resultado:0',
    'resultado:1',
  ]);
});

test('tratarTeclaResultado volta um passo do fluxo no Backspace vazio', () => {
  const unidade = campoFalso('');
  const dezena = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': unidade,
      '.resultado-input[data-coluna="1"]': dezena,
    }),
  };
  const ordem = ordemFocoSoma(2, [0, 0]);

  const tratado = tratarTeclaResultado(
    { key: 'Backspace', preventDefault() {} },
    { el, ordemFoco: ordem, indice: 1, colunas: 2, usarOrdemFoco: true, campo: dezena },
  );

  assert.equal(tratado, true);
  assert.equal(unidade.focado, true);
});

test('tratarTeclaResultado na multiplicação média volta da dezena para a centena e depois para a unidade', () => {
  const unidade = campoFalso('');
  const dezena = campoFalso('');
  const centena = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': unidade,
      '.resultado-input[data-coluna="1"]': dezena,
      '.resultado-input[data-coluna="2"]': centena,
    }),
  };
  const ordem = ordemFocoMultiplicacao(3, false, true);

  const daDezena = tratarTeclaResultado(
    { key: 'Backspace', preventDefault() {} },
    { el, ordemFoco: ordem, indice: 1, colunas: 3, usarOrdemFoco: true, campo: dezena },
  );
  assert.equal(daDezena, true);
  assert.equal(centena.focado, true);
  assert.equal(dezena.focado, false);

  const daCentena = tratarTeclaResultado(
    { key: 'Backspace', preventDefault() {} },
    { el, ordemFoco: ordem, indice: 2, colunas: 3, usarOrdemFoco: true, campo: centena },
  );
  assert.equal(daCentena, true);
  assert.equal(unidade.focado, true);
});

test('tratarTeclaResultado usa a coluna da esquerda sem fluxo no Backspace vazio', () => {
  const coluna0 = campoFalso('');
  const coluna1 = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': coluna0,
      '.resultado-input[data-coluna="1"]': coluna1,
    }),
  };

  const tratado = tratarTeclaResultado(
    { key: 'Backspace', preventDefault() {} },
    { el, ordemFoco: [], indice: 1, colunas: 2, usarOrdemFoco: false, campo: coluna1 },
  );

  assert.equal(tratado, true);
  assert.equal(coluna0.focado, true);
});

test('tratarTeclaResultado navega com as setas entre as colunas', () => {
  const coluna0 = campoFalso('1');
  const coluna1 = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': coluna0,
      '.resultado-input[data-coluna="1"]': coluna1,
    }),
  };
  let prevencoes = 0;
  const preventDefault = () => {
    prevencoes += 1;
  };

  const esquerda = tratarTeclaResultado(
    { key: 'ArrowLeft', preventDefault },
    { el, ordemFoco: [], indice: 0, colunas: 2, usarOrdemFoco: false, campo: coluna0 },
  );
  assert.equal(esquerda, true);
  assert.equal(coluna1.focado, true);
  assert.equal(prevencoes, 1);

  const direita = tratarTeclaResultado(
    { key: 'ArrowRight', preventDefault },
    { el, ordemFoco: [], indice: 1, colunas: 2, usarOrdemFoco: false, campo: coluna1 },
  );
  assert.equal(direita, true);
  assert.equal(coluna0.focado, true);
  assert.equal(prevencoes, 2);
});

test('tratarTeclaResultado ignora teclas que não são de navegação', () => {
  const tratado = tratarTeclaResultado(
    { key: 'Enter', preventDefault() {} },
    { el: null, ordemFoco: [], indice: 0, colunas: 1, usarOrdemFoco: false, campo: campoFalso() },
  );

  assert.equal(tratado, false);
});

test('tratarTeclaVaiUm volta ao passo anterior do fluxo no Backspace vazio', () => {
  const resultado = campoFalso('4');
  const caixa = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="0"]': resultado,
      '.caixa-vai-um[data-coluna="1"]': caixa,
    }),
  };
  const ordem = ordemFocoSoma(2, calcularVaiUm(98, 35));

  assert.equal(
    tratarTeclaVaiUm({ key: 'Backspace' }, { el, ordemFoco: ordem, indice: 1, caixa }),
    true,
  );
  assert.equal(resultado.focado, true);

  caixa.value = '1';
  resultado.focado = false;
  assert.equal(
    tratarTeclaVaiUm({ key: 'Backspace' }, { el, ordemFoco: ordem, indice: 1, caixa }),
    false,
  );
});

test('tratarTeclaDivisao volta no Backspace vazio e confirma no Enter', () => {
  const campo = campoFalso('');
  let anteriores = 0;
  let confirmacoes = 0;
  const opcoes = {
    campo,
    aoFocarAnterior: () => {
      anteriores += 1;
    },
    aoConfirmar: () => {
      confirmacoes += 1;
    },
  };

  assert.equal(tratarTeclaDivisao({ key: 'Backspace' }, opcoes), true);
  assert.equal(anteriores, 1);

  let prevenido = false;
  assert.equal(
    tratarTeclaDivisao({ key: 'Enter', preventDefault() { prevenido = true; } }, opcoes),
    true,
  );
  assert.equal(prevenido, true);
  assert.equal(confirmacoes, 1);

  campo.value = '3';
  assert.equal(tratarTeclaDivisao({ key: 'Backspace' }, opcoes), false);
  assert.equal(anteriores, 1);
});

test('o nível difícil fica disponível em todas as operações', () => {
  assert.deepEqual(niveisDificuldade('MULTIPLICACAO'), ['FACIL', 'MEDIO', 'DIFICIL']);
  assert.deepEqual(niveisDificuldade('SOMA'), ['FACIL', 'MEDIO', 'DIFICIL']);
  assert.deepEqual(niveisDificuldade('SUBTRACAO'), ['FACIL', 'MEDIO', 'DIFICIL']);
  assert.deepEqual(niveisDificuldade('DIVISAO'), ['FACIL', 'MEDIO', 'DIFICIL']);
  assert.equal(dificuldadePermitida('DIFICIL', 'SOMA'), 'DIFICIL');
  assert.equal(dificuldadePermitida('DIFICIL', 'MULTIPLICACAO'), 'DIFICIL');
  assert.equal(dificuldadePermitida('DIFICIL', 'SUBTRACAO'), 'DIFICIL');
  assert.equal(dificuldadePermitida('DIFICIL', 'DIVISAO'), 'DIFICIL');
  assert.equal(proximaDificuldade('MEDIO', 'SOMA'), 'DIFICIL');
  assert.equal(proximaDificuldade('MEDIO', 'MULTIPLICACAO'), 'DIFICIL');
  assert.equal(proximaDificuldade('MEDIO', 'SUBTRACAO'), 'DIFICIL');
  assert.equal(proximaDificuldade('MEDIO', 'DIVISAO'), 'DIFICIL');
  assert.equal(proximaDificuldade('DIFICIL', 'SOMA'), null);
});

test('resolverProgresso sobe para o difícil na soma e na multiplicação', () => {
  const multiplicacao = resolverProgresso(4, 'MEDIO', true, 5, 'MULTIPLICACAO');
  assert.equal(multiplicacao.dificuldade, 'DIFICIL');
  assert.equal(multiplicacao.subiuNivel, true);

  const soma = resolverProgresso(4, 'MEDIO', true, 5, 'SOMA');
  assert.equal(soma.dificuldade, 'DIFICIL');
  assert.equal(soma.subiuNivel, true);

  const somaMaxima = resolverProgresso(4, 'DIFICIL', true, 5, 'SOMA');
  assert.equal(somaMaxima.dificuldade, 'DIFICIL');
  assert.equal(somaMaxima.nivelMaximo, true);
});

test('multiplicação difícil usa três dígitos no multiplicando e dois no multiplicador', () => {
  assert.equal(quantidadeColunas('DIFICIL', 'MULTIPLICACAO'), 5);
  assert.equal(digitosDosOperandos('DIFICIL', 'MULTIPLICACAO'), 3);
  assert.equal(digitosDoMultiplicador('DIFICIL', 'MULTIPLICACAO'), 2);
  assert.equal(digitosDoMultiplicador('MEDIO', 'MULTIPLICACAO'), 1);
});

test('calcularParcialMultiplicacaoDificil separa produto e transporte da unidade', () => {
  const parcial = calcularParcialMultiplicacaoDificil(327, 5);

  assert.deepEqual(parcial.digitos, [5, 3, 6, 1]);
  assert.deepEqual(parcial.carries, { 1: 3, 2: 1 });
  assert.equal(parcial.carryFinal, 1);
});

test('somarParcelasMultiplicacaoDificil reproduz a soma final coluna a coluna', () => {
  const soma = somarParcelasMultiplicacaoDificil(1635, 3270, 4);

  assert.deepEqual(soma.digitos, [5, 0, 9, 4]);
  assert.deepEqual(soma.carries, { 2: 1 });
});

test('montarModeloMultiplicacaoDificil monta as duas linhas e a soma de 327 × 15', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);

  assert.equal(modelo.colunas, 4);
  assert.deepEqual(modelo.digitosA, [7, 2, 3]);
  assert.deepEqual(modelo.digitosB, [5, 1]);
  assert.deepEqual(modelo.digitosUnidade, [5, 3, 6, 1]);
  assert.deepEqual(modelo.carriesUnidade, { 1: 3, 2: 1 });
  assert.deepEqual(modelo.digitosDezena, [null, 7, 2, 3]);
  assert.deepEqual(modelo.carriesDezena, {});
  assert.deepEqual(modelo.digitosSoma, [5, 0, 9, 4]);
  assert.deepEqual(modelo.carriesSoma, { 2: 1 });
  assert.equal(modelo.produtoUnidade, 1635);
  assert.equal(modelo.produtoDezena, 3270);
  assert.equal(modelo.resultado, 4905);
  assert.equal(ehMultiplicacaoDificil({ operacao: 'MULTIPLICACAO', dificuldade: 'DIFICIL' }), true);
  assert.equal(ehMultiplicacaoDificil({ operacao: 'MULTIPLICACAO', dificuldade: 'MEDIO' }), false);
});

test('colunaZeroFantasmaParcelaUnidade cobre a casa vazia à esquerda da primeira parcial', () => {
  const comSobra = montarModeloMultiplicacaoDificil(327, 95);
  const semSobra = montarModeloMultiplicacaoDificil(327, 15);

  assert.equal(comSobra.digitosUnidade.length, 4);
  assert.equal(comSobra.colunas, 5);
  assert.equal(
    colunaZeroFantasmaParcelaUnidade(
      comSobra.digitosUnidade,
      comSobra.colunas,
    ),
    4,
  );

  assert.equal(
    colunaZeroFantasmaParcelaUnidade(
      semSobra.digitosUnidade,
      semSobra.colunas,
    ),
    null,
  );
  assert.equal(colunaZeroFantasmaParcelaUnidade([], 4), null);
  assert.equal(colunaZeroFantasmaParcelaUnidade([1, 2], 0), null);
});

test('linhas da multiplicação difícil mantêm os carries no topo e a soma sobre a primeira parcial', () => {
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.carryUnidade < LINHAS_MULTIPLICACAO_DIFICIL.carryDezena);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.carryDezena < LINHAS_MULTIPLICACAO_DIFICIL.operandoA);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.operandoA < LINHAS_MULTIPLICACAO_DIFICIL.operandoB);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.operandoB < LINHAS_MULTIPLICACAO_DIFICIL.linhaParcial);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.linhaParcial < LINHAS_MULTIPLICACAO_DIFICIL.carrySoma);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.carrySoma < LINHAS_MULTIPLICACAO_DIFICIL.resultadoUnidade);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.resultadoUnidade < LINHAS_MULTIPLICACAO_DIFICIL.resultadoDezena);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.resultadoDezena < LINHAS_MULTIPLICACAO_DIFICIL.linhaFinal);
  assert.ok(LINHAS_MULTIPLICACAO_DIFICIL.linhaFinal < LINHAS_MULTIPLICACAO_DIFICIL.resultadoSoma);
});

test('ordemFocoMultiplicacaoDificil percorre as duas parciais e a soma de 327 × 15', () => {
  assert.deepEqual(ordemFocoMultiplicacaoDificil(327, 15), [
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 0 },
    { tipo: 'vaiUm', linha: 'carryUnidade', coluna: 1 },
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 1 },
    { tipo: 'vaiUm', linha: 'carryUnidade', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 3 },
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 1 },
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 3 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 0 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 1 },
    { tipo: 'vaiUm', linha: 'carrySoma', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 3 },
  ]);
});

test('ordemFocoMultiplicacaoDificil inclui os transportes da dezena em 327 × 95', () => {
  const ordem = ordemFocoMultiplicacaoDificil(327, 95);
  const modelo = montarModeloMultiplicacaoDificil(327, 95);
  const dezena = ordem.filter((alvo) => alvo.linha === 'resultadoDezena');
  const carriesDezena = ordem.filter((alvo) => alvo.linha === 'carryDezena');

  assert.deepEqual(modelo.carriesDezena, { 1: 6, 2: 2 });

  assert.deepEqual(dezena, [
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 1 },
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 4 },
    { tipo: 'resultado', linha: 'resultadoDezena', coluna: 3 },
  ]);
  assert.deepEqual(carriesDezena, [
    { tipo: 'vaiUm', linha: 'carryDezena', coluna: 1 },
    { tipo: 'vaiUm', linha: 'carryDezena', coluna: 2 },
  ]);
  assert.deepEqual(ordem.filter((alvo) => alvo.linha === 'resultadoSoma'), [
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 0 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 1 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 3 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 4 },
  ]);
});

test('foco da multiplicação difícil percorre unidade, transportes, dezena e soma', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);
  const seletores = new Map();
  const campos = new Map();

  modelo.ordemFoco.forEach((alvo) => {
    const seletor = (alvo.tipo === 'vaiUm'
      ? '.caixa-vai-um'
      : '.resultado-input')
      + '[data-coluna="' + alvo.coluna + '"]'
      + '[data-linha="' + alvo.linha + '"]';
    seletores.set(alvo.linha + ':' + alvo.tipo + ':' + alvo.coluna, seletor);
    campos.set(seletor, campoFalso(''));
  });

  const el = {
    conta: {
      querySelector(seletor) {
        return campos.get(seletor) ?? null;
      },
    },
  };

  const seletorDoAlvo = (alvo) => seletores.get(
    alvo.linha + ':' + alvo.tipo + ':' + alvo.coluna,
  );

  modelo.ordemFoco.forEach((alvo, indice) => {
    const campoAtual = campos.get(seletorDoAlvo(alvo));
    campoAtual.value = '1';
    campos.forEach((campo) => { campo.focado = false; });

    const avancou = focarProximoMultiplicacao(
      el,
      modelo.ordemFoco,
      alvo,
      { flexivel: false },
    );
    const proximo = modelo.ordemFoco[indice + 1];
    if (!proximo) {
      assert.equal(avancou, false);
      return;
    }
    assert.equal(avancou, true);
    assert.equal(campos.get(seletorDoAlvo(proximo)).focado, true);
  });
});

test('tratarTeclaFluxoFoco volta pela ordem e confirma no Enter', () => {
  const campo = campoFalso('');
  let confirmou = false;
  const alvo = { tipo: 'resultado', linha: 'resultadoSoma', coluna: 2 };
  const anterior = campoFalso('');
  const el = {
    conta: contaFalsa({
      '.resultado-input[data-coluna="1"][data-linha="resultadoSoma"]': anterior,
    }),
  };
  const ordem = [
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 1 },
    alvo,
  ];

  const voltou = tratarTeclaFluxoFoco(
    { key: 'Backspace' },
    { el, ordemFoco: ordem, alvo, campo },
  );
  assert.equal(voltou, true);
  assert.equal(anterior.focado, true);

  const confirmouNoEnter = tratarTeclaFluxoFoco(
    { key: 'Enter', preventDefault() {} },
    { el, ordemFoco: ordem, alvo, campo, aoConfirmar: () => { confirmou = true; } },
  );
  assert.equal(confirmouNoEnter, true);
  assert.equal(confirmou, true);
});

test('soma final da multiplicação difícil prioriza a nova casa mais à esquerda', () => {
  const ordem = ordemFocoMultiplicacaoDificil(999, 19)
    .filter((alvo) => alvo.linha === 'resultadoSoma' || alvo.linha === 'carrySoma');

  assert.deepEqual(ordem, [
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 0 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 1 },
    { tipo: 'vaiUm', linha: 'carrySoma', coluna: 2 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 2 },
    { tipo: 'vaiUm', linha: 'carrySoma', coluna: 3 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 4 },
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 3 },
  ]);
});

test('multiplicação difícil sem transporte pula direto para a coluna seguinte', () => {
  const ordem = ordemFocoMultiplicacaoDificil(111, 12);

  assert.deepEqual(ordem.filter((alvo) => alvo.linha === 'resultadoUnidade'), [
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 0 },
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 1 },
    { tipo: 'resultado', linha: 'resultadoUnidade', coluna: 2 },
  ]);
  assert.equal(ordem.some((alvo) => alvo.linha === 'carryUnidade'), false);
});

test('aplicarPreferencias aceita o nível difícil na soma, subtração e multiplicação', () => {
  assert.deepEqual(
    aplicarPreferencias(
      { operacao: 'SOMA', dificuldade: 'FACIL' },
      '?operacao=MULTIPLICACAO&dificuldade=DIFICIL',
    ),
    {
      operacao: 'MULTIPLICACAO',
      dificuldade: 'DIFICIL',
      tipoNumero: 'INTEIROS',
    },
  );
  assert.deepEqual(
    aplicarPreferencias(
      { operacao: 'SOMA', dificuldade: 'FACIL' },
      '?operacao=SOMA&dificuldade=DIFICIL',
    ),
    { operacao: 'SOMA', dificuldade: 'DIFICIL', tipoNumero: 'INTEIROS' },
  );
  assert.deepEqual(
    aplicarPreferencias(
      { operacao: 'SOMA', dificuldade: 'FACIL' },
      '?operacao=SUBTRACAO&dificuldade=DIFICIL',
    ),
    {
      operacao: 'SUBTRACAO',
      dificuldade: 'DIFICIL',
      tipoNumero: 'INTEIROS',
    },
  );
});

test('dica da multiplicação difícil destaca o par da unidade', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);

  assert.deepEqual(
    seletoresDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoUnidade',
      coluna: 0,
    }),
    [
      '.resultado-input[data-coluna="0"][data-linha="resultadoUnidade"]',
      '.celula-multiplicacao-dificil[data-linha="operandoA"][data-coluna="0"]',
      '.celula-multiplicacao-dificil[data-linha="operandoB"][data-coluna="0"]',
    ],
  );
});

test('dica da multiplicação difícil acompanha o transporte da unidade', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);

  assert.deepEqual(
    seletoresDicaMultiplicacaoDificil(modelo, {
      tipo: 'vaiUm',
      linha: 'carryUnidade',
      coluna: 1,
    }),
    [
      '.caixa-vai-um[data-coluna="1"][data-linha="carryUnidade"]',
      '.celula-multiplicacao-dificil[data-linha="operandoA"][data-coluna="0"]',
      '.celula-multiplicacao-dificil[data-linha="operandoB"][data-coluna="0"]',
    ],
  );
});

test('dica da multiplicação difícil destaca o carry somado na unidade', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);

  assert.deepEqual(
    seletoresDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoUnidade',
      coluna: 1,
    }),
    [
      '.resultado-input[data-coluna="1"][data-linha="resultadoUnidade"]',
      '.celula-multiplicacao-dificil[data-linha="operandoA"][data-coluna="1"]',
      '.celula-multiplicacao-dificil[data-linha="operandoB"][data-coluna="0"]',
      {
        seletor: '.caixa-vai-um[data-coluna="1"][data-linha="carryUnidade"]',
        classe: CLASSE_DICA_CARRY,
      },
    ],
  );
});

test('dica da multiplicação difícil destaca o carry somado na casa final da unidade', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);

  assert.deepEqual(
    seletoresCarryDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoUnidade',
      coluna: 3,
    }),
    [{
      seletor: '.caixa-vai-um[data-coluna="2"][data-linha="carryUnidade"]',
      classe: CLASSE_DICA_CARRY,
    }],
  );
});

test('dica da multiplicação difícil destaca o carry somado na dezena', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 95);

  assert.deepEqual(
    seletoresCarryDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoDezena',
      coluna: 2,
    }),
    [{
      seletor: '.caixa-vai-um[data-coluna="1"][data-linha="carryDezena"]',
      classe: CLASSE_DICA_CARRY,
    }],
  );
  assert.deepEqual(
    seletoresCarryDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoDezena',
      coluna: 4,
    }),
    [{
      seletor: '.caixa-vai-um[data-coluna="2"][data-linha="carryDezena"]',
      classe: CLASSE_DICA_CARRY,
    }],
  );
});

test('dica não destaca carry ao preencher a própria caixinha de transporte', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 95);

  assert.deepEqual(
    seletoresCarryDicaMultiplicacaoDificil(modelo, {
      tipo: 'vaiUm',
      linha: 'carryUnidade',
      coluna: 1,
    }),
    [],
  );
  assert.deepEqual(
    seletoresCarryDicaMultiplicacaoDificil(modelo, {
      tipo: 'vaiUm',
      linha: 'carryDezena',
      coluna: 2,
    }),
    [],
  );
});

test('colunaOrigemDicaMultiplicacaoDificil acompanha a casa deslocada e a final', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 95);

  assert.equal(colunaOrigemDicaMultiplicacaoDificil(modelo, {
    tipo: 'resultado',
    linha: 'resultadoUnidade',
    coluna: 3,
  }), 2);
  assert.equal(colunaOrigemDicaMultiplicacaoDificil(modelo, {
    tipo: 'resultado',
    linha: 'resultadoDezena',
    coluna: 4,
  }), 2);
  assert.equal(colunaOrigemDicaMultiplicacaoDificil(modelo, {
    tipo: 'resultado',
    linha: 'resultadoSoma',
    coluna: 2,
  }), null);
});

test('dica da multiplicação difícil usa a dezena e a casa deslocada', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 95);

  assert.deepEqual(
    seletoresOperandosDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoDezena',
      coluna: 4,
    }),
    [
      '.celula-multiplicacao-dificil[data-linha="operandoA"][data-coluna="2"]',
      '.celula-multiplicacao-dificil[data-linha="operandoB"][data-coluna="1"]',
    ],
  );
  assert.deepEqual(
    seletoresOperandosDicaMultiplicacaoDificil(modelo, {
      tipo: 'vaiUm',
      linha: 'carryDezena',
      coluna: 2,
    }),
    [
      '.celula-multiplicacao-dificil[data-linha="operandoA"][data-coluna="1"]',
      '.celula-multiplicacao-dificil[data-linha="operandoB"][data-coluna="1"]',
    ],
  );
});

test('dica da soma final aponta para as duas parcelas da coluna', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);

  assert.deepEqual(
    seletoresDicaMultiplicacaoDificil(modelo, {
      tipo: 'resultado',
      linha: 'resultadoSoma',
      coluna: 2,
    }),
    [
      '.resultado-input[data-coluna="2"][data-linha="resultadoSoma"]',
      '.resultado-input[data-linha="resultadoUnidade"][data-coluna="2"]',
      '.resultado-input[data-linha="resultadoDezena"][data-coluna="2"]',
      {
        seletor: '.caixa-vai-um[data-coluna="2"][data-linha="carrySoma"]',
        classe: CLASSE_DICA_CARRY,
      },
    ],
  );
  assert.deepEqual(
    seletoresDicaMultiplicacaoDificil(modelo, {
      tipo: 'vaiUm',
      linha: 'carrySoma',
      coluna: 2,
    }),
    [
      '.caixa-vai-um[data-coluna="2"][data-linha="carrySoma"]',
      '.resultado-input[data-linha="resultadoUnidade"][data-coluna="2"]',
      '.resultado-input[data-linha="resultadoDezena"][data-coluna="2"]',
    ],
  );
});

test('resolverAlvoDicaMultiplicacaoDificil prioriza o foco vazio e depois a primeira casa vazia', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);
  const ordem = modelo.ordemFoco;
  const primeiro = ordem[0];
  const segundo = ordem[1];

  assert.deepEqual(
    resolverAlvoDicaMultiplicacaoDificil(modelo, primeiro, new Set()),
    primeiro,
  );
  assert.deepEqual(
    resolverAlvoDicaMultiplicacaoDificil(
      modelo,
      primeiro,
      new Set([chaveAlvoFoco(primeiro)]),
    ),
    segundo,
  );
  assert.deepEqual(
    resolverAlvoDicaMultiplicacaoDificil(
      modelo,
      { tipo: 'resultado', linha: 'desconhecida', coluna: 9 },
      new Set(),
    ),
    primeiro,
  );
  assert.deepEqual(
    resolverAlvoDicaMultiplicacaoDificil(
      modelo,
      null,
      new Set(ordem.map(chaveAlvoFoco)),
    ),
    ordem[ordem.length - 1],
  );
  assert.equal(resolverAlvoDicaMultiplicacaoDificil(null, null, new Set()), null);
  assert.equal(
    resolverAlvoDicaMultiplicacaoDificil({ ordemFoco: [] }, null, new Set()),
    null,
  );
});

test('alvoDoCampoMultiplicacaoDificil lê apenas campos válidos da lousa', () => {
  assert.deepEqual(
    alvoDoCampoMultiplicacaoDificil({
      dataset: { tipo: 'resultado', linha: 'resultadoSoma', coluna: '2' },
    }),
    { tipo: 'resultado', linha: 'resultadoSoma', coluna: 2 },
  );
  assert.deepEqual(
    alvoDoCampoMultiplicacaoDificil({
      dataset: { tipo: 'vaiUm', linha: 'carrySoma', coluna: '1' },
    }),
    { tipo: 'vaiUm', linha: 'carrySoma', coluna: 1 },
  );
  assert.equal(alvoDoCampoMultiplicacaoDificil(null), null);
  assert.equal(
    alvoDoCampoMultiplicacaoDificil({ dataset: { linha: 'resultadoSoma', coluna: '2' } }),
    null,
  );
  assert.equal(
    alvoDoCampoMultiplicacaoDificil({
      dataset: { tipo: 'outro', linha: 'resultadoSoma', coluna: '2' },
    }),
    null,
  );
  assert.equal(
    alvoDoCampoMultiplicacaoDificil({
      dataset: { tipo: 'resultado', linha: 'resultadoSoma', coluna: 'x' },
    }),
    null,
  );
});

test('seletoresDicaAtualMultiplicacaoDificil ignora outras operações', () => {
  const modelo = montarModeloMultiplicacaoDificil(327, 15);
  const el = {
    conta: {
      querySelector() {
        return null;
      },
    },
  };
  const estado = {
    questao: { operacao: 'MULTIPLICACAO', dificuldade: 'DIFICIL' },
    multiplicacaoDificil: modelo,
  };

  assert.deepEqual(
    seletoresDicaAtualMultiplicacaoDificil(estado, el),
    seletoresDicaMultiplicacaoDificil(modelo, modelo.ordemFoco[0]),
  );
  assert.deepEqual(
    seletoresDicaAtualMultiplicacaoDificil(
      { questao: { operacao: 'SOMA', dificuldade: 'FACIL' } },
      el,
    ),
    [],
  );
  assert.deepEqual(
    seletoresDicaAtualMultiplicacaoDificil(
      { questao: { operacao: 'MULTIPLICACAO', dificuldade: 'MEDIO' } },
      el,
    ),
    [],
  );
});

test('ehSomaDificil identifica somente a soma no nível difícil', () => {
  assert.equal(ehSomaDificil({ operacao: 'SOMA', dificuldade: 'DIFICIL' }), true);
  assert.equal(ehSomaDificil({ operacao: 'SOMA', dificuldade: 'MEDIO' }), false);
  assert.equal(
    ehSomaDificil({ operacao: 'MULTIPLICACAO', dificuldade: 'DIFICIL' }),
    false,
  );
  assert.equal(ehSomaDificil(null), false);
});

test('ehSomaDecimal e ehSomaGuiada identificam a soma com vírgula', () => {
  const decimal = { operacao: 'SOMA', dificuldade: 'MEDIO', tipoNumero: 'DECIMAIS' };
  const inteiroDificil = { operacao: 'SOMA', dificuldade: 'DIFICIL' };

  assert.equal(ehSomaDecimal(decimal), true);
  assert.equal(ehSomaGuiada(decimal), true);
  assert.equal(ehSomaDecimal(inteiroDificil), false);
  assert.equal(ehSomaGuiada(inteiroDificil), true);
  assert.equal(ehSomaDecimal({ operacao: 'SUBTRACAO', tipoNumero: 'DECIMAIS' }), false);
  assert.equal(ehSomaDecimal(null), false);
});

test('ehSubtracaoDecimal e ehSubtracaoGuiada reconhecem a subtração com vírgula', () => {
  const decimal = { operacao: 'SUBTRACAO', dificuldade: 'MEDIO', tipoNumero: 'DECIMAIS' };
  const inteiroDificil = { operacao: 'SUBTRACAO', dificuldade: 'DIFICIL' };
  const inteiroMedio = { operacao: 'SUBTRACAO', dificuldade: 'MEDIO' };

  assert.equal(ehSubtracaoDecimal(decimal), true);
  assert.equal(ehSubtracaoGuiada(decimal), true);
  assert.equal(ehSubtracaoDecimal(inteiroDificil), false);
  assert.equal(ehSubtracaoGuiada(inteiroDificil), true);
  assert.equal(ehSubtracaoGuiada(inteiroMedio), false);
  assert.equal(ehSubtracaoDecimal({ operacao: 'SOMA', tipoNumero: 'DECIMAIS' }), false);
  assert.equal(ehSubtracaoDecimal(null), false);
});

test('ehOperacaoDecimal identifica apenas soma e subtração decimais', () => {
  assert.equal(ehOperacaoDecimal({ operacao: 'SOMA', tipoNumero: 'DECIMAIS' }), true);
  assert.equal(ehOperacaoDecimal({ operacao: 'SUBTRACAO', tipoNumero: 'DECIMAIS' }), true);
  assert.equal(ehOperacaoDecimal({ operacao: 'SUBTRACAO', tipoNumero: 'INTEIROS' }), false);
  assert.equal(ehOperacaoDecimal({ operacao: 'MULTIPLICACAO', tipoNumero: 'DECIMAIS' }), false);
  assert.equal(ehOperacaoDecimal(null), false);
});

test('helpers da subtração decimal alinham as colunas pela vírgula', () => {
  assert.equal(casasDecimaisMaximas({ operacao: 'SUBTRACAO', tipoNumero: 'DECIMAIS' }), 2);
  assert.equal(colunasInteirasSubtracaoDecimal('FACIL'), 2);
  assert.equal(colunasInteirasSubtracaoDecimal('MEDIO'), 3);
  assert.equal(colunasInteirasSubtracaoDecimal('DIFICIL'), 4);
  assert.equal(digitosParteInteiraDecimal(1275), 2);
  assert.equal(digitosParteInteiraDecimal(829040), 4);
  assert.equal(digitosParteInteiraDecimal(82940), 3);
  assert.equal(colunasInteirasDecimais(829040, 299343), 4);
  assert.equal(colunasInteirasDecimais(82940, 9943), 3);
  assert.deepEqual(
    [0, 1, 2, 3].map((indice) => colunaGradeSubtracaoDecimal(indice, 'FACIL', 2)),
    [6, 5, 3, 2],
  );
  assert.equal(
    colunaGradeDecimal(0, 2, 2),
    colunaGradeSubtracaoDecimal(0, 'FACIL', 2),
  );
});

test('zeros fantasmas completam apenas as casas decimais ausentes', () => {
  const questao = {
    operacao: 'SUBTRACAO',
    tipoNumero: 'DECIMAIS',
    casasDecimaisA: 1,
    casasDecimaisB: 2,
  };

  assert.equal(casasDecimaisDoOperando(questao, 'A'), 1);
  assert.equal(casasDecimaisDoOperando(questao, 'B'), 2);
  assert.equal(ehZeroFantasmaDecimal(questao, 'A', 0, 2), true);
  assert.equal(ehZeroFantasmaDecimal(questao, 'A', 1, 2), false);
  assert.equal(ehZeroFantasmaDecimal(questao, 'B', 0, 2), false);
  assert.equal(
    ehZeroFantasmaDecimal({ ...questao, casasDecimaisB: 1 }, 'B', 0, 2),
    true,
  );
  assert.equal(
    ehZeroFantasmaDecimal({ ...questao, casasDecimaisA: 2 }, 'A', 0, 2),
    false,
  );
  assert.equal(
    ehZeroFantasmaDecimal({ ...questao, casasDecimaisA: 0 }, 'A', 1, 2),
    true,
  );
});

test('identifica as colunas inteiras vazias do subtraendo', () => {
  assert.equal(digitoDecimalPreenchido(829040, 5), true);
  assert.equal(digitoDecimalPreenchido(82940, 5), false);
  assert.equal(digitoDecimalPreenchido(82940, 4), true);
  assert.equal(digitoDecimalPreenchido(9943, 3), true);
  assert.equal(digitoDecimalPreenchido(9943, 4), false);
});

test('montarModeloSubtracaoDecimal prepara resultado e empréstimos', () => {
  const modelo = montarModeloSubtracaoDecimal(1275, 348, 'FACIL', 2);

  assert.equal(modelo.numeroA, 1275);
  assert.equal(modelo.numeroB, 348);
  assert.equal(modelo.resultado, 927);
  assert.equal(modelo.digitos, 4);
  assert.equal(modelo.casasDecimais, 2);
  assert.deepEqual(modelo.passos, [1, 0, 1, 0]);
  assert.deepEqual(Array.from(modelo.colunasQueEmprestam), [1, 3]);
  assert.deepEqual(modelo.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 3 },
  ]);
});

test('modelo da subtração decimal acompanha a quantidade real de colunas', () => {
  const completo = montarModeloSubtracaoDecimal(829040, 299343, 'DIFICIL', 2);
  assert.equal(completo.colunasInteiras, 4);
  assert.equal(completo.digitos, 6);
  assert.equal(completo.resultado, 529697);

  const compacto = montarModeloSubtracaoDecimal(82940, 9943, 'DIFICIL', 2);
  assert.equal(compacto.colunasInteiras, 3);
  assert.equal(compacto.digitos, 5);
  assert.equal(compacto.resultado, 72997);
  assert.deepEqual(
    compacto.ordemFoco.map((alvo) => alvo.coluna),
    [0, 1, 2, 3, 4],
  );
});

test('dica da subtração decimal mapeia centésimos e décimos', () => {
  const modelo = montarModeloSubtracaoDecimal(1275, 348, 'FACIL', 2);

  assert.deepEqual(
    seletoresDicaSubtracaoDificil(modelo, { tipo: 'resultado', coluna: 0 }),
    [
      '.resultado-input[data-coluna="0"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="0"]',
      '.celula-digito[data-tipo="operandoB"][data-coluna="0"]',
    ],
  );
  assert.deepEqual(
    seletoresDicaSubtracaoDificil(
      modelo,
      { tipo: 'resultado', coluna: 1 },
      new Set([1, 3]),
    ),
    [
      '.resultado-input[data-coluna="1"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="1"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="1"] .valor-emprestado',
      '.celula-digito[data-tipo="operandoB"][data-coluna="1"]',
    ],
  );
});

test('seletoresDicaAtual direciona a dica para a subtração decimal', () => {
  const modelo = montarModeloSubtracaoDecimal(1275, 348, 'FACIL', 2);
  const el = {
    conta: {
      querySelector() {
        return null;
      },
    },
  };
  const estado = {
    questao: {
      operacao: 'SUBTRACAO',
      dificuldade: 'FACIL',
      tipoNumero: 'DECIMAIS',
    },
    subtracaoDificil: modelo,
    emprestimos: new Set([1, 3]),
    questaoRespondida: false,
  };

  assert.deepEqual(
    seletoresDicaAtualSubtracaoDificil(estado, el),
    seletoresDicaSubtracaoDificil(
      modelo,
      modelo.ordemFoco[0],
      estado.emprestimos,
    ),
  );
  assert.deepEqual(
    seletoresDicaAtual(estado, el),
    seletoresDicaAtualSubtracaoDificil(estado, el),
  );
});

test('helpers da soma decimal calculam casas, colunas e a coluna da vírgula', () => {
  assert.equal(casasDecimaisMaximas({ operacao: 'SOMA', tipoNumero: 'DECIMAIS' }), 2);
  assert.equal(casasDecimaisMaximas({ operacao: 'SOMA' }), 0);
  assert.equal(digitosSomaDecimal('FACIL', 2), 4);
  assert.equal(digitosSomaDecimal('MEDIO', 2), 5);
  assert.equal(digitosSomaDecimal('DIFICIL', 2), 6);
  assert.equal(quantidadeCaixasVaiUmDecimal('FACIL', 2), 3);
  assert.equal(colunasInteirasSomaDecimal('FACIL'), 3);
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((indice) => colunaGradeSomaDecimal(indice, 'FACIL', 2)),
    [7, 6, 4, 3, 2],
  );
  assert.equal(rotuloColunaDecimal(0, 2), 'centésimos');
  assert.equal(rotuloColunaDecimal(1, 2), 'décimos');
  assert.equal(rotuloColunaDecimal(2, 2), 'unidades');
  assert.equal(rotuloColunaDecimal(0, 3), 'milésimos');
  assert.equal(rotuloColunaDecimal(1, 3), 'centésimos');
  assert.equal(rotuloColunaDecimal(2, 3), 'décimos');
  assert.equal(rotuloColunaDecimal(3, 3), 'unidades');
});

test('digitosEscalados separa parte inteira e decimal sem perder zeros', () => {
  assert.deepEqual(digitosEscalados(1275, 4), [5, 7, 2, 1]);
  assert.deepEqual(digitosEscalados(348, 4), [8, 4, 3, 0]);
  assert.deepEqual(digitosEscalados(1005, 4), [5, 0, 0, 1]);
});

test('montarModeloSomaDecimal prepara as colunas decimais e os carries', () => {
  const modelo = montarModeloSomaDecimal(1275, 348, 'FACIL', 2);

  assert.equal(modelo.digitos, 4);
  assert.equal(modelo.casasDecimais, 2);
  assert.deepEqual(modelo.passos, [1, 1, 0, 0]);
  assert.deepEqual(modelo.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'vaiUm', coluna: 2 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 3 },
  ]);
});

test('dica da soma decimal mapeia as colunas de centésimos e décimos', () => {
  const modelo = montarModeloSomaDecimal(1275, 348, 'FACIL', 2);

  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'resultado', coluna: 0 }),
    [
      '.resultado-input[data-coluna="0"]',
      '.celula-digito[data-coluna="0"]',
      { seletor: '.caixa-vai-um[data-coluna="1"]', classe: 'dica-ativa-carry' },
    ],
  );
  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'resultado', coluna: 2 }),
    [
      '.resultado-input[data-coluna="2"]',
      '.celula-digito[data-coluna="2"]',
      { seletor: '.caixa-vai-um[data-coluna="2"]', classe: 'dica-ativa-carry' },
    ],
  );
});

test('montarModeloSomaDificil prepara quatro colunas e os carries do topo', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);

  assert.equal(modelo.digitos, 4);
  assert.deepEqual(modelo.passos.slice(0, 4), [1, 1, 1, 0]);
  assert.deepEqual(modelo.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'vaiUm', coluna: 1 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'vaiUm', coluna: 2 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'vaiUm', coluna: 3 },
    { tipo: 'resultado', coluna: 3 },
  ]);
});

test('dica da soma difícil destaca o par de operandos e o carry da coluna', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);

  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'resultado', coluna: 1 }),
    [
      '.resultado-input[data-coluna="1"]',
      '.celula-digito[data-coluna="1"]',
      { seletor: '.caixa-vai-um[data-coluna="1"]', classe: 'dica-ativa-carry' },
    ],
  );
  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'resultado', coluna: 0 }),
    [
      '.resultado-input[data-coluna="0"]',
      '.celula-digito[data-coluna="0"]',
      { seletor: '.caixa-vai-um[data-coluna="1"]', classe: 'dica-ativa-carry' },
    ],
  );
});

test('dica da soma difícil destaca o carry gerado pela coluna atual', () => {
  const modelo = montarModeloSomaDificil(4391, 1628);

  assert.deepEqual(modelo.passos, [0, 1, 1, 0]);
  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'resultado', coluna: 1 }),
    [
      '.resultado-input[data-coluna="1"]',
      '.celula-digito[data-coluna="1"]',
      { seletor: '.caixa-vai-um[data-coluna="2"]', classe: 'dica-ativa-carry' },
    ],
  );
});

test('dica da soma difícil não destaca carry quando a coluna atual não gera transporte', () => {
  const modelo = montarModeloSomaDificil(1234, 2345);

  assert.deepEqual(modelo.passos, [0, 0, 0, 0]);
  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'resultado', coluna: 0 }),
    [
      '.resultado-input[data-coluna="0"]',
      '.celula-digito[data-coluna="0"]',
    ],
  );
});

test('dica da soma difícil destaca o carry sem repetir o campo de resultado', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);

  assert.deepEqual(
    seletoresDicaSomaDificil(modelo, { tipo: 'vaiUm', coluna: 2 }),
    [
      '.celula-digito[data-coluna="2"]',
      { seletor: '.caixa-vai-um[data-coluna="2"]', classe: 'dica-ativa-carry' },
    ],
  );
});

test('valorEsperadoSomaDificil calcula resultado e reserva de cada coluna', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);

  assert.equal(valorEsperadoSomaDificil(modelo, { tipo: 'resultado', coluna: 0 }), 2);
  assert.equal(valorEsperadoSomaDificil(modelo, { tipo: 'resultado', coluna: 3 }), 7);
  assert.equal(valorEsperadoSomaDificil(modelo, { tipo: 'vaiUm', coluna: 1 }), 1);
  assert.equal(valorEsperadoSomaDificil(modelo, { tipo: 'vaiUm', coluna: 3 }), 1);
});

test('alvoIncorretoSomaDificil encontra a primeira coluna preenchida errada', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);
  const valores = {
    '.resultado-input[data-coluna="0"]': '2',
    '.caixa-vai-um[data-coluna="1"]': '1',
    '.resultado-input[data-coluna="1"]': '4',
  };
  const el = {
    conta: {
      querySelector(seletor) {
        return Object.prototype.hasOwnProperty.call(valores, seletor)
          ? { value: valores[seletor] }
          : null;
      },
    },
  };

  assert.deepEqual(
    alvoIncorretoSomaDificil(modelo, el),
    { tipo: 'resultado', coluna: 1 },
  );
});

test('alvoDoCampoResultadoSoma lê o tipo e a coluna do campo focado', () => {
  assert.deepEqual(
    alvoDoCampoResultadoSoma({ dataset: { tipo: 'resultado', coluna: '2' } }),
    { tipo: 'resultado', coluna: 2 },
  );
  assert.deepEqual(
    alvoDoCampoResultadoSoma({ dataset: { tipo: 'vaiUm', coluna: '1' } }),
    { tipo: 'vaiUm', coluna: 1 },
  );
  assert.equal(alvoDoCampoResultadoSoma({ dataset: { tipo: 'outro', coluna: '1' } }), null);
  assert.equal(alvoDoCampoResultadoSoma({ dataset: { tipo: 'resultado', coluna: 'x' } }), null);
  assert.equal(alvoDoCampoResultadoSoma(null), null);
});

test('resolverAlvoDicaSomaDificil prioriza o foco vazio e depois o primeiro passo vazio', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);
  const primeiro = modelo.ordemFoco[0];
  const segundo = modelo.ordemFoco[1];

  assert.deepEqual(resolverAlvoDicaSomaDificil(modelo, primeiro, new Set()), primeiro);
  assert.deepEqual(
    resolverAlvoDicaSomaDificil(modelo, primeiro, new Set(['resultado:0'])),
    segundo,
  );
});

test('seletoresDicaAtual direciona a dica para a soma difícil e ignora as demais', () => {
  const modelo = montarModeloSomaDificil(4978, 2354);
  const el = {
    conta: {
      querySelector() {
        return null;
      },
    },
  };
  const estado = {
    questao: { operacao: 'SOMA', dificuldade: 'DIFICIL' },
    somaDificil: modelo,
    questaoRespondida: false,
  };

  assert.deepEqual(
    seletoresDicaAtualSomaDificil(estado, el),
    seletoresDicaSomaDificil(modelo, modelo.ordemFoco[0]),
  );
  assert.deepEqual(
    seletoresDicaAtual(estado, el),
    seletoresDicaSomaDificil(modelo, modelo.ordemFoco[0]),
  );
  assert.deepEqual(
    seletoresDicaAtual(
      { questao: { operacao: 'SOMA', dificuldade: 'MEDIO' }, somaDificil: modelo },
      el,
    ),
    [],
  );
  assert.deepEqual(
    seletoresDicaAtual(
      { questao: { operacao: 'SUBTRACAO', dificuldade: 'FACIL' } },
      el,
    ),
    [],
  );
});


test('calcularEmprestimos reproduz os passos do backend', () => {
  assert.deepEqual(calcularEmprestimos(52, 37), [1, 0]);
  assert.deepEqual(calcularEmprestimos(5321, 1478), [1, 1, 1, 0]);
  assert.deepEqual(calcularEmprestimos(7852, 4936), [1, 0, 1, 0]);
});

test('ehSubtracaoDificil identifica somente a subtração no nível difícil', () => {
  assert.equal(
    ehSubtracaoDificil({ operacao: 'SUBTRACAO', dificuldade: 'DIFICIL' }),
    true,
  );
  assert.equal(
    ehSubtracaoDificil({ operacao: 'SUBTRACAO', dificuldade: 'MEDIO' }),
    false,
  );
  assert.equal(
    ehSubtracaoDificil({ operacao: 'SOMA', dificuldade: 'DIFICIL' }),
    false,
  );
  assert.equal(ehSubtracaoDificil(null), false);
});

test('montarModeloSubtracaoDificil prepara quatro colunas e empréstimos encadeados', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);

  assert.equal(modelo.numeroA, 5321);
  assert.equal(modelo.numeroB, 1478);
  assert.equal(modelo.resultado, 3843);
  assert.equal(modelo.digitos, 4);
  assert.deepEqual(modelo.passos, [1, 1, 1, 0]);
  assert.deepEqual(Array.from(modelo.colunasQueEmprestam), [1, 2, 3]);
  assert.deepEqual(modelo.ordemFoco, [
    { tipo: 'resultado', coluna: 0 },
    { tipo: 'resultado', coluna: 1 },
    { tipo: 'resultado', coluna: 2 },
    { tipo: 'resultado', coluna: 3 },
  ]);
});

test('dica da subtração difícil destaca apenas a coluna atual', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);

  assert.deepEqual(
    seletoresDicaSubtracaoDificil(modelo, { tipo: 'resultado', coluna: 0 }),
    [
      '.resultado-input[data-coluna="0"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="0"]',
      '.celula-digito[data-tipo="operandoB"][data-coluna="0"]',
    ],
  );
});

test('dica da subtração difícil destaca o novo valor emprestado em âmbar', () => {
  const modelo = montarModeloSubtracaoDificil(7852, 4936);

  assert.deepEqual(
    seletoresDicaSubtracaoDificil(
      modelo,
      { tipo: 'resultado', coluna: 1 },
      new Set([1, 3]),
    ),
    [
      '.resultado-input[data-coluna="1"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="1"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="1"] .valor-emprestado',
      '.celula-digito[data-tipo="operandoB"][data-coluna="1"]',
    ],
  );
});

test('dica da subtração difícil ignora a coluna vizinha que já emprestou', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);

  assert.deepEqual(
    seletoresDicaSubtracaoDificil(
      modelo,
      { tipo: 'resultado', coluna: 0 },
      new Set([1]),
    ),
    [
      '.resultado-input[data-coluna="0"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="0"]',
      '.celula-digito[data-tipo="operandoB"][data-coluna="0"]',
    ],
  );
});

test('dica da subtração difícil mantém o empréstimo encadeado na coluna atual', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);

  assert.deepEqual(
    seletoresDicaSubtracaoDificil(
      modelo,
      { tipo: 'resultado', coluna: 1 },
      new Set([1, 2]),
    ),
    [
      '.resultado-input[data-coluna="1"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="1"]',
      '.celula-digito[data-tipo="operandoA"][data-coluna="1"] .valor-emprestado',
      '.celula-digito[data-tipo="operandoB"][data-coluna="1"]',
    ],
  );
});

test('dica da subtração difícil não avança para a próxima coluna', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);

  for (let coluna = 0; coluna < modelo.digitos; coluna += 1) {
    const seletores = seletoresDicaSubtracaoDificil(
      modelo,
      { tipo: 'resultado', coluna },
      new Set([1, 2, 3]),
    );

    assert.equal(seletores.includes('.resultado-input[data-coluna="' + coluna + '"]'), true);
    assert.equal(
      seletores.includes('.celula-digito[data-tipo="operandoA"][data-coluna="' + coluna + '"]'),
      true,
    );
    assert.equal(
      seletores.includes('.celula-digito[data-tipo="operandoB"][data-coluna="' + coluna + '"]'),
      true,
    );
    assert.equal(seletores.every((seletor) => typeof seletor === 'string'), true);
    assert.equal(
      seletores.every((seletor) => seletor.includes('[data-coluna="' + coluna + '"]')),
      true,
    );
  }
});

test('valorEsperadoSubtracaoDificil calcula cada coluna do resultado', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);

  assert.equal(
    valorEsperadoSubtracaoDificil(modelo, { tipo: 'resultado', coluna: 0 }),
    3,
  );
  assert.equal(
    valorEsperadoSubtracaoDificil(modelo, { tipo: 'resultado', coluna: 1 }),
    4,
  );
  assert.equal(
    valorEsperadoSubtracaoDificil(modelo, { tipo: 'resultado', coluna: 2 }),
    8,
  );
  assert.equal(
    valorEsperadoSubtracaoDificil(modelo, { tipo: 'resultado', coluna: 3 }),
    3,
  );
});

test('alvoIncorretoSubtracaoDificil prioriza a coluna errada do resultado', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);
  const valores = {
    '.resultado-input[data-coluna="0"]': '4',
    '.resultado-input[data-coluna="1"]': '4',
    '.resultado-input[data-coluna="2"]': '8',
    '.resultado-input[data-coluna="3"]': '3',
  };
  const el = {
    conta: {
      querySelector(seletor) {
        return Object.prototype.hasOwnProperty.call(valores, seletor)
          ? { value: valores[seletor] }
          : null;
      },
    },
  };

  assert.deepEqual(
    alvoIncorretoSubtracaoDificil(modelo, el, new Set([1, 2, 3])),
    { tipo: 'resultado', coluna: 0 },
  );
});

test('alvoIncorretoSubtracaoDificil encontra o primeiro empréstimo ausente', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);
  const valores = {
    '.resultado-input[data-coluna="0"]': '3',
    '.resultado-input[data-coluna="1"]': '4',
    '.resultado-input[data-coluna="2"]': '8',
    '.resultado-input[data-coluna="3"]': '3',
  };
  const el = {
    conta: {
      querySelector(seletor) {
        return Object.prototype.hasOwnProperty.call(valores, seletor)
          ? { value: valores[seletor] }
          : null;
      },
    },
  };

  assert.deepEqual(
    alvoIncorretoSubtracaoDificil(modelo, el, new Set([1, 3])),
    { tipo: 'resultado', coluna: 1 },
  );
  assert.equal(alvoIncorretoSubtracaoDificil(modelo, el, new Set([1, 2, 3])), null);
});

test('alvoIncorretoSubtracaoDificil prioriza a coluna focada na dezena', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);
  const valores = {
    '.resultado-input[data-coluna="0"]': '4',
    '.resultado-input[data-coluna="1"]': '5',
    '.resultado-input[data-coluna="2"]': '8',
    '.resultado-input[data-coluna="3"]': '3',
  };
  const el = {
    conta: {
      querySelector(seletor) {
        return Object.prototype.hasOwnProperty.call(valores, seletor)
          ? { value: valores[seletor] }
          : null;
      },
    },
  };

  assert.deepEqual(
    alvoIncorretoSubtracaoDificil(
      modelo,
      el,
      new Set([1, 2, 3]),
      { tipo: 'resultado', coluna: 1 },
    ),
    { tipo: 'resultado', coluna: 1 },
  );
  assert.deepEqual(
    alvoIncorretoSubtracaoDificil(
      modelo,
      el,
      new Set([1, 2, 3]),
      { tipo: 'resultado', coluna: 2 },
    ),
    { tipo: 'resultado', coluna: 0 },
  );
});

test('alvoIncorretoSubtracaoDificil identifica empréstimo ausente na coluna focada', () => {
  const modelo = montarModeloSubtracaoDecimal(829040, 299343, 'DIFICIL', 2);
  const resultados = {};
  modelo.ordemFoco.forEach((alvo) => {
    resultados['.resultado-input[data-coluna="' + alvo.coluna + '"]'] = String(
      valorEsperadoSubtracaoDificil(modelo, alvo),
    );
  });
  const el = {
    conta: {
      querySelector(seletor) {
        return Object.prototype.hasOwnProperty.call(resultados, seletor)
          ? { value: resultados[seletor] }
          : null;
      },
    },
  };

  const dezena = { tipo: 'resultado', coluna: 3 };
  assert.deepEqual(
    alvoIncorretoSubtracaoDificil(modelo, el, new Set([1, 2, 3, 5]), dezena),
    dezena,
  );
});

test('alvoDoCampoResultadoSubtracao lê o campo de resultado', () => {
  assert.deepEqual(
    alvoDoCampoResultadoSubtracao({ dataset: { tipo: 'resultado', coluna: '2' } }),
    { tipo: 'resultado', coluna: 2 },
  );
  assert.equal(alvoDoCampoResultadoSubtracao({ dataset: { tipo: 'outro', coluna: '2' } }), null);
  assert.equal(alvoDoCampoResultadoSubtracao(null), null);
});

test('resolverAlvoDicaSubtracaoDificil usa a mesma ordem de foco da soma', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);
  const primeiro = modelo.ordemFoco[0];
  const segundo = modelo.ordemFoco[1];

  assert.deepEqual(
    resolverAlvoDicaSubtracaoDificil(modelo, primeiro, new Set()),
    primeiro,
  );
  assert.deepEqual(
    resolverAlvoDicaSubtracaoDificil(modelo, primeiro, new Set(['resultado:0'])),
    primeiro,
  );
  assert.deepEqual(
    resolverAlvoDicaSubtracaoDificil(modelo, null, new Set(['resultado:0'])),
    segundo,
  );
});

test('resolverAlvoDicaSubtracaoDificil mantém o foco exato na dezena', () => {
  const modelo = montarModeloSubtracaoDecimal(829040, 299343, 'DIFICIL', 2);
  const dezena = modelo.ordemFoco[3];
  const preenchidos = new Set(modelo.ordemFoco.map((alvo) => 'resultado:' + alvo.coluna));

  assert.deepEqual(dezena, { tipo: 'resultado', coluna: 3 });
  assert.deepEqual(
    resolverAlvoDicaSubtracaoDificil(modelo, dezena, preenchidos),
    dezena,
  );
  assert.deepEqual(
    resolverAlvoDicaSubtracaoDificil(modelo, null, new Set(['resultado:0', 'resultado:1'])),
    modelo.ordemFoco[2],
  );
});

test('dica da subtração decimal de quatro algarismos não pula a dezena', () => {
  const modelo = montarModeloSubtracaoDecimal(829040, 299343, 'DIFICIL', 2);

  assert.equal(modelo.colunasInteiras, 4);
  assert.equal(modelo.digitos, 6);
  assert.deepEqual(
    modelo.ordemFoco.map((alvo) => alvo.coluna),
    [0, 1, 2, 3, 4, 5],
  );
  assert.equal(colunaGradeDecimal(3, 4, 2), 4);
  assert.equal(colunaGradeDecimal(2, 4, 2), 5);

  const seletores = seletoresDicaSubtracaoDificil(
    modelo,
    { tipo: 'resultado', coluna: 3 },
    new Set([3]),
  );
  assert.deepEqual(seletores, [
    '.resultado-input[data-coluna="3"]',
    '.celula-digito[data-tipo="operandoA"][data-coluna="3"]',
    '.celula-digito[data-tipo="operandoA"][data-coluna="3"] .valor-emprestado',
    '.celula-digito[data-tipo="operandoB"][data-coluna="3"]',
  ]);
});

test('seletoresDicaAtual direciona a dica para a subtração difícil', () => {
  const modelo = montarModeloSubtracaoDificil(5321, 1478);
  const el = {
    conta: {
      querySelector() {
        return null;
      },
    },
  };
  const estado = {
    questao: { operacao: 'SUBTRACAO', dificuldade: 'DIFICIL' },
    subtracaoDificil: modelo,
    emprestimos: new Set([1, 2, 3]),
    questaoRespondida: false,
  };

  assert.deepEqual(
    seletoresDicaAtualSubtracaoDificil(estado, el),
    seletoresDicaSubtracaoDificil(
      modelo,
      modelo.ordemFoco[0],
      estado.emprestimos,
    ),
  );
  assert.deepEqual(
    seletoresDicaAtual(estado, el),
    seletoresDicaAtualSubtracaoDificil(estado, el),
  );
  assert.deepEqual(
    seletoresDicaAtual(
      { questao: { operacao: 'SUBTRACAO', dificuldade: 'MEDIO' } },
      el,
    ),
    [],
  );
});
test('a dica progressiva espera três segundos de inatividade', () => {
  assert.equal(TEMPO_INATIVIDADE_DICA, 3000);
});
