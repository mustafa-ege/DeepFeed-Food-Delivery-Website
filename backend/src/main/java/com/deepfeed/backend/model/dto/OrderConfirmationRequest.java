package com.deepfeed.backend.model.dto;

import java.util.List;

public class OrderConfirmationRequest {
    public Long customerId;
    public String address;
    public String paymentIntentId;
    public List<CartItemDTO> cart;

    public static class CartItemDTO {
        public Long menuItemId;
        public int quantity;
    }
}
