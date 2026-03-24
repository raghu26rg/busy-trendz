package com.example.ecommerce.controller;

import com.example.ecommerce.dto.AddToCartRequest;
import com.example.ecommerce.dto.CartResponse;
import com.example.ecommerce.dto.UpdateCartItemRequest;
import com.example.ecommerce.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

  private final CartService cartService;

  public CartController(CartService cartService) {
    this.cartService = cartService;
  }

  @GetMapping
  public ResponseEntity<CartResponse> myCart() {
    return ResponseEntity.ok(cartService.getMyCart());
  }

  @PostMapping("/items")
  public ResponseEntity<CartResponse> add(@Valid @RequestBody AddToCartRequest req) {
    return ResponseEntity.ok(cartService.addToCart(req));
  }

  @PutMapping("/items/{id}")
  public ResponseEntity<CartResponse> updateQuantity(
      @PathVariable Long id,
      @Valid @RequestBody UpdateCartItemRequest req
  ) {
    return ResponseEntity.ok(cartService.updateQuantity(id, req));
  }

  @DeleteMapping("/items/{id}")
  public ResponseEntity<CartResponse> remove(@PathVariable Long id) {
    return ResponseEntity.ok(cartService.removeItem(id));
  }
}

