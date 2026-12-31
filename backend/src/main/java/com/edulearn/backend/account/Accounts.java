package com.edulearn.backend.account;

import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class Accounts implements UserDetailsService {
    private final AccountRepository repository;
    private final PasswordEncoder passwords;

    Accounts(AccountRepository repository, PasswordEncoder passwords) {
        this.repository = repository;
        this.passwords = passwords;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        var account = repository.findByEmail(normalize(email))
                .orElseThrow(() -> new UsernameNotFoundException("Account not found"));
        return User.withUsername(account.email()).password(account.passwordHash()).authorities("ACCOUNT").build();
    }

    public Optional<Account> current() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }
        return repository.findByEmail(auth.getName());
    }

    public Account requireCurrent() {
        return current().orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in required"));
    }

    public boolean isAdmin() {
        return current().map(account -> account.role() == Account.Role.ADMIN).orElse(false);
    }

    @Transactional
    public Account register(String email, String name, String password) {
        try {
            return repository.saveAndFlush(new Account(normalize(email), name.strip(), passwords.encode(password), Account.Role.STUDENT));
        } catch (DataIntegrityViolationException failure) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already uses this email", failure);
        }
    }

    @Transactional
    public void bootstrapAdmin(String email, String name, String password) {
        if (repository.existsByRole(Account.Role.ADMIN)) return;
        if (repository.findByEmail(normalize(email)).isPresent()) {
            throw new IllegalStateException("Bootstrap email already belongs to an existing account");
        }
        repository.saveAndFlush(new Account(normalize(email), name.strip(), passwords.encode(password), Account.Role.ADMIN));
    }

    List<Account> list() {
        return repository.findAll(Sort.by("id"));
    }

    @Transactional
    public Account changeRole(Long id, Account.Role role) {
        var account = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));
        if (role == Account.Role.ADMIN || account.role() == Account.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator roles are managed by the operator");
        }
        account.changeRole(role);
        return account;
    }

    private String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
