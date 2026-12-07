package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Usuario;
import com.caelestis.Caelestis.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.caelestis.Caelestis.repository.EnderecoRepository;
import com.caelestis.Caelestis.model.Endereco;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final EnderecoRepository enderecoRepository;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            EnderecoRepository enderecoRepository) {
        this.usuarioRepository = usuarioRepository;
        this.enderecoRepository = enderecoRepository;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario buscarPorId(Integer id) {
        return usuarioRepository.findById(id).orElse(null);
    }

    public Usuario salvar(Usuario usuario) {

        if (usuario.getStatus() == null || usuario.getStatus().isBlank()) {
            usuario.setStatus("ATIVO");
        }

        return usuarioRepository.save(usuario);
    }

    public Usuario atualizarImagem(Integer idUsuario, String caminho) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado."
                ));

        usuario.setImagem(caminho);

        return usuarioRepository.save(usuario);
    }

    public Usuario atualizarPerfil(
            Integer idUsuario,
            String nome,
            String nomeUsuario,
            String generoFavorito,
            String biografia,
            String corPerfil
    ) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado."
                ));

        if (nome != null && !nome.isBlank()) {
            usuario.setNome(nome.trim());
        }

        if (nomeUsuario != null && !nomeUsuario.isBlank()) {
            String nomeUsuarioLimpo = nomeUsuario.trim();

            if (usuarioRepository.existsByNomeUsuarioIgnoreCaseAndIdUsuarioNot(
                    nomeUsuarioLimpo, idUsuario)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Esse nome de usuário já está em uso."
                );
            }

            usuario.setNomeUsuario(nomeUsuarioLimpo);
        }

        if (generoFavorito != null) {
            usuario.setGeneroFavorito(generoFavorito);
        }

        usuario.setBiografia(biografia);
        usuario.setCorPerfil(corPerfil);
        return usuarioRepository.save(usuario);
    }

    public Endereco buscarEndereco(Integer idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado."
                ));

        if (usuario.getIdEndereco() == null) {
            return null;
        }

        return enderecoRepository.findById(usuario.getIdEndereco())
                .orElse(null);
    }

    public Endereco salvarEndereco(Integer idUsuario, Endereco dados) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado."
                ));

        Endereco endereco;

        if (usuario.getIdEndereco() == null) {
            endereco = new Endereco();
            endereco.setStatus("ATIVO");
        } else {
            endereco = enderecoRepository.findById(usuario.getIdEndereco())
                    .orElseGet(Endereco::new);

            if (endereco.getStatus() == null) {
                endereco.setStatus("ATIVO");
            }
        }

        endereco.setTipoEndereco(dados.getTipoEndereco());
        endereco.setRua(dados.getRua());
        endereco.setNumero(dados.getNumero());
        endereco.setComplemento(dados.getComplemento());
        endereco.setCidade(dados.getCidade());
        endereco.setEstado(dados.getEstado());
        endereco.setCep(dados.getCep());
        endereco.setPontoReferencia(dados.getPontoReferencia());

        Endereco enderecoSalvo = enderecoRepository.save(endereco);

        usuario.setIdEndereco(enderecoSalvo.getIdEndereco());
        usuarioRepository.save(usuario);

        return enderecoSalvo;
    }

    public void excluir(Integer id) {
        usuarioRepository.deleteById(id);
    }
}