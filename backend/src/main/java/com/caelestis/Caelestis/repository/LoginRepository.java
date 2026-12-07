package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Login;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LoginRepository extends JpaRepository<Login, Integer> {

    Optional<Login> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<Login> findByIdUsuario(Integer idUsuario);
}