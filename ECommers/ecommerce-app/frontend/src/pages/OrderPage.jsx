import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { orderService } from '../services/orderService';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const OrderSchema = Yup.object().shape({
  shippingAddress: Yup.string().max(200).required('Shipping address is required'),
  phoneNumber: Yup.string().max(20).required('Phone number is required'),
  notes: Yup.string().max(500),
  orderItems: Yup.array().of(
    Yup.object().shape({
      productId: Yup.number().required(),
      quantity: Yup.number().min(1).required(),
    })
  ).required(),
});

const OrderPage = ({ cartItems }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(OrderSchema),
    defaultValues: {
      orderItems: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      shippingAddress: user?.address || '',
      phoneNumber: user?.phoneNumber || '',
    }
  });

  const onSubmit = async (data) => {
    try {
      await orderService.createOrder(user.id, data);
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (error) {
      toast.error('Failed to place order. Please try again.');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getOrderTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + ((item.price || item.Price) * item.quantity);
    }, 0);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 md:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Place Order</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
          Review your items and complete your order
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Order Form */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-6">Shipping Information</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="shippingAddress" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Shipping Address *
                </label>
                <textarea
                  id="shippingAddress"
                  {...register('shippingAddress')}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                  placeholder="Enter your complete shipping address"
                />
                {errors.shippingAddress && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.shippingAddress.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number *
                </label>
                <input
                  id="phoneNumber"
                  type="tel"
                  {...register('phoneNumber')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                  placeholder="Enter your phone number"
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phoneNumber.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Order Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  {...register('notes')}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                  placeholder="Any special instructions or notes for your order"
                />
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.notes.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-sm sm:text-base"
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-6">Order Summary</h2>
            
            {/* Desktop Order Items */}
            <div className="hidden md:block space-y-3 mb-6">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
                  <img 
                    src={item.productImageUrl || item.imageUrl} 
                    alt={item.productName || item.name} 
                    className="w-12 h-12 object-cover rounded flex-shrink-0" 
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
                      {item.productName || item.name}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-primary-600 dark:text-primary-400 text-sm">
                      {formatPrice((item.price || item.Price) * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile Order Items */}
            <div className="md:hidden space-y-3 mb-6">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
                  <img 
                    src={item.productImageUrl || item.imageUrl} 
                    alt={item.productName || item.name} 
                    className="w-10 h-10 object-cover rounded flex-shrink-0" 
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
                      {item.productName || item.name}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-primary-600 dark:text-primary-400 text-sm">
                      {formatPrice((item.price || item.Price) * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Total */}
            <div className="border-t border-gray-200 dark:border-dark-700 pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Subtotal:</span>
                <span className="text-gray-900 dark:text-white font-medium">{formatPrice(getOrderTotal())}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Shipping:</span>
                <span className="text-gray-900 dark:text-white font-medium">Free</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-dark-700">
                <span className="text-lg font-bold text-gray-900 dark:text-white">Total:</span>
                <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                  {formatPrice(getOrderTotal())}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
