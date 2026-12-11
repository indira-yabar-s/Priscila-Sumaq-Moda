package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.complaint.ComplaintRequest;
import pe.evora.dto.complaint.ComplaintResponse;
import pe.evora.exception.AppException;
import pe.evora.mapper.ComplaintMapper;
import pe.evora.model.Complaint;
import pe.evora.model.enums.ComplaintStatus;
import pe.evora.repository.ComplaintRepository;
import pe.evora.util.Pages;

import java.time.Instant;
import java.time.Year;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;

    @Transactional
    public ComplaintResponse create(ComplaintRequest req) {
        Complaint c = new Complaint();
        c.setCode("TMP-" + UUID.randomUUID().toString().substring(0, 20)); // temporal hasta tener el id
        c.setType(req.type());
        c.setConsumerName(req.consumerName().trim());
        c.setDocumentType(req.documentType().trim());
        c.setDocumentNumber(req.documentNumber().trim());
        c.setEmail(req.email().trim().toLowerCase());
        c.setPhone(req.phone());
        c.setAddress(req.address());
        c.setOrderCode(req.orderCode());
        c.setItemDescription(req.itemDescription().trim());
        c.setAmount(req.amount());
        c.setDetail(req.detail().trim());
        c.setConsumerRequest(req.consumerRequest().trim());
        c.setStatus(ComplaintStatus.OPEN);
        complaintRepository.save(c);

        // Numero correlativo a partir del id: LR-2026-000001
        c.setCode(String.format("LR-%d-%06d", Year.now().getValue(), c.getId()));
        return ComplaintMapper.toResponse(c);
    }

    @Transactional(readOnly = true)
    public PageResponse<ComplaintResponse> list(int page, int size) {
        return PageResponse.of(complaintRepository.findAll(Pages.newestFirst(page, size)), ComplaintMapper::toResponse);
    }

    @Transactional
    public ComplaintResponse answer(Long id, String response) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("COMPLAINT_NOT_FOUND", "Reclamo no encontrado"));
        if (c.getStatus() == ComplaintStatus.ANSWERED) {
            throw AppException.conflict("ALREADY_ANSWERED", "Este reclamo ya fue respondido");
        }
        c.setResponse(response.trim());
        c.setStatus(ComplaintStatus.ANSWERED);
        c.setAnsweredAt(Instant.now());
        return ComplaintMapper.toResponse(c);
    }
}
