package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import pe.evora.model.enums.DeliveryType;
import pe.evora.model.enums.OrderStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Un pedido = un "apartado". Tiene unos minutos para pagarse; si no, se libera. */
@Entity
@Table(name = "orders") // "order" es palabra reservada en SQL
@Getter
@Setter
@NoArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Codigo que ve el cliente para rastrear: "EV-7K3M9Q". */
    @Column(nullable = false, unique = true, length = 20)
    private String code;

    /** Null si compro sin cuenta. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    // --- Datos del cliente ---
    @Column(nullable = false)
    private String customerName;

    /** Opcional: muchas clientas prefieren dar solo su celular. */
    private String customerEmail;

    @Column(nullable = false)
    private String customerPhone;

    // --- Entrega ---
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeliveryType deliveryType;

    /** Zona de Lima (solo delivery en Lima). Guardamos el nombre por si luego se edita la zona. */
    private String zoneName;

    private String address;
    private String district;
    private String reference;

    // Provincias
    private String department;
    private String province;
    private String agency;       // Shalom, Olva...
    private String recipientDni; // las agencias piden DNI de quien recoge

    // --- Montos ---
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal shippingCost;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    /** Hasta cuando la prenda queda apartada; despues se cancela y vuelve a estar disponible. */
    private Instant expiresAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @OneToOne(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private Payment payment;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }

    public void attachPayment(Payment payment) {
        payment.setOrder(this);
        this.payment = payment;
    }
}
