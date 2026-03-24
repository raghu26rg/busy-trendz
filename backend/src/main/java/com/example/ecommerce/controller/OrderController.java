package com.example.ecommerce.controller;

import com.example.ecommerce.dto.OrderResponse;
import com.example.ecommerce.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

  private final OrderService orderService;

  public OrderController(OrderService orderService) {
    this.orderService = orderService;
  }

  @PostMapping("/checkout")
  public ResponseEntity<OrderResponse> checkout() {
    return ResponseEntity.ok(orderService.checkout());
  }

  @GetMapping("/me")
  public ResponseEntity<List<OrderResponse>> myOrders() {
    return ResponseEntity.ok(orderService.myOrders());
  }
}

