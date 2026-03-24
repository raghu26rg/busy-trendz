import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMyCart, removeCartItem, updateCartItem } from '../api/cartApi'
import { checkout } from '../api/orderApi'

export default function CartPage() {
  const nav = useNavigate()
  const [cart, setCart] = useState({ items: [], totalAmount: 0, totalItems: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)

  async function loadCart() {
    setLoading(true)
    setError('')
    try {
      const res = await getMyCart()
      setCart(res.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load cart')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCart()
  }, [])

  async function onUpdateQty(itemId, quantity) {
    setError('')
    const next = Math.max(1, Number(quantity || 1))
    try {
      const res = await updateCartItem(itemId, { quantity: next })
      setCart(res.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update quantity')
    }
  }

  async function onRemove(itemId) {
    setError('')
    try {
      const res = await removeCartItem(itemId)
      setCart(res.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to remove item')
    }
  }

  async function onCheckout() {
    if (!cart.items.length) return
    setPlacing(true)
    setError('')
    try {
      await checkout()
      nav('/orders', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Checkout failed')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="container">
      <h2 className="section-title">My Cart</h2>
      {error ? <div className="error">{error}</div> : null}

      {loading ? <p className="muted">Loading cart...</p> : null}

      {!loading && cart.items.length === 0 ? (
        <div className="card empty-cart-wrap">
          <img
            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-empty-cart-img.png"
            alt="cart empty"
            className="empty-cart-image"
          />
          <h3 className="empty-cart-title">Your Cart Is Empty</h3>
          <Link className="btn btn-primary" to="/dashboard">
            Shop Now
          </Link>
        </div>
      ) : null}

      {!loading && cart.items.length > 0 ? (
        <div className="layout" style={{ gridTemplateColumns: 'minmax(0, 1fr) 320px' }}>
          <section className="form">
            {cart.items.map((item) => (
              <div key={item.id} className="card row" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img className="product-image" style={{ width: 100, marginBottom: 0 }} src={item.productImageUrl || 'https://via.placeholder.com/600x400?text=Product'} alt={item.productName} />
                  <div>
                    <div className="card-title" style={{ margin: 0 }}>{item.productName}</div>
                    <div className="muted">Unit: ₹ {Number(item.unitPrice || 0).toLocaleString('en-IN')}</div>
                    <div className="muted">Subtotal: ₹ {Number(item.subtotal || 0).toLocaleString('en-IN')}</div>
                  </div>
                </div>

                <div className="row">
                  <button
                    className="btn"
                    onClick={() => onUpdateQty(item.id, Math.max(1, item.quantity - 1))}
                    disabled={item.quantity <= 1}
                    type="button"
                  >
                    -
                  </button>
                  <div className="card" style={{ minWidth: 56, textAlign: 'center', padding: '8px 10px' }}>
                    {item.quantity}
                  </div>
                  <button
                    className="btn"
                    onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                    type="button"
                  >
                    +
                  </button>
                  <button className="btn btn-danger" onClick={() => onRemove(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </section>

          <aside className="form-card">
            <h3 style={{ marginTop: 0 }}>Summary</h3>
            <p className="muted">Items: {cart.totalItems}</p>
            <p className="card-price">₹ {Number(cart.totalAmount || 0).toLocaleString('en-IN')}</p>
            <button className="btn btn-primary" disabled={placing} onClick={onCheckout}>
              {placing ? 'Placing order...' : 'Checkout'}
            </button>
          </aside>
        </div>
      ) : null}
    </div>
  )
}

