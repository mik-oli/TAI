package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.tai.model.entity.Meter;
import com.tai.model.enums.MeterType;
import java.util.List;
import java.util.Optional;

@Repository
public interface MeterRepository extends JpaRepository<Meter, Long> {

    List<Meter> findAllByFlatId(Long flatId);

    Optional<Meter> findByFlatIdAndType(Long flatId, MeterType type);

    boolean existsBySerialNumber(String serialNumber);
}
