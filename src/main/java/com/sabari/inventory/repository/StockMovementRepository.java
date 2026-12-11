package com.sabari.inventory.repository;

import com.sabari.inventory.model.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findTop20ByOrderByCreatedAtDesc();
    void deleteByProductId(Long productId);
}
