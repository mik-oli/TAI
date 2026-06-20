package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.tai.model.entity.Payment;
import com.tai.model.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findAllByFlatIdOrderByPaymentDateDesc(Long flatId);

    List<Payment> findAllByStatus(PaymentStatus status);

    List<Payment> findAllByPayerCode(String payerCode);

    @Query("SELECT p FROM Payment p WHERE p.flat.id = :flatId " + "AND p.paymentDate BETWEEN :from AND :to ORDER BY p.paymentDate ASC")
    List<Payment> findByFlatIdAndPeriod(@Param("flatId") Long flatId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.flat.id = :flatId")
    BigDecimal sumAmountByFlatId(@Param("flatId") Long flatId);

    @Query("SELECT p FROM Payment p WHERE p.status = 'NIEPRZYPISANA' ORDER BY p.paymentDate DESC")
    List<Payment> findAllUnassigned();
}
