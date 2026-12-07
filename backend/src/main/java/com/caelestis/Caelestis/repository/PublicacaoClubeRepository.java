
package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.PublicacaoClube;
import com.caelestis.Caelestis.dto.PublicacaoClubeResponse;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PublicacaoClubeRepository
        extends JpaRepository<PublicacaoClube, Integer> {

    @Query("""
    SELECT new com.caelestis.Caelestis.dto.PublicacaoClubeResponse(
        p.idPublicacao, p.titulo, p.conteudo, p.tema,
        p.dataPublicacao, p.idDiscussao, p.idUsuario,
        u.nome, u.imagem
    )
    FROM PublicacaoClube p, Usuario u
    WHERE u.idUsuario = p.idUsuario
    AND p.idDiscussao = :idDiscussao
    AND p.tema = :tema
    ORDER BY p.dataPublicacao DESC
""")
    List<PublicacaoClubeResponse> listarComAutor(
            @Param("idDiscussao") Integer idDiscussao,
            @Param("tema") String tema
    );
}
