import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { clearToken, hasRole, isAuthenticated } from '../utils/auth'
import { getMyCart } from '../api/cartApi'
import { getWishlistIds } from '../api/wishlistApi'
import BusyTrendzLogo from './BusyTrendzLogo'

export default function Navbar() {
  const nav = useNavigate()
  const location = useLocation()
  const isAdmin = hasRole('ROLE_ADMIN')
  const authed = isAuthenticated()
  const [cartItemCount, setCartItemCount] = React.useState(0)
  const [wishlistCount, setWishlistCount] = React.useState(0)
  const hideNavbar = ['/login', '/register', '/oauth2/callback'].includes(location.pathname)

  React.useEffect(() => {
    async function loadCartCount() {
      if (!authed || isAdmin) {
        setCartItemCount(0)
        setWishlistCount(0)
        return
      }
      try {
        const res = await getMyCart()
        setCartItemCount(Number(res?.data?.totalItems || 0))
      } catch {
        setCartItemCount(0)
      }
      setWishlistCount(getWishlistIds().length)
    }

    loadCartCount()
  }, [authed, isAdmin, location.pathname])

  if (hideNavbar) {
    return null
  }

  function logout() {
    clearToken()
    nav('/login', { replace: true })
  }

  // Simple navbar always visible; protected pages will redirect if needed.
  return (
    <header className="nav">
      <div className="nav-left">
        <Link to="/dashboard" className="brand" aria-label="Home">
          <BusyTrendzLogo compact />
        </Link>
        {isAdmin && (
          <Link to="/dashboard" className="nav-link">
            Seller Admin
          </Link>
        )}
      </div>
      <div className="nav-right">
        {authed ? (
          <>
            <Link to="/dashboard" className="nav-link">
              Home
            </Link>
            {!isAdmin ? (
              <>
                <Link to="/cart" className="nav-link">
                  Cart ({cartItemCount})
                </Link>
                <Link to="/wishlist" className="nav-link">
                  Wishlist
                </Link>
                <Link to="/orders" className="nav-link">
                  Orders
                </Link>
              </>
            ) : null}
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
            <button className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Login
            </Link>
            <Link to="/register" className="nav-link">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

