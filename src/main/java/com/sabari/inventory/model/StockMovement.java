package com.sabari.inventory.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_movements")
public class StockMovement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false, length = 10)
    private String type;

    @Column(nullable = false)
    private Integer quantity;

    @Column(length = 250)
    private String note;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public StockMovement() {}
    public StockMovement(Product product, String type, Integer quantity, String note) {
        this.product = product;
        this.type = type;
        this.quantity = quantity;
        this.note = note;
        this.createdAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getType() { return type; }
    public Integer getQuantity() { return quantity; }
    public String getNote() { return note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
