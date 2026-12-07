package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.Pedido;
import com.caelestis.Caelestis.repository.PedidoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

import java.util.Set;
import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;

    public PedidoService(PedidoRepository pedidoRepository) {
        this.pedidoRepository = pedidoRepository;
    }

    public List<Pedido> listarTodos() {
        return pedidoRepository.findAll();
    }

    public List<Pedido> listarPorUsuario(Integer idUsuario) {
        return pedidoRepository.findByIdUsuario(idUsuario);
    }

    public Pedido buscarPorId(Integer id) {
        return pedidoRepository.findById(id).orElse(null);
    }

    public Pedido buscarPorIdUsuario(Integer idPedido, Integer idUsuario) {
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pedido não encontrado"
                ));

        if (!pedido.getIdUsuario().equals(idUsuario)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Pedido não encontrado"
            );
        }

        return pedido;
    }

    public Pedido salvar(Pedido pedido) {
        if (pedido.getIdPedido() == null) {
            pedido.setStatus("PENDENTE");

            if (pedido.getDataPedido() == null) {
                pedido.setDataPedido(LocalDateTime.now());
            }
        }

        return pedidoRepository.save(pedido);
    }

    public Pedido atualizarStatus(Integer id, String novoStatus) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));

        Set<String> statusPermitidos = Set.of(
                "PENDENTE", "APROVADO", "PREPARANDO",
                "ENVIADO", "ENTREGUE", "CANCELADO"
        );

        String status = novoStatus.trim().toUpperCase();

        if (!statusPermitidos.contains(status)) {
            throw new RuntimeException("Status inválido");
        }

        String atual = pedido.getStatus();

        boolean transicaoValida = switch (atual) {
            case "PENDENTE" ->
                    Set.of("APROVADO", "CANCELADO").contains(status);
            case "APROVADO" ->
                    Set.of("PREPARANDO", "CANCELADO").contains(status);
            case "PREPARANDO" ->
                    Set.of("ENVIADO", "CANCELADO").contains(status);
            case "ENVIADO" -> status.equals("ENTREGUE");
            default -> false;
        };

        if (!transicaoValida) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é permitido alterar de " + atual + " para " + status
            );
        }

        pedido.setStatus(status);

        return pedidoRepository.save(pedido);
    }

    public Pedido cancelarPedidoUsuario(Integer idPedido, Integer idUsuario) {
        Pedido pedido = buscarPorIdUsuario(idPedido, idUsuario);

        if (!"PENDENTE".equals(pedido.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Somente pedidos pendentes podem ser cancelados pelo cliente."
            );
        }

        return atualizarStatus(idPedido, "CANCELADO");
    }

    public Pedido confirmarPagamentoUsuario(Integer idPedido, Integer idUsuario) {
        Pedido pedido = buscarPorIdUsuario(idPedido, idUsuario);

        if (!"PENDENTE".equals(pedido.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este pedido não está pendente."
            );
        }

        return atualizarStatus(idPedido, "APROVADO");
    }

    public void excluir(Integer id) {
        pedidoRepository.deleteById(id);
    }
}