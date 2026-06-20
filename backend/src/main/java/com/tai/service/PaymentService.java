package com.tai.service;

import com.tai.dto.request.AssignPaymentRequest;
import com.tai.dto.request.CreatePaymentRequest;
import com.tai.dto.request.UpdatePaymentRequest;
import com.tai.dto.response.PaymentResponse;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

public interface PaymentService {

    PaymentResponse create(CreatePaymentRequest request);

    PaymentResponse getById(Long id);

    List<PaymentResponse> getAll();

    List<PaymentResponse> getByFlat(Long flatId);

    List<PaymentResponse> getByFlatAndPeriod(Long flatId, LocalDate from, LocalDate to);

    List<PaymentResponse> getUnassigned();

    PaymentResponse update(Long id, UpdatePaymentRequest request);

    PaymentResponse assign(Long id, AssignPaymentRequest request);

    List<PaymentResponse> importFromCsv(MultipartFile file);

    void delete(Long id);
}
