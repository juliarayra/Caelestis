
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.ComentarioPublicacao;
import com.caelestis.Caelestis.repository.ComentarioPublicacaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.caelestis.Caelestis.dto.ComentarioPublicacaoResponse;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ComentarioPublicacaoService {

    private final ComentarioPublicacaoRepository repository;

    public ComentarioPublicacaoService(
            ComentarioPublicacaoRepository repository) {
        this.repository = repository;
    }

    public List<ComentarioPublicacaoResponse> listar(Integer idPublicacao) {
        return repository.listarComAutor(idPublicacao);
    }

    public ComentarioPublicacao salvar(ComentarioPublicacao comentario) {
        if (comentario.getConteudo() == null
                || comentario.getConteudo().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "O comentário não pode estar vazio."
            );
        }

        if (comentario.getIdComentarioPai() != null) {
            ComentarioPublicacao pai = repository
                    .findById(comentario.getIdComentarioPai())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Comentário original não encontrado."
                    ));

            if (!pai.getIdPublicacao().equals(comentario.getIdPublicacao())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "A resposta precisa pertencer à mesma publicação."
                );
            }
        }

        comentario.setDataPublicacao(LocalDateTime.now());
        return repository.save(comentario);
    }

    public void excluir(Integer id, Integer idUsuario) {
        ComentarioPublicacao comentario = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Comentário não encontrado."
                ));

        if (!idUsuario.equals(comentario.getIdUsuario())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Você não pode excluir este comentário."
            );
        }

        repository.delete(comentario);
    }
}
