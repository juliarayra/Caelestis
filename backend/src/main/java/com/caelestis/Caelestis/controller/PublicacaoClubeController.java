
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.PublicacaoClube;
import com.caelestis.Caelestis.service.PublicacaoClubeService;
import com.caelestis.Caelestis.dto.PublicacaoClubeResponse;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/publicacoes-clube")
@CrossOrigin(origins = "http://localhost:5174")
public class PublicacaoClubeController {

    private final PublicacaoClubeService service;

    public PublicacaoClubeController(PublicacaoClubeService service) {
        this.service = service;
    }

    @GetMapping("/discussao/{idDiscussao}")
    public List<PublicacaoClubeResponse> listar(
            @PathVariable Integer idDiscussao,
            @RequestParam String tema) {

        return service.listar(idDiscussao, tema);
    }

    @PostMapping
    public PublicacaoClube salvar(
            @RequestBody PublicacaoClube publicacao,
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        publicacao.setIdUsuario(idUsuario);

        return service.salvar(publicacao);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        service.excluir(id, idUsuario);
    }
}
