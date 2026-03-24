import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { createProduct, deleteProduct, listProducts, updateProduct } from '../api/productApi'
import { addToCart } from '../api/cartApi'
import { getWishlistIds, toggleWishlist } from '../api/wishlistApi'
import ProductCard from '../components/ProductCard'
import { decodeJwt, getToken, hasRole } from '../utils/auth'

export default function DashboardPage() {
  const isAdmin = hasRole('ROLE_ADMIN')
  const username = useMemo(() => {
    try {
      const decoded = decodeJwt(getToken())
      return decoded?.sub || 'User'
    } catch {
      return 'User'
    }
  }, [])

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Create form state (admin only)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newImageUrl, setNewImageUrl] = useState('')
  const [newPrice, setNewPrice] = useState('')

  // Edit state (admin only)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editCategory, setEditCategory] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editImageUrl, setEditImageUrl] = useState('')
  const [editPrice, setEditPrice] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('latest')
  const [wishlistIds, setWishlistIds] = useState([])

  const adminControlsEnabled = useMemo(() => isAdmin, [isAdmin])

  function parsePriceInput(raw) {
    // Allow users to type prices like "1,00,000" or "100000.50".
    const normalized = String(raw ?? '').replace(/,/g, '').trim()
    if (!normalized) return NaN
    return Number(normalized)
  }

  async function loadProducts() {
    setLoading(true)
    setError('')
    try {
      const res = await listProducts()
      setProducts(res.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
    setWishlistIds(getWishlistIds())
  }, [])

  useEffect(() => {
    const onStorage = () => setWishlistIds(getWishlistIds())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  async function onCreate(e) {
    e.preventDefault()
    setError('')

    const parsedPrice = parsePriceInput(newPrice)
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid non-negative price')
      return
    }

    try {
      await createProduct({
        name: newName,
        category: newCategory,
        description: newDescription,
        imageUrl: newImageUrl,
        price: parsedPrice
      })
      setNewName('')
      setNewCategory('')
      setNewDescription('')
      setNewImageUrl('')
      setNewPrice('')
      await loadProducts()
    } catch (err) {
      const fieldErrors = err?.response?.data?.fieldErrors
      if (fieldErrors?.price) {
        setError(fieldErrors.price)
      } else {
        setError(err?.response?.data?.message || 'Failed to create product')
      }
    }
  }

  function onStartEdit(p) {
    setEditingId(p.id)
    setEditName(p.name || '')
    setEditCategory(p.category || '')
    setEditDescription(p.description || '')
    setEditImageUrl(p.imageUrl || '')
    setEditPrice(String(p.price ?? ''))
  }

  function onCancelEdit() {
    setEditingId(null)
    setEditName('')
    setEditCategory('')
    setEditDescription('')
    setEditImageUrl('')
    setEditPrice('')
  }

  async function onSaveEdit(e) {
    e.preventDefault()
    setError('')

    const parsedPrice = parsePriceInput(editPrice)
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid non-negative price')
      return
    }

    try {
      await updateProduct(editingId, {
        name: editName,
        category: editCategory,
        description: editDescription,
        imageUrl: editImageUrl,
        price: parsedPrice
      })
      onCancelEdit()
      await loadProducts()
    } catch (err) {
      const fieldErrors = err?.response?.data?.fieldErrors
      if (fieldErrors?.price) {
        setError(fieldErrors.price)
      } else {
        setError(err?.response?.data?.message || 'Failed to update product')
      }
    }
  }

  async function onDelete(id) {
    if (!window.confirm('Delete this product?')) return
    setError('')
    try {
      await deleteProduct(id)
      await loadProducts()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete product')
    }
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

  function onToggleWishlist(productId) {
    const result = toggleWishlist(productId)
    setWishlistIds(result.ids)
  }

  const categories = useMemo(() => {
    const values = [...new Set(products.map((p) => (p.category || '').trim()).filter(Boolean))]
    return ['All', ...values]
  }, [products])

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    let next = [...products]

    if (selectedCategory !== 'All') {
      next = next.filter((p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase())
    }

    if (query) {
      next = next.filter((p) =>
        [p.name, p.description, p.category].some((value) =>
          String(value || '').toLowerCase().includes(query)
        )
      )
    }

    if (sortBy === 'priceAsc') {
      next.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
    } else if (sortBy === 'priceDesc') {
      next.sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
    } else if (sortBy === 'nameAsc') {
      next.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
    } else if (sortBy === 'nameDesc') {
      next.sort((a, b) => String(b.name || '').localeCompare(String(a.name || '')))
    } else {
      // Keep source order for "latest"; fake products are already prepended on create.
    }

    return next
  }, [products, searchQuery, selectedCategory, sortBy])

  const filterControls = (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="row">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products, descriptions, categories"
        />
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="latest">Latest</option>
          <option value="priceAsc">Price: Low to High</option>
          <option value="priceDesc">Price: High to Low</option>
          <option value="nameAsc">Name: A-Z</option>
          <option value="nameDesc">Name: Z-A</option>
        </select>
      </div>
    </div>
  )

  return (
    <div className="container">
      <h2 className="section-title">Products</h2>
      {error ? <div className="error">{error}</div> : null}

      <div className="layout">
        {adminControlsEnabled ? (
          <aside className="form-card">
            <h3 style={{ marginTop: 4, marginBottom: 10 }}>Add Product</h3>
            <form className="form" onSubmit={onCreate}>
              <label>Name</label>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} />

              <label>Category</label>
              <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Mobiles, Laptops, Audio..." />

              <label>Description</label>
              <textarea
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />

              <label>Image URL</label>
              <input value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} placeholder="https://..." />

              <label>Price</label>
              <input value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="100000 or 1,00,000" />

              <button className="btn btn-primary" type="submit">
                Add
              </button>
            </form>
          </aside>
        ) : (
          <aside className="form-card">
            <h3 style={{ marginTop: 4, marginBottom: 8 }}>Welcome, {username}</h3>
            <p className="muted">You can browse products. Admin-only actions are hidden.</p>
            <div style={{ marginTop: 12 }}>{filterControls}</div>
          </aside>
        )}

        <section>
          {adminControlsEnabled ? filterControls : null}

          {loading ? <p className="muted">Loading products...</p> : null}

          {!loading && filteredProducts.length === 0 ? <p className="muted">No products match your filters.</p> : null}

          {!loading ? (
            <div className="grid">
              {filteredProducts.map((p) => (
                <div key={p.id} className="card">
                  {editingId === p.id ? (
                    <form className="form" onSubmit={onSaveEdit}>
                      <label>Name</label>
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} />

                      <label>Category</label>
                      <input value={editCategory} onChange={(e) => setEditCategory(e.target.value)} />

                      <label>Description</label>
                      <textarea
                        rows={3}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />

                      <label>Image URL</label>
                      <input value={editImageUrl} onChange={(e) => setEditImageUrl(e.target.value)} />

                      <label>Price</label>
                      <input value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />

                      <div className="row">
                        <button className="btn btn-primary" type="submit">
                          Save
                        </button>
                        <button className="btn" type="button" onClick={onCancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <Link className="product-link-block" to={`/products/${p.id}`}>
                        <ProductCard
                          product={p}
                          showWishlist={!adminControlsEnabled}
                          wishlisted={wishlistIds.includes(String(p.id))}
                          onToggleWishlist={() => onToggleWishlist(p.id)}
                        />
                      </Link>
                      {adminControlsEnabled ? (
                        <div className="row" style={{ marginTop: 10 }}>
                          <button className="btn btn-secondary" onClick={() => onStartEdit(p)}>
                            Edit
                          </button>
                          <button className="btn btn-danger" onClick={() => onDelete(p.id)}>
                            Delete
                          </button>
                        </div>
                      ) : (
                        <div className="row" style={{ marginTop: 10 }}>
                          <button className="btn btn-primary" onClick={() => onAddToCart(p.id)}>
                            Add to Cart
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}

