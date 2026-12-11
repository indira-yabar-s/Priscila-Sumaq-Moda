package pe.evora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.evora.model.MediaFile;

public interface MediaFileRepository extends JpaRepository<MediaFile, Long> {
}
