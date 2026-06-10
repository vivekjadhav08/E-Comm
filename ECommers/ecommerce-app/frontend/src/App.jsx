import { Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import UserProfilePage from './pages/UserProfilePage'
import AdminDashboard from './pages/AdminDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import AdminCategoryPage from './pages/AdminCategoryPage'
import AdminProductPage from './pages/AdminProductPage'
import AdminUserPage from './pages/AdminUserPage';
import AdminOrderPage from './pages/AdminOrderPage';
import OrderTrackingPage from './pages/OrderTrackingPage'
import React, { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import api from './services/api';
import { Link } from 'react-router-dom';
import MyOrdersPage from './pages/MyOrdersPage';

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-dark-900 transition-colors duration-200">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route 
                    path="/" 
                    element={
                      <ProtectedRoute userOnly>
                        <HomePage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/products" 
                    element={
                      <ProtectedRoute userOnly>
                        <ProductsPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/products/:id" 
                    element={
                      <ProtectedRoute userOnly>
                        <ProductDetailsPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/cart" 
                    element={
                      <ProtectedRoute userOnly>
                        <CartPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route 
                    path="/checkout" 
                    element={
                      <ProtectedRoute userOnly>
                        <CheckoutPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/profile" 
                    element={
                      <ProtectedRoute userOnly>
                        <UserProfilePage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/order-tracking/:orderId" 
                    element={
                      <ProtectedRoute userOnly>
                        <OrderTrackingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route 
                    path="/orders" 
                    element={
                      <ProtectedRoute userOnly>
                        <MyOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route 
                    path="/admin" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminDashboard />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/categories" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminCategoryPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/products" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminProductPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/users" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminUserPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/orders" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminOrderPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/profile" 
                    element={
                      <ProtectedRoute adminOnly>
                        <UserProfilePage />
                      </ProtectedRoute>
                    } 
                  />
                </Routes>
              </main>
              {!isAdminRoute && <Footer />}
            </div>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App 