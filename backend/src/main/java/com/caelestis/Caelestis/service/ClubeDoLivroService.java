package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.ClubeDoLivro;
import com.caelestis.Caelestis.model.Livro;
import com.caelestis.Caelestis.model.Discussao;

import com.caelestis.Caelestis.repository.ClubeDoLivroRepository;
import com.caelestis.Caelestis.repository.LivroRepository;
import com.caelestis.Caelestis.repository.DiscussaoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Random;

@Service
public class ClubeDoLivroService {

    private final ClubeDoLivroRepository clubeDoLivroRepository;
    private final LivroRepository livroRepository;
    private final DiscussaoRepository discussaoRepository;

    public ClubeDoLivroService(
            ClubeDoLivroRepository clubeDoLivroRepository,
            LivroRepository livroRepository,
            DiscussaoRepository discussaoRepository) {

        this.clubeDoLivroRepository = clubeDoLivroRepository;
        this.livroRepository = livroRepository;
        this.discussaoRepository = discussaoRepository;
    }

    public List<ClubeDoLivro> listarTodos() {
        return clubeDoLivroRepository.findAll();
    }

    public ClubeDoLivro buscarPorId(Integer id) {
        return clubeDoLivroRepository.findById(id).orElse(null);
    }

    public ClubeDoLivro salvar(ClubeDoLivro clube) {
        return clubeDoLivroRepository.save(clube);
    }

    public void excluir(Integer id) {
        clubeDoLivroRepository.deleteById(id);
    }

    public ClubeDoLivro obterLivroDoMes() {

        ClubeDoLivro clube = clubeDoLivroRepository.findById(1)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Clube do Livro não encontrado."
                ));

        LocalDate hoje = LocalDate.now();
        LocalDate referencia = hoje.withDayOfMonth(1);

        boolean precisaSortear = clube.getLivroMes() == null
                || clube.getDataReferencia() == null
                || !YearMonth.from(clube.getDataReferencia())
                .equals(YearMonth.from(hoje));

        if (precisaSortear) {

            List<Livro> livros = livroRepository.findAll();

            if (livros.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Não existem livros cadastrados para o sorteio."
                );
            }

            Livro sorteado = livros.get(
                    new Random().nextInt(livros.size())
            );

            clube.setLivroMes(sorteado);
            clube.setDataReferencia(referencia);

            clubeDoLivroRepository.save(clube);
        }

        boolean discussaoExiste = discussaoRepository
                .findByIdClubeAndDataReferencia(1, referencia)
                .isPresent();

        if (!discussaoExiste) {

            Discussao discussao = new Discussao();

            discussao.setTitulo(
                    "Livro do Mês: " + clube.getLivroMes().getTitulo()
            );

            discussao.setDescricao(
                    "Compartilhe suas opiniões, teorias e impressões "
                            + "sobre o Livro do Mês!"
            );

            discussao.setDataCriacao(LocalDateTime.now());
            discussao.setDataReferencia(referencia);
            discussao.setIdClube(clube.getIdClube());
            discussao.setIdLivro(clube.getLivroMes().getIdLivro());

            discussaoRepository.save(discussao);
        }

        return clube;
    }
}