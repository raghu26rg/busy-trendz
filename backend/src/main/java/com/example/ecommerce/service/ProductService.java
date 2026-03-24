package com.example.ecommerce.service;

import com.example.ecommerce.dto.ProductRequest;
import com.example.ecommerce.dto.ProductResponse;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

  private final ProductRepository productRepository;

  public ProductService(ProductRepository productRepository) {
    this.productRepository = productRepository;
  }

  public List<ProductResponse> listProducts() {
    return productRepository.findAll().stream().map(this::toResponse).toList();
  }

  public ProductResponse create(ProductRequest req) {
    Product p = new Product();
    p.setName(req.getName());
    p.setCategory(req.getCategory());
    p.setDescription(req.getDescription());
    p.setImageUrl(req.getImageUrl());
    p.setPrice(req.getPrice());

    Product saved = productRepository.save(p);
    return toResponse(saved);
  }

  public ProductResponse update(Long id, ProductRequest req) {
    Product existing = productRepository.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Product not found"));

    existing.setName(req.getName());
    existing.setCategory(req.getCategory());
    existing.setDescription(req.getDescription());
    existing.setImageUrl(req.getImageUrl());
    existing.setPrice(req.getPrice());

    return toResponse(productRepository.save(existing));
  }

  public void delete(Long id) {
    if (!productRepository.existsById(id)) {
      throw new IllegalArgumentException("Product not found");
    }
    productRepository.deleteById(id);
  }

  private ProductResponse toResponse(Product p) {
    return new ProductResponse(
        p.getId(),
        p.getName(),
        p.getCategory(),
        p.getDescription(),
        p.getImageUrl(),
        p.getPrice()
    );
  }
}

