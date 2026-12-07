
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Editora;
import com.caelestis.Caelestis.repository.EditoraRepository;
import com.caelestis.Caelestis.model.Usuario;
import com.caelestis.Caelestis.repository.UsuarioRepository;
import com.caelestis.Caelestis.repository.LoginRepository;
import com.caelestis.Caelestis.repository.LivroRepository;
import com.caelestis.Caelestis.repository.EstoqueRepository;
import com.caelestis.Caelestis.repository.DiscussaoRepository;
import com.caelestis.Caelestis.repository.ComentarioRepository;
import com.caelestis.Caelestis.repository.PedidoRepository;
import com.caelestis.Caelestis.repository.LivroPedidoRepository;
import com.caelestis.Caelestis.repository.EnderecoRepository;


import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class EditoraService {

    private final EditoraRepository editoraRepository;
    private final UsuarioRepository usuarioRepository;
    private final LoginRepository loginRepository;
    private final LivroRepository livroRepository;
    private final EstoqueRepository estoqueRepository;
    private final DiscussaoRepository discussaoRepository;
    private final ComentarioRepository comentarioRepository;
    private final PedidoRepository pedidoRepository;
    private final LivroPedidoRepository livroPedidoRepository;
    private final EnderecoRepository enderecoRepository;

    public EditoraService(
            EditoraRepository editoraRepository,
            UsuarioRepository usuarioRepository,
            LoginRepository loginRepository,
            LivroRepository livroRepository,
            EstoqueRepository estoqueRepository,
            DiscussaoRepository discussaoRepository,
            ComentarioRepository comentarioRepository,
            PedidoRepository pedidoRepository,
            LivroPedidoRepository livroPedidoRepository,
            EnderecoRepository enderecoRepository) {

        this.editoraRepository = editoraRepository;
        this.usuarioRepository = usuarioRepository;
        this.loginRepository = loginRepository;
        this.livroRepository = livroRepository;
        this.estoqueRepository = estoqueRepository;
        this.discussaoRepository = discussaoRepository;
        this.comentarioRepository = comentarioRepository;
        this.pedidoRepository = pedidoRepository;
        this.livroPedidoRepository = livroPedidoRepository;
        this.enderecoRepository = enderecoRepository;
    }

    public List<Editora> listarTodos() {
        return editoraRepository.findAll();
    }

    public Editora buscarPorId(Integer id) {
        return editoraRepository.findById(id).orElse(null);
    }

    public Editora buscarPorUsuario(Integer idUsuario) {
        return editoraRepository.findByIdUsuario(idUsuario)
                .orElseThrow(() ->
                        new RuntimeException("Editora não encontrada.")
                );
    }


    @Transactional
    public Editora salvar(Editora editora) {

        if (editora.getCnpj() != null && !editora.getCnpj().isBlank()) {

            boolean cnpjDuplicado = editora.getIdEditora() == null
                    ? editoraRepository.existsByCnpj(editora.getCnpj())
                    : editoraRepository.existsByCnpjAndIdEditoraNot(
                    editora.getCnpj(),
                    editora.getIdEditora()
            );

            if (cnpjDuplicado) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Este CNPJ já está cadastrado."
                );
            }
        }

        if (editora.getIdUsuario() != null) {
            Usuario usuario = usuarioRepository.findById(editora.getIdUsuario())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Usuário vinculado à editora não encontrado."
                    ));

            usuario.setNome(editora.getNome());
            usuario.setEmail(editora.getEmail());
            usuario.setTelefone(editora.getTelefone());

            usuarioRepository.save(usuario);
        }

        return editoraRepository.save(editora);
    }


    @Transactional
    public void excluir(Integer id) {

        Editora editora = editoraRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Editora não encontrada."
                ));

        if (livroPedidoRepository.existePedidoParaEditora(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é possível excluir esta editora: existem livros vinculados a pedidos."
            );
        }

        Integer idUsuario = editora.getIdUsuario();

        Integer idEndereco = null;

        if (idUsuario != null) {
            Usuario usuario = usuarioRepository.findById(idUsuario)
                    .orElse(null);

            if (usuario != null) {
                idEndereco = usuario.getIdEndereco();
            }
        }

        var livros = livroRepository.findByIdEditora(id);

        for (var livro : livros) {
            var discussoes = discussaoRepository.findByIdLivro(
                    livro.getIdLivro()
            );

            for (var discussao : discussoes) {
                comentarioRepository.deleteByIdDiscussao(
                        discussao.getIdDiscussao()
                );

                discussaoRepository.delete(discussao);
            }
        }

        if (idUsuario != null) {

            comentarioRepository.deleteByIdUsuario(idUsuario);

            var discussoesUsuario = discussaoRepository.findByIdUsuario(idUsuario);

            for (var discussao : discussoesUsuario) {
                comentarioRepository.deleteByIdDiscussao(
                        discussao.getIdDiscussao()
                );
            }

            discussaoRepository.deleteByIdUsuario(idUsuario);

            var pedidos = pedidoRepository.findByIdUsuario(idUsuario);

            for (var pedido : pedidos) {
                livroPedidoRepository.deleteByIdPedido(
                        pedido.getIdPedido()
                );
            }

            pedidoRepository.deleteByIdUsuario(idUsuario);
        }

        for (var livro : livros) {
            estoqueRepository.deleteByIdLivro(livro.getIdLivro());
            livroRepository.delete(livro);
        }

        if (idUsuario != null) {
            loginRepository.findByIdUsuario(idUsuario)
                    .ifPresent(loginRepository::delete);
        }

        editoraRepository.delete(editora);

        if (idUsuario != null) {

            usuarioRepository.deleteById(idUsuario);

            if (idEndereco != null &&
                    !usuarioRepository.existsByIdEndereco(idEndereco)) {
                enderecoRepository.deleteById(idEndereco);
            }
        }
    }
}
