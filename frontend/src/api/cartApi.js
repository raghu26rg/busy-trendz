import api from './apiClient'
import { FILE_PRODUCTS } from '../data/products'

const USE_FAKE_PRODUCTS = import.meta.env.VITE_USE_FAKE_PRODUCTS === 'true'
const CART_KEY = 'fake_cart_items_v1'

function uuidv4() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function mockResponse(data, delayMs = 120) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ data }), delayMs)
  })
}

function readFakeCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeFakeCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
}

function toCartResponse(rawItems) {
  const items = rawItems.map((item) => {
    const product = FILE_PRODUCTS.find((p) => p.id === item.productId) || {}
    const unitPrice = Number(product.price || 0)
    const quantity = Number(item.quantity || 1)
    return {
      id: item.id,
      productId: item.productId,
      productName: product.name || 'Product',
      productImageUrl: product.imageUrl || '',
      unitPrice,
      quantity,
      subtotal: unitPrice * quantity
    }
  })

  const totalAmount = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0)
  const totalItems = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  return { items, totalAmount, totalItems }
}

function getMyCartFake() {
  return mockResponse(toCartResponse(readFakeCart()))
}

export function getMyCart() {
  if (USE_FAKE_PRODUCTS) {
    return getMyCartFake()
  }

  // Demo fallback: if backend cart API fails, use local fake cart.
  return api.get('/api/cart').catch(() => getMyCartFake())
}

function addToCartFake(payload) {
  const productId = String(payload.productId)
  const qty = Math.max(1, Number(payload.quantity || 1))
  const items = readFakeCart()
  const existing = items.find((i) => i.productId === productId)
  if (existing) {
    existing.quantity += qty
  } else {
    items.push({ id: uuidv4(), productId, quantity: qty })
  }
  writeFakeCart(items)
  return getMyCartFake()
}

export function addToCart(payload) {
  if (USE_FAKE_PRODUCTS) {
    return addToCartFake(payload)
  }

  return api.post('/api/cart/items', payload).catch(() => addToCartFake(payload))
}

function updateCartItemFake(id, payload) {
  const nextQty = Math.max(1, Number(payload.quantity || 1))
  const items = readFakeCart().map((item) =>
    String(item.id) === String(id) ? { ...item, quantity: nextQty } : item
  )
  writeFakeCart(items)
  return getMyCartFake()
}

export function updateCartItem(id, payload) {
  if (USE_FAKE_PRODUCTS) {
    return updateCartItemFake(id, payload)
  }

  return api.put(`/api/cart/items/${id}`, payload).catch(() => updateCartItemFake(id, payload))
}

function removeCartItemFake(id) {
  const items = readFakeCart().filter((item) => String(item.id) !== String(id))
  writeFakeCart(items)
  return getMyCartFake()
}

export function removeCartItem(id) {
  if (USE_FAKE_PRODUCTS) {
    return removeCartItemFake(id)
  }

  return api.delete(`/api/cart/items/${id}`).catch(() => removeCartItemFake(id))
}

export function clearFakeCart() {
  writeFakeCart([])
}

export function readFakeCartResponse() {
  return toCartResponse(readFakeCart())
}

