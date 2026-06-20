package com.tai.service.impl;

import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import com.tai.dto.request.AssignPaymentRequest;
import com.tai.dto.request.CreatePaymentRequest;
import com.tai.dto.request.UpdatePaymentRequest;
import com.tai.dto.response.PaymentResponse;
import com.tai.model.entity.Flat;
import com.tai.model.entity.Payment;
import com.tai.model.enums.PaymentStatus;
import com.tai.repository.FlatRepository;
import com.tai.repository.OwnerRepository;
import com.tai.repository.PaymentRepository;
import com.tai.exception.InvalidOperationException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.PaymentMapper;
import com.tai.service.LedgerService;
import com.tai.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final FlatRepository flatRepository;
    private final OwnerRepository ownerRepository;
    private final PaymentMapper paymentMapper;
    private final LedgerService ledgerService;

    @Override
    @Transactional
    public PaymentResponse create(CreatePaymentRequest request) {
        Payment payment = paymentMapper.toEntity(request);
        payment.setStatus(PaymentStatus.NIEPRZYPISANA);
        payment.setSource("MANUAL");

        if (request.getFlatId() != null) {
            Flat flat = flatRepository.findById(request.getFlatId()).orElseThrow(() -> new ResourceNotFoundException("Flat", request.getFlatId()));
            payment.setFlat(flat);
            payment.setStatus(PaymentStatus.PRZYPISANA);
        } else if (request.getPayerCode() != null) {
            ownerRepository.findByPayerCode(request.getPayerCode()).ifPresent(owner -> {
                List<Flat> ownerFlats = flatRepository.findAllByOwnerId(owner.getId());
                if (!ownerFlats.isEmpty()) {
                    payment.setFlat(ownerFlats.getFirst());
                    payment.setStatus(PaymentStatus.PRZYPISANA);
                }
            });
        }

        Payment saved = paymentRepository.save(payment);
        if (saved.getStatus() == PaymentStatus.PRZYPISANA) {
            ledgerService.recordPayment(saved);
        }
        return paymentMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getById(Long id) {
        return paymentMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getAll() {
        return paymentRepository.findAll().stream()
                .map(paymentMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getByFlat(Long flatId) {
        return paymentRepository.findAllByFlatIdOrderByPaymentDateDesc(flatId).stream()
                .map(paymentMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getByFlatAndPeriod(Long flatId, LocalDate from, LocalDate to) {
        return paymentRepository.findByFlatIdAndPeriod(flatId, from, to).stream()
                .map(paymentMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getUnassigned() {
        return paymentRepository.findAllUnassigned().stream()
                .map(paymentMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public PaymentResponse update(Long id, UpdatePaymentRequest request) {
        Payment payment = findById(id);
        if (payment.getStatus() == PaymentStatus.PRZYPISANA)
            throw new InvalidOperationException("Nie można edytować wpłaty, która jest już przypisana do lokalu");

        paymentMapper.updateEntity(request, payment);
        return paymentMapper.toResponse(paymentRepository.save(payment));
    }

    @Override
    @Transactional
    public PaymentResponse assign(Long id, AssignPaymentRequest request) {
        Payment payment = findById(id);
        if (payment.getStatus() == PaymentStatus.PRZYPISANA)
            throw new InvalidOperationException("Ta wpłata jest już przypisana do lokalu");

        Flat flat = flatRepository.findById(request.getFlatId()).orElseThrow(() -> new ResourceNotFoundException("Flat", request.getFlatId()));
        payment.setFlat(flat);
        payment.setStatus(PaymentStatus.PRZYPISANA);
        Payment saved = paymentRepository.save(payment);
        ledgerService.recordPayment(saved);
        return paymentMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public List<PaymentResponse> importFromCsv(MultipartFile file) {
        List<Payment> payments = new ArrayList<>();
        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String[] header = reader.readNext();
            if (header == null)
                throw new InvalidOperationException("Plik CSV jest pusty");

            String[] line;
            while ((line = reader.readNext()) != null) {
                if (line.length < 3) continue;
                try {
                    BigDecimal amount = new BigDecimal(line[0].trim());
                    LocalDate date = LocalDate.parse(line[1].trim());
                    String payerCode = line[2].trim();
                    String transferTitle = line.length > 3 ? line[3].trim() : null;

                    Payment payment = Payment.builder()
                            .amount(amount)
                            .paymentDate(date)
                            .payerCode(payerCode)
                            .transferTitle(transferTitle)
                            .status(PaymentStatus.NIEPRZYPISANA)
                            .source("CSV")
                            .build();

                    ownerRepository.findByPayerCode(payerCode).ifPresent(owner -> {
                        List<Flat> ownerFlats = flatRepository.findAllByOwnerId(owner.getId());
                        if (!ownerFlats.isEmpty()) {
                            payment.setFlat(ownerFlats.getFirst());
                            payment.setStatus(PaymentStatus.PRZYPISANA);
                        }
                    });

                    payments.add(payment);
                } catch (NumberFormatException | DateTimeParseException ignored) {
                }
            }
        } catch (IOException | CsvValidationException e) {
            throw new InvalidOperationException("Nie udało się przetworzyć pliku CSV: " + e.getMessage());
        }

        List<Payment> saved = paymentRepository.saveAll(payments);
        saved.stream()
                .filter(p -> p.getStatus() == PaymentStatus.PRZYPISANA)
                .forEach(ledgerService::recordPayment);
        return saved.stream().map(paymentMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Payment payment = findById(id);
        if (payment.getStatus() == PaymentStatus.PRZYPISANA)
            throw new InvalidOperationException("Nie można usunąć wpłaty, która jest już przypisana do lokalu");

        paymentRepository.delete(payment);
    }

    private Payment findById(Long id) {
        return paymentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Payment", id));
    }
}
