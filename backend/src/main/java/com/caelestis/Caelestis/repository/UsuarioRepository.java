package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;


public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    @Query("SELECT COUNT(u) FROM Usuario u WHERE u.idPerfil = 2 AND u.status = 'ATIVO'")
    Long contarClientes();
    boolean existsByIdEndereco(Integer idEndereco);

    boolean existsByNomeUsuarioIgnoreCase(String nomeUsuario);

    boolean existsByNomeUsuarioIgnoreCaseAndIdUsuarioNot(
            String nomeUsuario,
            Integer idUsuario
    );

}