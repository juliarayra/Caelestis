
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Editora;
import com.caelestis.Caelestis.service.EditoraService;
import com.caelestis.Caelestis.model.Usuario;
import com.caelestis.Caelestis.service.LoginService;
import com.caelestis.Caelestis.model.EditoraPublica;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/editoras")
@CrossOrigin(origins = "http://localhost:5174")
public class EditoraController {

    private final EditoraService editoraService;
    private final LoginService loginService;

    public EditoraController(
            EditoraService editoraService,
            LoginService loginService) {
        this.editoraService = editoraService;
        this.loginService = loginService;
    }

    @GetMapping
    public List<Editora> listarTodos(@AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return editoraService.listarTodos();
        }

        if ("PUBLISHER".equals(perfil)) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return List.of(editoraService.buscarPorUsuario(idUsuario));
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Acesso não permitido."
        );
    }

    @GetMapping("/publicas")
    public List<EditoraPublica> listarEditorasPublicas() {
        return editoraService.listarTodos()
                .stream()
                .filter(editora -> "ATIVO".equals(editora.getStatus()))
                .map(editora -> new EditoraPublica(
                        editora.getIdEditora(),
                        editora.getNome(),
                        editora.getImagem()
                ))
                .toList();
    }

    @GetMapping("/publicas/{id}")
    public EditoraPublica buscarEditoraPublica(@PathVariable Integer id) {

        Editora editora = editoraService.buscarPorId(id);

        if (editora == null || !"ATIVO".equals(editora.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Editora não encontrada."
            );
        }

        return new EditoraPublica(
                editora.getIdEditora(),
                editora.getNome(),
                editora.getImagem()
        );
    }

    @GetMapping("/minha-editora")
    public Editora buscarMinhaEditora(@AuthenticationPrincipal Jwt jwt) {

        if (!"PUBLISHER".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Acesso não permitido."
            );
        }

        Integer idUsuario = Integer.valueOf(jwt.getSubject());
        return editoraService.buscarPorUsuario(idUsuario);
    }

    @GetMapping("/{id}")
    public Editora buscarPorId(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return editoraService.buscarPorId(id);
        }

        if ("PUBLISHER".equals(perfil)) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            Editora editora = editoraService.buscarPorUsuario(idUsuario);

            if (!editora.getIdEditora().equals(id)) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Acesso não permitido."
                );
            }

            return editora;
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Acesso não permitido."
        );
    }

    @PostMapping
    public ResponseEntity<?> salvar(
            @RequestBody Map<String, String> dados,
            @AuthenticationPrincipal Jwt jwt) {

        if (!"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente o administrador pode cadastrar editoras."
            );
        }

        Usuario usuario = new Usuario();
        usuario.setNome(dados.get("nome"));
        usuario.setNomeUsuario(dados.get("email"));
        usuario.setEmail(dados.get("email"));
        usuario.setTelefone(dados.get("telefone"));

        Editora editora = new Editora();
        editora.setNome(dados.get("nome"));
        editora.setEmail(dados.get("email"));
        editora.setTelefone(dados.get("telefone"));
        editora.setCnpj(dados.get("cnpj"));
        editora.setStatus("ATIVO");
        editora.setImagem(dados.get("imagem"));

        Editora editoraSalva = loginService.cadastrar(
                usuario,
                dados.get("senha"),
                "EDITORA",
                editora
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(editoraSalva);
    }

    @PutMapping("/{id}")
    public Editora atualizar(
            @PathVariable Integer id,
            @RequestBody Editora dados,
            @AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        Editora editora;

        if ("ADMIN".equals(perfil)) {
            editora = editoraService.buscarPorId(id);

        } else if ("PUBLISHER".equals(perfil)) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());

            editora = editoraService.buscarPorUsuario(idUsuario);

            if (!editora.getIdEditora().equals(id)) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Você só pode editar os dados da sua própria editora."
                );
            }

        } else {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso não permitido."
            );
        }

        if (editora == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Editora não encontrada."
            );
        }

        editora.setNome(dados.getNome());
        editora.setEmail(dados.getEmail());
        editora.setTelefone(dados.getTelefone());
        editora.setCnpj(dados.getCnpj());
        if (dados.getImagem() != null && !dados.getImagem().isBlank()) {
            editora.setImagem(dados.getImagem());
        }

        if ("ADMIN".equals(perfil)
        && dados.getStatus() != null
        && !dados.getStatus().isBlank()) {
    editora.setStatus(dados.getStatus());
}

        return editoraService.salvar(editora);
    }


    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        if (!"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Somente o administrador pode excluir editoras."
            );
        }

        if (editoraService.buscarPorId(id) == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Editora não encontrada."
            );
        }

        editoraService.excluir(id);
    }
}
