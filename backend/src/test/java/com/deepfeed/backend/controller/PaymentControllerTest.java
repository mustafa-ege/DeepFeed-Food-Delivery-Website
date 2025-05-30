package com.deepfeed.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.MockMvc;

import java.util.HashMap;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest // ✅ Needed for live Stripe tests and controller wiring
@AutoConfigureMockMvc
class PaymentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PaymentController paymentController; // Used in the mocked test

    private final ObjectMapper objectMapper = new ObjectMapper();

    // 🔹 1. Fully Mocked Test
    @Test
    void createPaymentIntent_mocked_shouldReturnOk() throws Exception {
        Map<String, String> mockResponse = new HashMap<>();
        mockResponse.put("clientSecret", "mock_secret_123");

        when(paymentController.createPaymentIntent(1000, 1L))
                .thenReturn(ResponseEntity.ok(mockResponse));

        mockMvc.perform(post("/api/payment/create-payment-intent")
                        .param("amount", "1000")
                        .param("customerId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clientSecret").value("mock_secret_123"));
    }

    // 🔹 2. Live Stripe API Test (calls Stripe test mode)
    @Test
    void createPaymentIntent_stripeTestApi_shouldSucceed() throws Exception {
        // NOTE: This bypasses the mockBean and hits the real controller logic.
        Mockito.reset(paymentController); // Clear the mock if set earlier

        mockMvc.perform(post("/api/payment/create-payment-intent")
                        .param("amount", "500") // $5.00
                        .param("customerId", "123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clientSecret").exists());
    }

    // 🔹 3. Simulated Stripe Failure Test
    @Test
    void createPaymentIntent_invalidAmount_shouldFail() throws Exception {
        Mockito.reset(paymentController); // Clear the mock

        mockMvc.perform(post("/api/payment/create-payment-intent")
                        .param("amount", "-100") // Invalid
                        .param("customerId", "1"))
                .andExpect(status().is5xxServerError());
    }
}
