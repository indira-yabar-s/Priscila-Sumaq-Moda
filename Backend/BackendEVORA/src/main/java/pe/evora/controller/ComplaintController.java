package pe.evora.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.complaint.ComplaintRequest;
import pe.evora.dto.complaint.ComplaintResponse;
import pe.evora.service.ComplaintService;

/** Libro de Reclamaciones virtual. */
@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaintService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse create(@Valid @RequestBody ComplaintRequest req) {
        return complaintService.create(req);
    }
}
