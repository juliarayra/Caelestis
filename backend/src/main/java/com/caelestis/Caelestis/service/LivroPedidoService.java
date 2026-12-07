package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.LivroPedido;
import com.caelestis.Caelestis.repository.LivroPedidoRepository;
import org.springframework.stereotype.Service;
import com.caelestis.Caelestis.repository.LivroRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.caelestis.Caelestis.repository.PedidoRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.math.BigDecimal;

import java.util.List;

@Service
public class LivroPedidoService {

    private final LivroPedidoRepository livroPedidoRepository;
    private final LivroRepository livroRepository;
    private final PedidoRepository pedidoRepository;

    public LivroPedidoService(
            LivroPedidoRepository livroPedidoRepository,
            LivroRepository livroRepository,
            PedidoRepository pedidoRepository
    ) {
        this.livroPedidoRepository = livroPedidoRepository;
        this.livroRepository = livroRepository;
        this.pedidoRepository = pedidoRepository;
    }

    public List<LivroPedido> listarTodos() {
        return livroPedidoRepository.findAll();
    }

    public List<LivroPedido> listarPorPedido(Integer idPedido) {
        return livroPedidoRepository.findByIdPedido(idPedido);
    }

    @Transactional
    public void sincronizarPedido(
            Integer idPedido,
            List<LivroPedido> novosItens
    ) {
        var pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pedido não encontrado."
                ));

        if (!"PENDENTE".equals(pedido.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "O pedido não está pendente."
            );
        }

        BigDecimal valorTotal = BigDecimal.ZERO;

        livroPedidoRepository.deleteByIdPedido(idPedido);

        for (LivroPedido item : novosItens) {
            if (item.getIdLivro() == null ||
                    item.getQuantidade() == null ||
                    item.getQuantidade() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Livro e quantidade inválidos."
                );
            }

            var livro = livroRepository.findById(item.getIdLivro())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Livro não encontrado."
                    ));

            item.setIdLivroPedido(null);
            item.setIdPedido(idPedido);
            item.setPrecoUnitario(livro.getPreco());

            valorTotal = valorTotal.add(
                    livro.getPreco().multiply(
                            BigDecimal.valueOf(item.getQuantidade())
                    )
            );
        }

        livroPedidoRepository.saveAll(novosItens);

        pedido.setValorTotal(valorTotal);
        pedidoRepository.save(pedido);
    }



    public List<Map<String, Object>> buscarRankingLivrosMaisVendidos() {
        List<Object[]> resultados =
                livroPedidoRepository.buscarRankingLivrosMaisVendidos();

        List<Map<String, Object>> ranking = new ArrayList<>();
        int posicao = 1;

        for (Object[] resultado : resultados) {
            Integer idLivro = ((Number) resultado[0]).intValue();
            Long quantidadeVendida = ((Number) resultado[1]).longValue();

            var livro = livroRepository.findById(idLivro).orElse(null);

            if (livro != null) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("posicao", posicao++);
                item.put("quantidadeVendida", quantidadeVendida);
                item.put("livro", livro);

                ranking.add(item);
            }
        }

        return ranking;
    }


    public LivroPedido buscarPorId(Integer id) {
        return livroPedidoRepository.findById(id).orElse(null);
    }

    public LivroPedido salvar(LivroPedido livroPedido) {
        if (livroPedido.getIdLivro() == null ||
                livroPedido.getQuantidade() == null ||
                livroPedido.getQuantidade() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Livro e quantidade válida são obrigatórios."
            );
        }

        var livro = livroRepository.findById(livroPedido.getIdLivro())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Livro não encontrado."
                ));

        livroPedido.setIdLivroPedido(null);
        livroPedido.setPrecoUnitario(livro.getPreco());

        return livroPedidoRepository.save(livroPedido);
    }

    public void excluir(Integer id) {
        livroPedidoRepository.deleteById(id);
    }
}