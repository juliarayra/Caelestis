
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.EstanteUsuario;
import com.caelestis.Caelestis.service.EstanteUsuarioService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/estante")
@CrossOrigin(origins = "http://localhost:5174")
public class EstanteUsuarioController {

    private final EstanteUsuarioService estanteService;

    public EstanteUsuarioController(
            EstanteUsuarioService estanteService
    ) {
        this.estanteService = estanteService;
    }

    @GetMapping
    public ResponseEntity<List<EstanteUsuario>> listar(
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        return ResponseEntity.ok(
                estanteService.listar(idUsuario)
        );
    }

    @PostMapping
    public ResponseEntity<EstanteUsuario> adicionar(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Map<String, Integer> dados
    ) {
        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        EstanteUsuario item = estanteService.adicionar(
                idUsuario,
                dados.get("idLivro")
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(item);
    }

    @PutMapping("/{idLivro}")
    public ResponseEntity<EstanteUsuario> atualizarStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Integer idLivro,
            @RequestBody Map<String, String> dados
    ) {
        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        return ResponseEntity.ok(
                estanteService.atualizarStatus(
                        idUsuario,
                        idLivro,
                        dados.get("statusLeitura")
                )
        );
    }

    @DeleteMapping("/{idLivro}")
    public ResponseEntity<Void> remover(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Integer idLivro
    ) {
        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        estanteService.remover(idUsuario, idLivro);

        return ResponseEntity.noContent().build();
    }
}
