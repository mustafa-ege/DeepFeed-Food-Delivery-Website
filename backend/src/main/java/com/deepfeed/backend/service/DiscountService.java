package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Discount;
import com.deepfeed.backend.repository.DiscountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class DiscountService {
    
    private final DiscountRepository discountRepository;

    @Autowired
    public DiscountService(DiscountRepository discountRepository) {
        this.discountRepository = discountRepository;
    }

    public List<Discount> getAllDiscounts() {
        return discountRepository.findAll();
    }

    public List<Discount> getActiveDiscounts() {
        return discountRepository.findByActiveTrue();
    }

    public Optional<Discount> getDiscountById(Long id) {
        return discountRepository.findById(id);
    }

    public Optional<Discount> getDiscountByCode(String code) {
        return discountRepository.findByCodeAndActiveTrue(code);
    }

    public Discount createDiscount(Discount discount) {
        return discountRepository.save(discount);
    }

    public Optional<Discount> updateDiscount(Long id, Discount updatedDiscount) {
        return discountRepository.findById(id)
            .map(discount -> {
                discount.setName(updatedDiscount.getName());
                discount.setCode(updatedDiscount.getCode());
                discount.setPercentage(updatedDiscount.getPercentage());
                discount.setMinimumOrderValue(updatedDiscount.getMinimumOrderValue());
                discount.setMaximumDiscountAmount(updatedDiscount.getMaximumDiscountAmount());
                discount.setStartDate(updatedDiscount.getStartDate());
                discount.setEndDate(updatedDiscount.getEndDate());
                discount.setActive(updatedDiscount.isActive());
                return discountRepository.save(discount);
            });
    }

    public BigDecimal calculateDiscount(BigDecimal orderTotal, String discountCode) {
        Optional<Discount> discountOpt = getDiscountByCode(discountCode);
        
        if (discountOpt.isEmpty()) {
            return BigDecimal.ZERO;
        }

        Discount discount = discountOpt.get();
        
        if (discount.getMinimumOrderValue() != null && 
            orderTotal.compareTo(discount.getMinimumOrderValue()) < 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal discountAmount = orderTotal.multiply(discount.getPercentage())
            .divide(new BigDecimal("100"));

        if (discount.getMaximumDiscountAmount() != null && 
            discountAmount.compareTo(discount.getMaximumDiscountAmount()) > 0) {
            return discount.getMaximumDiscountAmount();
        }

        return discountAmount;
    }

    public void deleteDiscount(Long id) {
        discountRepository.deleteById(id);
    }
} 