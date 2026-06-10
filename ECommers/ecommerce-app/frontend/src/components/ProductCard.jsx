import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useTranslation } from 'react-i18next'

const ProductCard = ({ product }) => {
  const { addToCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      localStorage.setItem('pendingAddToCart', JSON.stringify(product))
      navigate('/login')
    } else {
      addToCart(product, 1)
      toast.success(t('products.productAdded'))
    }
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
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      whileHover={{ y: -5 }}
      className="group"
    >
      <Link to={`/products/${product.id}`} className="block">
        <motion.div 
          className="card overflow-hidden hover:shadow-lg transition-all duration-300 bg-white dark:bg-dark-800 rounded-lg border border-gray-200 dark:border-dark-600"
          whileHover={{ 
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            scale: 1.02
          }}
        >
          {/* Product Image */}
          <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-200 dark:bg-dark-700">
            <motion.img
              src={product.imageUrl}
              alt={product.name}
              className="h-48 w-full object-cover object-center group-hover:opacity-75 transition-opacity duration-300"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Product Info */}
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
              {product.name}
            </h3>
            
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
              {product.description}
            </p>

            {/* Category */}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {product.categoryName}
            </p>

            {/* Price */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {product.discountedPrice ? (
                  <>
                    <span className="text-lg font-bold text-primary-600">
                      {formatPrice(product.discountedPrice)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="text-sm text-gray-600 dark:text-gray-300">4.5</span>
              </div>
            </div>

            {/* Stock Status */}
            <div className="mt-2">
              {product.stockQuantity > 0 ? (
                <span className="text-sm text-green-600 dark:text-green-400">
                  {t('products.inStock')} ({product.stockQuantity})
                </span>
              ) : (
                <span className="text-sm text-red-600 dark:text-red-400">{t('products.outOfStock')}</span>
              )}
            </div>

            {/* Add to Cart Button */}
            <motion.button
              onClick={handleAddToCart}
              disabled={product.stockQuantity === 0}
              className="mt-3 w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <ShoppingCart className="h-4 w-4" />
              <span>{t('products.addToCart')}</span>
            </motion.button>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  )
}

export default ProductCard 