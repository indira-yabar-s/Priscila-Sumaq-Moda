package pe.evora.mapper;

import pe.evora.dto.complaint.ComplaintResponse;
import pe.evora.model.Complaint;

public final class ComplaintMapper {

    private ComplaintMapper() {}

    public static ComplaintResponse toResponse(Complaint c) {
        return new ComplaintResponse(
                c.getId(), c.getCode(), c.getType(), c.getStatus(),
                c.getConsumerName(), c.getDocumentType(), c.getDocumentNumber(),
                c.getEmail(), c.getPhone(), c.getAddress(), c.getOrderCode(),
                c.getItemDescription(), c.getAmount(), c.getDetail(), c.getConsumerRequest(),
                c.getResponse(), c.getCreatedAt(), c.getAnsweredAt()
        );
    }
}
