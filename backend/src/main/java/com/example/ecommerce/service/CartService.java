package com.example.ecommerce.service;

import com.example.ecommerce.dto.*;
import com.example.ecommerce.entity.CartItem;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repository.CartItemRepository;
import com.example.ecommerce.repository.ProductRepository;
import com.example.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.core.context.SecurityContextHolder;
import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

  private final CartItemRepository cartItemRepository;
  private final ProductRepository productRepository;
  private final UserRepository userRepository;

  public CartService(
      CartItemRepository cartItemRepository,
      ProductRepository productRepository,
      UserRepository userRepository
  ) {
    this.cartItemRepository = cartItemRepository;
    this.productRepository = productRepository;
    this.userRepository = userRepository;
  }

  private User currentUser() {
    String username = SecurityContextHolder.getContext().getAuthentication().getName();
    return userRepository.findByUsername(username)
        .orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  @Transactional(readOnly = true)
  public CartResponse getMyCart() {
    return toCartResponse(cartItemRepository.findByUserId(currentUser().getId()));
  }

  @Transactional
  public CartResponse addToCart(AddToCartRequest req) {
    User user = currentUser();
    Product product = productRepository.findById(req.getProductId())
        .orElseThrow(() -> new IllegalArgumentException("Product not found"));

    CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId())
        .orElseGet(() -> {
          CartItem ci = new CartItem();
          ci.setUser(user);
          ci.setProduct(product);
          ci.setQuantity(0);
          return ci;
        });

    item.setQuantity(item.getQuantity() + req.getQuantity());
    cartItemRepository.save(item);
    return getMyCart();
  }

  @Transactional
  public CartResponse updateQuantity(Long cartItemId, UpdateCartItemRequest req) {
    User user = currentUser();
    CartItem item = cartItemRepository.findById(cartItemId)
        .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));

    if (!item.getUser().getId().equals(user.getId())) {
      throw new IllegalArgumentException("Cart item does not belong to current user");
    }

    item.setQuantity(req.getQuantity());
    cartItemRepository.save(item);
    return getMyCart();
  }

  @Transactional
  public CartResponse removeItem(Long cartItemId) {
    User user = currentUser();
    CartItem item = cartItemRepository.findById(cartItemId)
        .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));

    if (!item.getUser().getId().equals(user.getId())) {
      throw new IllegalArgumentException("Cart item does not belong to current user");
    }

    cartItemRepository.delete(item);
    return getMyCart();
  }

  @Transactional
  public void clearMyCart() {
    cartItemRepository.deleteByUserId(currentUser().getId());
  }

  @Transactional(readOnly = true)
  public List<CartItem> getCurrentUserCartItems() {
    return cartItemRepository.findByUserId(currentUser().getId());
  }

  private CartResponse toCartResponse(List<CartItem> items) {
    List<CartItemResponse> itemResponses = items.stream().map(this::toItemResponse).toList();
    BigDecimal totalAmount = itemResponses.stream()
        .map(CartItemResponse::getSubtotal)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    int totalItems = itemResponses.stream()
        .map(CartItemResponse::getQuantity)
        .reduce(0, Integer::sum);

    CartResponse res = new CartResponse();
    res.setItems(itemResponses);
    res.setTotalAmount(totalAmount);
    res.setTotalItems(totalItems);
    return res;
  }

  private CartItemResponse toItemResponse(CartItem item) {
    BigDecimal price = item.getProduct().getPrice();
    BigDecimal subtotal = price.multiply(BigDecimal.valueOf(item.getQuantity()));

    CartItemResponse res = new CartItemResponse();
    res.setId(item.getId());
    res.setProductId(item.getProduct().getId());
    res.setProductName(item.getProduct().getName());
    res.setProductImageUrl(item.getProduct().getImageUrl());
    res.setUnitPrice(price);
    res.setQuantity(item.getQuantity());
    res.setSubtotal(subtotal);
    return res;
  }
}

