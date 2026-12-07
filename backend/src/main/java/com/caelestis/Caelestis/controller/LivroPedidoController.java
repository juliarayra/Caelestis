package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.LivroPedido;
import com.caelestis.Caelestis.service.LivroPedidoService;
import org.springframework.web.bind.annotation.*;
import com.caelestis.Caelestis.service.PedidoService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/livros-pedidos")
@CrossOrigin(origins = "http://localhost:5174")
public class LivroPedidoController {

    private final LivroPedidoService livroPedidoService;
    private final PedidoService pedidoService;

    public LivroPedidoController(
            LivroPedidoService livroPedidoService,
            PedidoService pedidoService
    ) {
        this.livroPedidoService = livroPedidoService;
        this.pedidoService = pedidoService;
    }

    @GetMapping
    public List<LivroPedido> listarTodos(
            @AuthenticationPrincipal Jwt jwt
    ) {
        String perfil = jwt.getClaimAsString("perfil");

        if (!"ADMIN".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas administradores podem visualizar todos os itens."
            );
        }

        return livroPedidoService.listarTodos();
    }

    @GetMapping("/pedido/{idPedido}")
    public List<LivroPedido> listarPorPedido(
            @PathVariable Integer idPedido,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return livroPedidoService.listarPorPedido(idPedido);
        }

        if (!"USER".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para visualizar este pedido."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        pedidoService.buscarPorIdUsuario(idPedido, idUsuario);

        return livroPedidoService.listarPorPedido(idPedido);
    }

    @PostMapping("/pedido/{idPedido}/sincronizar")
    public void sincronizarPedido(
            @PathVariable Integer idPedido,
            @RequestBody List<LivroPedido> itens,
            @AuthenticationPrincipal Jwt jwt
    ) {
        if (!"USER".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas clientes podem atualizar seus pedidos."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        pedidoService.buscarPorIdUsuario(idPedido, idUsuario);

        livroPedidoService.sincronizarPedido(idPedido, itens);
    }

    @GetMapping("/{id}")
    public LivroPedido buscarPorId(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        LivroPedido item = livroPedidoService.buscarPorId(id);

        if (item == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Item não encontrado."
            );
        }

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return item;
        }

        if (!"USER".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para visualizar este item."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        pedidoService.buscarPorIdUsuario(item.getIdPedido(), idUsuario);

        return item;
    }

    @PostMapping
    public LivroPedido salvar(
            @RequestBody LivroPedido livroPedido,
            @AuthenticationPrincipal Jwt jwt
    ) {
        if (!"USER".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas clientes podem adicionar livros aos pedidos."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        var pedido = pedidoService.buscarPorIdUsuario(
                livroPedido.getIdPedido(),
                idUsuario
        );

        if (!"PENDENTE".equals(pedido.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Só é possível adicionar livros a pedidos pendentes."
            );
        }

        return livroPedidoService.salvar(livroPedido);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        if (!"ADMIN".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas administradores podem excluir itens."
            );
        }

        livroPedidoService.excluir(id);
    }
}