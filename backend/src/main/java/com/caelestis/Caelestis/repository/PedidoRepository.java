package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;

public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    @Query("""
        SELECT COALESCE(SUM(p.valorTotal), 0)
        FROM Pedido p
        WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
        AND p.dataPedido BETWEEN :inicio AND :fim
    """)
    BigDecimal calcularFaturamento(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    @Query("""
        SELECT COUNT(p)
        FROM Pedido p
        WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
        AND p.dataPedido BETWEEN :inicio AND :fim
    """)
    Long contarPedidosValidos(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    @Query("""
    SELECT YEAR(p.dataPedido), MONTH(p.dataPedido),
           DAY(p.dataPedido), SUM(p.valorTotal)
    FROM Pedido p
    WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
    AND p.dataPedido BETWEEN :inicio AND :fim
    GROUP BY YEAR(p.dataPedido), MONTH(p.dataPedido), DAY(p.dataPedido)
    ORDER BY YEAR(p.dataPedido), MONTH(p.dataPedido), DAY(p.dataPedido)
""")
    List<Object[]> buscarFaturamentoPorDia(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    @Query("""
    SELECT YEAR(p.dataPedido), MONTH(p.dataPedido), SUM(p.valorTotal)
    FROM Pedido p
    WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
    AND p.dataPedido BETWEEN :inicio AND :fim
    GROUP BY YEAR(p.dataPedido), MONTH(p.dataPedido)
    ORDER BY YEAR(p.dataPedido), MONTH(p.dataPedido)
""")
    List<Object[]> buscarFaturamentoPorMes(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    @Query(value = """
        SELECT e.estado, COUNT(p.id_pedido)
        FROM pedido p
        INNER JOIN usuario u ON p.id_usuario = u.id_usuario
        INNER JOIN endereco e ON u.id_endereco = e.id_endereco
        WHERE p.status IN ('APROVADO', 'ENVIADO', 'ENTREGUE')
        AND p.data_pedido BETWEEN :inicio AND :fim
        GROUP BY e.estado
        ORDER BY COUNT(p.id_pedido) DESC
        """, nativeQuery = true)
    List<Object[]> buscarVendasPorEstado(
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    List<Pedido> findByIdUsuario(Integer idUsuario);

    void deleteByIdUsuario(Integer idUsuario);
}