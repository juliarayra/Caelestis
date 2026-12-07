
package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "discussao")
@Getter
@Setter
public class Discussao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_discussao")
    private Integer idDiscussao;

    @Column(name = "titulo")
    private String titulo;

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "data_criacao")
    private LocalDateTime dataCriacao;

    @Column(name = "data_referencia")
    private LocalDate dataReferencia;

    @Column(name = "id_clube")
    private Integer idClube;

    @Column(name = "id_livro")
    private Integer idLivro;

    @Column(name = "id_usuario")
    private Integer idUsuario;
}
