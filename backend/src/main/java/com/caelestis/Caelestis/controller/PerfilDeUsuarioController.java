package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.PerfilDeUsuario;
import com.caelestis.Caelestis.service.PerfilDeUsuarioService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/perfis")
@CrossOrigin(origins = "http://localhost:5174")
public class PerfilDeUsuarioController {

    private final PerfilDeUsuarioService perfilDeUsuarioService;

    public PerfilDeUsuarioController(PerfilDeUsuarioService perfilDeUsuarioService) {
        this.perfilDeUsuarioService = perfilDeUsuarioService;
    }

    @GetMapping
    public List<PerfilDeUsuario> listarTodos() {
        return perfilDeUsuarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public PerfilDeUsuario buscarPorId(@PathVariable Integer id) {
        return perfilDeUsuarioService.buscarPorId(id);
    }

    @PostMapping
    public PerfilDeUsuario salvar(@RequestBody PerfilDeUsuario perfil) {
        return perfilDeUsuarioService.salvar(perfil);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Integer id) {
        perfilDeUsuarioService.excluir(id);
    }
}
