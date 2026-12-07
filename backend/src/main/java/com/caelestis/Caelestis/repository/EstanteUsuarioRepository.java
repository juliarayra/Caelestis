
package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.EstanteUsuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EstanteUsuarioRepository
        extends JpaRepository<EstanteUsuario, Integer> {

    List<EstanteUsuario> findByIdUsuario(Integer idUsuario);

    Optional<EstanteUsuario> findByIdUsuarioAndIdLivro(
            Integer idUsuario,
            Integer idLivro
    );

    void deleteByIdUsuarioAndIdLivro(
            Integer idUsuario,
            Integer idLivro
    );

    long countByIdUsuarioAndStatusLeitura(
            Integer idUsuario,
            String statusLeitura
    );
}
