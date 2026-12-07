package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Discussao;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.time.LocalDate;
import java.util.Optional;

public interface DiscussaoRepository extends JpaRepository<Discussao, Integer> {

    List<Discussao> findByIdLivro(Integer idLivro);
    List<Discussao> findByIdUsuario(Integer idUsuario);
    Optional<Discussao> findByIdClubeAndDataReferencia(
            Integer idClube,
            LocalDate dataReferencia
    );

    void deleteByIdLivro(Integer idLivro);
    void deleteByIdUsuario(Integer idUsuario);
}