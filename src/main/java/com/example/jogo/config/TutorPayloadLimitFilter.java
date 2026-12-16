package com.example.jogo.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;

@Component
public class TutorPayloadLimitFilter extends OncePerRequestFilter {

    private final int limiteBytes;

    public TutorPayloadLimitFilter(
            @Value("${app.tutor.max-payload-bytes:16384}") int limiteBytes) {
        this.limiteBytes = Math.max(1024, limiteBytes);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String caminho = request.getRequestURI();
        return !"POST".equalsIgnoreCase(request.getMethod())
                || caminho == null
                || !caminho.startsWith("/api/tutor/");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        byte[] corpo = request.getInputStream().readNBytes(limiteBytes + 1);
        if (corpo.length > limiteBytes) {
            response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.getWriter().write("{\"erro\":\"O pedido do tutor é grande demais.\"}");
            return;
        }
        filterChain.doFilter(new CorpoEmCacheRequestWrapper(request, corpo), response);
    }

    private static final class CorpoEmCacheRequestWrapper extends HttpServletRequestWrapper {

        private final byte[] corpo;

        private CorpoEmCacheRequestWrapper(HttpServletRequest request, byte[] corpo) {
            super(request);
            this.corpo = corpo;
        }

        @Override
        public ServletInputStream getInputStream() {
            ByteArrayInputStream entrada = new ByteArrayInputStream(corpo);
            return new ServletInputStream() {
                @Override
                public int read() {
                    return entrada.read();
                }

                @Override
                public int read(byte[] b, int off, int len) {
                    return entrada.read(b, off, len);
                }

                @Override
                public boolean isFinished() {
                    return entrada.available() == 0;
                }

                @Override
                public boolean isReady() {
                    return true;
                }

                @Override
                public void setReadListener(ReadListener listener) {
                    throw new UnsupportedOperationException();
                }
            };
        }

        @Override
        public BufferedReader getReader() {
            Charset charset = StandardCharsets.UTF_8;
            String codificacao = getCharacterEncoding();
            if (codificacao != null && !codificacao.isBlank()) {
                charset = Charset.forName(codificacao);
            }
            return new BufferedReader(new InputStreamReader(
                    new ByteArrayInputStream(corpo),
                    charset));
        }
    }
}
