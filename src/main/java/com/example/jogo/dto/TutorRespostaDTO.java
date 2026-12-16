package com.example.jogo.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class TutorRespostaDTO {

    private String modo;
    private String explicacao;
    private List<String> passos;
    private boolean fallback;
    private String origem;
}
