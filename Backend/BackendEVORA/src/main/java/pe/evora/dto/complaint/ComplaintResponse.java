package pe.evora.dto.complaint;

import pe.evora.model.enums.ComplaintStatus;
import pe.evora.model.enums.ComplaintType;

import java.math.BigDecimal;
import java.time.Instant;

public record ComplaintResponse(
        Long id,
        String code,
        ComplaintType type,
        ComplaintStatus status,
        String consumerName,
        String documentType,
        String documentNumber,
        String email,
        String phone,
        String address,
        String orderCode,
        String itemDescription,
        BigDecimal amount,
        String detail,
        String consumerRequest,
        String response,
        Instant createdAt,
        Instant answeredAt
) {}
