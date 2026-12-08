'use strict';

(function (raiz) {
  const Calculos = (typeof module !== 'undefined' && module.exports)
    ? require('./calculos.js')
    : raiz.Calculos;

  const {
    CAMPOS_ETAPA_DIVISAO,
    CASAS_DECIMAIS_SOMA,
    ORDEM_CAMPOS_DIVISAO,
    quantidadeDigitos,
  } = Calculos;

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


  const exportacoes = {
    ehDivisaoLongaGuiada,
    seletorQuocienteDivisaoDificil,
    seletorDivisorDivisaoDificil,
    seletorProdutoDivisaoDificil,
    seletorRestoDivisaoDificil,
    seletorParcialDivisaoDificil,
    seletorDesceDivisaoDificil,
    digitoAbaixadoDivisaoDificil,
    normalizarAlvoDivisaoDificil,
    alvoDoCampoDivisaoDificil,
    alvoFocoAtualDivisaoDificil,
    valorEsperadoDivisaoDificil,
    seletoresDicaDivisaoDificil,
    alvoIncorretoDivisaoDificil,
    seletoresDicaAtualDivisaoDificil,
    ehDivisaoDecimal,
    divisaoDecimalEquivalente,
    casasDecimaisDivisao,
    ehDivisaoLonga,
    ehDivisaoMedia,
    ehDivisaoDificil,
    calcularEtapasDivisaoLonga,
    montarModeloDivisaoLonga,
    montarModeloDivisaoDificil,
    modeloDivisaoDaQuestao,
    proximoCampoDivisao,
    campoAnteriorDivisao,
    etapaDoCampoDivisao,
    alvoApoioDivisao,
    ajustarMultiplicador,
    avaliarMultiploDivisao,
    normalizarDigitoQuociente,
    avaliarEtapaDivisaoMedia,
    proximoNumeroAbaixado,
    descreverApoioDivisao,
    subtracaoDivisaoConfere,
    preencherResultadoDivisaoDireita,
    normalizarEntradaResultadoDivisao,
    comporQuocienteDivisaoMedia,
    nomesCamposEtapaDivisao,
    ordemCamposDivisaoDificil,
    comporQuocienteDivisaoEtapas,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.Divisao = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
