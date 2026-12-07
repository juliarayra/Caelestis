
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.PublicacaoClube;
import com.caelestis.Caelestis.repository.PublicacaoClubeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.caelestis.Caelestis.dto.PublicacaoClubeResponse;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PublicacaoClubeService {

    private final PublicacaoClubeRepository repository;

    public PublicacaoClubeService(PublicacaoClubeRepository repository) {
        this.repository = repository;
    }

    public List<PublicacaoClubeResponse> listar(Integer idDiscussao, String tema) {
        return repository.listarComAutor(idDiscussao, tema);
    }

    public PublicacaoClube salvar(PublicacaoClube publicacao) {
        if (publicacao.getTitulo() == null || publicacao.getTitulo().isBlank()
                || publicacao.getConteudo() == null || publicacao.getConteudo().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Título e conteúdo são obrigatórios."
            );
        }

        publicacao.setDataPublicacao(LocalDateTime.now());
        return repository.save(publicacao);
    }

    public void excluir(Integer id, Integer idUsuario) {
        PublicacaoClube publicacao = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Publicação não encontrada."
                ));

        if (!idUsuario.equals(publicacao.getIdUsuario())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Você não pode excluir esta publicação."
            );
        }

        repository.delete(publicacao);
    }
}
