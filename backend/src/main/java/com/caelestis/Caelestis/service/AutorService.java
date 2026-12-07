
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Autor;
import com.caelestis.Caelestis.repository.AutorRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AutorService {

    private final AutorRepository autorRepository;

    public AutorService(AutorRepository autorRepository) {
        this.autorRepository = autorRepository;
    }

    public List<Autor> listarTodos() {
        return autorRepository.findAll();
    }

    public Autor buscarPorId(Integer id) {
        return autorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Autor não encontrado."
                ));
    }

    public Autor salvar(Autor autor) {
        if (autor.getNome() == null || autor.getNome().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O nome do autor é obrigatório."
            );
        }

        if (autorRepository.findByNomeIgnoreCase(autor.getNome()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este autor já está cadastrado."
            );
        }

        return autorRepository.save(autor);
    }

    public Autor atualizar(Integer id, Autor dados) {
        Autor autor = buscarPorId(id);

        if (dados.getNome() == null || dados.getNome().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O nome do autor é obrigatório."
            );
        }

        autorRepository.findByNomeIgnoreCase(dados.getNome())
                .filter(existente -> !existente.getIdAutor().equals(id))
                .ifPresent(existente -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Já existe outro autor com esse nome."
                    );
                });

        autor.setNome(dados.getNome());
        autor.setBiografia(dados.getBiografia());

        if (dados.getImagem() != null && !dados.getImagem().isBlank()) {
            autor.setImagem(dados.getImagem());
        }

        return autorRepository.save(autor);
    }

    public void excluir(Integer id) {
        Autor autor = buscarPorId(id);

        if (autorRepository.existeLivroVinculado(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é possível excluir este autor porque existem livros vinculados a ele."
            );
        }

        autorRepository.delete(autor);
    }

}
