
package com.caelestis.Caelestis.service;

import com.caelestis.Caelestis.model.CurtidaComentario;
import com.caelestis.Caelestis.repository.CurtidaComentarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class CurtidaComentarioService {

    private final CurtidaComentarioRepository repository;

    public CurtidaComentarioService(
            CurtidaComentarioRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Map<String, Object> alternarCurtida(
            Integer idComentario,
            Integer idUsuario) {

        boolean curtiu = repository.existsByIdComentarioAndIdUsuario(
                idComentario,
                idUsuario
        );

        if (curtiu) {
            repository.deleteByIdComentarioAndIdUsuario(
                    idComentario,
                    idUsuario
            );
        } else {
            CurtidaComentario curtida = new CurtidaComentario();
            curtida.setIdComentario(idComentario);
            curtida.setIdUsuario(idUsuario);

            repository.save(curtida);
        }

        return consultarCurtidas(idComentario, idUsuario);
    }

    public Map<String, Object> consultarCurtidas(
            Integer idComentario,
            Integer idUsuario) {

        long total = repository.countByIdComentario(idComentario);

        boolean curtiu = idUsuario != null &&
                repository.existsByIdComentarioAndIdUsuario(
                        idComentario,
                        idUsuario
                );

        return Map.of(
                "totalCurtidas", total,
                "curtiu", curtiu
        );
    }
}
