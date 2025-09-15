import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navigation from './components/Navigation'
import ServicesCatalog from './components/ServicesCatalog'
import ShoppingCart from './components/ShoppingCart'
import LoginForm from './components/LoginForm'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'


function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="app">
            <Navigation />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<ServicesCatalog />} />
                <Route path="/services" element={<ServicesCatalog />} />
                <Route path="/cart" element={<ShoppingCart />} />
                <Route path="/login" element={<LoginForm />} />
              </Routes>
            </main>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App