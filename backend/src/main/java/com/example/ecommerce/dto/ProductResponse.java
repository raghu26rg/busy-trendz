package com.example.ecommerce.dto;

import java.math.BigDecimal;

public class ProductResponse {
  private Long id;
  private String name;
  private String category;
  private String description;
  private String imageUrl;
  private BigDecimal price;

  public ProductResponse() {}

  public ProductResponse(Long id, String name, String category, String description, String imageUrl, BigDecimal price) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.description = description;
    this.imageUrl = imageUrl;
    this.price = price;
  }

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }

  public String getName() { return name; }
  public void setName(String name) { this.name = name; }

  public String getCategory() { return category; }
  public void setCategory(String category) { this.category = category; }

  public String getDescription() { return description; }
  public void setDescription(String description) { this.description = description; }

  public String getImageUrl() { return imageUrl; }
  public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

  public BigDecimal getPrice() { return price; }
  public void setPrice(BigDecimal price) { this.price = price; }
}

