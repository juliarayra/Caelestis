
package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.ComentarioPublicacao;
import com.caelestis.Caelestis.dto.ComentarioPublicacaoResponse;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComentarioPublicacaoRepository
        extends JpaRepository<ComentarioPublicacao, Integer> {

    @Query("""
    SELECT new com.caelestis.Caelestis.dto.ComentarioPublicacaoResponse(
        c.idComentario, c.conteudo, c.dataPublicacao,
        c.idPublicacao, c.idUsuario, c.idComentarioPai,
        u.nome, u.imagem
    )
    FROM ComentarioPublicacao c, Usuario u
    WHERE u.idUsuario = c.idUsuario
    AND c.idPublicacao = :idPublicacao
    ORDER BY c.dataPublicacao ASC
""")
    List<ComentarioPublicacaoResponse> listarComAutor(
            @Param("idPublicacao") Integer idPublicacao
    );

    void deleteByIdPublicacao(Integer idPublicacao);
}
