package com.edulearn.backend.account;

import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
@EnableMethodSecurity
class SecurityConfiguration {
    private static final String ATTEMPTS = "/api/courses/{courseId}/chapters/{chapterId}/lessons/{lessonId}"
            + "/quizzes/{quizId}/attempts/**";

    @Bean
    PasswordEncoder passwordEncoder() {
        return Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http) {
        String[] publicContent = {"/api/courses", "/api/courses/{courseId}", "/api/courses/{courseId}/chapters/**"};
        return http.authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/auth/csrf").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/register").permitAll()
                        .requestMatchers("/api/courses/mine", ATTEMPTS).authenticated()
                        .requestMatchers(HttpMethod.GET, publicContent).permitAll()
                        .requestMatchers(HttpMethod.HEAD, publicContent).permitAll()
                        .requestMatchers("/api/courses/**", "/api/auth/me", "/api/admin/**").authenticated()
                        .anyRequest().denyAll())
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .formLogin(login -> login.loginPage("/api/auth/login").loginProcessingUrl("/api/auth/login")
                        .usernameParameter("email")
                        .successHandler((request, response, authentication) -> response.setStatus(204))
                        .failureHandler((request, response, failure) -> response.setStatus(401)))
                .logout(logout -> logout.logoutUrl("/api/auth/logout").deleteCookies("JSESSIONID")
                        .logoutSuccessHandler((request, response, authentication) -> response.setStatus(204)))
                .build();
    }

    @Bean
    ApplicationRunner firstAdministrator(Accounts accounts,
                                         @Value("${OPENCAMPUS_ADMIN_EMAIL:}") String email,
                                         @Value("${OPENCAMPUS_ADMIN_NAME:}") String name,
                                         @Value("${OPENCAMPUS_ADMIN_PASSWORD:}") String password) {
        return args -> {
            if (email.isBlank() && name.isBlank() && password.isBlank()) return;
            if (email.isBlank() || email.length() > 254 || name.isBlank() || name.length() > 120
                    || password.length() < 16 || password.length() > 128 || password.isBlank()) {
                throw new IllegalStateException("Set a valid administrator email, name and a password of at least 16 characters");
            }
            accounts.bootstrapAdmin(email, name, password);
        };
    }
}
