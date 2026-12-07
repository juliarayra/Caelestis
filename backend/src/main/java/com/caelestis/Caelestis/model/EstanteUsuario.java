
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "estante_usuario",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"id_usuario", "id_livro"}
                )
        }
)
@Getter
@Setter
public class EstanteUsuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_estante")
    private Integer idEstante;

    @Column(name = "id_usuario", nullable = false)
    private Integer idUsuario;

    @Column(name = "id_livro", nullable = false)
    private Integer idLivro;

    @Column(name = "status_leitura", nullable = false)
    private String statusLeitura;

    @Column(name = "data_adicao")
    private LocalDateTime dataAdicao;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(
            name = "id_livro",
            referencedColumnName = "id_livro",
            insertable = false,
            updatable = false
    )
    private Livro livro;

    @PrePersist
    public void prePersist() {
        if (dataAdicao == null) {
            dataAdicao = LocalDateTime.now();
        }

        if (statusLeitura == null) {
            statusLeitura = "QUERO_LER";
        }
    }
}
