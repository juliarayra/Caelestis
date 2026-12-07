package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Login;
import com.caelestis.Caelestis.repository.LoginRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.caelestis.Caelestis.model.Usuario;
import com.caelestis.Caelestis.repository.UsuarioRepository;
import com.caelestis.Caelestis.model.Editora;
import com.caelestis.Caelestis.repository.EditoraRepository;


@Service
public class LoginService {

    private final LoginRepository loginRepository;
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;
    private final EditoraRepository editoraRepository;

    public LoginService(
            LoginRepository loginRepository,
            PasswordEncoder passwordEncoder,
            UsuarioRepository usuarioRepository,
            EditoraRepository editoraRepository) {

        this.loginRepository = loginRepository;
        this.passwordEncoder = passwordEncoder;
        this.usuarioRepository = usuarioRepository;
        this.editoraRepository = editoraRepository;
    }

    public List<Login> listarTodos() {
        return loginRepository.findAll();
    }

    public Login buscarPorId(Integer id) {
        return loginRepository.findById(id).orElse(null);
    }

    public Login salvar(Login login) {
        return loginRepository.save(login);
    }

    public void excluir(Integer id) {
        loginRepository.deleteById(id);
    }

    @Transactional
    public Editora cadastrar(
            Usuario usuario,
            String senha,
            String tipoConta,
            Editora editora) {

        if (usuario.getEmail() == null || usuario.getEmail().isBlank()) {
            throw new IllegalArgumentException("Informe o e-mail.");
        }

        if (senha == null || senha.length() < 8) {
            throw new IllegalArgumentException("A senha deve ter pelo menos 8 caracteres.");
        }

        if (loginRepository.existsByEmail(usuario.getEmail())) {
            throw new IllegalArgumentException("Este e-mail já está cadastrado.");
        }

        usuario.setIdUsuario(null);
        usuario.setStatus("ATIVO");
        usuario.setDataCadastro(java.time.LocalDateTime.now());

        if ("CLIENTE".equalsIgnoreCase(tipoConta)) {
            usuario.setIdPerfil(2);

        } else if ("EDITORA".equalsIgnoreCase(tipoConta)) {

            if (editora == null
                    || editora.getNome() == null
                    || editora.getNome().isBlank()
                    || editora.getCnpj() == null
                    || editora.getCnpj().isBlank()) {
                throw new IllegalArgumentException("Informe o nome e o CNPJ da editora.");
            }

            if (editoraRepository.existsByCnpj(editora.getCnpj())) {
                throw new IllegalArgumentException("Este CNPJ já está cadastrado.");
            }

            usuario.setIdPerfil(3);

        } else {
            throw new IllegalArgumentException("Tipo de cadastro inválido.");
        }

        Usuario usuarioSalvo = usuarioRepository.save(usuario);

        Login login = new Login();
        login.setEmail(usuarioSalvo.getEmail());
        login.setSenha(passwordEncoder.encode(senha));
        login.setIdUsuario(usuarioSalvo.getIdUsuario());
        login.setDataCriacao(java.time.LocalDateTime.now());
        login.setStatus("ATIVO");

        loginRepository.save(login);

        if ("EDITORA".equalsIgnoreCase(tipoConta)) {
            editora.setIdEditora(null);
            editora.setIdUsuario(usuarioSalvo.getIdUsuario());
            editora.setEmail(usuarioSalvo.getEmail());
            editora.setTelefone(usuarioSalvo.getTelefone());
            editora.setStatus("ATIVO");
            editora.setDataCadastro(java.time.LocalDateTime.now());

            return editoraRepository.save(editora);
        }

        return null;
    }

    public Login autenticar(String email, String senha) {

        Login login = loginRepository.findByEmail(email)
                .orElse(null);

        if (login == null) {
            return null;
        }

        if (!"ATIVO".equalsIgnoreCase(login.getStatus())) {
            return null;
        }

        if (!passwordEncoder.matches(senha, login.getSenha())) {
            return null;
        }

        return login;
    }

    public Usuario buscarUsuario(Integer idUsuario) {
        return usuarioRepository.findById(idUsuario).orElse(null);
    }

}