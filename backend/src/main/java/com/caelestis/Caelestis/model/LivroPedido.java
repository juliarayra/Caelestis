
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "livro_pedido")
@Getter
@Setter
public class LivroPedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_livro_pedido")
    private Integer idLivroPedido;

    @Column(name = "id_pedido")
    private Integer idPedido;

    @Column(name = "id_livro")
    private Integer idLivro;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(
            name = "id_livro",
            referencedColumnName = "id_livro",
            insertable = false,
            updatable = false
    )
    private Livro livro;

    @Column(name = "quantidade")
    private Integer quantidade;

    @Column(name = "preco_unitario")
    private BigDecimal precoUnitario;
}
