import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, ShoppingCart } from 'lucide-react'
import { productService } from '../services/productService'
import ProductCard from '../components/ProductCard'

const HomePage = () => {
  const { data: featuredProducts, isLoading } = useQuery(
    'featuredProducts',
    productService.getFeaturedProducts
  )

  const { data: discountedProducts } = useQuery(
    'discountedProducts',
    productService.getDiscountedProducts
  )

  return (
    <div>
      {/* Hero Section */}
      <section className="flex flex-col-reverse md:flex-row items-center justify-center gap-8 md:gap-16 py-8 md:py-16 bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 rounded-xl shadow-lg mb-12">
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 text-gray-900 dark:text-white leading-tight">
            Welcome to <span className="text-primary-600 dark:text-primary-400">V-Commerce</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-xl">
            Discover the best products, unbeatable prices, and a seamless shopping experience. Shop with confidence and enjoy fast delivery, secure payments, and 24/7 support.
          </p>
          <a
            href="/products"
            className="inline-block bg-primary-600 text-white px-8 py-4 rounded-lg text-lg font-semibold shadow-lg hover:bg-primary-700 transition-colors duration-200 w-full sm:w-auto text-center"
          >
            Start Shopping
          </a>
        </div>
        <div className="flex-1 flex justify-center items-center mb-8 md:mb-0">
          {/* Modern illustration/icon for e-commerce */}
          <svg width="220" height="220" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-40 h-40 md:w-56 md:h-56">
            <rect x="20" y="60" width="180" height="120" rx="24" fill="#f3f4f6" className="dark:fill-dark-700"/>
            <rect x="40" y="80" width="60" height="60" rx="12" fill="#6366f1"/>
            <rect x="120" y="80" width="60" height="60" rx="12" fill="#f59e42"/>
            <circle cx="70" cy="170" r="12" fill="#6366f1"/>
            <circle cx="150" cy="170" r="12" fill="#f59e42"/>
            <rect x="90" y="110" width="40" height="20" rx="6" fill="#fff"/>
            <rect x="100" y="120" width="20" height="8" rx="4" fill="#6366f1"/>
          </svg>
        </div>
      </section>

      {/* Featured Products or Categories */}
      <section>
        <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-900 dark:text-white text-center md:text-left">{/* Section title */}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {/* ProductCard or CategoryCard components */}
        </div>
      </section>

      {/* Discounted Products */}
      {discountedProducts && discountedProducts.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Special Offers
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Don't miss out on these amazing deals. Limited time offers on
                selected products.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {discountedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Fast Shipping
              </h3>
              <p className="text-gray-600">
                Get your orders delivered quickly with our reliable shipping service.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Quality Guaranteed
              </h3>
              <p className="text-gray-600">
                All our products are carefully selected and quality tested.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="h-8 w-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Secure Shopping
              </h3>
              <p className="text-gray-600">
                Shop with confidence with our secure payment and return policies.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage 