package com.example.jogo.service;

public class OpenRouterException extends RuntimeException {

    private final int statusCode;

    public OpenRouterException(String mensagem, int statusCode) {
        super(mensagem);
        this.statusCode = statusCode;
    }

    public OpenRouterException(String mensagem, int statusCode, Throwable causa) {
        super(mensagem, causa);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
