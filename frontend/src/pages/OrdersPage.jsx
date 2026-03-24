import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listMyOrders } from '../api/orderApi'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadOrders() {
    setLoading(true)
    setError('')
    try {
      const res = await listMyOrders()
      setOrders(res.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  return (
    <div className="container">
      <h2 className="section-title">My Orders</h2>
      {error ? <div className="error">{error}</div> : null}
      {loading ? <p className="muted">Loading orders...</p> : null}

      {!loading && orders.length === 0 ? (
        <div className="card">
          <p className="muted">No orders yet.</p>
          <Link className="link" to="/dashboard">Shop now</Link>
        </div>
      ) : null}

      {!loading ? (
        <div className="form">
          {orders.map((order) => (
            <div key={order.id} className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <strong>Order #{order.id}</strong>
                  <div className="muted">{new Date(order.createdAt).toLocaleString()}</div>
                </div>
                <div>
                  <div className="product-tag">{order.status}</div>
                  <div className="card-price">₹ {Number(order.totalAmount || 0).toLocaleString('en-IN')}</div>
                </div>
              </div>
              <div className="form" style={{ marginTop: 10 }}>
                {order.items.map((item) => (
                  <div key={item.id} className="row" style={{ justifyContent: 'space-between' }}>
                    <div>{item.productName} x {item.quantity}</div>
                    <div>₹ {Number(item.subtotal || 0).toLocaleString('en-IN')}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

