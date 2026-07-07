package com.ibrahim.inventory.security.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ibrahim.inventory.exception.ApiErrorResponse;
import com.ibrahim.inventory.security.jwt.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    /*
     * We create ObjectMapper directly here.
     * This avoids the error:
     * No qualifying bean of type 'com.fasterxml.jackson.databind.ObjectMapper'
     */
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())

                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                .exceptionHandling(exception -> exception

                        // 401 Unauthorized: no token / invalid token
                        .authenticationEntryPoint((request, response, authException) -> {

                            ApiErrorResponse errorResponse = new ApiErrorResponse(
                                    LocalDateTime.now(),
                                    HttpServletResponse.SC_UNAUTHORIZED,
                                    "Unauthorized",
                                    "Unauthorized",
                                    request.getRequestURI(),
                                    new HashMap<>()
                            );

                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            objectMapper.writeValue(response.getWriter(), errorResponse);
                        })

                        // 403 Forbidden: valid token, but role not allowed
                        .accessDeniedHandler((request, response, accessDeniedException) -> {

                            ApiErrorResponse errorResponse = new ApiErrorResponse(
                                    LocalDateTime.now(),
                                    HttpServletResponse.SC_FORBIDDEN,
                                    "Forbidden",
                                    "Access denied",
                                    request.getRequestURI(),
                                    new HashMap<>()
                            );

                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            objectMapper.writeValue(response.getWriter(), errorResponse);
                        })
                )

                .authorizeHttpRequests(auth -> auth

                        // Allow browser CORS preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Public API
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                        // Public forgot/reset password APIs
                        .requestMatchers(HttpMethod.POST, "/api/auth/forgot-password").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/reset-password").permitAll()

                        // ADMIN only: create users
                        .requestMatchers(HttpMethod.POST, "/api/auth/register").hasRole("ADMIN")

                        // Current logged-in user
                        .requestMatchers(HttpMethod.GET, "/api/users/me")
                        .hasAnyRole("ADMIN", "STAFF")
                        // Change password: ADMIN and STAFF
                        .requestMatchers(HttpMethod.POST, "/api/users/change-password")
                        .hasAnyRole("ADMIN", "STAFF")
                        // Read APIs: ADMIN and STAFF
                        .requestMatchers(HttpMethod.GET, "/api/categories", "/api/categories/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        .requestMatchers(HttpMethod.GET, "/api/suppliers", "/api/suppliers/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        .requestMatchers(HttpMethod.GET, "/api/products", "/api/products/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        .requestMatchers(HttpMethod.GET, "/api/inventory", "/api/inventory/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        .requestMatchers(HttpMethod.GET, "/api/stock-movements", "/api/stock-movements/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        .requestMatchers(HttpMethod.GET, "/api/dashboard", "/api/dashboard/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        .requestMatchers(HttpMethod.GET, "/api/sales", "/api/sales/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        // Sales billing: ADMIN and STAFF
                        .requestMatchers(HttpMethod.POST, "/api/sales", "/api/sales/**")
                        .hasAnyRole("ADMIN", "STAFF")

                        // ADMIN only: category management
                        .requestMatchers(HttpMethod.POST, "/api/categories", "/api/categories/**")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.PUT, "/api/categories", "/api/categories/**")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.DELETE, "/api/categories", "/api/categories/**")
                        .hasRole("ADMIN")

                        // ADMIN only: supplier management
                        .requestMatchers(HttpMethod.POST, "/api/suppliers", "/api/suppliers/**")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.PUT, "/api/suppliers", "/api/suppliers/**")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.DELETE, "/api/suppliers", "/api/suppliers/**")
                        .hasRole("ADMIN")

                        // ADMIN only: product management
                        .requestMatchers(HttpMethod.POST, "/api/products", "/api/products/**")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.PUT, "/api/products", "/api/products/**")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.DELETE, "/api/products", "/api/products/**")
                        .hasRole("ADMIN")

                        // ADMIN only: stock add/reduce
                        .requestMatchers(HttpMethod.PUT, "/api/inventory", "/api/inventory/**")
                        .hasRole("ADMIN")

                        // Any other request needs login
                        .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}