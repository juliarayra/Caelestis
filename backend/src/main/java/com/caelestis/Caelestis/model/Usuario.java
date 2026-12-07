
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuario")
@Getter
@Setter
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Integer idUsuario;

    @Column(name = "nome")
    private String nome;

    @Column(name = "nome_usuario")
    private String nomeUsuario;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    @Column(name = "email")
    private String email;

    @Column(name = "telefone")
    private String telefone;

    @Column(name = "data_cadastro")
    private LocalDateTime dataCadastro;

    @Column(name = "id_endereco")
    private Integer idEndereco;

    @Column(name = "id_perfil")
    private Integer idPerfil;

    @Column(name = "status")
    private String status;

    @Column(name = "imagem")
    private String imagem;

    @Column(name = "genero_favorito", length = 100)
    private String generoFavorito;

    @Column(name = "biografia", columnDefinition = "TEXT")
    private String biografia;

    @Column(name = "cor_perfil", length = 20)
    private String corPerfil;
}
