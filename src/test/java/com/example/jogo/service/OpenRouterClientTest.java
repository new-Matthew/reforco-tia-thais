package com.example.jogo.service;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class OpenRouterClientTest {

    private HttpServer servidor;

    @AfterEach
    void encerrarServidor() {
        if (servidor != null) {
            servidor.stop(0);
            servidor = null;
        }
    }

    private String iniciarServidor(int status, String corpoResposta, long atrasoMs,
                                   AtomicReference<String> corpoRecebido,
                                   AtomicReference<HttpExchange> trocaRecebida) throws IOException {
        servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        servidor.createContext("/api/v1/chat/completions", troca -> {
            if (corpoRecebido != null) {
                corpoRecebido.set(new String(
                        troca.getRequestBody().readAllBytes(),
                        StandardCharsets.UTF_8));
            }
            if (trocaRecebida != null) {
                trocaRecebida.set(troca);
            }
            if (atrasoMs > 0) {
                try {
                    Thread.sleep(atrasoMs);
                } catch (InterruptedException excecao) {
                    Thread.currentThread().interrupt();
                }
            }
            byte[] bytes = corpoResposta.getBytes(StandardCharsets.UTF_8);
            troca.getResponseHeaders().add("Content-Type", "application/json");
            troca.sendResponseHeaders(status, bytes.length);
            troca.getResponseBody().write(bytes);
            troca.close();
        });
        servidor.start();
        return "http://127.0.0.1:" + servidor.getAddress().getPort()
                + "/api/v1/chat/completions";
    }

    private OpenRouterClient criarCliente(String url, String modelo, String chave, Duration timeout) {
        return new OpenRouterClient(
                url,
                modelo,
                chave,
                "https://reforco-tia-thais.onrender.com",
                "Reforco Escolar Tia Thais",
                timeout,
                null);
    }

    @Test
    @DisplayName("Envia requisição POST ao OpenRouter com modelo, chave e headers opcionais")
    void enviaRequisicaoComHeadersEModelo() throws Exception {
        AtomicReference<String> corpo = new AtomicReference<>();
        AtomicReference<HttpExchange> troca = new AtomicReference<>();
        String url = iniciarServidor(
                200,
                "{\"choices\":[{\"message\":{\"content\":\"Vamos revisar a dezena!\"}}]}",
                0,
                corpo,
                troca);

        OpenRouterClient cliente = criarCliente(
                url, "openrouter/free", "chave-secreta", Duration.ofSeconds(5));
        String resposta = cliente.completar("sistema", "usuário");

        assertEquals("Vamos revisar a dezena!", resposta);
        assertEquals("Bearer chave-secreta",
                troca.get().getRequestHeaders().getFirst("Authorization"));
        assertEquals("https://reforco-tia-thais.onrender.com",
                troca.get().getRequestHeaders().getFirst("HTTP-Referer"));
        assertEquals("Reforco Escolar Tia Thais",
                troca.get().getRequestHeaders().getFirst("X-Title"));
        assertEquals("POST", troca.get().getRequestMethod());
        assertTrue(corpo.get().contains("\"model\":\"openrouter/free\""));
        assertTrue(corpo.get().contains("\"role\":\"system\""));
        assertTrue(corpo.get().contains("\"content\":\"sistema\""));
        assertTrue(corpo.get().contains("\"content\":\"usuário\""));
    }

    @Test
    @DisplayName("Permite configurar outro modelo no OpenRouter")
    void permiteConfigurarOutroModelo() throws Exception {
        AtomicReference<String> corpo = new AtomicReference<>();
        String url = iniciarServidor(
                200,
                "{\"choices\":[{\"message\":{\"content\":\"ok\"}}]}",
                0,
                corpo,
                null);

        OpenRouterClient cliente = criarCliente(
                url, "modelo/custom", "chave", Duration.ofSeconds(5));
        assertEquals("modelo/custom", cliente.getModelo());
        assertEquals("ok", cliente.completar("s", "u"));
        assertTrue(corpo.get().contains("\"model\":\"modelo/custom\""));
    }

    @Test
    @DisplayName("Converte status 429 em OpenRouterException com o código")
    void trataLimiteDeRequisicoes() throws Exception {
        String url = iniciarServidor(429, "{\"error\":\"rate limit\"}", 0, null, null);
        OpenRouterClient cliente = criarCliente(url, "openrouter/free", "chave", Duration.ofSeconds(5));

        OpenRouterException erro = assertThrows(OpenRouterException.class,
                () -> cliente.completar("s", "u"));

        assertEquals(429, erro.getStatusCode());
    }

    @Test
    @DisplayName("Converte erro 5xx em OpenRouterException com o código")
    void trataErroDoServidor() throws Exception {
        String url = iniciarServidor(503, "{\"error\":\"indisponível\"}", 0, null, null);
        OpenRouterClient cliente = criarCliente(url, "openrouter/free", "chave", Duration.ofSeconds(5));

        OpenRouterException erro = assertThrows(OpenRouterException.class,
                () -> cliente.completar("s", "u"));

        assertEquals(503, erro.getStatusCode());
    }

    @Test
    @DisplayName("Falha quando a resposta não traz conteúdo")
    void falhaSemConteudo() throws Exception {
        String url = iniciarServidor(200, "{\"choices\":[]}", 0, null, null);
        OpenRouterClient cliente = criarCliente(url, "openrouter/free", "chave", Duration.ofSeconds(5));

        assertThrows(OpenRouterException.class, () -> cliente.completar("s", "u"));
    }

    @Test
    @DisplayName("Respeita o timeout configurado")
    void respeitaTimeout() throws Exception {
        String url = iniciarServidor(200, "{\"choices\":[{\"message\":{\"content\":\"ok\"}}]}",
                700, null, null);
        OpenRouterClient cliente = criarCliente(
                url, "openrouter/free", "chave", Duration.ofMillis(150));

        assertThrows(OpenRouterException.class, () -> cliente.completar("s", "u"));
    }

    @Test
    @DisplayName("Sem OPENROUTER_API_KEY o cliente não fica configurado e falha sem chamar a rede")
    void semChaveNaoFicaConfigurado() {
        OpenRouterClient cliente = criarCliente(
                "http://127.0.0.1:1/api/v1/chat/completions",
                "openrouter/free",
                "   ",
                Duration.ofSeconds(1));

        assertFalse(cliente.configurado());
        OpenRouterException erro = assertThrows(OpenRouterException.class,
                () -> cliente.completar("s", "u"));
        assertEquals(0, erro.getStatusCode());
    }
}
