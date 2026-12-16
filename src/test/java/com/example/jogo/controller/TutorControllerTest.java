package com.example.jogo.controller;

import com.example.jogo.config.CorsConfig;
import com.example.jogo.config.TutorPayloadLimitFilter;
import com.example.jogo.dto.TutorRespostaDTO;
import com.example.jogo.service.TutorService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = TutorController.class)
@Import({CorsConfig.class, TutorPayloadLimitFilter.class})
@TestPropertySource(properties = "app.tutor.max-payload-bytes=1024")
class TutorControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TutorService tutorService;

    private static final String CORPO_VALIDO = """
            {
              "modo": "EXPLICAR_ERRO",
              "operacao": "SOMA",
              "dificuldade": "FACIL",
              "tipoNumero": "INTEIROS",
              "numeroA": 27,
              "numeroB": 15,
              "valoresDigitados": [
                { "rotulo": "a unidade", "categoria": "unidade", "valor": "2" }
              ],
              "divergentes": [
                { "rotulo": "a dezena", "categoria": "dezena", "valorDigitado": "3" }
              ],
              "mensagemDiagnostico": "A unidade está certa! Confira a dezena."
            }
            """;

    @Test
    @DisplayName("Expõe POST /api/tutor/explicar e devolve a resposta do tutor")
    void explicaPeloEndpointDedicado() throws Exception {
        when(tutorService.explicar(any())).thenReturn(new TutorRespostaDTO(
                "EXPLICAR_ERRO",
                "Confira o vai um na dezena.",
                null,
                false,
                "OPENROUTER"));

        mockMvc.perform(post("/api/tutor/explicar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modo").value("EXPLICAR_ERRO"))
                .andExpect(jsonPath("$.explicacao").value("Confira o vai um na dezena."))
                .andExpect(jsonPath("$.fallback").value(false))
                .andExpect(jsonPath("$.origem").value("OPENROUTER"));
    }

    @Test
    @DisplayName("Devolve passos no modo tutorial")
    void devolvePassosDoTutorial() throws Exception {
        when(tutorService.explicar(any())).thenReturn(new TutorRespostaDTO(
                "TUTORIAL",
                null,
                List.of("Alinhe os números.", "Some da direita para a esquerda."),
                true,
                "LOCAL"));

        mockMvc.perform(post("/api/tutor/explicar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO.replace("EXPLICAR_ERRO", "TUTORIAL")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modo").value("TUTORIAL"))
                .andExpect(jsonPath("$.passos.length()").value(2))
                .andExpect(jsonPath("$.fallback").value(true));
    }

    @Test
    @DisplayName("Retorna 400 para validação inválida do serviço")
    void retornaErroDeValidacao() throws Exception {
        when(tutorService.explicar(any()))
                .thenThrow(new IllegalArgumentException("Operação inválida."));

        mockMvc.perform(post("/api/tutor/explicar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").value("Operação inválida."));
    }

    @Test
    @DisplayName("Retorna 400 para JSON malformado")
    void retornaErroParaJsonMalformado() throws Exception {
        mockMvc.perform(post("/api/tutor/explicar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalido"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").isNotEmpty());
    }

    @Test
    @DisplayName("Recusa payload acima do limite configurado com 413")
    void recusaPayloadAcimaDoLimite() throws Exception {
        String grande = "{\"modo\":\"EXPLICAR_ERRO\",\"operacao\":\"SOMA\","
                + "\"dificuldade\":\"FACIL\",\"numeroA\":1,\"numeroB\":2,"
                + "\"mensagemDiagnostico\":\"" + "a".repeat(2000) + "\"}";

        mockMvc.perform(post("/api/tutor/explicar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(grande))
                .andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.erro").isNotEmpty());
    }

    @Test
    @DisplayName("Libera CORS do endpoint do tutor para o frontend oficial")
    void liberaCorsParaTutor() throws Exception {
        mockMvc.perform(options("/api/tutor/explicar")
                        .header(HttpHeaders.ORIGIN, "https://new-matthew.github.io")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string(
                        HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN,
                        "https://new-matthew.github.io"));
    }
}
