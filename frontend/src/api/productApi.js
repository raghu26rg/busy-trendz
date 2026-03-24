import api from './apiClient'
import { FILE_PRODUCTS } from '../data/products'

const USE_FAKE_PRODUCTS = import.meta.env.VITE_USE_FAKE_PRODUCTS === 'true'
let fakeProducts = [...FILE_PRODUCTS]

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

function mockResponse(data, delayMs = 300) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ data }), delayMs)
  })
}

export function listProducts() {
  if (USE_FAKE_PRODUCTS) {
    return mockResponse(fakeProducts)
  }

  // Fallback for demos: if backend list call fails, show sample products.
  return api.get('/api/products').catch(() => mockResponse(fakeProducts, 120))
}

export function createProduct(payload) {
  if (USE_FAKE_PRODUCTS) {
    const created = { ...payload, id: uuidv4() }
    fakeProducts = [created, ...fakeProducts]
    return mockResponse(created)
  }
  return api.post('/api/products', payload)
}

export function updateProduct(id, payload) {
  if (USE_FAKE_PRODUCTS) {
    fakeProducts = fakeProducts.map((p) => (p.id === id ? { ...p, ...payload, id } : p))
    return mockResponse({ ...payload, id })
  }
  return api.put(`/api/products/${id}`, payload)
}

export function deleteProduct(id) {
  if (USE_FAKE_PRODUCTS) {
    fakeProducts = fakeProducts.filter((p) => p.id !== id)
    return mockResponse({ success: true, id })
  }
  return api.delete(`/api/products/${id}`)
}

