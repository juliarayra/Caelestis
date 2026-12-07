package com.caelestis.Caelestis;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class GerarSenha {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String senha = "Galera";

        String hash = encoder.encode(senha);

        System.out.println("hash:");
        System.out.println(hash);
    }
}