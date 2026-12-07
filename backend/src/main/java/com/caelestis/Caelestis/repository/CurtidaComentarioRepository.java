
package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.CurtidaComentario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface CurtidaComentarioRepository
        extends JpaRepository<CurtidaComentario, Integer> {

    long countByIdComentario(Integer idComentario);

    boolean existsByIdComentarioAndIdUsuario(
            Integer idComentario,
            Integer idUsuario
    );

    void deleteByIdComentarioAndIdUsuario(
            Integer idComentario,
            Integer idUsuario
    );

    @Query("""
        SELECT COUNT(c)
        FROM CurtidaComentario c
        WHERE c.idComentario = :idComentario
    """)
    long contarCurtidas(@Param("idComentario") Integer idComentario);
}
