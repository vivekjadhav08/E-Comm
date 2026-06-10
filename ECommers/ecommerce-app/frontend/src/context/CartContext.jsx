import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext.jsx'
import { cartService } from '../services/cartService'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(false)
  const { user, isAuthenticated } = useAuth()

  // Load cart from backend or localStorage on mount or user change
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true)
      if (isAuthenticated && user) {
        try {
          const res = await cartService.getCart(user.id)
          setCartItems(res.data.cartItems || [])
        } catch {
          setCartItems([])
        }
      } else {
        const savedCart = localStorage.getItem('cart')
        setCartItems(savedCart ? JSON.parse(savedCart) : [])
      }
      setLoading(false)
    }
    loadCart()
  }, [isAuthenticated, user])

  // Save guest cart to localStorage
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('cart', JSON.stringify(cartItems))
    }
  }, [cartItems, isAuthenticated])

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated && user) {
      await cartService.addToCart(user.id, product.id, quantity)
      const res = await cartService.getCart(user.id)
      setCartItems(res.data.cartItems || [])
    } else {
      setCartItems(prevItems => {
        const existingItem = prevItems.find(item => item.id === product.id)
        if (existingItem) {
          return prevItems.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        } else {
          return [...prevItems, { ...product, quantity }]
        }
      })
    }
  }

  const removeFromCart = async (productId) => {
    if (isAuthenticated && user) {
      await cartService.removeItem(user.id, productId)
      const res = await cartService.getCart(user.id)
      setCartItems(res.data.cartItems || [])
    } else {
      setCartItems(prevItems => prevItems.filter(item => item.id !== productId))
    }
  }

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    if (isAuthenticated && user) {
      await cartService.updateItem(user.id, productId, quantity)
      const res = await cartService.getCart(user.id)
      setCartItems(res.data.cartItems || [])
    } else {
      setCartItems(prevItems =>
        prevItems.map(item =>
          item.id === productId ? { ...item, quantity } : item
        )
      )
    }
  }

  const clearCart = async () => {
    if (isAuthenticated && user) {
      await cartService.clearCart(user.id)
      setCartItems([])
    } else {
      setCartItems([])
    }
  }

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.discountedPrice || item.price
      return total + (price * item.quantity)
    }, 0)
  }

  const getCartItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0)
  }

  const value = {
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemCount,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
} 