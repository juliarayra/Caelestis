
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.service.CurtidaComentarioService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/curtidas-comentario")
@CrossOrigin(origins = "http://localhost:5174")
public class CurtidaComentarioController {

    private final CurtidaComentarioService service;

    public CurtidaComentarioController(CurtidaComentarioService service) {
        this.service = service;
    }

    @PostMapping("/{idComentario}")
    public Map<String, Object> alternarCurtida(
            @PathVariable Integer idComentario,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "É necessário estar autenticado para curtir."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        return service.alternarCurtida(idComentario, idUsuario);
    }

    @GetMapping("/{idComentario}")
    public Map<String, Object> consultarCurtidas(
            @PathVariable Integer idComentario,
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = jwt == null
                ? null
                : Integer.parseInt(jwt.getSubject());

        return service.consultarCurtidas(idComentario, idUsuario);
    }
}
