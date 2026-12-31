package com.edulearn.backend.account;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
class AccountController {
    private final Accounts accounts;

    AccountController(Accounts accounts) {
        this.accounts = accounts;
    }

    @GetMapping("/api/auth/csrf")
    CsrfResponse csrf(CsrfToken token) {
        return new CsrfResponse(token.getHeaderName(), token.getToken());
    }

    @PostMapping("/api/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    AccountResponse register(@Valid @RequestBody Registration request) {
        return AccountResponse.from(accounts.register(request.email(), request.name(), request.password()));
    }

    @GetMapping("/api/auth/me")
    AccountResponse me() {
        return AccountResponse.from(accounts.requireCurrent());
    }

    @GetMapping("/api/admin/users")
    @PreAuthorize("@accounts.isAdmin()")
    List<AccountResponse> users() {
        return accounts.list().stream().map(AccountResponse::from).toList();
    }

    @PatchMapping("/api/admin/users/{id}/role")
    @PreAuthorize("@accounts.isAdmin()")
    AccountResponse role(@PathVariable Long id, @Valid @RequestBody RoleChange request) {
        return AccountResponse.from(accounts.changeRole(id, request.role()));
    }

    record CsrfResponse(String headerName, String token) {}

    record Registration(@NotBlank @Email @Size(max = 254) String email,
                        @NotBlank @Size(max = 120) @Pattern(regexp = "[^\\p{Cc}\\p{Zl}\\p{Zp}]+") String name,
                        @NotBlank @Size(min = 12, max = 128) String password) {}

    record RoleChange(@NotNull Account.Role role) {}

    record AccountResponse(Long id, String email, String name, Account.Role role) {
        static AccountResponse from(Account account) {
            return new AccountResponse(account.id(), account.email(), account.name(), account.role());
        }
    }
}
