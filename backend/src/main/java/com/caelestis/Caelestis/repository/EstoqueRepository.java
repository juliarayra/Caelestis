
package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Estoque;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EstoqueRepository extends JpaRepository<Estoque, Integer> {

    void deleteByIdLivro(Integer idLivro);

    Optional<Estoque> findByIdLivro(Integer idLivro);

    @Query("SELECT e FROM Estoque e WHERE EXISTS (" +
            "SELECT l FROM Livro l WHERE l.idLivro = e.idLivro " +
            "AND l.idEditora = :idEditora)")
    List<Estoque> findByIdEditora(@Param("idEditora") Integer idEditora);

    @Query("SELECT e FROM Estoque e WHERE e.idLivro = :idLivro " +
            "AND EXISTS (SELECT l FROM Livro l WHERE l.idLivro = e.idLivro " +
            "AND l.idEditora = :idEditora)")
    Optional<Estoque> findByIdLivroAndIdEditora(
            @Param("idLivro") Integer idLivro,
            @Param("idEditora") Integer idEditora
    );

    @Query("SELECT COALESCE(SUM(e.quantidade), 0) FROM Estoque e")
    Long somarQuantidadeTotal();
}
