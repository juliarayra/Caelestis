package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.LivroPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LivroPedidoRepository extends JpaRepository<LivroPedido, Integer> {

    @Query(value = """
        SELECT lp.id_livro, SUM(lp.quantidade)
        FROM livro_pedido lp
        INNER JOIN pedido p ON lp.id_pedido = p.id_pedido
        WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
        AND p.data_pedido BETWEEN :inicio AND :fim
        GROUP BY lp.id_livro
        ORDER BY SUM(lp.quantidade) DESC
        """, nativeQuery = true)
    List<Object[]> buscarLivrosMaisVendidos(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );


    @Query(value = """
    SELECT lp.id_livro, SUM(lp.quantidade) AS total_vendido
    FROM livro_pedido lp
    INNER JOIN pedido p ON lp.id_pedido = p.id_pedido
    WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
    GROUP BY lp.id_livro
    ORDER BY total_vendido DESC, lp.id_livro ASC
    """, nativeQuery = true)
    List<Object[]> buscarRankingLivrosMaisVendidos();


    @Query(value = """
        SELECT c.nome, SUM(lp.quantidade)
        FROM livro_pedido lp
        INNER JOIN livro l ON lp.id_livro = l.id_livro
        INNER JOIN categoria c ON l.id_categoria = c.id_categoria
        INNER JOIN pedido p ON lp.id_pedido = p.id_pedido
        WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
        AND p.data_pedido BETWEEN :inicio AND :fim
        GROUP BY c.nome
        ORDER BY SUM(lp.quantidade) DESC
        """, nativeQuery = true)
    List<Object[]> buscarVendasPorCategoria(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    @Query(value = """
    SELECT EXISTS (
        SELECT 1
        FROM livro_pedido lp
        INNER JOIN livro l ON lp.id_livro = l.id_livro
        WHERE l.id_editora = :idEditora
    )
    """, nativeQuery = true)
    boolean existePedidoParaEditora(@Param("idEditora") Integer idEditora);

    List<LivroPedido> findByIdPedido(Integer idPedido);

    void deleteByIdPedido(Integer idPedido);
}