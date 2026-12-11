package pe.evora.dto.complaint;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnswerComplaintRequest(
        @NotBlank(message = "La respuesta es obligatoria") @Size(max = 3000) String response
) {}
