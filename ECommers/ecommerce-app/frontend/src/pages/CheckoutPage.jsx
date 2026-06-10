import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const { cartItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  // Autofill address if user has one
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user?.address) setAddress(user.address);
    if (user?.phoneNumber) setPhone(user.phoneNumber);
  }, [user]);

  const getTotal = () => cartItems.reduce((sum, item) => (sum + ((item.price || item.Price) * item.quantity)), 0);

  const validate = () => {
    const errs = {};
    if (!address || address.trim().length < 10) {
      errs.address = 'Address is required (min 10 characters).';
    }
    if (!phone || !/^\d{10}$/.test(phone)) {
      errs.phone = 'Phone number must be 10 digits.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setLoading(true);
    try {
      const res = await orderService.placeOrder({
        userId: user.id,
        shippingAddress: address,
        phoneNumber: phone,
        notes,
        orderItems: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });
      toast.success('Order placed!');
      clearCart();
      navigate(`/order-tracking/${res.data.id}`);
    } catch (err) {
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>
      <div className="flex flex-col md:flex-row gap-8 md:gap-16">
        {/* Checkout Form */}
        <form className="flex-1 space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="relative">
            <input
              className={`w-full block px-4 py-2 rounded-lg pr-32 ${errors.address ? 'border border-red-500' : ''}`}
              placeholder="Shipping Address"
              value={address}
              onChange={e => setAddress(e.target.value)}
              required
              readOnly={!editingAddress}
            />
            <button
              type="button"
              className="absolute top-1/2 right-2 -translate-y-1/2 px-4 py-1 rounded bg-gray-200 dark:bg-dark-700 text-sm font-medium hover:bg-gray-300 dark:hover:bg-dark-600 transition"
              onClick={() => setEditingAddress(e => !e)}
            >
              {editingAddress ? 'Save Address' : 'Change Address'}
            </button>
            {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
          </div>
          <div>
            <input
              className={`w-full block px-4 py-2 rounded-lg ${errors.phone ? 'border border-red-500' : ''}`}
              placeholder="Phone Number"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
              maxLength={10}
              inputMode="numeric"
            />
            {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
          </div>
          <textarea
            className="w-full block px-4 py-2 rounded-lg"
            placeholder="Order Notes (optional)"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
          />
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors duration-200"
            disabled={loading}
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
        {/* Order Summary */}
        <div className="flex-1 bg-white dark:bg-dark-800 rounded-lg shadow p-6 mt-8 md:mt-0">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>
          <ul className="divide-y divide-gray-200 dark:divide-dark-700 mb-4">
            {cartItems.map(item => (
              <li key={item.productId} className="flex items-center gap-4 py-4">
                <img src={item.productImageUrl || item.imageUrl} alt={item.productName || item.name} className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <div className="font-semibold">{item.productName || item.name}</div>
                  <div className="text-gray-500 text-sm">Qty: {item.quantity}</div>
                </div>
                <div className="font-semibold">₹{(item.price || item.Price).toLocaleString('en-IN')}</div>
                <div className="text-right font-bold text-primary-600">₹{((item.price || item.Price) * item.quantity).toLocaleString('en-IN')}</div>
              </li>
            ))}
          </ul>
          <div className="flex justify-between items-center text-lg font-bold border-t pt-4">
            <span>Total</span>
            <span>₹{getTotal().toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage; 