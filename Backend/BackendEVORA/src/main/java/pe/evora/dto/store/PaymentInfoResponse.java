package pe.evora.dto.store;

/** Datos que el cliente necesita para pagar por Yape/Plin/transferencia. */
public record PaymentInfoResponse(
        String yapeNumber,
        String plinNumber,
        String accountHolder,
        String bankName,
        String bankAccount,
        String bankCci,
        boolean cardEnabled
) {}
