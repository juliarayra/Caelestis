
package com.caelestis.Caelestis.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class FileStorageService {

    private final Cloudinary cloudinary;

    public FileStorageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String salvarImagem(MultipartFile arquivo, String pasta) {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new RuntimeException("Nenhuma imagem foi enviada.");
        }

        String tipo = arquivo.getContentType();

        if (tipo == null || !tipo.startsWith("image/")) {
            throw new RuntimeException("O arquivo precisa ser uma imagem.");
        }

        try {
            Map resultado = cloudinary.uploader().upload(
                    arquivo.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "caelestis/" + pasta,
                            "resource_type", "image"
                    )
            );

            return resultado.get("secure_url").toString();

        } catch (IOException e) {
            throw new RuntimeException("Erro ao enviar imagem para o Cloudinary.", e);
        }
    }
}
