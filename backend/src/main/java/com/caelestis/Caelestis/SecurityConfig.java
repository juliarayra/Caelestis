
package com.caelestis.Caelestis;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors -> {})
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/auth/login",
                                "/api/auth/cadastro"
                        ).permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/editoras/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/livros/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/autores/**").permitAll()
                        .requestMatchers("/uploads/**").permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/livros/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/categorias/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/editoras/publicas").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/editoras/publicas/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/autores/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/discussoes/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/comentarios/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/clubes/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/publicacoes-clube/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/comentarios-publicacao/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/curtidas-comentario/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/curtidas-comentario/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/curtidas-publicacao/**").permitAll()
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> {}))
                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable());

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

    configuration.setAllowedOrigins(
    List.of(
        "http://localhost:5174",
        "https://caelestis-k6575tqai-caelestis.vercel.app",
        "https://caelestis-84wngzj13-caelestis.vercel.app"
    )
);

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
