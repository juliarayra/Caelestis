package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Usuario;
import com.caelestis.Caelestis.service.UsuarioService;
import com.caelestis.Caelestis.model.Endereco;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5174")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<Usuario> listarTodos() {
        return usuarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public Usuario buscarPorId(@PathVariable Integer id) {
        return usuarioService.buscarPorId(id);
    }

    @PostMapping
    public Usuario salvar(@RequestBody Usuario usuario) {
        return usuarioService.salvar(usuario);
    }

    @PutMapping("/perfil")
    public ResponseEntity<Usuario> atualizarPerfil(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Map<String, String> dados
    ) {
        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        Usuario usuario = usuarioService.atualizarPerfil(
                idUsuario,
                dados.get("nome"),
                dados.get("nomeUsuario"),
                dados.get("generoFavorito"),
                dados.get("biografia"),
                dados.get("corPerfil")
        );

        return ResponseEntity.ok(usuario);
    }

    @GetMapping("/endereco")
    public ResponseEntity<Endereco> buscarEndereco(
            @AuthenticationPrincipal Jwt jwt) {

        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        Endereco endereco = usuarioService.buscarEndereco(idUsuario);

        return ResponseEntity.ok(endereco);
    }

    @PutMapping("/endereco")
    public ResponseEntity<Endereco> salvarEndereco(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Endereco dados) {

        Integer idUsuario = Integer.valueOf(jwt.getSubject());

        Endereco endereco = usuarioService.salvarEndereco(
                idUsuario,
                dados
        );

        return ResponseEntity.ok(endereco);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Integer id) {
        usuarioService.excluir(id);
    }
}