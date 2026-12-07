
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Estoque;
import com.caelestis.Caelestis.service.EstoqueService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/estoques")
@CrossOrigin(origins = "http://localhost:5174")
public class EstoqueController {

    private final EstoqueService estoqueService;

    public EstoqueController(EstoqueService estoqueService) {
        this.estoqueService = estoqueService;
    }

    @GetMapping
    public List<Estoque> listarTodos(@AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return estoqueService.listarTodos();
        }

        if ("PUBLISHER".equals(perfil)) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return estoqueService.listarPorEditora(idUsuario);
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Acesso não permitido."
        );
    }

    @GetMapping("/{id}")
    public Estoque buscarPorId(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return estoqueService.buscarPorId(id);
        }

        if ("PUBLISHER".equals(perfil)) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            Estoque estoque = estoqueService.buscarPorId(id);

            if (estoque == null) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Estoque não encontrado."
                );
            }

            return estoqueService.buscarPorIdLivroDaEditora(
                    estoque.getIdLivro(), idUsuario
            );
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Acesso não permitido."
        );
    }

    @GetMapping("/livro/{idLivro}")
    public Estoque buscarPorIdLivro(
            @PathVariable Integer idLivro,
            @AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return estoqueService.buscarPorIdLivro(idLivro);
        }

        if ("PUBLISHER".equals(perfil)) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return estoqueService.buscarPorIdLivroDaEditora(
                    idLivro, idUsuario
            );
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Acesso não permitido."
        );
    }

    @PostMapping
    public Estoque salvar(@RequestBody Estoque estoque) {
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "O estoque deve ser gerenciado pelo cadastro ou edição do livro."
        );
    }

    @DeleteMapping("/{id}")
    public void excluir() {
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "O estoque não pode ser excluído diretamente."
        );
    }
}
