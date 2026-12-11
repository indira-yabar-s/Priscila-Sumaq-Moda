package pe.evora.controller.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import pe.evora.dto.drop.DropRequest;
import pe.evora.dto.drop.DropResponse;
import pe.evora.service.DropService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/drops")
@RequiredArgsConstructor
public class AdminDropController {

    private final DropService dropService;

    @GetMapping
    public List<DropResponse> list() {
        return dropService.listAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DropResponse create(@Valid @RequestBody DropRequest req) {
        return dropService.create(req);
    }

    @PutMapping("/{id}")
    public DropResponse update(@PathVariable Long id, @Valid @RequestBody DropRequest req) {
        return dropService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        dropService.delete(id);
    }
}
