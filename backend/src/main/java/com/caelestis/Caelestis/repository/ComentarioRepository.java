package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Comentario;
import com.caelestis.Caelestis.dto.ComentarioResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ComentarioRepository extends JpaRepository<Comentario, Integer> {

    List<Comentario> findByIdDiscussao(Integer idDiscussao);

    void deleteByIdDiscussao(Integer idDiscussao);

    void deleteByIdUsuario(Integer idUsuario);

    @Query("""
    SELECT new com.caelestis.Caelestis.dto.ComentarioResponse(
        c.idComentario,
        c.conteudo,
        c.tema,
        c.dataPublicacao,
        c.idUsuario,
        u.nomeUsuario
    )
    FROM Comentario c
    LEFT JOIN Usuario u ON u.idUsuario = c.idUsuario
    WHERE c.idDiscussao = :idDiscussao
    ORDER BY c.dataPublicacao ASC
""")
    List<ComentarioResponse> buscarComentariosComUsuario(
            @Param("idDiscussao") Integer idDiscussao
    );

}