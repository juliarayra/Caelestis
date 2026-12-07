package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class DashboardService {

    private final LivroRepository livroRepository;
    private final EditoraRepository editoraRepository;
    private final UsuarioRepository usuarioRepository;
    private final PedidoRepository pedidoRepository;
    private final EstoqueRepository estoqueRepository;
    private final LivroPedidoRepository livroPedidoRepository;

    public DashboardService(
            LivroRepository livroRepository,
            EditoraRepository editoraRepository,
            UsuarioRepository usuarioRepository,
            PedidoRepository pedidoRepository,
            EstoqueRepository estoqueRepository,
            LivroPedidoRepository livroPedidoRepository) {

        this.livroRepository = livroRepository;
        this.editoraRepository = editoraRepository;
        this.usuarioRepository = usuarioRepository;
        this.pedidoRepository = pedidoRepository;
        this.estoqueRepository = estoqueRepository;
        this.livroPedidoRepository = livroPedidoRepository;
    }

    public Map<String, Object> buscarIndicadores(String periodo) {

        LocalDate hoje = LocalDate.now();

        LocalDateTime inicio;
        LocalDateTime fim = LocalDateTime.now();

        switch (periodo) {
            case "7dias" ->
                    inicio = hoje.minusDays(6).atStartOfDay();

            case "30dias" ->
                    inicio = hoje.minusDays(29).atStartOfDay();

            case "ano" ->
                    inicio = hoje.withDayOfYear(1).atStartOfDay();

            default ->
                    inicio = hoje.minusDays(29).atStartOfDay();
        }

        Map<String, Object> dados = new HashMap<>();

        BigDecimal faturamento = pedidoRepository.calcularFaturamento(inicio, fim);
        Long pedidos = pedidoRepository.contarPedidosValidos(inicio, fim);
        Long clientes = usuarioRepository.contarClientes();
        Long editoras = editoraRepository.countByStatus("ATIVO");
        Long livros = livroRepository.count();
        Long estoque = estoqueRepository.somarQuantidadeTotal();

        dados.put("faturamento", faturamento);
        dados.put("pedidos", pedidos);
        dados.put("clientes", clientes);
        dados.put("editoras", editoras);
        dados.put("livros", livros);
        dados.put("estoque", estoque);


        if (pedidos == 0) {
            dados.put("ticketMedio", BigDecimal.ZERO);
        } else {
            dados.put("ticketMedio",
                    faturamento.divide(
                            BigDecimal.valueOf(pedidos),
                            2,
                            java.math.RoundingMode.HALF_UP
                    )
            );
        }

        if (periodo.equals("ano")) {
            dados.put("faturamentoPorMes",
                    pedidoRepository.buscarFaturamentoPorMes(inicio, fim));
        } else {
            dados.put("faturamentoPorMes",
                    pedidoRepository.buscarFaturamentoPorDia(inicio, fim));
        }

        dados.put("livrosMaisVendidos",
                livroPedidoRepository.buscarLivrosMaisVendidos(inicio, fim));

        dados.put("vendasPorCategoria",
                livroPedidoRepository.buscarVendasPorCategoria(inicio, fim));

        dados.put("vendasPorEstado",
                pedidoRepository.buscarVendasPorEstado(inicio, fim));

        return dados;
    }
}