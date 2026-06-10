import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FaCheckCircle, FaShippingFast, FaBoxOpen, FaRegClock, FaTimesCircle, FaUndo } from 'react-icons/fa';

const statusSteps = [
  { key: 'Placed', label: 'Order Placed', dateKey: 'orderDate', icon: <FaRegClock className="text-gray-400" /> },
  { key: 'Processing', label: 'Processing', dateKey: 'processingDate', icon: <FaBoxOpen className="text-blue-500" /> },
  { key: 'Shipped', label: 'Shipped', dateKey: 'shippedDate', icon: <FaShippingFast className="text-yellow-500 animate-bounce" /> },
  { key: 'Delivered', label: 'Delivered', dateKey: 'deliveredDate', icon: <FaCheckCircle className="text-green-600" /> },
  { key: 'Cancelled', label: 'Cancelled', dateKey: 'cancelledDate', icon: <FaTimesCircle className="text-red-600" /> },
  { key: 'ReturnRequested', label: 'Return Requested', dateKey: 'returnRequestedDate', icon: <FaUndo className="text-yellow-600" /> },
  { key: 'Returned', label: 'Returned', dateKey: 'returnedDate', icon: <FaCheckCircle className="text-green-700" /> },
];

const statusIndex = (status, returnStatus) => {
  if (returnStatus && returnStatus !== 'None') {
    if (returnStatus === 'Requested') return 5;
    if (returnStatus === 'Completed') return 6;
  }
  switch (status) {
    case 'Placed': return 0;
    case 'Pending': return 0;
    case 'Processing': return 1;
    case 'Shipped': return 2;
    case 'Delivered': return 3;
    case 'Cancelled': return 4;
    default: return 0;
  }
};

const OrderTrackingPage = () => {
  const { user } = useAuth();
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [returnError, setReturnError] = useState('');
  const [returnLoading, setReturnLoading] = useState(false);

  // Poll for live status updates
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    let interval;
    const fetchOrder = () => {
      api.get(`/order/user/${user.id}/${orderId}`)
        .then(res => {
          setOrder(res.data);
          setError(null);
        })
        .catch(() => setError('Order not found'))
        .finally(() => setLoading(false));
    };
    fetchOrder();
    interval = setInterval(fetchOrder, 15000); // 15 seconds
    return () => clearInterval(interval);
  }, [user, orderId, navigate]);

  if (loading) return <div className="text-center py-12">Loading...</div>;
  if (error) return <div className="text-center py-12 text-red-500">{error}</div>;
  if (!order) return null;

  const currentStep = statusIndex(order.status, order.returnStatus);
  const canRequestReturn = order.status === 'Delivered' && (!order.returnStatus || order.returnStatus === 'None');

  // For the bike icon animation
  const bikeStep = 2; // Shipped

  const handleReturnRequest = async (e) => {
    e.preventDefault();
    setReturnError('');
    if (!returnReason || returnReason.trim().length < 5) {
      setReturnError('Please provide a reason (at least 5 characters).');
      return;
    }
    setReturnLoading(true);
    try {
      const res = await api.post(`/order/user/${user.id}/${order.id}/return`, { reason: returnReason });
      setOrder(res.data);
      setShowReturnModal(false);
      setReturnReason('');
    } catch (err) {
      setReturnError(err.response?.data?.message || 'Failed to request return.');
    } finally {
      setReturnLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4 sm:py-6 md:py-10 px-3 sm:px-4">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">Order Tracking</h1>
      <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
        {/* Order Header Info */}
        <div className="mb-4 sm:mb-6 space-y-3 sm:space-y-0 sm:flex sm:flex-col md:flex-row md:items-center md:justify-between sm:gap-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
            <div>
              <div className="text-gray-600 dark:text-gray-400 text-sm">Order Number</div>
              <div className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">{order.orderNumber}</div>
            </div>
            <div>
              <div className="text-gray-600 dark:text-gray-400 text-sm">Placed On</div>
              <div className="text-gray-900 dark:text-white">{new Date(order.orderDate).toLocaleString()}</div>
            </div>
          </div>
          <div>
            <div className="text-gray-600 dark:text-gray-400 text-sm">Status</div>
            <span className="inline-block px-3 py-1 rounded-full text-white font-semibold bg-primary-600 text-sm">
              {order.status}
            </span>
          </div>
        </div>

        {/* Quick Status Bar */}
        <div className="mb-6 sm:mb-8 p-4 bg-gray-50 dark:bg-dark-700 rounded-lg">
          <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white mb-4">Order Progress</h3>
          <div className="relative">
            <div className="absolute top-4 sm:top-5 left-4 sm:left-6 right-4 sm:right-6 h-0.5 sm:h-1 bg-gray-200 dark:bg-dark-600 rounded-full z-0"></div>
            <div className="flex justify-between items-start">
              {[
                { key: 'Placed', label: 'Order Placed', icon: <FaRegClock className="text-gray-400" />, active: true },
                { key: 'Processing', label: 'Processing', icon: <FaBoxOpen className="text-blue-500" />, active: order.status === 'Processing' || order.status === 'Shipped' || order.status === 'Delivered' },
                { key: 'Shipped', label: 'Shipped', icon: <FaShippingFast className="text-yellow-500" />, active: order.status === 'Shipped' || order.status === 'Delivered' },
                { key: 'Delivered', label: 'Delivered', icon: <FaCheckCircle className="text-green-600" />, active: order.status === 'Delivered' }
              ].map((step, idx) => (
                <div key={step.key} className="relative flex flex-col items-center text-center">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border-2 z-10 ${step.active ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800'}`}>
                    {step.icon}
                  </div>
                  <div className="mt-2 max-w-20 sm:max-w-24">
                    <div className={`text-xs sm:text-sm font-medium ${step.active ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400'}`}>
                      {step.label}
                    </div>
                    {step.active && step.key === order.status && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Current</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ETA */}
        {order.estimatedDeliveryDate && order.status !== 'Delivered' && order.status !== 'Cancelled' && (
          <div className="mb-4 text-green-700 dark:text-green-400 font-semibold text-sm sm:text-base">
            Estimated Delivery: {new Date(order.estimatedDeliveryDate).toLocaleString()}
          </div>
        )}

        {/* Return Info */}
        {order.returnStatus && order.returnStatus !== 'None' && (
          <div className="mb-4 p-3 sm:p-4 rounded bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700">
            <div className="font-semibold text-yellow-800 dark:text-yellow-200 text-sm sm:text-base">Return Status: {order.returnStatus}</div>
            {order.returnReason && <div className="text-sm text-gray-700 dark:text-gray-200 mt-1">Reason: {order.returnReason}</div>}
            {order.returnNotes && <div className="text-sm text-gray-700 dark:text-gray-200 mt-1">Notes: {order.returnNotes}</div>}
          </div>
        )}

        {/* Request Return Button */}
        {canRequestReturn && (
          <button
            onClick={() => setShowReturnModal(true)}
            className="mb-4 w-full sm:w-auto px-4 sm:px-6 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors duration-200 text-sm sm:text-base"
          >
            Request Return
          </button>
        )}

        {/* Return Modal */}
        {showReturnModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white dark:bg-dark-800 rounded-lg shadow-lg p-4 sm:p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg sm:text-xl font-bold mb-4 text-gray-900 dark:text-white">Request Return</h2>
              <form onSubmit={handleReturnRequest} className="space-y-4">
                <textarea
                  className="w-full px-3 sm:px-4 py-2 rounded-lg border border-gray-300 dark:border-dark-700 bg-white dark:bg-dark-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  placeholder="Reason for return (required)"
                  value={returnReason}
                  onChange={e => setReturnReason(e.target.value)}
                  rows={3}
                  required
                />
                {returnError && <div className="text-red-500 text-sm">{returnError}</div>}
                <div className="flex flex-col sm:flex-row gap-2 justify-end">
                  <button
                    type="button"
                    className="px-4 py-2 rounded bg-gray-200 dark:bg-dark-700 hover:bg-gray-300 dark:hover:bg-dark-600 text-gray-700 dark:text-white"
                    onClick={() => { setShowReturnModal(false); setReturnReason(''); setReturnError(''); }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700"
                    disabled={returnLoading}
                  >
                    {returnLoading ? 'Requesting...' : 'Submit Return Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Order Items */}
        <div className="mb-4 sm:mb-6">
          <h2 className="text-base sm:text-lg font-bold mb-2 sm:mb-3 text-gray-900 dark:text-white">Items</h2>
          <div className="space-y-3">
            {order.orderItems.map(item => (
              <div key={item.id} className="flex items-start gap-3 p-3 border border-gray-200 dark:border-dark-700 rounded-lg">
                <img src={item.productImageUrl} alt={item.productName} className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white mb-1">{item.productName}</div>
                  <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-2">Quantity: {item.quantity}</div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                    <div className="text-sm sm:text-base">
                      <span className="text-gray-600 dark:text-gray-400">Unit Price: </span>
                      <span className="font-semibold text-gray-900 dark:text-white">₹{item.unitPrice.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="text-sm sm:text-base">
                      <span className="text-gray-600 dark:text-gray-400">Total: </span>
                      <span className="font-bold text-primary-600">₹{item.totalPrice.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address & Total */}
        <div className="flex flex-col sm:flex-row sm:justify-between gap-4 border-t border-gray-200 dark:border-dark-700 pt-4">
          <div className="flex-1">
            <div className="text-gray-600 dark:text-gray-400 text-sm">Shipping Address</div>
            <div className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white break-words">{order.shippingAddress}</div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-gray-600 dark:text-gray-400 text-sm">Total</div>
            <div className="text-lg sm:text-xl font-bold text-primary-600">₹{order.totalAmount.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>

      <button
        onClick={() => navigate('/orders')}
        className="w-full sm:w-auto mt-4 px-4 sm:px-6 py-2 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors duration-200 text-sm sm:text-base"
      >
        Back to My Orders
      </button>
    </div>
  );
};

export default OrderTrackingPage; 