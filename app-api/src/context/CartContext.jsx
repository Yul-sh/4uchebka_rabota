import { createContext, useContext, useState } from 'react'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([])

  const addToCart = (service) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.service_id === service.service_id)
      if (existingItem) {
        return prevCart.map(item =>
          item.service_id === service.service_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prevCart, { ...service, quantity: 1 }]
    })
  }

  const removeFromCart = (serviceId) => {
    setCart(prevCart => prevCart.filter(item => item.service_id !== serviceId))
  }

  const updateQuantity = (serviceId, quantity) => {
    if (quantity === 0) {
      removeFromCart(serviceId)
      return
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.service_id === serviceId
          ? { ...item, quantity }
          : item
      )
    )
  }

  const clearCart = () => {
    setCart([])
  }

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalAmount
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}