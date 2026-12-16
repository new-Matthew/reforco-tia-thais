package com.example.jogo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class OpenRouterClient {

    public static final String URL_PADRAO = "https://openrouter.ai/api/v1/chat/completions";
    public static final String MODELO_PADRAO = "openrouter/free";
    public static final String REFERER_PADRAO = "https://reforco-tia-thais.onrender.com";
    public static final String TITULO_PADRAO = "Reforco Escolar Tia Thais";
    public static final long TIMEOUT_PADRAO_SEGUNDOS = 12;

    private final String url;
    private final String modelo;
    private final String chaveApi;
    private final String referer;
    private final String titulo;
    private final Duration timeout;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    public OpenRouterClient(
            @Value("${app.openrouter.url:" + URL_PADRAO + "}") String url,
            @Value("${app.openrouter.model:" + MODELO_PADRAO + "}") String modelo,
            @Value("${OPENROUTER_API_KEY:}") String chaveApi,
            @Value("${app.openrouter.referer:" + REFERER_PADRAO + "}") String referer,
            @Value("${app.openrouter.title:" + TITULO_PADRAO + "}") String titulo,
            @Value("${app.openrouter.timeout-seconds:" + TIMEOUT_PADRAO_SEGUNDOS + "}") long timeoutSegundos) {
        this(url, modelo, chaveApi, referer, titulo,
                Duration.ofSeconds(Math.max(1, timeoutSegundos)),
                criarHttpClient(timeoutSegundos));
    }

    OpenRouterClient(
            String url,
            String modelo,
            String chaveApi,
            String referer,
            String titulo,
            Duration timeout,
            HttpClient httpClient) {
        this.url = valorOuPadrao(url, URL_PADRAO);
        this.modelo = valorOuPadrao(modelo, MODELO_PADRAO);
        this.chaveApi = chaveApi == null ? "" : chaveApi.trim();
        this.referer = valorOuPadrao(referer, REFERER_PADRAO);
        this.titulo = valorOuPadrao(titulo, TITULO_PADRAO);
        this.timeout = timeout == null || timeout.isNegative() || timeout.isZero()
                ? Duration.ofSeconds(TIMEOUT_PADRAO_SEGUNDOS)
                : timeout;
        this.httpClient = httpClient != null ? httpClient : criarHttpClient(this.timeout.toSeconds());
    }

    private static HttpClient criarHttpClient(long timeoutSegundos) {
        long conexao = Math.max(1, Math.min(5, timeoutSegundos));
        return HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(conexao))
                .build();
    }

    private static String valorOuPadrao(String valor, String padrao) {
        return valor == null || valor.isBlank() ? padrao : valor.trim();
    }

    public boolean configurado() {
        return !chaveApi.isEmpty();
    }

    public String getModelo() {
        return modelo;
    }

    public String completar(String promptSistema, String promptUsuario) {
        if (!configurado()) {
            throw new OpenRouterException("OPENROUTER_API_KEY não configurada.", 0);
        }

        String corpo = montarCorpoRequisicao(promptSistema, promptUsuario);
        HttpRequest requisicao = HttpRequest.newBuilder(URI.create(url))
                .timeout(timeout)
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + chaveApi)
                .header("HTTP-Referer", referer)
                .header("X-Title", titulo)
                .POST(HttpRequest.BodyPublishers.ofString(corpo))
                .build();

        try {
            HttpResponse<String> resposta = httpClient.send(
                    requisicao,
                    HttpResponse.BodyHandlers.ofString());
            if (resposta.statusCode() < 200 || resposta.statusCode() >= 300) {
                throw new OpenRouterException(
                        "OpenRouter respondeu com status " + resposta.statusCode() + ".",
                        resposta.statusCode());
            }
            return extrairConteudo(resposta.body());
        } catch (InterruptedException excecao) {
            Thread.currentThread().interrupt();
            throw new OpenRouterException("Chamada ao OpenRouter interrompida.", 0, excecao);
        } catch (IOException excecao) {
            throw new OpenRouterException("Falha de rede ao chamar o OpenRouter.", 0, excecao);
        }
    }

    String montarCorpoRequisicao(String promptSistema, String promptUsuario) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("model", modelo);
        corpo.put("messages", List.of(
                Map.of("role", "system", "content", promptSistema),
                Map.of("role", "user", "content", promptUsuario)));
        corpo.put("temperature", 0.4);
        corpo.put("max_tokens", 500);
        return objectMapper.writeValueAsString(corpo);
    }

    private String extrairConteudo(String corpoResposta) {
        try {
            JsonNode raiz = objectMapper.readTree(corpoResposta);
            JsonNode escolhas = raiz.path("choices");
            if (!escolhas.isArray() || escolhas.isEmpty()) {
                throw new OpenRouterException("Resposta do OpenRouter sem escolhas.", 0);
            }
            String conteudo = escolhas.path(0)
                    .path("message")
                    .path("content")
                    .asText("")
                    .trim();
            if (conteudo.isEmpty()) {
                throw new OpenRouterException("Resposta do OpenRouter sem conteúdo.", 0);
            }
            return conteudo;
        } catch (OpenRouterException excecao) {
            throw excecao;
        } catch (RuntimeException excecao) {
            throw new OpenRouterException("Não consegui interpretar a resposta do OpenRouter.", 0, excecao);
        }
    }
}
