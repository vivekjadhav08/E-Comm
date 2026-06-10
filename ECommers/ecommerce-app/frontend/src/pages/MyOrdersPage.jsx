import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';

const statusColors = {
  Pending: 'bg-gray-400 dark:bg-gray-500',
  Placed: 'bg-gray-400 dark:bg-gray-500',
  Processing: 'bg-blue-500 dark:bg-blue-600',
  Shipped: 'bg-yellow-500 dark:bg-yellow-600',
  Delivered: 'bg-green-600 dark:bg-green-700',
  Cancelled: 'bg-red-600 dark:bg-red-700',
  Requested: 'bg-yellow-600 dark:bg-yellow-700',
  Completed: 'bg-green-700 dark:bg-green-800',
};

const MyOrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.get(`/order/user/${user.id}`)
        .then(res => setOrders(res.data))
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (loading) return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 md:py-8 px-3 sm:px-4">
      <div className="text-center py-12 text-gray-600 dark:text-gray-400">Loading...</div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 md:py-8 px-3 sm:px-4">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">My Orders</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">
            You have not placed any orders yet.
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
              <thead className="bg-gray-50 dark:bg-dark-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Order #</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">Total</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-700">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors duration-200">
                    <td className="px-4 py-4 font-semibold text-gray-900 dark:text-white">{order.orderNumber}</td>
                    <td className="px-4 py-4 text-gray-700 dark:text-gray-300">{new Date(order.orderDate).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-white font-semibold text-xs ${statusColors[order.status] || 'bg-gray-400 dark:bg-gray-500'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-bold text-primary-600 dark:text-primary-400">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        to={`/order-tracking/${order.id}`}
                        className="inline-block px-4 py-2 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors duration-200 text-sm"
                      >
                        Track Order
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden">
            <div className="divide-y divide-gray-200 dark:divide-dark-700">
              {orders.map(order => (
                <div key={order.id} className="p-4 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{order.orderNumber}</div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">{new Date(order.orderDate).toLocaleDateString()}</div>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-white font-semibold text-xs ${statusColors[order.status] || 'bg-gray-400 dark:bg-gray-500'}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-lg font-bold text-primary-600 dark:text-primary-400">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <Link
                      to={`/order-tracking/${order.id}`}
                      className="inline-block px-4 py-2 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors duration-200 text-sm"
                    >
                      Track Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage; 