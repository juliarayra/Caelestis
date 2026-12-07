package com.caelestis.Caelestis.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "clube_do_livro")
@Getter
@Setter
public class ClubeDoLivro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_clube")
    private Integer idClube;

    @Column(name = "nome")
    private String nome;

    @Column(name = "descricao")
    private String descricao;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_livro_mes")
    private Livro livroMes;

    @Column(name = "data_referencia")
    private LocalDate dataReferencia;
}