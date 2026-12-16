package com.example.jogo.controller;

import com.example.jogo.dto.TutorRequisicaoDTO;
import com.example.jogo.dto.TutorRespostaDTO;
import com.example.jogo.service.TutorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/tutor")
@RequiredArgsConstructor
public class TutorController {

    private final TutorService tutorService;

    @PostMapping("/explicar")
    public TutorRespostaDTO explicar(@RequestBody TutorRequisicaoDTO requisicao) {
        return tutorService.explicar(requisicao);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> tratarRequisicaoInvalida(IllegalArgumentException excecao) {
        return Map.of("erro", excecao.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> tratarCorpoInvalido(HttpMessageNotReadableException excecao) {
        return Map.of("erro", "Corpo da requisição inválido.");
    }
}
