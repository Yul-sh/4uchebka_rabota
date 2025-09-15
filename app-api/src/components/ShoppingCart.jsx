import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

const ShoppingCart = () => {
  const { cart, updateQuantity, removeFromCart, getTotalAmount } = useCart()
  const { isLoggedIn } = useAuth()

  const totalAmount = getTotalAmount()

  if (cart.length === 0) {
    return (
      <div className="shopping-cart">
        <h2>Корзина</h2>
        <p className="empty-cart">Ваша корзина пуста</p>
        <Link to="/services" className="back-to-services">
          ← Вернуться к услугам
        </Link>
      </div>
    )
  }

  return (
    <div className="shopping-cart">
      <h2>Корзина</h2>
      
      <div className="cart-items">
        {cart.map(item => (
          <div key={item.service_id} className="cart-item">
            <div className="item-info">
              <h4>{item.service_name}</h4>
              <p className="item-price">{item.price} руб. × {item.quantity} = {(item.price * item.quantity).toFixed(2)} руб.</p>
            </div>
            
            <div className="item-controls">
              <div className="quantity-controls">
                <button 
                  onClick={() => updateQuantity(item.service_id, item.quantity - 1)}
                  className="quantity-btn"
                >
                  -
                </button>
                <span className="quantity">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.service_id, item.quantity + 1)}
                  className="quantity-btn"
                >
                  +
                </button>
              </div>
              
              <button 
                onClick={() => removeFromCart(item.service_id)}
                className="remove-btn"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-total">
          <h3>Итого: {totalAmount.toFixed(2)} руб.</h3>
        </div>

        {isLoggedIn ? (
          <button className="checkout-btn">Оформить запись</button>
        ) : (
          <div className="login-prompt">
            <p>Для оформления записи необходимо авторизоваться</p>
            <Link to="/login" className="login-link">
              Войти в систему
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default ShoppingCart