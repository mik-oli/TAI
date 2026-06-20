package com.tai.model.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "meter_readings")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class MeterReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meter_id", nullable = false)
    private Meter meter;

    @NotNull
    @DecimalMin(value = "0.000")
    @Digits(integer = 9, fraction = 3)
    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal value;

    @NotNull
    @Column(name = "reading_date", nullable = false)
    private LocalDate readingDate;

    @Builder.Default
    @Column(name = "entered_at")
    private LocalDateTime enteredAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "entered_by_id")
    private User enteredBy;
}
