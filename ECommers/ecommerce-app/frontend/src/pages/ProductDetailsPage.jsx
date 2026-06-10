import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Tag, CheckCircle, XCircle, Star } from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await productService.getById(id);
        const data = response?.data ?? response;
        setProduct(data);
      } catch (err) {
        setError('Failed to load product details. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      localStorage.setItem('pendingAddToCart', JSON.stringify(product));
      navigate('/login');
      return;
    }
    await addToCart(product, quantity);
    toast.success(t('products.productAdded'));
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const discountPercent =
    product?.price && product?.discountedPrice
      ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
      : 0;

  // ---------- LOADING ----------
  if (loading) {
    return (
      <div className="container mx-auto py-16 flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 dark:text-gray-400">Loading product...</p>
        </div>
      </div>
    );
  }

  // ---------- ERROR ----------
  if (error || !product) {
    return (
      <div className="container mx-auto py-16 flex flex-col items-center gap-4 min-h-[60vh]">
        <XCircle className="w-12 h-12 text-red-400" />
        <p className="text-red-500 text-lg">{error || 'Product not found.'}</p>
        <button
          onClick={() => navigate('/products')}
          className="mt-2 px-5 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors"
        >
          Back to Products
        </button>
      </div>
    );
  }

  // ---------- MAIN ----------
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="container mx-auto py-8 px-4 max-w-5xl"
    >
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex flex-col md:flex-row gap-10">

        {/* ---------- IMAGE ---------- */}
        <div className="flex-1 flex justify-center items-start mb-6 md:mb-0">
          {product.imageUrl ? (
            <motion.img
              src={product.imageUrl}
              alt={product.name}
              className="w-full max-w-sm rounded-2xl object-cover shadow-md border border-gray-100 dark:border-dark-600"
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.3 }}
            />
          ) : (
            <div className="w-full max-w-sm h-72 rounded-2xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
        </div>

        {/* ---------- INFO ---------- */}
        <div className="flex-1 flex flex-col gap-4">

          {/* Category */}
          {product.categoryName && (
            <span className="inline-flex items-center gap-1 text-sm text-primary-600 font-medium">
              <Tag className="w-3.5 h-3.5" />
              {product.categoryName}
            </span>
          )}

          {/* Name */}
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {product.name}
          </h1>

          {/* Rating (static for now) */}
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
              />
            ))}
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">4.0</span>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mt-1">
            <span className="text-2xl font-bold text-primary-600">
              {formatPrice(product.discountedPrice ?? product.price)}
            </span>
            {discountPercent > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm font-semibold text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 text-sm">
            {product.stockQuantity > 0 ? (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                <CheckCircle className="w-4 h-4" />
                {t('products.inStock')} ({product.stockQuantity})
              </span>
            ) : (
              <span className="flex items-center gap-1 text-red-500 dark:text-red-400">
                <XCircle className="w-4 h-4" />
                {t('products.outOfStock')}
              </span>
            )}
          </div>

          {/* Quantity selector */}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Quantity:</span>
            <div className="flex items-center border border-gray-300 dark:border-dark-600 rounded-lg overflow-hidden">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="px-3 py-1.5 text-lg font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
              >
                −
              </button>
              <span className="px-4 py-1.5 text-gray-800 dark:text-white font-medium min-w-[2.5rem] text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="px-3 py-1.5 text-lg font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <motion.button
            onClick={handleAddToCart}
            disabled={product.stockQuantity === 0}
            className={`flex items-center justify-center gap-2 mt-2 py-3 px-8 rounded-xl font-semibold text-white transition-all duration-200
              ${addedToCart ? 'bg-green-500 hover:bg-green-600' : 'bg-primary-600 hover:bg-primary-700'}
              disabled:opacity-50 disabled:cursor-not-allowed`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            {addedToCart ? (
              <>
                <CheckCircle className="w-5 h-5" /> Added to Cart!
              </>
            ) : (
              <>
                <ShoppingCart className="w-5 h-5" /> {t('products.addToCart')}
              </>
            )}
          </motion.button>

        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetailsPage;
