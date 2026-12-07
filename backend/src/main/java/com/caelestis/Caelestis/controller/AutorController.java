package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Autor;
import com.caelestis.Caelestis.service.AutorService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/autores")
@CrossOrigin(origins = "http://localhost:5174")
public class AutorController {

    private final AutorService autorService;

    public AutorController(AutorService autorService) {
        this.autorService = autorService;
    }

    @GetMapping
    public List<Autor> listarTodos() {
        return autorService.listarTodos();
    }

    @GetMapping("/{id}")
    public Autor buscarPorId(@PathVariable Integer id) {
        return autorService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Autor cadastrar(
            @RequestBody Autor autor,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null ||
                !"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente administradores podem cadastrar autores."
            );
        }

        return autorService.salvar(autor);
    }

    @PutMapping("/{id}")
    public Autor atualizar(
            @PathVariable Integer id,
            @RequestBody Autor autor,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null ||
                !"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente administradores podem editar autores."
            );
        }

        return autorService.atualizar(id, autor);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null ||
                !"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente administradores podem excluir autores."
            );
        }

        autorService.excluir(id);
    }

}