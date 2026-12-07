package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.model.Pedido;
import com.caelestis.Caelestis.service.PedidoService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "http://localhost:5174")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @GetMapping
    public List<Pedido> listarTodos(@AuthenticationPrincipal Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return pedidoService.listarTodos();
        }

        if (!"USER".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para visualizar pedidos."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        return pedidoService.listarPorUsuario(idUsuario);
    }

    @GetMapping("/{id}")
    public Pedido buscarPorId(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return pedidoService.buscarPorId(id);
        }

        if (!"USER".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para visualizar este pedido."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        return pedidoService.buscarPorIdUsuario(id, idUsuario);
    }

    @PostMapping
    public Pedido salvar(
            @RequestBody Pedido pedido,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String perfil = jwt.getClaimAsString("perfil");

        if (!"USER".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas clientes podem criar pedidos."
            );
        }

        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        pedido.setIdUsuario(idUsuario);

        return pedidoService.salvar(pedido);
    }

    @PatchMapping("/{id}/status")
    public Pedido atualizarStatus(
            @PathVariable Integer id,
            @RequestParam String status,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String perfil = jwt.getClaimAsString("perfil");

        if ("ADMIN".equals(perfil)) {
            return pedidoService.atualizarStatus(id, status);
        }

        if ("USER".equals(perfil) && "APROVADO".equalsIgnoreCase(status)) {
            Integer idUsuario = Integer.parseInt(jwt.getSubject());

            return pedidoService.confirmarPagamentoUsuario(id, idUsuario);
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Você não tem permissão para alterar este pedido."
        );
    }

    @PatchMapping("/{id}/cancelar")
    public Pedido cancelarPedido(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer idUsuario = Integer.parseInt(jwt.getSubject());

        if (!"USER".equals(jwt.getClaimAsString("perfil"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você não tem permissão para cancelar pedidos."
            );
        }

        return pedidoService.cancelarPedidoUsuario(id, idUsuario);
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String perfil = jwt.getClaimAsString("perfil");

        if (!"ADMIN".equals(perfil)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Apenas administradores podem excluir pedidos."
            );
        }

        pedidoService.excluir(id);
    }
}