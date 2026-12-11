package pe.evora.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Foto o video subido desde el panel. Se guarda dentro de PostgreSQL (columna bytea)
 * para que funcione en Railway sin configurar otro servicio. Mas adelante se puede
 * mover a Cloudflare R2 sin cambiar el frontend (solo cambia la URL).
 */
@Entity
@Table(name = "media_files")
@Getter
@Setter
@NoArgsConstructor
public class MediaFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String contentType; // image/jpeg, image/webp, video/mp4...

    @Column(nullable = false)
    private long sizeBytes;

    @Column(nullable = false, columnDefinition = "bytea")
    private byte[] data;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }
}
