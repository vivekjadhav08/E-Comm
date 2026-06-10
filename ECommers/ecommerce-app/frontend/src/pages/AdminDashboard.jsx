import { useEffect, useState } from 'react';
import { userService } from '../services/userService';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import { useAuth } from '../context/AuthContext.jsx';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  DollarSign, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  Calendar,
  User,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dashboard stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    activeUsers: 0,
    inactiveUsers: 0
  });

  // Search and filter states
  const [userSearch, setUserSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSortBy, setOrderSortBy] = useState('createdAt');
  const [orderSortOrder, setOrderSortOrder] = useState('desc');

  // Modal states
  const [orderModal, setOrderModal] = useState({ open: false, order: null });
  const [statusModal, setStatusModal] = useState({ open: false, order: null });
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Pagination
  const [userPage, setUserPage] = useState(1);
  const [userPageSize] = useState(5);
  const [orderPage, setOrderPage] = useState(1);
  const [orderPageSize] = useState(5);

  // Order status options
  const orderStatusOptions = [
    { value: 'Pending', label: 'Pending', color: 'yellow' },
    { value: 'Processing', label: 'Processing', color: 'blue' },
    { value: 'Shipped', label: 'Shipped', color: 'purple' },
    { value: 'Delivered', label: 'Delivered', color: 'green' },
    { value: 'Cancelled', label: 'Cancelled', color: 'red' }
  ];

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    if (user?.role === 'Admin') {
      try {
        setLoading(true);
        setError(null);

        // Fetch all data in parallel
        const [usersRes, ordersRes, productsRes] = await Promise.all([
          userService.getAll(1, 1000), // Get all users for stats
          orderService.getAllForStats(), // Get all orders for stats
          productService.getAll() // Get all products
        ]);

        // Process users data
        const usersData = Array.isArray(usersRes.data) ? usersRes.data : 
                         Array.isArray(usersRes) ? usersRes : [];
        setUsers(usersData);

        // Process orders data - handle the paginated response structure
        const ordersResponse = ordersRes.data || ordersRes;
        const ordersData = Array.isArray(ordersResponse.data) ? ordersResponse.data : 
                          Array.isArray(ordersResponse) ? ordersResponse : [];
        setOrders(ordersData);

        // Process products data
        const productsData = Array.isArray(productsRes) ? productsRes : [];
        setProducts(productsData);

        // Calculate stats
        const totalRevenue = ordersData.reduce((sum, order) => sum + (order.totalAmount || order.total || 0), 0);
        const pendingOrders = ordersData.filter(order => order.status === 'Pending').length;
        const completedOrders = ordersData.filter(order => order.status === 'Delivered').length;
        const cancelledOrders = ordersData.filter(order => order.status === 'Cancelled').length;
        const activeUsers = usersData.filter(user => user.isActive).length;
        const inactiveUsers = usersData.filter(user => !user.isActive).length;

        setStats({
          totalUsers: usersData.length,
          totalOrders: ordersData.length,
          totalProducts: productsData.length,
          totalRevenue,
          pendingOrders,
          completedOrders,
          cancelledOrders,
          activeUsers,
          inactiveUsers
        });

      } catch (err) {
        setError('Failed to load dashboard data');
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Order actions
  const handleOrderModal = (order) => setOrderModal({ open: true, order });
  const closeOrderModal = () => setOrderModal({ open: false, order: null });
  
  const handleStatusModal = (order) => setStatusModal({ open: true, order });
  const closeStatusModal = () => setStatusModal({ open: false, order: null });
  
  const handleOrderStatusChange = (e) => {
    setStatusModal((prev) => ({ 
      ...prev, 
      order: { ...prev.order, status: e.target.value } 
    }));
  };

  const saveOrderStatus = async () => {
    if (!statusModal.order) return;
    
    setUpdatingOrderId(statusModal.order.id);
    try {
      
      const response = await orderService.updateStatus(statusModal.order.id, statusModal.order.status);
      
      // Update local state
      setOrders(orders.map(o => 
        o.id === statusModal.order.id 
          ? { ...o, status: statusModal.order.status }
          : o
      ));
      
      // Refresh stats
      await fetchDashboardData();
      
      closeStatusModal();
      toast.success('Order status updated successfully');
    } catch (error) {
      toast.error('Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleOrderDelete = async (order) => {
    if (!window.confirm('Are you sure you want to delete/cancel this order?')) return;
    
    try {
      await orderService.deleteAdmin(order.id);
      setOrders(orders.filter(o => o.id !== order.id));
      await fetchDashboardData(); // Refresh stats
      toast.success('Order deleted successfully');
    } catch (error) {
      toast.error('Failed to delete order');
    }
  };

  // Filtering functions
  const filteredUsers = users.filter(u =>
    u.firstName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.lastName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      (o.orderNumber && o.orderNumber.toString().includes(orderSearch)) ||
      (o.userName && o.userName.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (o.userEmail && o.userEmail.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (o.status && o.status.toLowerCase().includes(orderSearch.toLowerCase()));
    
    const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    let aValue, bValue;
    
    switch (orderSortBy) {
      case 'orderNumber':
        aValue = a.orderNumber || '';
        bValue = b.orderNumber || '';
        break;
      case 'customerName':
        aValue = a.userName || '';
        bValue = b.userName || '';
        break;
      case 'totalAmount':
        aValue = a.totalAmount || a.total || 0;
        bValue = b.totalAmount || b.total || 0;
        break;
      case 'status':
        aValue = a.status || '';
        bValue = b.status || '';
        break;
      case 'createdAt':
      default:
        aValue = new Date(a.createdAt || a.orderDate || 0);
        bValue = new Date(b.createdAt || b.orderDate || 0);
        // Handle invalid dates
        if (isNaN(aValue.getTime())) aValue = new Date(0);
        if (isNaN(bValue.getTime())) bValue = new Date(0);
        break;
    }
    
    if (orderSortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Get status color
  const getStatusColor = (status) => {
    const statusMap = {
      'Pending': 'yellow',
      'Processing': 'blue',
      'Shipped': 'purple',
      'Delivered': 'green',
      'Cancelled': 'red'
    };
    return statusMap[status] || 'gray';
  };

  // Get status icon
  const getStatusIcon = (status) => {
    const iconMap = {
      'Pending': <Clock className="h-4 w-4" />,
      'Processing': <TrendingUp className="h-4 w-4" />,
      'Shipped': <Package className="h-4 w-4" />,
      'Delivered': <CheckCircle className="h-4 w-4" />,
      'Cancelled': <XCircle className="h-4 w-4" />
    };
    return iconMap[status] || <AlertCircle className="h-4 w-4" />;
  };

  // Access control
  if (user?.role !== 'Admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">
            Error
          </h2>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Welcome back, {user?.firstName}! Here's what's happening with your store.
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Refresh Data
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Users */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-dark-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {stats.activeUsers} active, {stats.inactiveUsers} inactive
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </motion.div>

          {/* Total Orders */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-dark-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalOrders}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {stats.completedOrders} completed, {stats.cancelledOrders} cancelled
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <ShoppingBag className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </motion.div>

          {/* Pending Orders */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-dark-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Orders</p>
                <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pendingOrders}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Requires attention
                </p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <Clock className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </motion.div>

          {/* Total Revenue */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-dark-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 truncate">
                  ₹{stats.totalRevenue.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  All time earnings
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex-shrink-0">
                <span className="text-3xl font-bold text-purple-600 dark:text-purple-400">₹</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-dark-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link 
              to="/admin/categories" 
              className="flex items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-3">
                <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100">Categories</p>
                <p className="text-sm text-blue-700 dark:text-blue-300">Manage categories</p>
              </div>
            </Link>

            <Link 
              to="/admin/products" 
              className="flex items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
            >
              <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg mr-3">
                <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">Products</p>
                <p className="text-sm text-green-700 dark:text-green-300">Manage products</p>
              </div>
            </Link>

            <Link 
              to="/admin/users" 
              className="flex items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
            >
              <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg mr-3">
                <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="font-medium text-purple-900 dark:text-purple-100">Users</p>
                <p className="text-sm text-purple-700 dark:text-purple-300">Manage users</p>
              </div>
            </Link>

            <Link 
              to="/admin/orders" 
              className="flex items-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
            >
              <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg mr-3">
                <ShoppingBag className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="font-medium text-orange-900 dark:text-orange-100">Orders</p>
                <p className="text-sm text-orange-700 dark:text-orange-300">Manage orders</p>
              </div>
            </Link>
          </div>
        </div>

        {/* All Orders */}
        <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700">
          <div className="p-6 border-b border-gray-200 dark:border-dark-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-0">
                All Orders
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  {orderStatusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <select
                  value={orderSortBy}
                  onChange={(e) => setOrderSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="createdAt">Sort by Date</option>
                  <option value="orderNumber">Sort by Order #</option>
                  <option value="customerName">Sort by Customer</option>
                  <option value="totalAmount">Sort by Amount</option>
                  <option value="status">Sort by Status</option>
                </select>
                <button
                  onClick={() => setOrderSortOrder(orderSortOrder === 'asc' ? 'desc' : 'asc')}
                  className="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-dark-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {orderSortOrder === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-dark-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-700">
                {sortedOrders.map((order) => (
                  <tr 
                    key={order.id} 
                    className="hover:bg-gray-50 dark:hover:bg-dark-700 cursor-pointer transition-colors duration-200 group"
                    onClick={() => handleOrderModal(order)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        #{order.orderNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {order.userName || 'Unknown User'}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {order.userEmail || 'No email'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${getStatusColor(order.status)}-100 dark:bg-${getStatusColor(order.status)}-900/20 text-${getStatusColor(order.status)}-800 dark:text-${getStatusColor(order.status)}-200`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1">{order.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {order.orderItems?.length || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      ₹{(order.totalAmount || order.total || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {(order.orderDate || order.createdAt) ? 
                        new Date(order.orderDate || order.createdAt).toLocaleDateString() : 
                        'N/A'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOrderModal(order);
                          }}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                          title="View Order"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusModal(order);
                          }}
                          className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300"
                          title="Edit Order Status"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOrderDelete(order);
                          }}
                          className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                          title="Delete Order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sortedOrders.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No orders found</p>
            </div>
          )}

          {sortedOrders.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200 dark:border-dark-700">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {sortedOrders.length} of {orders.length} orders
                </p>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {orderStatusFilter !== 'all' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200">
                      Filtered by: {orderStatusFilter}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg border border-gray-200 dark:border-dark-700">
          <div className="p-6 border-b border-gray-200 dark:border-dark-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-0">
                Recent Users
              </h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-dark-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-700">
                {filteredUsers.slice(0, 10).map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-dark-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                              {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {user.firstName} {user.lastName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {user.email}
                      </div>
                      {user.phoneNumber && (
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {user.phoneNumber}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.role === 'Admin' 
                          ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-200'
                          : 'bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-200'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.isActive 
                          ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200'
                          : 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200'
                      }`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link
                        to="/admin/users"
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No users found</p>
            </div>
          )}

          {filteredUsers.length > 10 && (
            <div className="px-6 py-4 border-t border-gray-200 dark:border-dark-700">
              <Link
                to="/admin/users"
                className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
              >
                View all users →
              </Link>
            </div>
          )}
        </div>

        {/* Order Details Modal */}
        {orderModal.open && orderModal.order && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-dark-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Order Details
                  </h3>
                  <button
                    onClick={closeOrderModal}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Order Information */}
                  <div className="space-y-4">
                    <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Order Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Order Number:</span>
                          <span className="font-medium text-gray-900 dark:text-white">#{orderModal.order.orderNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Status:</span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${getStatusColor(orderModal.order.status)}-100 dark:bg-${getStatusColor(orderModal.order.status)}-900/20 text-${getStatusColor(orderModal.order.status)}-800 dark:text-${getStatusColor(orderModal.order.status)}-200`}>
                            {getStatusIcon(orderModal.order.status)}
                            <span className="ml-1">{orderModal.order.status}</span>
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Order Date:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {(orderModal.order.orderDate || orderModal.order.createdAt) ? 
                              new Date(orderModal.order.orderDate || orderModal.order.createdAt).toLocaleDateString() : 
                              'N/A'
                            }
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                          <span className="font-bold text-primary-600 dark:text-primary-400">
                            ₹{(orderModal.order.totalAmount || orderModal.order.total || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Customer Information */}
                    <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Customer Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Name:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {orderModal.order.userName || 
                             (orderModal.order.user ? `${orderModal.order.user.firstName} ${orderModal.order.user.lastName}` : null) || 
                             'Unknown'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Email:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {orderModal.order.userEmail || 'No email'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Phone:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {orderModal.order.phoneNumber || 'No phone'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Address:</span>
                          <span className="font-medium text-gray-900 dark:text-white text-right max-w-xs">
                            {orderModal.order.shippingAddress || 'No address'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    {orderModal.order.notes && (
                      <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Order Notes</h4>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {orderModal.order.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Order Items */}
                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Order Items</h4>
                    <div className="space-y-3">
                      {orderModal.order.orderItems && orderModal.order.orderItems.length > 0 ? (
                        orderModal.order.orderItems.map((item, index) => (
                          <div key={index} className="flex items-center space-x-3 p-3 bg-white dark:bg-dark-800 rounded-lg">
                            <img 
                              src={item.productImageUrl || item.product?.imageUrl} 
                              alt={item.productName || item.product?.name}
                              className="w-12 h-12 object-cover rounded"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/48x48?text=No+Image';
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {item.productName || item.product?.name || 'Unknown Product'}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Quantity: {item.quantity}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                ₹{item.unitPrice?.toLocaleString() || '0'}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Total: ₹{item.totalPrice?.toLocaleString() || '0'}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-sm">No items found</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={closeOrderModal}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-dark-700 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Order Status Update Modal */}
        {statusModal.open && statusModal.order && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-dark-800 rounded-xl shadow-xl max-w-lg w-full">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Update Order Status
                </h3>
                <div className="space-y-4">
                  {/* Order Details */}
                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Order Number</p>
                        <p className="font-medium text-gray-900 dark:text-white">#{statusModal.order.orderNumber}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Customer</p>
                        <p className="font-medium text-gray-900 dark:text-white">{statusModal.order.userName || 'Unknown'}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Total Amount</p>
                        <p className="font-medium text-gray-900 dark:text-white">₹{(statusModal.order.totalAmount || statusModal.order.total || 0).toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Order Date</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {(statusModal.order.orderDate || statusModal.order.createdAt) ? 
                            new Date(statusModal.order.orderDate || statusModal.order.createdAt).toLocaleDateString() : 
                            'N/A'
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Status Update */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Update Order Status
                    </label>
                    <select
                      value={statusModal.order.status}
                      onChange={handleOrderStatusChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {orderStatusOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Current status: <span className="font-medium">{statusModal.order.status}</span>
                    </p>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={closeStatusModal}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-dark-700 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveOrderStatus}
                    disabled={updatingOrderId === statusModal.order.id}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {updatingOrderId === statusModal.order.id ? 'Updating...' : 'Update Status'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AdminLayout>
  );
};

export default AdminDashboard;
