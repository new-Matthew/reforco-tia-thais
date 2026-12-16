package com.example.jogo.service;

import com.example.jogo.dto.CampoAlunoDTO;
import com.example.jogo.dto.DivergenciaTutorDTO;
import com.example.jogo.dto.TutorRequisicaoDTO;
import com.example.jogo.dto.TutorRespostaDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TutorServiceTest {

    private static final class ClienteFalso extends OpenRouterClient {
        private final boolean configurado;
        private final String resposta;
        private final RuntimeException erro;
        private String ultimoSistema;
        private String ultimoUsuario;

        private ClienteFalso(boolean configurado, String resposta, RuntimeException erro) {
            super("http://localhost", "openrouter/free", configurado ? "chave" : "",
                    "referer", "titulo", Duration.ofSeconds(1), null);
            this.configurado = configurado;
            this.resposta = resposta;
            this.erro = erro;
        }

        @Override
        public boolean configurado() {
            return configurado;
        }

        @Override
        public String completar(String promptSistema, String promptUsuario) {
            this.ultimoSistema = promptSistema;
            this.ultimoUsuario = promptUsuario;
            if (erro != null) {
                throw erro;
            }
            return resposta;
        }
    }

    private TutorRequisicaoDTO requisicaoValida(String modo) {
        TutorRequisicaoDTO requisicao = new TutorRequisicaoDTO();
        requisicao.setModo(modo);
        requisicao.setOperacao("SOMA");
        requisicao.setDificuldade("FACIL");
        requisicao.setTipoNumero("INTEIROS");
        requisicao.setNumeroA(27);
        requisicao.setNumeroB(15);
        requisicao.setValoresDigitados(List.of(
                new CampoAlunoDTO("o resultado final na unidade", "unidade", "2"),
                new CampoAlunoDTO("o resultado final na dezena", "dezena", "3")));
        requisicao.setDivergentes(List.of(
                new DivergenciaTutorDTO("o resultado final na dezena", "dezena", "3")));
        requisicao.setMensagemDiagnostico("A unidade está certa! Confira a dezena.");
        return requisicao;
    }

    @Test
    @DisplayName("Retorna explicação do OpenRouter para explicar por que errei")
    void retornaExplicacaoDoOpenRouter() {
        ClienteFalso cliente = new ClienteFalso(
                true, "Você esqueceu o vai um na dezena. Tente somar novamente!", null);
        TutorService servico = new TutorService(cliente);

        TutorRespostaDTO resposta = servico.explicar(requisicaoValida("EXPLICAR_ERRO"));

        assertEquals("EXPLICAR_ERRO", resposta.getModo());
        assertEquals("Você esqueceu o vai um na dezena. Tente somar novamente!",
                resposta.getExplicacao());
        assertFalse(resposta.isFallback());
        assertEquals("OPENROUTER", resposta.getOrigem());
        assertNull(resposta.getPassos());
        assertTrue(cliente.ultimoSistema.contains("NUNCA entregue a resposta final"));
        assertTrue(cliente.ultimoSistema.contains("português do Brasil"));
        assertTrue(cliente.ultimoUsuario.contains("\"numeroA\":27"));
        assertTrue(cliente.ultimoUsuario.contains("\"valorDigitado\":\"3\""));
    }

    @Test
    @DisplayName("Monta tutorial didático em 2 a 4 passos numerados")
    void montaTutorialEmPassos() {
        ClienteFalso cliente = new ClienteFalso(true,
                "1. Alinhe os números pela unidade.\n"
                        + "2. Some a unidade e veja se há vai um.\n"
                        + "3. Some a dezena com o vai um.\n"
                        + "4. Confira o resultado.",
                null);
        TutorService servico = new TutorService(cliente);

        TutorRespostaDTO resposta = servico.explicar(requisicaoValida("TUTORIAL"));

        assertEquals("TUTORIAL", resposta.getModo());
        assertFalse(resposta.isFallback());
        assertEquals("OPENROUTER", resposta.getOrigem());
        assertNull(resposta.getExplicacao());
        assertEquals(List.of(
                "Alinhe os números pela unidade.",
                "Some a unidade e veja se há vai um.",
                "Some a dezena com o vai um.",
                "Confira o resultado."), resposta.getPassos());
        assertTrue(cliente.ultimoSistema.contains("2 a 4 passos"));
        assertTrue(cliente.ultimoSistema.contains("sem revelar o resultado final pronto"));
    }

    @Test
    @DisplayName("Usa fallback local quando OPENROUTER_API_KEY não está configurada")
    void fallbackSemChave() {
        ClienteFalso cliente = new ClienteFalso(false, null, null);
        TutorService servico = new TutorService(cliente);

        TutorRespostaDTO resposta = servico.explicar(requisicaoValida("EXPLICAR_ERRO"));

        assertTrue(resposta.isFallback());
        assertEquals("LOCAL", resposta.getOrigem());
        assertNotNull(resposta.getExplicacao());
        assertTrue(resposta.getExplicacao().contains("confira o resultado final na dezena"));
        assertTrue(resposta.getExplicacao().contains("Dica:"));
        assertFalse(resposta.getExplicacao().contains("42"),
                "O fallback não deve entregar o resultado final da conta.");
    }

    @Test
    @DisplayName("Usa fallback local em 429 e 5xx sem quebrar")
    void fallbackEmErrosDoOpenRouter() {
        for (int status : List.of(429, 500, 503)) {
            ClienteFalso cliente = new ClienteFalso(
                    true, null, new OpenRouterException("erro", status));
            TutorService servico = new TutorService(cliente);

            TutorRespostaDTO resposta = servico.explicar(requisicaoValida("EXPLICAR_ERRO"));

            assertTrue(resposta.isFallback(), "status " + status);
            assertEquals("LOCAL", resposta.getOrigem());
            assertTrue(resposta.getExplicacao().contains("Vamos entender juntos!"));
        }
    }

    @Test
    @DisplayName("Usa fallback local em timeout")
    void fallbackEmTimeout() {
        ClienteFalso cliente = new ClienteFalso(
                true, null, new OpenRouterException("timeout", 0, new RuntimeException("timeout")));
        TutorService servico = new TutorService(cliente);

        TutorRespostaDTO resposta = servico.explicar(requisicaoValida("TUTORIAL"));

        assertTrue(resposta.isFallback());
        assertEquals("LOCAL", resposta.getOrigem());
        assertTrue(resposta.getPassos().size() >= 2 && resposta.getPassos().size() <= 4);
    }

    @Test
    @DisplayName("Fallback do tutorial traz 2 a 4 passos para cada operação")
    void fallbackTutorialPorOperacao() {
        TutorService servico = new TutorService(new ClienteFalso(false, null, null));
        for (String operacao : List.of("SOMA", "SUBTRACAO", "MULTIPLICACAO", "DIVISAO")) {
            TutorRequisicaoDTO requisicao = requisicaoValida("TUTORIAL");
            requisicao.setOperacao(operacao);
            TutorRespostaDTO resposta = servico.explicar(requisicao);
            assertTrue(resposta.getPassos().size() >= 2 && resposta.getPassos().size() <= 4);
            assertTrue(resposta.getPassos().get(0).contains("27"));
            assertTrue(resposta.getPassos().get(0).contains("15"));
        }

        TutorRequisicaoDTO fracao = requisicaoValida("TUTORIAL");
        fracao.setTipoNumero("FRACOES");
        fracao.setOperacao("SOMA");
        TutorRespostaDTO respostaFracao = servico.explicar(fracao);
        assertTrue(respostaFracao.getPassos().size() >= 2
                && respostaFracao.getPassos().size() <= 4);
        assertTrue(respostaFracao.getPassos().get(0).contains("denominador comum"));
    }

    @Test
    @DisplayName("Fallback local orienta empréstimo, quociente e MMC conforme o diagnóstico")
    void fallbackComDicasPorCategoria() {
        TutorService servico = new TutorService(new ClienteFalso(false, null, null));

        TutorRequisicaoDTO subtracao = requisicaoValida("EXPLICAR_ERRO");
        subtracao.setOperacao("SUBTRACAO");
        subtracao.setDivergentes(List.of(
                new DivergenciaTutorDTO("o empréstimo da dezena", "emprestimo", "0")));
        assertTrue(servico.explicar(subtracao).getExplicacao().contains("pedir emprestado"));

        TutorRequisicaoDTO divisao = requisicaoValida("EXPLICAR_ERRO");
        divisao.setOperacao("DIVISAO");
        divisao.setDivergentes(List.of(
                new DivergenciaTutorDTO("o resto", "resto", "9")));
        assertTrue(servico.explicar(divisao).getExplicacao().contains("menor que o divisor"));

        TutorRequisicaoDTO fracao = requisicaoValida("EXPLICAR_ERRO");
        fracao.setTipoNumero("FRACOES");
        fracao.setDivergentes(List.of(
                new DivergenciaTutorDTO("o denominador comum", "mmc", "10")));
        assertTrue(servico.explicar(fracao).getExplicacao().contains("menor múltiplo comum"));
    }

    @Test
    @DisplayName("Tutorial vindo só com uma frase cai no fallback local")
    void tutorialIncompletoCaiNoFallback() {
        TutorService servico = new TutorService(new ClienteFalso(true, "Faça a conta.", null));
        TutorRespostaDTO resposta = servico.explicar(requisicaoValida("TUTORIAL"));

        assertTrue(resposta.isFallback());
        assertTrue(resposta.getPassos().size() >= 2);
    }

    @Test
    @DisplayName("Rejeita requisições inválidas de tutor")
    void rejeitaRequisicoesInvalidas() {
        TutorService servico = new TutorService(new ClienteFalso(false, null, null));

        assertThrows(IllegalArgumentException.class, () -> servico.explicar(null));

        TutorRequisicaoDTO modoInvalido = requisicaoValida("OUTRO");
        assertThrows(IllegalArgumentException.class, () -> servico.explicar(modoInvalido));

        TutorRequisicaoDTO operacaoInvalida = requisicaoValida("EXPLICAR_ERRO");
        operacaoInvalida.setOperacao("POTENCIA");
        assertThrows(IllegalArgumentException.class, () -> servico.explicar(operacaoInvalida));

        TutorRequisicaoDTO semNumeros = requisicaoValida("EXPLICAR_ERRO");
        semNumeros.setNumeroA(null);
        assertThrows(IllegalArgumentException.class, () -> servico.explicar(semNumeros));

        TutorRequisicaoDTO tipoInvalido = requisicaoValida("EXPLICAR_ERRO");
        tipoInvalido.setTipoNumero("ROMANOS");
        assertThrows(IllegalArgumentException.class, () -> servico.explicar(tipoInvalido));

        TutorRequisicaoDTO textoLongo = requisicaoValida("EXPLICAR_ERRO");
        textoLongo.setMensagemDiagnostico("a".repeat(1001));
        assertThrows(IllegalArgumentException.class, () -> servico.explicar(textoLongo));

        TutorRequisicaoDTO muitasDivergencias = requisicaoValida("EXPLICAR_ERRO");
        List<DivergenciaTutorDTO> lista = new ArrayList<>();
        for (int i = 0; i < 41; i++) {
            lista.add(new DivergenciaTutorDTO("campo", "resultado", "1"));
        }
        muitasDivergencias.setDivergentes(lista);
        assertThrows(IllegalArgumentException.class,
                () -> servico.explicar(muitasDivergencias));
    }
}
