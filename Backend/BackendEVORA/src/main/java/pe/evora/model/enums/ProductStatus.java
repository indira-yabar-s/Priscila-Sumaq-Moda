package pe.evora.model.enums;

/**
 * Cada prenda es unica, asi que no hay "stock": la prenda esta disponible,
 * apartada por alguien (esperando su pago) o vendida.
 */
public enum ProductStatus {
    AVAILABLE, // se puede apartar
    RESERVED,  // alguien la aparto y tiene unos minutos para pagar
    SOLD       // vendida (por la web o en el puesto)
}
