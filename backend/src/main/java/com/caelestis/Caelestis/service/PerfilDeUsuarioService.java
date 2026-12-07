package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.PerfilDeUsuario;
import com.caelestis.Caelestis.repository.PerfilDeUsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PerfilDeUsuarioService {

    private final PerfilDeUsuarioRepository perfilDeUsuarioRepository;

    public PerfilDeUsuarioService(PerfilDeUsuarioRepository perfilDeUsuarioRepository) {
        this.perfilDeUsuarioRepository = perfilDeUsuarioRepository;
    }

    public List<PerfilDeUsuario> listarTodos() {
        return perfilDeUsuarioRepository.findAll();
    }

    public PerfilDeUsuario buscarPorId(Integer id) {
        return perfilDeUsuarioRepository.findById(id).orElse(null);
    }

    public PerfilDeUsuario salvar(PerfilDeUsuario perfil) {
        return perfilDeUsuarioRepository.save(perfil);
    }

    public void excluir(Integer id) {
        perfilDeUsuarioRepository.deleteById(id);
    }
}