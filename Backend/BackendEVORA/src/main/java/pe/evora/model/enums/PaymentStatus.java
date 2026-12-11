package pe.evora.model.enums;

public enum PaymentStatus {
    PENDING,   // aun no paga
    IN_REVIEW, // envio comprobante, falta revisar
    APPROVED,  // pago confirmado
    REJECTED   // comprobante rechazado (puede volver a enviarlo)
}
