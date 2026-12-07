
package com.caelestis.Caelestis.dto;

import java.time.LocalDateTime;

public record PublicacaoClubeResponse(
        Integer idPublicacao,
        String titulo,
        String conteudo,
        String tema,
        LocalDateTime dataPublicacao,
        Integer idDiscussao,
        Integer idUsuario,
        String nomeUsuario,
        String imagemUsuario
) {}
