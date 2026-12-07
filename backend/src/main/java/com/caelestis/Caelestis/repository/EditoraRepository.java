package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Editora;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EditoraRepository extends JpaRepository<Editora, Integer> {

    Optional<Editora> findByIdUsuario(Integer idUsuario);

    Long countByStatus(String status);

    boolean existsByCnpj(String cnpj);

    boolean existsByCnpjAndIdEditoraNot(String cnpj, Integer idEditora);

}