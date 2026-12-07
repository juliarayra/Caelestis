
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.ComentarioPublicacao;
import com.caelestis.Caelestis.service.ComentarioPublicacaoService;
import com.caelestis.Caelestis.dto.ComentarioPublicacaoResponse;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comentarios-publicacao")
@CrossOrigin(origins = "http://localhost:5174")
public class ComentarioPublicacaoController {

    private final ComentarioPublicacaoService service;

    public ComentarioPublicacaoController(
            ComentarioPublicacaoService service) {
        this.service = service;
    }

    @GetMapping("/publicacao/{idPublicacao}")
    public List<ComentarioPublicacaoResponse> listar(
            @PathVariable Integer idPublicacao) {

        return service.listar(idPublicacao);
    }

    @PostMapping
    public ComentarioPublicacao salvar(
            @RequestBody ComentarioPublicacao comentario,
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        comentario.setIdUsuario(idUsuario);

        return service.salvar(comentario);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        service.excluir(id, idUsuario);
    }
}
