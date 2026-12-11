package com.sabari.inventory.controller;

import com.sabari.inventory.repository.ProductRepository;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin
public class DashboardController {
    private final ProductRepository products;

    public DashboardController(ProductRepository products) {
        this.products = products;
    }

    @GetMapping
    public Map<String, Object> summary() {
        var all = products.findAll();
        int totalUnits = all.stream().mapToInt(p -> p.getQuantity()).sum();
        long lowStock = all.stream().filter(p -> p.getQuantity() <= p.getReorderLevel()).count();
        BigDecimal stockValue = all.stream()
                .map(p -> p.getPrice().multiply(BigDecimal.valueOf(p.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
                "totalProducts", all.size(),
                "totalUnits", totalUnits,
                "lowStockProducts", lowStock,
                "stockValue", stockValue
        );
    }
}
