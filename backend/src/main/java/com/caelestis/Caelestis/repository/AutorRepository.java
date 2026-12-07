package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Autor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AutorRepository extends JpaRepository<Autor, Integer> {

    Optional<Autor> findByNomeIgnoreCase(String nome);

    @Query("SELECT COUNT(l) > 0 FROM Livro l WHERE l.autor.idAutor = :idAutor")
    boolean existeLivroVinculado(@Param("idAutor") Integer idAutor);
}