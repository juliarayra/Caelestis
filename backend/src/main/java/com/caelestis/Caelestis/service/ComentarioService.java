
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Comentario;
import com.caelestis.Caelestis.repository.ComentarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.caelestis.Caelestis.dto.ComentarioResponse;

import java.util.List;

@Service
public class ComentarioService {

    private final ComentarioRepository comentarioRepository;

    public ComentarioService(ComentarioRepository comentarioRepository) {
        this.comentarioRepository = comentarioRepository;
    }

    public List<Comentario> listarTodos() {
        return comentarioRepository.findAll();
    }

    public Comentario buscarPorId(Integer id) {
        return comentarioRepository.findById(id).orElse(null);
    }

    public Comentario salvar(Comentario comentario) {
        return comentarioRepository.save(comentario);
    }

    public void excluir(Integer id, Integer idUsuario) {
        Comentario comentario = comentarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Comentário não encontrado."
                ));

        if (!idUsuario.equals(comentario.getIdUsuario())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não pode excluir este comentário."
            );
        }

        comentarioRepository.delete(comentario);
    }

    public List<ComentarioResponse> listarPorDiscussao(Integer idDiscussao) {
        return comentarioRepository.buscarComentariosComUsuario(idDiscussao);
    }

}
