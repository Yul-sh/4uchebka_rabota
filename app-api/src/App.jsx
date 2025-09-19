import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './components/Login';
import Register from './components/Register';
import Users from './components/Users';
import Roles from './components/Roles';
import Services from './components/Services';
import Appointments from './components/Appointments';
import UserAppointments from './components/UserAppointments';
import Payments from './components/Payments';
import Cart from './components/Cart';
import Reviews from './components/Reviews';
import CreateReview from './components/CreateReview';
import CreateAppointment from './components/CreateAppointment';
import Profile from './components/Profile';
import ChangePassword from './components/ChangePassword';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { CartProvider } from './context/CartContext';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <CartProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/*" element={<Layout />}>
                <Route index element={<Services />} />
                <Route path="users" element={<Users />} />
                <Route path="roles" element={<Roles />} />
                <Route path="services" element={<Services />} />
                <Route path="appointments" element={<Appointments />} />
                <Route path="appointments/user/:userId" element={<UserAppointments />} />
                <Route path="appointments/create" element={<CreateAppointment />} />
                <Route path="payments" element={<Payments />} />
                <Route path="cart" element={<Cart />} />
                <Route path="reviews" element={<Reviews />} />
                <Route path="reviews/create" element={<CreateReview />} />
                <Route path="profile" element={<Profile />} />
                <Route path="change-password" element={<ChangePassword />} />
              </Route>
            </Routes>
          </Router>
        </CartProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;