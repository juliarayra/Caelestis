
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "perfil_de_usuario")
@Getter
@Setter
public class PerfilDeUsuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_perfil")
    private Integer idPerfil;

    @Column(name = "nome_perfil")
    private String nomePerfil;

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "nivel_acesso")
    private Integer nivelAcesso;

    @Column(name = "status")
    private String status;
}
