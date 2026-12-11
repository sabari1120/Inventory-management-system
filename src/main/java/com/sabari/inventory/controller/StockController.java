package com.sabari.inventory.controller;

import com.sabari.inventory.dto.StockRequest;
import com.sabari.inventory.model.Product;
import com.sabari.inventory.model.StockMovement;
import com.sabari.inventory.repository.ProductRepository;
import com.sabari.inventory.repository.StockMovementRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin
public class StockController {
    private final ProductRepository products;
    private final StockMovementRepository movements;

    public StockController(ProductRepository products, StockMovementRepository movements) {
        this.products = products;
        this.movements = movements;
    }

    @PostMapping("/in")
    @Transactional
    public Product stockIn(@Valid @RequestBody StockRequest request) {
        Product product = getProduct(request.getProductId());
        product.setQuantity(product.getQuantity() + request.getQuantity());
        products.save(product);
        movements.save(new StockMovement(product, "IN", request.getQuantity(), request.getNote()));
        return product;
    }

    @PostMapping("/out")
    @Transactional
    public Product stockOut(@Valid @RequestBody StockRequest request) {
        Product product = getProduct(request.getProductId());
        if (product.getQuantity() < request.getQuantity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Not enough stock available");
        }
        product.setQuantity(product.getQuantity() - request.getQuantity());
        products.save(product);
        movements.save(new StockMovement(product, "OUT", request.getQuantity(), request.getNote()));
        return product;
    }

    @GetMapping("/movements")
    public List<StockMovement> getMovements() {
        return movements.findTop20ByOrderByCreatedAtDesc();
    }

    private Product getProduct(Long id) {
        return products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }
}
