package pe.evora.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.evora.dto.media.MediaResponse;
import pe.evora.exception.AppException;
import pe.evora.model.MediaFile;
import pe.evora.repository.MediaFileRepository;

import java.io.IOException;
import java.util.Set;

/** Guarda fotos y videos subidos desde el panel. */
@Service
@RequiredArgsConstructor
public class MediaService {

    private static final Set<String> IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Set<String> VIDEO_TYPES = Set.of("video/mp4", "video/webm", "video/quicktime");
    private static final long MAX_IMAGE_BYTES = 3L * 1024 * 1024;  // 3 MB (el panel comprime antes de subir)
    private static final long MAX_VIDEO_BYTES = 15L * 1024 * 1024; // 15 MB (videos cortos)

    private final MediaFileRepository mediaRepository;

    @Transactional
    public MediaResponse upload(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw AppException.badRequest("EMPTY_FILE", "El archivo está vacío");
        }
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        boolean image = IMAGE_TYPES.contains(type);
        boolean video = VIDEO_TYPES.contains(type);
        if (!image && !video) {
            throw AppException.badRequest("INVALID_TYPE", "Solo fotos (JPG, PNG, WEBP) o videos (MP4, WEBM, MOV)");
        }
        long max = image ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
        if (file.getSize() > max) {
            throw AppException.badRequest("FILE_TOO_LARGE",
                    image ? "La foto pesa más de 3 MB" : "El video pesa más de 15 MB (usa uno más corto)");
        }
        MediaFile m = new MediaFile();
        m.setContentType(type);
        m.setSizeBytes(file.getSize());
        try {
            m.setData(file.getBytes());
        } catch (IOException e) {
            throw AppException.badRequest("UPLOAD_FAILED", "No se pudo leer el archivo");
        }
        mediaRepository.save(m);
        return new MediaResponse(m.getId(), "/api/media/" + m.getId(), m.getContentType(), m.getSizeBytes());
    }

    @Transactional(readOnly = true)
    public MediaFile get(Long id) {
        return mediaRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("MEDIA_NOT_FOUND", "Archivo no encontrado"));
    }
}
