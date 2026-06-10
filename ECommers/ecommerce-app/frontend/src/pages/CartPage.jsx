import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import api from '../services/api'

const CartPage = () => {
  const { t } = useTranslation()
  const { cartItems, removeFromCart, updateQuantity, clearCart, getCartTotal } = useCart()
  const { isAuthenticated, user } = useAuth()
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState(null)
  const [cartTotal, setCartTotal] = useState(0)
  const navigate = useNavigate()

  // Fetch backend cart total for logged-in users
  useEffect(() => {
    if (isAuthenticated && user) {
      api.get(`/cart/user/${user.id}/total`)
        .then(res => setCartTotal(res.data))
        .catch(() => setCartTotal(0))
    } else {
      setCartTotal(getCartTotal())
    }
  }, [isAuthenticated, user, cartItems, getCartTotal])

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return
    setIsUpdating(true)
    try {
      await updateQuantity(productId, newQuantity)
      toast.success(t('cart.cartUpdated'))
    } catch (error) {
      toast.error(t('cart.failedToUpdate'))
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRemoveItem = async (productId) => {
    try {
      await removeFromCart(productId)
      toast.success(t('cart.itemRemoved'))
    } catch {
      toast.error(t('cart.failedToRemove'))
    }
  }

  const handleClearCart = async () => {
    await clearCart()
    toast.success(t('cart.cartCleared'))
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login')
    } else {
      navigate('/checkout')
    }
  }

  if (error) return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 md:py-8">
      <div className="text-center py-8 text-red-600 dark:text-red-400">{error}</div>
    </div>
  )

  if (!cartItems) return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 md:py-8">
      <div className="text-center py-12 text-gray-600 dark:text-gray-400">{t('common.loading')}</div>
    </div>
  )

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 md:py-8">
        <div className="text-center py-12">
          <ShoppingBag className="mx-auto h-16 sm:h-24 w-16 sm:w-24 text-gray-400 dark:text-gray-500 mb-4" />
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('cart.empty')}</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-sm sm:text-base">
            Looks like you haven't added any items to your cart yet.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-semibold"
          >
            <span>{t('cart.startShopping')}</span>
          </Link>
        </div>
      </div>
    )
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 md:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{t('cart.title')}</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
          {t('cart.itemCount', { count: cartItems.length })}
        </p>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white dark:bg-dark-800 rounded-lg shadow overflow-hidden mb-6 sm:mb-8">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
          <thead className="bg-gray-50 dark:bg-dark-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">{t('products.title')}</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">{t('products.price')}</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">{t('products.quantity')}</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">{t('cart.total')}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-700">
            {cartItems.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors duration-200">
                <td className="px-4 py-4 flex items-center gap-4">
                  <img src={item.productImageUrl || item.imageUrl} alt={item.productName || item.name} className="w-16 h-16 object-cover rounded flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-gray-900 dark:text-white truncate">{item.productName || item.name}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-sm">{item.categoryName}</div>
                  </div>
                </td>
                <td className="px-4 py-4 text-gray-700 dark:text-gray-300">{formatPrice(item.price || item.Price)}</td>
                <td className="px-4 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                      disabled={isUpdating || item.quantity <= 1}
                      className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-50 transition-colors duration-200"
                    >
                      <Minus className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    <span className="w-10 text-center font-medium text-gray-900 dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                      disabled={isUpdating}
                      className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-50 transition-colors duration-200"
                    >
                      <Plus className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-4 text-right font-bold text-primary-600 dark:text-primary-400">{formatPrice((item.price || item.Price) * item.quantity)}</td>
                <td className="px-4 py-4 text-right">
                  <button
                    onClick={() => handleRemoveItem(item.productId)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors duration-200"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4 mb-6 sm:mb-8">
        {cartItems.map(item => (
          <div key={item.id} className="bg-white dark:bg-dark-800 rounded-lg shadow p-4">
            <div className="flex items-start gap-3 mb-3">
              <img src={item.productImageUrl || item.imageUrl} alt={item.productName || item.name} className="w-16 h-16 object-cover rounded flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base mb-1">{item.productName || item.name}</div>
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-2">{item.categoryName}</div>
                <div className="text-gray-700 dark:text-gray-300 text-sm">{formatPrice(item.price || item.Price)}</div>
              </div>
              <button
                onClick={() => handleRemoveItem(item.productId)}
                className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors duration-200"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                  disabled={isUpdating || item.quantity <= 1}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-50 transition-colors duration-200"
                >
                  <Minus className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                </button>
                <span className="w-8 text-center font-medium text-gray-900 dark:text-white">{item.quantity}</span>
                <button
                  onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                  disabled={isUpdating}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-50 transition-colors duration-200"
                >
                  <Plus className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
              <div className="font-bold text-primary-600 dark:text-primary-400 text-sm sm:text-base">
                {formatPrice((item.price || item.Price) * item.quantity)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6">
        <button
          onClick={handleClearCart}
          className="w-full sm:w-auto bg-red-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 font-semibold text-sm sm:text-base"
        >
          {t('cart.clearCart')}
        </button>
        <div className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
          {t('cart.total')}: {formatPrice(cartTotal)}
        </div>
        <button
          onClick={handleCheckout}
          className="w-full sm:w-auto bg-primary-600 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors duration-200 text-sm sm:text-base"
        >
          {t('cart.checkout')}
        </button>
      </div>
    </div>
  )
}

export default CartPage 