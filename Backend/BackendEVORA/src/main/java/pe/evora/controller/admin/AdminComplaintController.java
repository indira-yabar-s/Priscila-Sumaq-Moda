package pe.evora.controller.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.common.PageResponse;
import pe.evora.dto.complaint.AnswerComplaintRequest;
import pe.evora.dto.complaint.ComplaintResponse;
import pe.evora.service.ComplaintService;

@RestController
@RequestMapping("/api/admin/complaints")
@RequiredArgsConstructor
public class AdminComplaintController {

    private final ComplaintService complaintService;

    @GetMapping
    public PageResponse<ComplaintResponse> list(@RequestParam(defaultValue = "1") int page,
                                                @RequestParam(defaultValue = "10") int size) {
        return complaintService.list(page, size);
    }

    @PatchMapping("/{id}/answer")
    public ComplaintResponse answer(@PathVariable Long id, @Valid @RequestBody AnswerComplaintRequest req) {
        return complaintService.answer(id, req.response());
    }
}
