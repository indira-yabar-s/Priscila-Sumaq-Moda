package pe.evora.dto.media;

/** url relativa a la API, ej. "/api/media/15". */
public record MediaResponse(Long id, String url, String contentType, long sizeBytes) {}
