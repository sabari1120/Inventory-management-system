package com.sabari.inventory.controller;

import com.sabari.inventory.model.Product;
import com.sabari.inventory.repository.ProductRepository;
import com.sabari.inventory.repository.StockMovementRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin
public class ProductController {
    private final ProductRepository repository;
    private final StockMovementRepository movements;

    public ProductController(ProductRepository repository, StockMovementRepository movements) {
        this.repository = repository;
        this.movements = movements;
    }

    @GetMapping
    public List<Product> getProducts(@RequestParam(required = false) String search) {
        if (search == null || search.isBlank()) return repository.findAll();
        return repository.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(search, search);
    }

    @GetMapping("/{id}")
    public Product getProduct(@PathVariable Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(@Valid @RequestBody Product product) {
        product.setId(null);
        if (repository.existsBySkuIgnoreCase(product.getSku())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }
        return repository.save(product);
    }

    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Long id, @Valid @RequestBody Product input) {
        Product existing = getProduct(id);
        if (!existing.getSku().equalsIgnoreCase(input.getSku())
                && repository.existsBySkuIgnoreCase(input.getSku())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }
        existing.setName(input.getName());
        existing.setSku(input.getSku());
        existing.setCategory(input.getCategory());
        existing.setPrice(input.getPrice());
        existing.setQuantity(input.getQuantity());
        existing.setReorderLevel(input.getReorderLevel());
        return repository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteProduct(@PathVariable Long id) {
        Product product = getProduct(id);
        // Remove this product's movement rows first to satisfy the database foreign key.
        movements.deleteByProductId(id);
        repository.delete(product);
    }
}
