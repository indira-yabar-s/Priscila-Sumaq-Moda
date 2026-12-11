package pe.evora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.evora.model.Drop;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface DropRepository extends JpaRepository<Drop, Long> {

    /** El ultimo ingreso ya publicado. */
    Optional<Drop> findFirstByReleaseAtLessThanEqualOrderByReleaseAtDesc(Instant now);

    /** El proximo ingreso (con fecha futura). */
    Optional<Drop> findFirstByReleaseAtGreaterThanOrderByReleaseAtAsc(Instant now);

    List<Drop> findAllByOrderByReleaseAtDesc();
}
