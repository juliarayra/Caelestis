
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;

@Entity
@Table(
        name = "curtida_comentario",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_curtida_comentario_usuario",
                        columnNames = {"id_comentario", "id_usuario"}
                )
        }
)
public class CurtidaComentario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_curtida")
    private Integer idCurtida;

    @Column(name = "id_comentario", nullable = false)
    private Integer idComentario;

    @Column(name = "id_usuario", nullable = false)
    private Integer idUsuario;

    public Integer getIdCurtida() {
        return idCurtida;
    }

    public void setIdCurtida(Integer idCurtida) {
        this.idCurtida = idCurtida;
    }

    public Integer getIdComentario() {
        return idComentario;
    }

    public void setIdComentario(Integer idComentario) {
        this.idComentario = idComentario;
    }

    public Integer getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(Integer idUsuario) {
        this.idUsuario = idUsuario;
    }
}
