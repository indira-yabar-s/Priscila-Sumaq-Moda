package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import pe.evora.model.enums.ComplaintStatus;
import pe.evora.model.enums.ComplaintType;

import java.math.BigDecimal;
import java.time.Instant;

/** Hoja del Libro de Reclamaciones virtual (obligatorio para vender al publico en Peru). */
@Entity
@Table(name = "complaints")
@Getter
@Setter
@NoArgsConstructor
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Numero correlativo que ve el consumidor: "LR-2026-000001". */
    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ComplaintType type;

    // --- Datos del consumidor ---
    @Column(nullable = false)
    private String consumerName;

    @Column(nullable = false)
    private String documentType;   // DNI, CE, pasaporte

    @Column(nullable = false)
    private String documentNumber;

    @Column(nullable = false)
    private String email;

    private String phone;
    private String address;

    // --- Detalle ---
    private String orderCode;       // opcional

    @Column(nullable = false)
    private String itemDescription; // producto o servicio

    @Column(precision = 10, scale = 2)
    private BigDecimal amount;      // monto reclamado (opcional)

    @Column(nullable = false, columnDefinition = "TEXT")
    private String detail;          // que paso

    @Column(nullable = false, columnDefinition = "TEXT")
    private String consumerRequest; // que pide el consumidor

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ComplaintStatus status;

    @Column(columnDefinition = "TEXT")
    private String response;        // respuesta del proveedor

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant answeredAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }
}
