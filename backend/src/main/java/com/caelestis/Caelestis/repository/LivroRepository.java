package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Livro;
import com.caelestis.Caelestis.model.Categoria;
import com.caelestis.Caelestis.model.Editora;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LivroRepository extends JpaRepository<Livro, Integer> {

    List<Livro> findByIdEditora(Integer idEditora);

    boolean existsByIdLivroAndIdEditora(Integer idLivro, Integer idEditora);

    @Query("""
    SELECT l FROM Livro l
    LEFT JOIN l.autor a
    LEFT JOIN l.categoria c
    LEFT JOIN Editora e ON e.idEditora = l.idEditora
    WHERE LOWER(l.titulo) LIKE LOWER(CONCAT('%', :termo, '%'))
       OR LOWER(a.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
       OR LOWER(e.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
       OR LOWER(c.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
""")
    List<Livro> pesquisar(@Param("termo") String termo);
}
