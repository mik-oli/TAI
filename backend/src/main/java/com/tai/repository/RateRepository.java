package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.tai.model.entity.Rate;
import com.tai.model.enums.ChargeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RateRepository extends JpaRepository<Rate, Long> {

    List<Rate> findAllByTypeOrderByValidFromDesc(ChargeType type);

    @Query("SELECT r FROM Rate r WHERE r.type = :type AND r.validFrom <= :date " + "AND (r.validTo IS NULL OR r.validTo >= :date) ORDER BY r.validFrom DESC LIMIT 1")
    Optional<Rate> findActiveRateByTypeAndDate(@Param("type") ChargeType type, @Param("date") LocalDate date);

    @Query("SELECT r FROM Rate r WHERE r.validTo IS NULL ORDER BY r.type, r.validFrom DESC")
    List<Rate> findAllCurrentRates();

    boolean existsByTypeAndValidFromAndValidTo(ChargeType type, LocalDate validFrom, LocalDate validTo);
}
