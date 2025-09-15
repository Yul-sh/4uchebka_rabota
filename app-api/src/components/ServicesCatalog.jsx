import { useState, useEffect } from 'react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const ServicesCatalog = () => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { addToCart } = useCart()
  const { error: authError, clearError } = useAuth()

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('http://localhost:8888/api/services')
      
      if (!response.ok) {
        throw new Error('Ошибка загрузки услуг')
      }
      
      const data = await response.json()
      setServices(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Загрузка услуг...</div>
  if (error) return <div className="error">Ошибка: {error}</div>

  return (
    <div className="services-catalog">
      <h2>Каталог услуг</h2>
      
      {authError && (
        <div className="error-message">
          {authError}
          <button onClick={clearError} className="error-close">×</button>
        </div>
      )}

      <div className="services-grid">
  {services.map(service => (
    <div key={service.service_id} className="service-card">
      <h3>{service.service_name}</h3>
      
      <div className="service-image-container">
        <img
          src={`/src/assets/images/${service.image}`}
          alt={service.service_name}
          className="service-image"
        />
      </div>
      
      <p className="service-description">{service.description}</p>
      
      <div className="service-details">
        <span className="service-duration">⏱️ {service.time} мин.</span>
        <span className="service-price">{service.price} руб.</span>
      </div>
      
      <button 
        onClick={() => addToCart(service)}
        className="add-to-cart-btn"
      >
        Добавить в корзину
      </button>
    </div>
  ))}
</div>
    </div>
  )
}

export default ServicesCatalog