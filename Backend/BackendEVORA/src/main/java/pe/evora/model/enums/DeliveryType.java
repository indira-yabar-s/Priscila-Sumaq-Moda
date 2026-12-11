package pe.evora.model.enums;

/** Como recibe el cliente su pedido. */
public enum DeliveryType {
    PICKUP,   // recojo en el puesto del mercado (gratis)
    LIMA,     // delivery en Lima, el precio depende de la zona
    PROVINCE  // envio a provincias por agencia; el cliente paga el envio en destino
}
