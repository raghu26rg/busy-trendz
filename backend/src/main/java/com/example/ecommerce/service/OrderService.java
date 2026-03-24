package com.example.ecommerce.service;

import com.example.ecommerce.dto.OrderItemResponse;
import com.example.ecommerce.dto.OrderResponse;
import com.example.ecommerce.entity.*;
import com.example.ecommerce.repository.OrderRepository;
import com.example.ecommerce.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

  private final OrderRepository orderRepository;
  private final CartService cartService;
  private final UserRepository userRepository;

  public OrderService(
      OrderRepository orderRepository,
      CartService cartService,
      UserRepository userRepository
  ) {
    this.orderRepository = orderRepository;
    this.cartService = cartService;
    this.userRepository = userRepository;
  }

  private User currentUser() {
    String username = SecurityContextHolder.getContext().getAuthentication().getName();
    return userRepository.findByUsername(username)
        .orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  @Transactional
  public OrderResponse checkout() {
    User user = currentUser();
    List<CartItem> cartItems = cartService.getCurrentUserCartItems();
    if (cartItems.isEmpty()) {
      throw new IllegalArgumentException("Cart is empty");
    }

    Order order = new Order();
    order.setUser(user);
    order.setStatus(OrderStatus.PLACED);

    List<OrderItem> orderItems = new ArrayList<>();
    BigDecimal totalAmount = BigDecimal.ZERO;
    for (CartItem cartItem : cartItems) {
      OrderItem oi = new OrderItem();
      oi.setOrder(order);
      oi.setProduct(cartItem.getProduct());
      oi.setQuantity(cartItem.getQuantity());
      oi.setUnitPrice(cartItem.getProduct().getPrice());
      oi.setSubtotal(cartItem.getProduct().getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())));
      orderItems.add(oi);
      totalAmount = totalAmount.add(oi.getSubtotal());
    }

    order.setItems(orderItems);
    order.setTotalAmount(totalAmount);

    Order saved = orderRepository.save(order);
    cartService.clearMyCart();
    return toResponse(saved);
  }

  @Transactional(readOnly = true)
  public List<OrderResponse> myOrders() {
    return orderRepository.findByUserIdOrderByCreatedAtDesc(currentUser().getId()).stream()
        .map(this::toResponse)
        .toList();
  }

  private OrderResponse toResponse(Order order) {
    OrderResponse response = new OrderResponse();
    response.setId(order.getId());
    response.setStatus(order.getStatus().name());
    response.setTotalAmount(order.getTotalAmount());
    response.setCreatedAt(order.getCreatedAt());
    response.setItems(order.getItems().stream().map(this::toItemResponse).toList());
    return response;
  }

  private OrderItemResponse toItemResponse(OrderItem item) {
    OrderItemResponse response = new OrderItemResponse();
    response.setId(item.getId());
    response.setProductId(item.getProduct().getId());
    response.setProductName(item.getProduct().getName());
    response.setProductImageUrl(item.getProduct().getImageUrl());
    response.setQuantity(item.getQuantity());
    response.setUnitPrice(item.getUnitPrice());
    response.setSubtotal(item.getSubtotal());
    return response;
  }
}

