package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.service.FileStorageService;
import com.caelestis.Caelestis.service.UsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "http://localhost:5174")
public class UploadController {

    private final FileStorageService fileStorageService;
    private final UsuarioService usuarioService;

    public UploadController(
            FileStorageService fileStorageService,
            UsuarioService usuarioService) {
        this.fileStorageService = fileStorageService;
        this.usuarioService = usuarioService;
    }

    @PostMapping("/livro")
    public ResponseEntity<?> uploadLivro(
            @RequestParam("imagem") MultipartFile imagem) {

        String caminho = fileStorageService.salvarImagem(imagem, "livros");

        return ResponseEntity.ok(Map.of("imagem", caminho));
    }

    @PostMapping("/perfil")
    public ResponseEntity<?> uploadPerfil(
            @RequestParam("imagem") MultipartFile imagem,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "É necessário estar autenticado."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        String caminho = fileStorageService.salvarImagem(imagem, "perfis");

        usuarioService.atualizarImagem(idUsuario, caminho);

        return ResponseEntity.ok(Map.of("imagem", caminho));
    }

    @PostMapping("/editora")
    public ResponseEntity<?> uploadEditora(
            @RequestParam("imagem") MultipartFile imagem) {

        String caminho = fileStorageService.salvarImagem(imagem, "editoras");

        return ResponseEntity.ok(Map.of("imagem", caminho));
    }

    @PostMapping("/autor")
    public ResponseEntity<?> uploadAutor(
            @RequestParam("imagem") MultipartFile imagem,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null ||
                !"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Somente administradores podem enviar fotos de autores."
            );
        }

        String caminho = fileStorageService.salvarImagem(imagem, "autores");

        return ResponseEntity.ok(Map.of("imagem", caminho));
    }
}