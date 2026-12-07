package com.caelestis.Caelestis.repository;

import com.caelestis.Caelestis.model.Endereco;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnderecoRepository extends JpaRepository<Endereco, Integer> {

    boolean existsByIdEndereco(Integer idEndereco);

}