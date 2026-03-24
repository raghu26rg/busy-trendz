const WISHLIST_KEY = 'wishlist_product_ids_v1'

function readWishlistIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.map((id) => String(id)) : []
  } catch {
    return []
  }
}

function writeWishlistIds(ids) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify([...new Set(ids.map((id) => String(id)))]))
}

export function getWishlistIds() {
  return readWishlistIds()
}

export function isWishlisted(productId) {
  return readWishlistIds().includes(String(productId))
}

export function toggleWishlist(productId) {
  const id = String(productId)
  const ids = readWishlistIds()
  const exists = ids.includes(id)
  const next = exists ? ids.filter((x) => x !== id) : [id, ...ids]
  writeWishlistIds(next)
  return { ids: next, added: !exists }
}

