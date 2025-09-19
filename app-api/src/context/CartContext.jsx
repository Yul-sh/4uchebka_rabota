import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const { user } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCartItems([]);
      setCartLoading(false);
    }
  }, [user]);

  const fetchCart = async () => {
    if (!user) return;

    try {
      const response = await fetch(`http://localhost:8888/api/cart?user_id=${user.id}`);
      const data = await response.json();
      
      if (data.success) {
        setCartItems(data.data);
      } else {
        showNotification(data.message, 'error');
      }
    } catch (error) {
      showNotification('Ошибка при загрузке корзины', 'error');
    } finally {
      setCartLoading(false);
    }
  };

  const addToCart = async (serviceId, serviceName) => {
    if (!user) {
      showNotification('Для добавления в корзину необходимо авторизоваться', 'warning');
      return false;
    }

    try {
      const response = await fetch('http://localhost:8888/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, service_id: serviceId })
      });

      const data = await response.json();
      
      if (data.success) {
        showNotification(`"${serviceName}" добавлен в корзину`, 'success');
        await fetchCart();
        return true;
      } else {
        showNotification(data.message, 'error');
        return false;
      }
    } catch (error) {
      showNotification('Ошибка при добавлении в корзину', 'error');
      return false;
    }
  };

  const removeFromCart = async (serviceId, serviceName) => {
    try {
      const response = await fetch('http://localhost:8888/api/cart', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, service_id: serviceId })
      });

      const data = await response.json();
      
      if (data.success) {
        showNotification(`"${serviceName}" удален из корзины`, 'success');
        await fetchCart();
        return true;
      } else {
        showNotification(data.message, 'error');
        return false;
      }
    } catch (error) {
      showNotification('Ошибка при удалении из корзины', 'error');
      return false;
    }
  };

  const updateQuantity = async (serviceId, newQuantity) => {
    if (newQuantity < 1) return false;

    try {
      const response = await fetch('http://localhost:8888/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          user_id: user.id, 
          service_id: serviceId, 
          quantity: newQuantity 
        })
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchCart();
        return true;
      } else {
        showNotification(data.message, 'error');
        return false;
      }
    } catch (error) {
      showNotification('Ошибка при обновлении количества', 'error');
      return false;
    }
  };

  const clearCart = async () => {
    if (!user) return;

    try {
      for (const item of cartItems) {
        await removeFromCart(item.service_id, item.service_name);
      }
    } catch (error) {
      showNotification('Ошибка при очистке корзины', 'error');
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    cartLoading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    refreshCart: fetchCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};