import { useEffect, useState, useMemo } from 'react';
import { orderService } from '../services/orderService';
import AdminLayout from '../components/AdminLayout';
import { userService } from '../services/userService';
import { productService } from '../services/productService';

const AdminOrderPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, order: null });
  const [editStatus, setEditStatus] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [addOrderModal, setAddOrderModal] = useState({ open: false, order: null });
  const [newOrderForm, setNewOrderForm] = useState({
    userId: '',
    products: [],
    shippingAddress: '',
    phone: '',
    notes: '',
  });
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    fetchOrders();
    fetchUsersAndProducts();
  }, [page, pageSize]);

  const fetchUsersAndProducts = async () => {
    setLoadingUsers(true);
    setLoadingProducts(true);
    try {
      const userRes = await userService.getAll(1, 100);
      const usersData = userRes.data?.data || userRes.data || userRes || [];
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }

    try {
      const prodRes = await productService.getAll();
      const productsData = prodRes.data?.data || prodRes.data || prodRes || [];
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (addOrderModal.open && newOrderForm.userId) {
      const selectedUser = users.find(u => u.id === Number(newOrderForm.userId) || u.id === newOrderForm.userId);
      if (selectedUser) {
        setNewOrderForm(f => ({
          ...f,
          shippingAddress: selectedUser.address || '',
          phone: selectedUser.phoneNumber || ''
        }));
      }
    }
  }, [newOrderForm.userId, addOrderModal.open, users]);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await orderService.getAll(page, pageSize);
      const ordersData = res.data?.data || res.data || [];
      const totalCount = res.data?.total || res.total || 0;
      
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setTotal(totalCount);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setError('Failed to load orders. Please try again.');
      setOrders([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const handleModal = (order) => {
    setModal({ open: true, order });
    setEditStatus(order.status || 'Pending');
  };

  const closeModal = () => setModal({ open: false, order: null });

  const saveStatus = async () => {
    if (!modal.order) return;
    setUpdatingId(modal.order.id);
    try {
      await orderService.updateStatus(modal.order.id, editStatus);
      closeModal();
      fetchOrders();
    } catch (error) {
      console.error('Failed to update order status:', error);
      window.alert('Failed to update order status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      await orderService.deleteAdmin(order.id);
      fetchOrders();
    } catch (error) {
      console.error('Failed to delete order:', error);
      window.alert('Failed to delete order. Please try again.');
    }
  };

  const openAddOrderModal = () => {
    setNewOrderForm({ userId: '', products: [], shippingAddress: '', phone: '', notes: '' });
    setAddOrderModal({ open: true });
  };

  const closeAddOrderModal = () => setAddOrderModal({ open: false });

  const handleNewOrderChange = (e) => {
    const { name, value } = e.target;
    setNewOrderForm(f => ({ ...f, [name]: value }));
  };

  const handleAddProduct = () => {
    setNewOrderForm(f => ({ ...f, products: [...f.products, { productId: '', quantity: 1 }] }));
  };

  const handleRemoveProduct = (idx) => {
    setNewOrderForm(f => ({ ...f, products: f.products.filter((_, i) => i !== idx) }));
  };

  const handleProductChange = (idx, field, value) => {
    setNewOrderForm(f => ({
      ...f,
      products: f.products.map((p, i) => i === idx ? { ...p, [field]: value } : p)
    }));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!newOrderForm.userId || newOrderForm.products.length === 0) {
      window.alert('Please select a user and add at least one product.');
      return;
    }

    try {
      await orderService.createOrder(newOrderForm.userId, {
        orderItems: newOrderForm.products.map(p => ({ 
          productId: Number(p.productId), 
          quantity: Number(p.quantity) 
        })),
        shippingAddress: newOrderForm.shippingAddress,
        phoneNumber: newOrderForm.phone,
        notes: newOrderForm.notes
      });
      closeAddOrderModal();
      fetchOrders();
    } catch (error) {
      console.error('Failed to create order:', error);
      window.alert('Failed to create order. Please try again.');
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    let totalRevenue = 0, pending = 0, completed = 0, cancelled = 0;
    orders.forEach(o => {
      // Use TotalAmount from backend, fallback to total if needed
      const orderTotal = o.totalAmount || o.total || 0;
      totalRevenue += orderTotal;
      
      const status = (o.status || '').toLowerCase();
      if (status === 'pending') pending++;
      else if (status === 'completed' || status === 'delivered') completed++;
      else if (status === 'cancelled') cancelled++;
    });
    return {
      total: orders.length,
      totalRevenue,
      pending,
      completed,
      cancelled
    };
  }, [orders]);

  // Filter state
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Enhanced filtering
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = (o.orderNumber || o.id).toString().includes(search)
        || (o.userName || '').toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || (o.status || '').toLowerCase() === statusFilter.toLowerCase();
      
      // Use orderDate from backend, fallback to createdAt if needed
      const orderDate = o.orderDate || o.createdAt;
      const matchesDateFrom = !dateFrom || (orderDate && new Date(orderDate) >= new Date(dateFrom));
      const matchesDateTo = !dateTo || (orderDate && new Date(orderDate) <= new Date(dateTo));
      
      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    });
  }, [orders, search, statusFilter, dateFrom, dateTo]);

  if (error) {
    return (
      <AdminLayout>
        <div className="text-center py-8">
          <div className="text-red-600 mb-4">{error}</div>
          <button 
            onClick={fetchOrders} 
            className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Order Management</h2>
      
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Orders</div>
          <div className="text-2xl font-bold text-primary-600">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Revenue</div>
          <div className="text-2xl font-bold text-green-600">₹{stats.totalRevenue.toLocaleString()}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Pending</div>
          <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Completed</div>
          <div className="text-2xl font-bold text-blue-600">{stats.completed}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center md:col-span-2">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Cancelled</div>
          <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
        </div>
      </div>

      {/* Responsive filter bar */}
      <div className="flex flex-col md:flex-row gap-2 md:gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by order # or customer..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-2 border rounded w-full dark:bg-dark-700 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">Status</label>
          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)} 
            className="border rounded px-2 py-1 dark:bg-dark-700 dark:text-white"
          >
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">From</label>
          <input 
            type="date" 
            value={dateFrom} 
            onChange={e => setDateFrom(e.target.value)} 
            className="border rounded px-2 py-1 dark:bg-dark-700 dark:text-white" 
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">To</label>
          <input 
            type="date" 
            value={dateTo} 
            onChange={e => setDateTo(e.target.value)} 
            className="border rounded px-2 py-1 dark:bg-dark-700 dark:text-white" 
          />
        </div>
      </div>

      {/* Add Order Button */}
      <button 
        onClick={openAddOrderModal} 
        className="mb-4 bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700"
      >
        Add Order
      </button>

      <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
        Showing {filteredOrders.length} of {total} orders (Page {page})
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow mb-8">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Order #</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Customer</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-600">
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td className="px-4 py-2 text-gray-900 dark:text-white">
                    #{order.orderNumber || order.id}
                  </td>
                  <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                    {order.userName || 'N/A'}
                  </td>
                  <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                    ₹{(order.totalAmount || order.total || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                    <button 
                      onClick={() => handleModal(order)} 
                      className="underline text-primary-600 dark:text-primary-400"
                    >
                      {order.status || 'Unknown'}
                    </button>
                  </td>
                  <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                    {order.orderDate || order.createdAt ? 
                      new Date(order.orderDate || order.createdAt).toLocaleDateString() : 
                      'N/A'
                    }
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button 
                      onClick={() => handleModal(order)} 
                      className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                    >
                      View
                    </button>
                    <button 
                      onClick={() => handleDelete(order)} 
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="flex gap-2 mt-4">
        <button 
          onClick={() => setPage(p => Math.max(1, p - 1))} 
          disabled={page === 1} 
          className="px-3 py-1 rounded bg-gray-200 dark:bg-dark-700 disabled:opacity-50"
        >
          Prev
        </button>
        <span className="dark:text-white">Page {page} of {Math.ceil(total / pageSize) || 1}</span>
        <button 
          onClick={() => setPage(p => p < Math.ceil(total / pageSize) ? p + 1 : p)} 
          disabled={page >= Math.ceil(total / pageSize)} 
          className="px-3 py-1 rounded bg-gray-200 dark:bg-dark-700 disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {/* View/Edit Order Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow-lg p-8 max-w-lg w-full relative">
            <button 
              onClick={closeModal} 
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              &times;
            </button>
            <h3 className="text-xl font-bold mb-4 dark:text-white">Order Details</h3>
            <div className="mb-4 space-y-2 dark:text-white">
              <div><strong>Order #:</strong> {modal.order.orderNumber || modal.order.id}</div>
              <div><strong>Customer:</strong> {modal.order.userName || 'N/A'}</div>
              <div><strong>Total:</strong> ₹{(modal.order.totalAmount || modal.order.total || 0).toLocaleString()}</div>
              <div><strong>Status:</strong> 
                <select 
                  value={editStatus} 
                  onChange={e => setEditStatus(e.target.value)} 
                  className="ml-2 border rounded px-2 py-1 dark:bg-dark-700 dark:text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div><strong>Date:</strong> {modal.order.orderDate || modal.order.createdAt ? 
                new Date(modal.order.orderDate || modal.order.createdAt).toLocaleDateString() : 
                'N/A'
              }</div>
              {modal.order.orderItems && modal.order.orderItems.length > 0 && (
                <div>
                  <strong>Items:</strong>
                  <ul className="mt-1 ml-4">
                    {modal.order.orderItems.map((item, idx) => (
                      <li key={idx}>
                        {item.productName} - Qty: {item.quantity} - ₹{item.totalPrice}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={saveStatus} 
                disabled={updatingId === modal.order.id} 
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                {updatingId === modal.order.id ? 'Saving...' : 'Save'}
              </button>
              <button 
                onClick={closeModal} 
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Order Modal */}
      {addOrderModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow-lg p-8 max-w-lg w-full relative">
            <button 
              onClick={closeAddOrderModal} 
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              &times;
            </button>
            <h3 className="text-xl font-bold mb-4 dark:text-white">Add New Order</h3>
            <form onSubmit={handleCreateOrder}>
              <div className="mb-4">
                <label className="block mb-1 font-semibold dark:text-white">User</label>
                <select 
                  name="userId" 
                  value={newOrderForm.userId} 
                  onChange={handleNewOrderChange} 
                  className="border rounded px-2 py-1 w-full dark:bg-dark-700 dark:text-white" 
                  required
                >
                  <option value="">Select user</option>
                  {loadingUsers ? <option>Loading...</option> : users.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold dark:text-white">Products</label>
                {newOrderForm.products.map((p, idx) => (
                  <div key={idx} className="flex gap-2 mb-2 items-center">
                    <select 
                      value={p.productId} 
                      onChange={e => handleProductChange(idx, 'productId', e.target.value)} 
                      className="border rounded px-2 py-1 dark:bg-dark-700 dark:text-white" 
                      required
                    >
                      <option value="">Select product</option>
                      {loadingProducts ? <option>Loading...</option> : products.map(prod => (
                        <option key={prod.id} value={prod.id}>{prod.name}</option>
                      ))}
                    </select>
                    <input 
                      type="number" 
                      min="1" 
                      value={p.quantity} 
                      onChange={e => handleProductChange(idx, 'quantity', e.target.value)} 
                      className="border rounded px-2 py-1 w-20 dark:bg-dark-700 dark:text-white" 
                      required 
                    />
                    <button 
                      type="button" 
                      onClick={() => handleRemoveProduct(idx)} 
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button 
                  type="button" 
                  onClick={handleAddProduct} 
                  className="bg-gray-200 px-2 py-1 rounded hover:bg-gray-300 dark:bg-dark-700 dark:text-white"
                >
                  Add Product
                </button>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold dark:text-white">Shipping Address</label>
                <input 
                  name="shippingAddress" 
                  value={newOrderForm.shippingAddress} 
                  onChange={handleNewOrderChange} 
                  className="border rounded px-2 py-1 w-full dark:bg-dark-700 dark:text-white" 
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold dark:text-white">Phone</label>
                <input 
                  name="phone" 
                  value={newOrderForm.phone} 
                  onChange={handleNewOrderChange} 
                  className="border rounded px-2 py-1 w-full dark:bg-dark-700 dark:text-white" 
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold dark:text-white">Notes</label>
                <textarea 
                  name="notes" 
                  value={newOrderForm.notes} 
                  onChange={handleNewOrderChange} 
                  className="border rounded px-2 py-1 w-full dark:bg-dark-700 dark:text-white" 
                />
              </div>
              <div className="flex gap-2">
                <button 
                  type="submit" 
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Create
                </button>
                <button 
                  type="button" 
                  onClick={closeAddOrderModal} 
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrderPage; 