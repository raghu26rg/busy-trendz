import api from './apiClient'
import { clearFakeCart, readFakeCartResponse } from './cartApi'

const USE_FAKE_PRODUCTS = import.meta.env.VITE_USE_FAKE_PRODUCTS === 'true'
const ORDERS_KEY = 'fake_orders_v1'

function mockResponse(data, delayMs = 120) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ data }), delayMs)
  })
}

function readOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
}

function checkoutFake() {
  const cart = readFakeCartResponse()
  if (!cart.items.length) {
    return Promise.reject(new Error('Cart is empty'))
  }

  const order = {
    id: Date.now(),
    status: 'PLACED',
    totalAmount: cart.totalAmount,
    createdAt: new Date().toISOString(),
    items: cart.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productImageUrl: item.productImageUrl,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal
    }))
  }

  writeOrders([order, ...readOrders()])
  clearFakeCart()
  return mockResponse(order)
}

export function checkout() {
  if (USE_FAKE_PRODUCTS) {
    return checkoutFake()
  }

  return api.post('/api/orders/checkout').catch(() => checkoutFake())
}

export function listMyOrders() {
  if (USE_FAKE_PRODUCTS) {
    return mockResponse(readOrders())
  }

  return api.get('/api/orders/me').catch(() => mockResponse(readOrders()))
}

