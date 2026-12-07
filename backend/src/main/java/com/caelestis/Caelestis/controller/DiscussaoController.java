
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Discussao;
import com.caelestis.Caelestis.service.DiscussaoService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/discussoes")
@CrossOrigin(origins = "http://localhost:5174")
public class DiscussaoController {

    private final DiscussaoService discussaoService;

    public DiscussaoController(DiscussaoService discussaoService) {
        this.discussaoService = discussaoService;
    }

    @GetMapping
    public List<Discussao> listarTodos() {
        return discussaoService.listarTodos();
    }

    @GetMapping("/{id}")
    public Discussao buscarPorId(@PathVariable Integer id) {
        return discussaoService.buscarPorId(id);
    }

    @PostMapping
    public Discussao salvar(
            @RequestBody Discussao discussao,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        discussao.setIdUsuario(idUsuario);

        return discussaoService.salvar(discussao);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer idUsuario = Integer.parseInt(jwt.getSubject());
        discussaoService.excluir(id, idUsuario);
    }
}
