
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.CurtidaPublicacao;
import com.caelestis.Caelestis.repository.CurtidaPublicacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class CurtidaPublicacaoService {

    private final CurtidaPublicacaoRepository repository;

    public CurtidaPublicacaoService(CurtidaPublicacaoRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public boolean alternarCurtida(Integer idPublicacao, Integer idUsuario) {
        var curtida = repository.findByIdPublicacaoAndIdUsuario(
                idPublicacao, idUsuario
        );

        if (curtida.isPresent()) {
            repository.delete(curtida.get());
            return false;
        }

        CurtidaPublicacao novaCurtida = new CurtidaPublicacao();
        novaCurtida.setIdPublicacao(idPublicacao);
        novaCurtida.setIdUsuario(idUsuario);
        novaCurtida.setDataCurtida(LocalDateTime.now());

        repository.save(novaCurtida);
        return true;
    }

    public long contarCurtidas(Integer idPublicacao) {
        return repository.countByIdPublicacao(idPublicacao);
    }

    public boolean usuarioCurtiu(Integer idPublicacao, Integer idUsuario) {
        return repository.findByIdPublicacaoAndIdUsuario(
                idPublicacao, idUsuario
        ).isPresent();
    }
}
