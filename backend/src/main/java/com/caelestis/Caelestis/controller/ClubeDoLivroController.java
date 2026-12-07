package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.ClubeDoLivro;
import com.caelestis.Caelestis.service.ClubeDoLivroService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clubes")
@CrossOrigin(origins = "http://localhost:5174")
public class ClubeDoLivroController {

    private final ClubeDoLivroService clubeDoLivroService;

    public ClubeDoLivroController(ClubeDoLivroService clubeDoLivroService) {
        this.clubeDoLivroService = clubeDoLivroService;
    }

    @GetMapping
    public List<ClubeDoLivro> listarTodos() {
        return clubeDoLivroService.listarTodos();
    }

    @GetMapping("/livro-do-mes")
    public ClubeDoLivro obterLivroDoMes() {
        return clubeDoLivroService.obterLivroDoMes();
    }

    @GetMapping("/{id}")
    public ClubeDoLivro buscarPorId(@PathVariable Integer id) {
        return clubeDoLivroService.buscarPorId(id);
    }

    @PostMapping
    public ClubeDoLivro salvar(@RequestBody ClubeDoLivro clube) {
        return clubeDoLivroService.salvar(clube);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Integer id) {
        clubeDoLivroService.excluir(id);
    }
}