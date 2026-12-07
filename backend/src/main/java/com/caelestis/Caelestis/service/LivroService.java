
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Livro;
import com.caelestis.Caelestis.model.Estoque;
import com.caelestis.Caelestis.model.Editora;
import com.caelestis.Caelestis.repository.LivroRepository;
import com.caelestis.Caelestis.repository.EstoqueRepository;
import com.caelestis.Caelestis.repository.EditoraRepository;
import com.caelestis.Caelestis.model.Autor;
import com.caelestis.Caelestis.repository.AutorRepository;
import com.caelestis.Caelestis.model.Categoria;
import com.caelestis.Caelestis.repository.CategoriaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LivroService {

    private final LivroRepository livroRepository;
    private final EstoqueRepository estoqueRepository;
    private final EditoraRepository editoraRepository;
    private final AutorRepository autorRepository;
    private final CategoriaRepository categoriaRepository;

    public LivroService(
            LivroRepository livroRepository,
            EstoqueRepository estoqueRepository,
            EditoraRepository editoraRepository,
            AutorRepository autorRepository,
            CategoriaRepository categoriaRepository) {

        this.livroRepository = livroRepository;
        this.estoqueRepository = estoqueRepository;
        this.editoraRepository = editoraRepository;
        this.autorRepository = autorRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public List<Livro> listarTodos() {
        return livroRepository.findAll();
    }

    public List<Livro> listarPorEditora(Integer idUsuario) {
        Editora editora = buscarEditoraDoUsuario(idUsuario);
        return livroRepository.findByIdEditora(editora.getIdEditora());
    }

    public Livro buscarPorId(Integer id) {
        return livroRepository.findById(id).orElse(null);
    }

    public Livro buscarPorIdDaEditora(Integer id, Integer idUsuario) {
        Editora editora = buscarEditoraDoUsuario(idUsuario);

        return livroRepository.findById(id)
                .filter(livro -> livro.getIdEditora().equals(editora.getIdEditora()))
                .orElseThrow(() -> new RuntimeException("Livro não encontrado."));
    }

    private Categoria buscarCategoria(Integer idCategoria) {
        return categoriaRepository.findById(idCategoria)
                .orElseThrow(() -> new RuntimeException("Categoria não encontrada."));
    }

    @Transactional
    public Livro salvar(Livro livro, Integer quantidade) {
        livro.setAutor(buscarOuCriarAutor(livro.getAutor()));
        livro.setCategoria(buscarCategoria(livro.getCategoria().getIdCategoria()));

        Livro livroSalvo = livroRepository.save(livro);

        Estoque estoque = new Estoque();
        estoque.setIdLivro(livroSalvo.getIdLivro());
        estoque.setQuantidade(quantidade);

        estoqueRepository.save(estoque);
        return livroSalvo;
    }

    @Transactional
    public Livro salvarParaEditora(Livro livro, Integer quantidade, Integer idUsuario) {
        Editora editora = buscarEditoraDoUsuario(idUsuario);
        livro.setIdEditora(editora.getIdEditora());

        return salvar(livro, quantidade);
    }

    @Transactional
    public Livro atualizar(Integer id, Livro dados, Integer quantidade) {
        Livro livro = livroRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Livro não encontrado."));

        preencherDados(livro, dados);
        livro.setIdEditora(dados.getIdEditora());

        livroRepository.save(livro);
        atualizarEstoque(id, quantidade);

        return livro;
    }

    @Transactional
    public Livro atualizarParaEditora(
            Integer id, Livro dados, Integer quantidade, Integer idUsuario) {

        Editora editora = buscarEditoraDoUsuario(idUsuario);
        Livro livro = buscarPorIdDaEditora(id, idUsuario);

        preencherDados(livro, dados);
        livro.setIdEditora(editora.getIdEditora());

        livroRepository.save(livro);
        atualizarEstoque(id, quantidade);

        return livro;
    }

    @Transactional
    public void excluir(Integer id) {
        estoqueRepository.deleteByIdLivro(id);
        livroRepository.deleteById(id);
    }

    @Transactional
    public void excluirDaEditora(Integer id, Integer idUsuario) {
        buscarPorIdDaEditora(id, idUsuario);
        excluir(id);
    }

    private Editora buscarEditoraDoUsuario(Integer idUsuario) {
        return editoraRepository.findByIdUsuario(idUsuario)
                .orElseThrow(() -> new RuntimeException("Editora não encontrada."));
    }

    private void preencherDados(Livro livro, Livro dados) {
        livro.setTitulo(dados.getTitulo());
        livro.setAutor(buscarOuCriarAutor(dados.getAutor()));
        livro.setIsbn(dados.getIsbn());
        livro.setDescricao(dados.getDescricao());
        livro.setPreco(dados.getPreco());
        livro.setCategoria(buscarCategoria(dados.getCategoria().getIdCategoria()));
        if (dados.getImagem() != null && !dados.getImagem().isBlank()) {
            livro.setImagem(dados.getImagem());
        }
    }

    private void atualizarEstoque(Integer id, Integer quantidade) {
        Estoque estoque = estoqueRepository.findByIdLivro(id)
                .orElseGet(() -> {
                    Estoque novoEstoque = new Estoque();
                    novoEstoque.setIdLivro(id);
                    return novoEstoque;
                });

        estoque.setQuantidade(quantidade);
        estoqueRepository.save(estoque);
    }

    private Autor buscarOuCriarAutor(Autor autorRecebido) {
        if (autorRecebido == null ||
                autorRecebido.getNome() == null ||
                autorRecebido.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do autor é obrigatório.");
        }

        String nome = autorRecebido.getNome().trim();

        return autorRepository.findByNomeIgnoreCase(nome)
                .orElseGet(() -> {
                    Autor novoAutor = new Autor();
                    novoAutor.setNome(nome);
                    return autorRepository.save(novoAutor);
                });
    }

    public List<Livro> pesquisar(String termo) {
        if (termo == null || termo.isBlank()) {
            return List.of();
        }

        return livroRepository.pesquisar(termo.trim());
    }

}
