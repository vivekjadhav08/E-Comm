import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { categoryService } from '../services/categoryService';
import { useAuth } from '../context/AuthContext.jsx';
import toast, { Toaster } from 'react-hot-toast';
import AdminLayout from '../components/AdminLayout';

const CategorySchema = Yup.object().shape({
  name: Yup.string().max(50).required('Name is required'),
  description: Yup.string().max(200),
});

const PAGE_SIZE = 10;

const AdminCategoryPage = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ name: '', description: '' });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortKey, setSortKey] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(CategorySchema)
  });

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line
  }, [page, pageSize]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAllAdmin(page, pageSize);
      // Support both paginated and non-paginated responses
      let cats = Array.isArray(res.data) ? res.data : (Array.isArray(res.data?.data) ? res.data.data : []);
      setCategories(cats);
      setTotal(res.data?.total || res.total || cats.length);
    } catch (err) {
      toast.error('Failed to load categories');
      setCategories([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // Add Category
  const onSubmit = async (data) => {
    try {
      await categoryService.create(data);
      reset();
      setPage(1); // Go to first page after add
      fetchCategories();
      toast.success('Category added');
    } catch {
      toast.error('Failed to add category');
    }
  };

  // Edit Category
  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditData({ name: cat.name, description: cat.description });
  };
  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };
  const saveEdit = async (id) => {
    try {
      await categoryService.update(id, editData);
      setEditingId(null);
      fetchCategories();
      toast.success('Category updated');
    } catch {
      toast.error('Failed to update category');
    }
  };

  // Toggle Active/Inactive
  const toggleActive = async (cat) => {
    try {
      await categoryService.update(cat.id, { ...cat, isActive: !cat.isActive });
      fetchCategories();
      toast.success(`Category ${cat.isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  // Delete Category
  const confirmDelete = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };
  const handleDelete = async () => {
    try {
      await categoryService.remove(deleteId);
      setShowDeleteModal(false);
      setDeleteId(null);
      fetchCategories();
      toast.success('Category deleted');
    } catch {
      toast.error('Failed to delete category');
    }
  };

  // Filtering & Sorting (client-side for current page)
  const filteredCategories = categories
    .filter(cat =>
      (!search || cat.name.toLowerCase().includes(search.toLowerCase()) || (cat.description || '').toLowerCase().includes(search.toLowerCase())) &&
      (!statusFilter || (cat.isActive !== false ? 'active' : 'inactive') === statusFilter)
    )
    .sort((a, b) => {
      let aVal = a[sortKey], bVal = b[sortKey];
      if (sortKey === 'productCount') {
        aVal = a.productCount || 0;
        bVal = b.productCount || 0;
      }
      if (sortKey === 'isActive') {
        aVal = a.isActive !== false ? 1 : 0;
        bVal = b.isActive !== false ? 1 : 0;
      }
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const totalPages = Math.ceil(total / pageSize) || 1;

  // Stats calculation
  const stats = (() => {
    let active = 0, inactive = 0;
    categories.forEach(c => {
      if (c.isActive !== false) active++;
      else inactive++;
    });
    return {
      total: total,
      active,
      inactive,
    };
  })();

  if (user?.role !== 'Admin') return <div>Not authorized</div>;

  return (
    <AdminLayout>
      {/* Stats Row - match product panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Categories</div>
          <div className="text-2xl font-bold text-primary-600">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Active</div>
          <div className="text-2xl font-bold text-green-600">{stats.active}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Inactive</div>
          <div className="text-2xl font-bold text-red-600">{stats.inactive}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Page Size</div>
          <div className="text-2xl font-bold text-blue-600">{pageSize}</div>
        </div>
      </div>
      {/* Add Category Form - card below stats row */}
      <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-6 mb-8 max-w-2xl mx-auto">
        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Add Category</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input {...register('name')} placeholder="Name" className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
            {errors.name && <span className="text-red-600 text-xs">{errors.name.message}</span>}
          </div>
          <div>
            <input {...register('description')} placeholder="Description" className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
          </div>
          <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">Add</button>
        </form>
      </div>
      {/* Search, Filter, Sort Bar - match product panel */}
      <div className="flex flex-col md:flex-row gap-2 md:gap-4 mb-6 items-center">
        <input
          type="text"
          placeholder="Search by name or description..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-3 py-2 border rounded w-full md:w-64"
        />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-2 py-1">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select value={sortKey} onChange={e => setSortKey(e.target.value)} className="border rounded px-2 py-1">
          <option value="name">Sort by Name</option>
          <option value="productCount">Sort by Product Count</option>
          <option value="isActive">Sort by Status</option>
        </select>
        <select value={sortOrder} onChange={e => setSortOrder(e.target.value)} className="border rounded px-2 py-1">
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      {/* Responsive table - match product panel */}
      <div className="overflow-x-auto rounded-lg shadow mb-8">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
          <thead className="bg-gray-50 dark:bg-dark-700">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => setSortKey('name')}>Name</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Description</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => setSortKey('productCount')}>Products</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => setSortKey('isActive')}>Status</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-600">
            {filteredCategories.map(cat => (
              <tr key={cat.id}>
                <td className="px-4 py-2 text-gray-900 dark:text-white">
                  {editingId === cat.id ? (
                    <input name="name" value={editData.name} onChange={handleEditChange} className="input bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
                  ) : (
                    cat.name
                  )}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  {editingId === cat.id ? (
                    <input name="description" value={editData.description} onChange={handleEditChange} className="input bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
                  ) : (
                    cat.description
                  )}
                </td>
                <td className="px-4 py-2 text-center">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${cat.productCount > 0 ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'bg-gray-200 text-gray-500 dark:bg-dark-700 dark:text-gray-400'}`}>
                    {cat.productCount}
                  </span>
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  <button
                    onClick={() => toggleActive(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold focus:outline-none transition-colors duration-200 ${cat.isActive !== false ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`}
                  >
                    {cat.isActive !== false ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-2 flex gap-2">
                  {editingId === cat.id ? (
                    <>
                      <button onClick={() => saveEdit(cat.id)} className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(cat)} className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">Edit</button>
                      <button onClick={() => confirmDelete(cat.id)} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Pagination Controls - match product panel */}
      <div className="flex gap-2 justify-center items-center mb-8">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-3 py-1 rounded bg-gray-200 dark:bg-dark-700 disabled:opacity-50"
        >
          Prev
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          onClick={() => setPage(p => (p < totalPages ? p + 1 : p))}
          disabled={page >= totalPages}
          className="px-3 py-1 rounded bg-gray-200 dark:bg-dark-700 disabled:opacity-50"
        >
          Next
        </button>
      </div>
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow-lg p-8 max-w-sm w-full relative">
            <h3 className="text-xl font-bold mb-4">Confirm Delete</h3>
            <p>Are you sure you want to delete this category?</p>
            <div className="flex gap-2 mt-6">
              <button onClick={handleDelete} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Delete</button>
              <button onClick={() => setShowDeleteModal(false)} className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500">Cancel</button>
            </div>
          </div>
        </div>
      )}
      <Toaster />
    </AdminLayout>
  );
};

export default AdminCategoryPage; 