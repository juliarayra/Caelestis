
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.service.CurtidaPublicacaoService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/curtidas-publicacao")
@CrossOrigin(origins = "http://localhost:5174")
public class CurtidaPublicacaoController {

    private final CurtidaPublicacaoService service;

    public CurtidaPublicacaoController(CurtidaPublicacaoService service) {
        this.service = service;
    }

    @PostMapping("/{idPublicacao}")
    public Map<String, Object> alternar(
            @PathVariable Integer idPublicacao,
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        boolean curtiu = service.alternarCurtida(
                idPublicacao, idUsuario
        );

        long total = service.contarCurtidas(idPublicacao);

        return Map.of(
                "curtiu", curtiu,
                "totalCurtidas", total
        );
    }

    @GetMapping("/{idPublicacao}")
    public Map<String, Object> consultar(
            @PathVariable Integer idPublicacao,
            @AuthenticationPrincipal Jwt jwt) {

        long total = service.contarCurtidas(idPublicacao);

        boolean curtiu = jwt != null &&
                service.usuarioCurtiu(
                        idPublicacao,
                        Integer.parseInt(jwt.getSubject())
                );

        return Map.of(
                "curtiu", curtiu,
                "totalCurtidas", total
        );
    }
}
