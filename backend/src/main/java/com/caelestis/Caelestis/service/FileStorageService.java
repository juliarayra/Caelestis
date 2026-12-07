package com.caelestis.Caelestis.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadDir = Paths.get("uploads");

    public String salvarImagem(MultipartFile arquivo, String pasta) {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new RuntimeException("Nenhuma imagem foi enviada.");
        }

        String tipo = arquivo.getContentType();

        if (tipo == null || !tipo.startsWith("image/")) {
            throw new RuntimeException("O arquivo precisa ser uma imagem.");
        }

        try {
            Path diretorio = uploadDir.resolve(pasta);
            Files.createDirectories(diretorio);

            String nomeOriginal = arquivo.getOriginalFilename();

            if (nomeOriginal == null) {
                nomeOriginal = "imagem";
            }

            if (nomeOriginal.toLowerCase().endsWith(".jfif")) {
                nomeOriginal = nomeOriginal.substring(0, nomeOriginal.length() - 5) + ".jpg";
            }

            String nomeArquivo = UUID.randomUUID() + "_" + nomeOriginal;

            Path destino = diretorio.resolve(nomeArquivo);

            Files.copy(arquivo.getInputStream(), destino);

            return "/uploads/" + pasta + "/" + nomeArquivo;

        } catch (IOException e) {
            throw new RuntimeException("Erro ao salvar a imagem.", e);
        }
    }
}