
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "curtida_publicacao",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_curtida_usuario_publicacao",
                        columnNames = {"id_publicacao", "id_usuario"}
                )
        }
)
public class CurtidaPublicacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_curtida")
    private Integer idCurtida;

    @Column(name = "id_publicacao", nullable = false)
    private Integer idPublicacao;

    @Column(name = "id_usuario", nullable = false)
    private Integer idUsuario;

    @Column(name = "data_curtida")
    private LocalDateTime dataCurtida;

    public Integer getIdCurtida() {
        return idCurtida;
    }

    public void setIdCurtida(Integer idCurtida) {
        this.idCurtida = idCurtida;
    }

    public Integer getIdPublicacao() {
        return idPublicacao;
    }

    public void setIdPublicacao(Integer idPublicacao) {
        this.idPublicacao = idPublicacao;
    }

    public Integer getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(Integer idUsuario) {
        this.idUsuario = idUsuario;
    }

    public LocalDateTime getDataCurtida() {
        return dataCurtida;
    }

    public void setDataCurtida(LocalDateTime dataCurtida) {
        this.dataCurtida = dataCurtida;
    }
}
