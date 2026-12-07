package com.caelestis.Caelestis.dto;

import java.time.LocalDateTime;

public record ComentarioResponse(
        Integer idComentario,
        String conteudo,
        String tema,
        LocalDateTime dataPublicacao,
        Integer idUsuario,
        String nomeUsuario
) {}