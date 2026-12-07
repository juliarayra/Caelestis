
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Estoque;
import com.caelestis.Caelestis.model.Editora;
import com.caelestis.Caelestis.repository.EstoqueRepository;
import com.caelestis.Caelestis.repository.EditoraRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EstoqueService {

    private final EstoqueRepository estoqueRepository;
    private final EditoraRepository editoraRepository;

    public EstoqueService(
            EstoqueRepository estoqueRepository,
            EditoraRepository editoraRepository) {
        this.estoqueRepository = estoqueRepository;
        this.editoraRepository = editoraRepository;
    }

    public List<Estoque> listarTodos() {
        return estoqueRepository.findAll();
    }

    public List<Estoque> listarPorEditora(Integer idUsuario) {
        Editora editora = buscarEditora(idUsuario);
        return estoqueRepository.findByIdEditora(editora.getIdEditora());
    }

    public Estoque buscarPorId(Integer id) {
        return estoqueRepository.findById(id).orElse(null);
    }

    public Estoque buscarPorIdLivro(Integer idLivro) {
        return estoqueRepository.findByIdLivro(idLivro).orElse(null);
    }

    public Estoque buscarPorIdLivroDaEditora(Integer idLivro, Integer idUsuario) {
        Editora editora = buscarEditora(idUsuario);

        return estoqueRepository.findByIdLivroAndIdEditora(
                idLivro, editora.getIdEditora()
        ).orElseThrow(() ->
                new RuntimeException("Estoque não encontrado.")
        );
    }

    public Estoque salvar(Estoque estoque) {
        return estoqueRepository.save(estoque);
    }

    public void excluir(Integer id) {
        estoqueRepository.deleteById(id);
    }

    private Editora buscarEditora(Integer idUsuario) {
        return editoraRepository.findByIdUsuario(idUsuario)
                .orElseThrow(() ->
                        new RuntimeException("Editora não encontrada.")
                );
    }
}
