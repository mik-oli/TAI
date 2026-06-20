package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.tai.model.entity.Charge;
import com.tai.model.enums.ChargeType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ChargeRepository extends JpaRepository<Charge, Long> {

    List<Charge> findAllByFlatIdOrderByPeriodFromDesc(Long flatId);

    List<Charge> findAllByFlatIdAndType(Long flatId, ChargeType type);

    @Query("SELECT c FROM Charge c WHERE c.flat.id = :flatId " + "AND c.periodFrom >= :from AND c.periodTo <= :to ORDER BY c.periodFrom ASC")
    List<Charge> findByFlatIdAndPeriod(@Param("flatId") Long flatId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT c FROM Charge c WHERE c.flat.id IN :flatIds ORDER BY c.periodFrom DESC")
    List<Charge> findAllByFlatIdIn(@Param("flatIds") List<Long> flatIds);

    @Query("SELECT c FROM Charge c WHERE c.amountDue > 0 AND c.flat.id = :flatId")
    List<Charge> findOutstandingByFlatId(@Param("flatId") Long flatId);

    @Query("SELECT COALESCE(SUM(c.amountDue), 0) FROM Charge c WHERE c.flat.id = :flatId")
    BigDecimal sumAmountDueByFlatId(@Param("flatId") Long flatId);

    boolean existsByFlatIdAndTypeAndPeriodFrom(Long flatId, ChargeType type, LocalDate periodFrom);
}
