package pe.evora.dto.product;

import jakarta.validation.constraints.*;
import pe.evora.model.enums.GarmentCondition;
import pe.evora.model.enums.GarmentStyle;

import java.math.BigDecimal;
import java.util.List;

/** Datos para crear o editar una prenda desde el panel (carga rapida o completa). */
public record ProductRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 120) String name,

        @Size(max = 2000) String description,

        @NotNull(message = "El precio es obligatorio")
        @DecimalMin(value = "1.00", message = "El precio debe ser mayor a 0")
        BigDecimal price,

        @NotBlank(message = "La talla es obligatoria") @Size(max = 30) String size,

        GarmentCondition garmentCondition, // null = nueva con etiqueta

        @Size(max = 60) String brand,
        @Size(max = 80) String model,

        @Min(1) @Max(300) Integer chestCm,
        @Min(1) @Max(300) Integer waistCm,
        @Min(1) @Max(300) Integer lengthCm,

        @NotEmpty(message = "Sube al menos una foto") List<@NotBlank @Size(max = 1000) String> mediaUrls,

        @Size(max = 1000) String videoUrl,

        @NotNull(message = "Elige una categoría") Long categoryId,

        Long dropId,   // null = sin ingreso (visible de inmediato)
        Boolean active, // null = activa

        GarmentStyle style, // null = sin estilo
        @Size(max = 500, message = "Los detalles admiten hasta 500 caracteres") String details,
        @Size(max = 1000) String detailsPhotoUrl
) {}
