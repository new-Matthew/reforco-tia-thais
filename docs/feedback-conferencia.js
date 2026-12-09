'use strict';

/*
 * Diagnóstico pedagógico dos campos da lousa no momento do "Conferir resposta".
 *
 * Este módulo é puro: não toca no DOM para decidir o que está certo. A camada
 * da interface coleta o valor digitado em cada campo preenchido e usa as
 * mensagens daqui para destacar somente os campos divergentes, sem entregar a
 * resposta pronta.
 */

(function (raiz) {
  const CLASSE_DIVERGENTE = 'campo-divergente';

  const ROTULOS_CATEGORIA = {
    unidade: 'a unidade',
    dezena: 'a dezena',
    centena: 'a centena',
    milhar: 'o milhar',
    casa: 'as casas decimais',
    vaiUm: "o 'vai um'",
    emprestimo: 'o empréstimo',
    linhaParcial: 'a linha parcial',
    quociente: 'o quociente',
    resto: 'o resto',
    subtracao: 'a subtração',
    mmc: 'o denominador comum',
    numerador: 'os numeradores',
    fator: 'os fatores',
    denominador: 'o denominador',
    virgula: 'a vírgula',
    resultado: 'o resultado',
  };

  const ROTULOS_INTEIROS = [
    'a unidade',
    'a dezena',
    'a centena',
    'o milhar',
    'as dezenas de milhar',
  ];

  function texto(valor) {
    return valor === null || valor === undefined ? '' : String(valor).trim();
  }

  function normalizar(valor, casas) {
    const bruto = texto(valor).replace(',', '.');
    if (bruto === '') {
      return null;
    }
    const numero = Number(bruto);
    if (!Number.isFinite(numero)) {
      return null;
    }
    return casas ? numero.toFixed(casas) : String(numero);
  }

  function valoresIguais(valor, esperado, casas) {
    const normalizado = normalizar(valor, casas);
    const referencia = normalizar(esperado, casas);
    return normalizado !== null
      && referencia !== null
      && normalizado === referencia;
  }

  function rotuloResultado(indice, casas) {
    const totalCasas = Math.max(0, Math.trunc(Number(casas) || 0));
    if (totalCasas > 0 && indice < totalCasas) {
      const rotulos = totalCasas >= 2
        ? ['os centésimos', 'os décimos']
        : ['os décimos'];
      return rotulos[indice] ?? 'as casas decimais';
    }
    const inteiro = indice - totalCasas;
    return ROTULOS_INTEIROS[inteiro] ?? 'as casas maiores';
  }

  function categoriaResultado(indice, casas) {
    const totalCasas = Math.max(0, Math.trunc(Number(casas) || 0));
    if (totalCasas > 0 && indice < totalCasas) {
      return 'casa';
    }
    const inteiro = indice - totalCasas;
    return ['unidade', 'dezena', 'centena', 'milhar'][inteiro] ?? 'milhar';
  }

  function diagnosticar(itens, contexto) {
    const lista = (Array.isArray(itens) ? itens : []).filter(Boolean);
    const divergentes = [];
    const corretos = [];
    const pendentes = [];

    lista.forEach((item) => {
      if (texto(item.valor) === '') {
        pendentes.push(item);
        return;
      }
      if (valoresIguais(item.valor, item.esperado, item.casas)) {
        corretos.push(item);
      } else {
        divergentes.push(item);
      }
    });

    return {
      itens: lista,
      divergentes,
      corretos,
      pendentes,
      todosCorretos: pendentes.length === 0 && divergentes.length === 0,
      mensagem: divergentes.length > 0
        ? montarMensagem(divergentes, corretos, contexto || {})
        : null,
      sugestaoTabuada: chaveSugestaoTabuada(divergentes),
    };
  }

  function chaveSugestaoTabuada(divergentes) {
    const item = divergentes.find(
      (atual) => Number.isInteger(atual.sugestaoTabuada) && atual.sugestaoTabuada > 0,
    );
    return item ? item.sugestaoTabuada : null;
  }

  function temCategoria(itens, ...categorias) {
    return itens.some((item) => categorias.includes(item.categoria));
  }

  function juntarRotulos(itens) {
    const rotulos = [];
    itens.forEach((item) => {
      const rotulo = item.rotulo
        || ROTULOS_CATEGORIA[item.categoria]
        || 'esse campo';
      if (!rotulos.includes(rotulo)) {
        rotulos.push(rotulo);
      }
    });
    return rotulos;
  }

  function listar(rotulos) {
    if (rotulos.length === 0) {
      return '';
    }
    if (rotulos.length === 1) {
      return rotulos[0];
    }
    if (rotulos.length === 2) {
      return rotulos[0] + ' e ' + rotulos[1];
    }
    return rotulos.slice(0, -1).join(', ') + ' e ' + rotulos[rotulos.length - 1];
  }

  function montarMensagem(divergentes, corretos, contexto) {
    const operacao = contexto.operacao;
    const tipoNumero = contexto.tipoNumero;
    const rotulos = juntarRotulos(divergentes);

    let prefixo = '';
    if (temCategoria(corretos, 'unidade')) {
      prefixo = 'A unidade está certa! ';
    } else if (tipoNumero === 'FRACOES' && temCategoria(corretos, 'mmc')) {
      prefixo = 'O denominador comum está certo! ';
    } else if (operacao === 'DIVISAO' && temCategoria(corretos, 'quociente')) {
      prefixo = 'O quociente está certo! ';
    }

    let sufixo = '';
    if (operacao === 'SUBTRACAO'
      && tipoNumero !== 'FRACOES'
      && temCategoria(divergentes, 'emprestimo')) {
      sufixo += ' Lembre-se de pedir emprestado à casa vizinha da esquerda.';
    }
    if (operacao === 'MULTIPLICACAO') {
      if (temCategoria(divergentes, 'linhaParcial')) {
        sufixo += ' Confira cada linha: multiplique e depois desloque uma casa para a esquerda.';
      }
      if (temCategoria(divergentes, 'virgula')) {
        sufixo += ' Some as casas decimais dos dois fatores para colocar a vírgula.';
      }
      const fator = chaveSugestaoTabuada(divergentes);
      if (fator) {
        sufixo += ' Se quiser, abra a tabuada do ' + fator + '.';
      }
    }

    return prefixo + 'Confira ' + listar(rotulos) + '.' + sufixo;
  }

  function sugerirTabuada(fator) {
    const numero = Math.trunc(Number(fator) || 0);
    if (numero <= 0) {
      return '';
    }
    return 'Se quiser, abra a tabuada do ' + numero + '.';
  }

  function limparDestaque(campo) {
    if (!campo || !campo.classList || typeof campo.classList.remove !== 'function') {
      return false;
    }
    if (typeof campo.classList.contains === 'function'
      && !campo.classList.contains(CLASSE_DIVERGENTE)) {
      return false;
    }
    campo.classList.remove(CLASSE_DIVERGENTE);
    return true;
  }

  const exportacoes = {
    CLASSE_DIVERGENTE,
    ROTULOS_CATEGORIA,
    valoresIguais,
    normalizar,
    rotuloResultado,
    categoriaResultado,
    diagnosticar,
    montarMensagem,
    sugerirTabuada,
    limparDestaque,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportacoes;
  } else {
    raiz.FeedbackConferencia = exportacoes;
  }
}(typeof window !== 'undefined' ? window : globalThis));
