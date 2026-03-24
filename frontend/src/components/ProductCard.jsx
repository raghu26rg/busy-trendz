import React from 'react'

export default function ProductCard({ product, showWishlist = false, wishlisted = false, onToggleWishlist }) {
  const price = Number(product.price || 0).toLocaleString('en-IN')
  const imageUrl = product.imageUrl || 'https://via.placeholder.com/600x400?text=Product'

  return (
    <>
      <img
        src={imageUrl}
        alt={product.name}
        className="product-image"
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = 'https://via.placeholder.com/600x400?text=Product'
        }}
      />
      <div className="product-head">
        <div className="product-tag">Assured</div>
        <div className="row" style={{ gap: 6 }}>
          {product.category ? <div className="product-tag">{product.category}</div> : null}
          {showWishlist ? (
            <button
              className={`wishlist-btn ${wishlisted ? 'active' : ''}`}
              type="button"
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onToggleWishlist?.()
              }}
            >
              {wishlisted ? '♥' : '♡'}
            </button>
          ) : null}
        </div>
      </div>
      <div className="card-title">{product.name}</div>
      <div className="card-desc">{product.description}</div>
      <div className="card-price">₹ {price}</div>
    </>
  )
}

