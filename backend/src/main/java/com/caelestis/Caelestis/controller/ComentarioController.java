
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Comentario;
import com.caelestis.Caelestis.service.ComentarioService;
import com.caelestis.Caelestis.dto.ComentarioResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comentarios")
@CrossOrigin(origins = "http://localhost:5174")
public class ComentarioController {

    private final ComentarioService comentarioService;

    public ComentarioController(ComentarioService comentarioService) {
        this.comentarioService = comentarioService;
    }

    @GetMapping
    public List<Comentario> listarTodos() {
        return comentarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public Comentario buscarPorId(@PathVariable Integer id) {
        return comentarioService.buscarPorId(id);
    }

    @PostMapping
    public Comentario salvar(
            @RequestBody Comentario comentario,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        comentario.setIdUsuario(idUsuario);

        return comentarioService.salvar(comentario);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        comentarioService.excluir(id, idUsuario);
    }

    @GetMapping("/discussao/{idDiscussao}")
    public List<ComentarioResponse> listarPorDiscussao(@PathVariable Integer idDiscussao) {
        return comentarioService.listarPorDiscussao(idDiscussao);
    }

}
