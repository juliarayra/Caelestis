
package com.caelestis.Caelestis.dto;

import java.time.LocalDateTime;

public record ComentarioPublicacaoResponse(
        Integer idComentario,
        String conteudo,
        LocalDateTime dataPublicacao,
        Integer idPublicacao,
        Integer idUsuario,
        Integer idComentarioPai,
        String nomeUsuario,
        String imagemUsuario
) {}
