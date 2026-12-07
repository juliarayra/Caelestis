
package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.CurtidaPublicacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CurtidaPublicacaoRepository
        extends JpaRepository<CurtidaPublicacao, Integer> {

    Optional<CurtidaPublicacao> findByIdPublicacaoAndIdUsuario(
            Integer idPublicacao,
            Integer idUsuario
    );

    long countByIdPublicacao(Integer idPublicacao);

    void deleteByIdPublicacao(Integer idPublicacao);
}
