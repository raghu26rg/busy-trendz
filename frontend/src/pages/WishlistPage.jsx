import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { listProducts } from '../api/productApi'
import { getWishlistIds, toggleWishlist } from '../api/wishlistApi'
import { addToCart } from '../api/cartApi'

export default function WishlistPage() {
  const [products, setProducts] = useState([])
  const [wishlistIds, setWishlistIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        const ids = getWishlistIds()
        setWishlistIds(ids)
        const res = await listProducts()
        const all = res.data || []
        setProducts(all.filter((p) => ids.includes(String(p.id))))
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load wishlist')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  function onToggleWishlist(productId) {
    const result = toggleWishlist(productId)
    setWishlistIds(result.ids)
    setProducts((prev) => prev.filter((p) => String(p.id) !== String(productId)))
  }

  async function onAddToCart(productId) {
    setError('')
    try {
      await addToCart({ productId, quantity: 1 })
      window.alert('Added to cart')
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to add item to cart')
    }
  }

  return (
    <div className="container">
      <h2 className="section-title">Wishlist</h2>
      {error ? <div className="error">{error}</div> : null}

      {loading ? <p className="muted">Loading wishlist...</p> : null}

      {!loading && products.length === 0 ? (
        <div className="card">
          <p className="muted">Your wishlist is empty.</p>
          <Link className="btn btn-primary" to="/dashboard">
            Browse products
          </Link>
        </div>
      ) : null}

      {!loading && products.length > 0 ? (
        <div className="grid">
          {products.map((p) => (
            <div key={p.id} className="card">
              <Link className="product-link-block" to={`/products/${p.id}`}>
                <ProductCard
                  product={p}
                  showWishlist
                  wishlisted={wishlistIds.includes(String(p.id))}
                  onToggleWishlist={() => onToggleWishlist(p.id)}
                />
              </Link>
              <div className="row" style={{ marginTop: 10 }}>
                <button className="btn btn-primary" onClick={() => onAddToCart(p.id)}>
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

