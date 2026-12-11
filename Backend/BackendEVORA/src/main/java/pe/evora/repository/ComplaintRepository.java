package pe.evora.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.evora.model.Complaint;
import pe.evora.model.enums.ComplaintStatus;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    boolean existsByCode(String code);

    long countByStatus(ComplaintStatus status);
}
