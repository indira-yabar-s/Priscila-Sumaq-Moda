package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import pe.evora.model.enums.Role;

import java.time.Instant;

@Entity
@Table(name = "users") // "user" es palabra reservada en PostgreSQL
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password; // guardada encriptada con BCrypt, nunca en texto plano

    private String phone;

    @Enumerated(EnumType.STRING) // guarda "ADMIN" en vez de un numero
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist // se ejecuta justo antes del primer INSERT
    void onCreate() {
        createdAt = Instant.now();
    }
}
