package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import pe.evora.model.enums.PaymentMethod;
import pe.evora.model.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", unique = true)
    private Order order;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod method;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    /** Numero de operacion de Yape/Plin/transferencia. */
    private String operationNumber;

    /** Foto del comprobante (URL, ej. Cloudinary). */
    @Column(length = 1000)
    private String proofUrl;

    private String rejectionReason;

    /** Id del pago en la pasarela (cuando se use tarjeta). */
    private String externalReference;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant reviewedAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }
}
