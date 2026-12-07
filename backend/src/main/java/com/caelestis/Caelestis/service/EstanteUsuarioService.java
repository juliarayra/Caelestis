
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.EstanteUsuario;
import com.caelestis.Caelestis.repository.EstanteUsuarioRepository;
import com.caelestis.Caelestis.repository.LivroRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EstanteUsuarioService {

    private final EstanteUsuarioRepository estanteRepository;
    private final LivroRepository livroRepository;

    public EstanteUsuarioService(
            EstanteUsuarioRepository estanteRepository,
            LivroRepository livroRepository
    ) {
        this.estanteRepository = estanteRepository;
        this.livroRepository = livroRepository;
    }

    public List<EstanteUsuario> listar(Integer idUsuario) {
        return estanteRepository.findByIdUsuario(idUsuario);
    }

    public EstanteUsuario adicionar(Integer idUsuario, Integer idLivro) {

        if (!livroRepository.existsById(idLivro)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Livro não encontrado."
            );
        }

        if (estanteRepository.findByIdUsuarioAndIdLivro(idUsuario, idLivro).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este livro já está na sua estante."
            );
        }

        EstanteUsuario item = new EstanteUsuario();
        item.setIdUsuario(idUsuario);
        item.setIdLivro(idLivro);
        item.setStatusLeitura("QUERO_LER");

        return estanteRepository.save(item);
    }

    public EstanteUsuario atualizarStatus(
            Integer idUsuario,
            Integer idLivro,
            String status
    ) {
        if (!List.of("QUERO_LER", "LENDO", "CONCLUIDO").contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status de leitura inválido."
            );
        }

        EstanteUsuario item = estanteRepository
                .findByIdUsuarioAndIdLivro(idUsuario, idLivro)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Livro não encontrado na sua estante."
                ));

        item.setStatusLeitura(status);

        return estanteRepository.save(item);
    }

    public void remover(Integer idUsuario, Integer idLivro) {
        EstanteUsuario item = estanteRepository
                .findByIdUsuarioAndIdLivro(idUsuario, idLivro)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Livro não encontrado na sua estante."
                ));

        estanteRepository.delete(item);
    }
}
