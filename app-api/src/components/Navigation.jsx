import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const Navigation = () => {
  const location = useLocation()
  const { cart } = useCart()
  const { isLoggedIn, currentUser, logout } = useAuth()

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0)

  return (
    <nav className="navigation">
      <div className="nav-brand">
        <Link to="/">Салон красоты</Link>
      </div>
      
      <div className="nav-links">
        <Link 
          to="/services" 
          className={`nav-link ${location.pathname === '/services' ? 'active' : ''}`}
        >
          Услуги
        </Link>
        
        <Link 
          to="/cart" 
          className={`nav-link ${location.pathname === '/cart' ? 'active' : ''}`}
        >
          Корзина ({cartItemsCount})
        </Link>

        {isLoggedIn ? (
          <div className="user-menu">
            <span className="user-info">
              <span className="user-name">
                {currentUser?.name} {currentUser?.surname}
              </span>
              <span className="user-role">
                ({currentUser?.role_name})
              </span>
            </span>
            <button 
              className="nav-link logout-btn"
              onClick={logout}
            >
              Выйти
            </button>
          </div>
        ) : (
          <Link 
            to="/login" 
            className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
          >
            Войти
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navigation