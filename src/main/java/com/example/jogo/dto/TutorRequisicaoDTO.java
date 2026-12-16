package com.example.jogo.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class TutorRequisicaoDTO {

    private String modo;
    private String operacao;
    private String dificuldade;
    private String tipoNumero;
    private Integer numeroA;
    private Integer numeroB;
    private Integer numeroC;
    private Integer denominador;
    private Integer denominadorA;
    private Integer denominadorB;
    private Integer denominadorC;
    private Integer denominadorComum;
    private Integer casasDecimais;
    private Integer dividendoEquivalente;
    private Integer divisorEquivalente;
    private List<CampoAlunoDTO> valoresDigitados;
    private List<DivergenciaTutorDTO> divergentes;
    private String mensagemDiagnostico;
}
