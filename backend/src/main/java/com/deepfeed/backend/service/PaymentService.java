package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Payment;
import com.deepfeed.backend.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;

    // Save a new payment
    public Payment recordPayment(Order order, BigDecimal amount, String status, String method, String transactionId) {
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(amount);
        payment.setStatus(status);
        payment.setPaymentMethod(method);
        payment.setTransactionId(transactionId);
        payment.setCreatedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());

        return paymentRepository.save(payment); // save
    }

    // Find payment by ID
    public Optional<Payment> getPaymentById(Long paymentId) {
        return paymentRepository.findById(paymentId); // findById
    }

    // Delete payment by ID
    public void deletePayment(Long paymentId) {
        paymentRepository.deleteById(paymentId); // deleteById
    }

    // List all payments
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll(); // findAll
    }
}
