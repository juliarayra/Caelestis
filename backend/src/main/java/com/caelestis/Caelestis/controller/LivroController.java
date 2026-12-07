
package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Livro;
import com.caelestis.Caelestis.service.LivroService;
import com.caelestis.Caelestis.service.LivroPedidoService;
import com.caelestis.Caelestis.model.Autor;
import com.caelestis.Caelestis.model.Categoria;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/livros")
@CrossOrigin(origins = "http://localhost:5174")
public class LivroController {

    private final LivroService livroService;
    private final LivroPedidoService livroPedidoService;

    public LivroController(
            LivroService livroService,
            LivroPedidoService livroPedidoService
    ) {
        this.livroService = livroService;
        this.livroPedidoService = livroPedidoService;
    }

    @GetMapping
    public List<Livro> listarTodos(
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null ||
                "USER".equals(jwt.getClaimAsString("perfil"))) {
            return livroService.listarTodos();
        }

        if ("ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            return livroService.listarTodos();
        }

        if ("PUBLISHER".equals(jwt.getClaimAsString("perfil"))) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return livroService.listarPorEditora(idUsuario);
        }

        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN,
                "Acesso não permitido."
        );
    }

    @GetMapping("/{id}")
    public Livro buscarPorId(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        if (jwt == null ||
                "USER".equals(jwt.getClaimAsString("perfil"))) {
            return livroService.buscarPorId(id);
        }

        if ("ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            return livroService.buscarPorId(id);
        }

        if ("PUBLISHER".equals(jwt.getClaimAsString("perfil"))) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return livroService.buscarPorIdDaEditora(id, idUsuario);
        }

        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN,
                "Acesso não permitido."
        );
    }

    @PostMapping
    public Livro salvar(
            @RequestBody Map<String, Object> dados,
            @AuthenticationPrincipal Jwt jwt) {

        Livro livro = montarLivro(dados);
        Integer quantidade = Integer.valueOf(dados.get("quantidade").toString());

        if ("ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            livro.setIdEditora(Integer.valueOf(dados.get("idEditora").toString()));
            return livroService.salvar(livro, quantidade);
        }

        if ("PUBLISHER".equals(jwt.getClaimAsString("perfil"))) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return livroService.salvarParaEditora(livro, quantidade, idUsuario);
        }

        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN,
                "Acesso não permitido."
        );
    }

    @PutMapping("/{id}")
    public Livro atualizar(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> dados,
            @AuthenticationPrincipal Jwt jwt) {

        Livro livro = montarLivro(dados);
        Integer quantidade = Integer.valueOf(dados.get("quantidade").toString());

        if ("ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            livro.setIdEditora(Integer.valueOf(dados.get("idEditora").toString()));
            return livroService.atualizar(id, livro, quantidade);
        }

        if ("PUBLISHER".equals(jwt.getClaimAsString("perfil"))) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            return livroService.atualizarParaEditora(
                    id, livro, quantidade, idUsuario
            );
        }

        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN,
                "Acesso não permitido."
        );
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        if ("ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            livroService.excluir(id);
            return;
        }

        if ("PUBLISHER".equals(jwt.getClaimAsString("perfil"))) {
            Integer idUsuario = Integer.valueOf(jwt.getSubject());
            livroService.excluirDaEditora(id, idUsuario);
            return;
        }

        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN,
                "Acesso não permitido."
        );
    }

    private Livro montarLivro(Map<String, Object> dados) {
        Livro livro = new Livro();

        livro.setTitulo((String) dados.get("titulo"));
        Autor autor = new Autor();
        autor.setNome((String) dados.get("autor"));
        livro.setAutor(autor);
        livro.setIsbn((String) dados.get("isbn"));
        livro.setDescricao((String) dados.get("descricao"));
        livro.setImagem((String) dados.get("imagem"));
        livro.setPreco(new BigDecimal(dados.get("preco").toString()));
        Categoria categoria = new Categoria();
        categoria.setIdCategoria(Integer.valueOf(dados.get("idCategoria").toString()));
        livro.setCategoria(categoria);

        return livro;
    }


    @GetMapping("/mais-vendidos")
    public List<Map<String, Object>> listarMaisVendidos() {
        return livroPedidoService.buscarRankingLivrosMaisVendidos();
    }


    @GetMapping("/pesquisar")
    public List<Livro> pesquisar(@RequestParam String termo) {
        return livroService.pesquisar(termo);
    }

}
