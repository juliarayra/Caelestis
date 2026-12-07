
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Discussao;
import com.caelestis.Caelestis.repository.DiscussaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DiscussaoService {

    private final DiscussaoRepository discussaoRepository;

    public DiscussaoService(DiscussaoRepository discussaoRepository) {
        this.discussaoRepository = discussaoRepository;
    }

    public List<Discussao> listarTodos() {
        return discussaoRepository.findAll();
    }

    public Discussao buscarPorId(Integer id) {
        return discussaoRepository.findById(id).orElse(null);
    }

    public Discussao salvar(Discussao discussao) {
        return discussaoRepository.save(discussao);
    }

    public void excluir(Integer id, Integer idUsuario) {
        Discussao discussao = discussaoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Discussão não encontrada."
                ));

        if (!idUsuario.equals(discussao.getIdUsuario())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não pode excluir esta discussão."
            );
        }

        discussaoRepository.delete(discussao);
    }
}
