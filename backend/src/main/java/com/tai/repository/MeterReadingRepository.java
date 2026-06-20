package com.tai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.tai.model.entity.MeterReading;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {

    List<MeterReading> findAllByMeterIdOrderByReadingDateDesc(Long meterId);

    @Query("SELECT mr FROM MeterReading mr WHERE mr.meter.id = :meterId " + "AND mr.readingDate <= :date ORDER BY mr.readingDate DESC LIMIT 1")
    Optional<MeterReading> findLatestBeforeDate(@Param("meterId") Long meterId, @Param("date") LocalDate date);

    @Query("SELECT mr FROM MeterReading mr WHERE mr.meter.flat.id = :flatId " + "AND mr.readingDate BETWEEN :from AND :to ORDER BY mr.readingDate ASC")
    List<MeterReading> findByFlatIdAndPeriod(@Param("flatId") Long flatId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT mr FROM MeterReading mr WHERE mr.meter.flat.id = :flatId ORDER BY mr.readingDate DESC")
    List<MeterReading> findAllByMeterFlatId(@Param("flatId") Long flatId);

    @Query("SELECT mr FROM MeterReading mr WHERE mr.meter.flat.id IN :flatIds " + "ORDER BY mr.readingDate DESC")
    List<MeterReading> findAllByFlatIdIn(@Param("flatIds") List<Long> flatIds);
}
