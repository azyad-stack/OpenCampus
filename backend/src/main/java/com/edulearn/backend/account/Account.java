package com.edulearn.backend.account;

import jakarta.persistence.*;

@Entity
@Table(name = "accounts", schema = "opencampus")
public class Account {
    public enum Role { STUDENT, INSTRUCTOR, ADMIN }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    protected Account() {}

    Account(String email, String name, String passwordHash, Role role) {
        this.email = email;
        this.name = name;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public Long id() { return id; }
    public String email() { return email; }
    public String name() { return name; }
    String passwordHash() { return passwordHash; }
    public Role role() { return role; }
    void changeRole(Role role) { this.role = role; }
}
