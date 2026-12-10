
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Login;
import com.caelestis.Caelestis.model.Usuario;
import com.caelestis.Caelestis.service.JwtService;
import com.caelestis.Caelestis.service.LoginService;
import com.caelestis.Caelestis.model.Editora;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5174")
public class LoginController {

    private final LoginService loginService;
    private final JwtService jwtService;

    public LoginController(
            LoginService loginService,
            JwtService jwtService) {
        this.loginService = loginService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> autenticar(@RequestBody Map<String, String> dados) {

        String email = dados.get("email");
        String senha = dados.get("senha");

        if (email == null || senha == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensagem", "Informe e-mail e senha"));
        }

        Login login = loginService.autenticar(email, senha);

        if (login == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensagem", "Informações inválidas"));
        }

        Usuario usuario = loginService.buscarUsuario(login.getIdUsuario());

        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensagem", "Usuário não encontrado."));
        }

        Map<Integer, String> perfis = Map.of(
                1, "ADMIN",
                2, "USER",
                3, "PUBLISHER"
        );

        String perfil = perfis.getOrDefault(usuario.getIdPerfil(), "USER");

        String token = jwtService.gerarToken(
                usuario.getIdUsuario(),
                login.getEmail(),
                perfil
        );

        Map<String, Object> resposta = new HashMap<>();

        resposta.put("mensagem", "Login realizado com sucesso!");
        resposta.put("token", token);
        resposta.put("idUsuario", usuario.getIdUsuario());
        resposta.put("nome", usuario.getNome());
        resposta.put("nomeUsuario", usuario.getNomeUsuario());
        resposta.put("imagem", usuario.getImagem());
        resposta.put("email", login.getEmail());
        resposta.put("idPerfil", usuario.getIdPerfil());
        resposta.put("perfil", perfil);
        resposta.put("generoFavorito", usuario.getGeneroFavorito());
        resposta.put("biografia", usuario.getBiografia());
        resposta.put("corPerfil", usuario.getCorPerfil());

        return ResponseEntity.ok(resposta);
    }


@PostMapping("/cadastro")
public ResponseEntity<?> cadastrar(@RequestBody Map<String, String> dados) {

    try {
        Usuario usuario = new Usuario();

        usuario.setNome(dados.get("nome"));
        usuario.setNomeUsuario(dados.get("nomeUsuario"));
        usuario.setEmail(dados.get("email").trim().toLowerCase());
        usuario.setTelefone(dados.get("telefone"));

        String nascimento = dados.get("dataNascimento");

        if (nascimento != null && !nascimento.isBlank()) {
            usuario.setDataNascimento(LocalDate.parse(nascimento));
        }

        String tipoConta = dados.get("tipoConta");

        Editora editora = null;

        if ("EDITORA".equalsIgnoreCase(tipoConta)) {
            editora = new Editora();
            editora.setNome(dados.get("nomeEditora"));
            editora.setCnpj(dados.get("cnpj"));
        }

        loginService.cadastrar(
                usuario,
                dados.get("senha"),
                tipoConta,
                editora
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensagem", "Cadastro realizado com sucesso!"));

    } catch (IllegalArgumentException e) {
        return ResponseEntity.badRequest()
                .body(Map.of("mensagem", e.getMessage()));
    }
}

}
