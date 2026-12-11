package pe.evora.model.enums;

/**
 * Ciclo de vida de un pedido:
 * PENDING_PAYMENT -> PAYMENT_REVIEW -> PAID -> SHIPPED -> DELIVERED
 * En cualquier momento antes de enviarse puede pasar a CANCELLED.
 */
public enum OrderStatus {
    PENDING_PAYMENT, // creado, esperando que el cliente pague
    PAYMENT_REVIEW,  // el cliente envio su comprobante, el admin debe revisarlo
    PAID,            // pago aprobado
    SHIPPED,         // enviado
    DELIVERED,       // entregado
    CANCELLED        // cancelado (por el admin o por no pagar a tiempo)
}
