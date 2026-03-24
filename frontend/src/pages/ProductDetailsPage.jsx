import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { listProducts } from '../api/productApi'
import { addToCart } from '../api/cartApi'
import { hasRole } from '../utils/auth'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const isAdmin = hasRole('ROLE_ADMIN')

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProduct() {
      setLoading(true)
      setError('')
      try {
        const res = await listProducts()
        const found = (res.data || []).find((item) => String(item.id) === String(id))
        if (!found) {
          setError('Product not found')
          setProduct(null)
        } else {
          setProduct(found)
        }
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load product')
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [id])

  async function onAddToCart() {
    if (!product) return
    setError('')
    try {
      await addToCart({ productId: product.id, quantity: 1 })
      window.alert('Added to cart')
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to add item to cart')
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p className="muted">Loading product details...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container">
        {error ? <div className="error">{error}</div> : null}
        <Link className="link" to="/dashboard">Back to products</Link>
      </div>
    )
  }

  return (
    <div className="container">
      {error ? <div className="error">{error}</div> : null}
      <div className="card details-wrap">
        <img
          src={product.imageUrl || 'https://via.placeholder.com/600x400?text=Product'}
          alt={product.name}
          className="details-image"
          onError={(e) => {
            e.currentTarget.src = 'https://via.placeholder.com/600x400?text=Product'
          }}
        />
        <div className="details-info">
          <h2 style={{ marginTop: 0 }}>{product.name}</h2>
          <div className="product-tag" style={{ display: 'inline-block', marginBottom: 12 }}>
            {product.category || 'General'}
          </div>
          <p className="card-desc" style={{ minHeight: 0 }}>{product.description}</p>
          <p className="card-price">₹ {Number(product.price || 0).toLocaleString('en-IN')}</p>
          <div className="row">
            {!isAdmin ? (
              <button className="btn btn-primary" onClick={onAddToCart}>
                Add to Cart
              </button>
            ) : null}
            <Link className="btn" to="/dashboard">
              Back
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

