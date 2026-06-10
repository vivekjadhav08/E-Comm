import { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useAuth } from '../context/AuthContext.jsx';
import toast, { Toaster } from 'react-hot-toast';
import AdminLayout from '../components/AdminLayout';

const ProductSchema = Yup.object().shape({
  name: Yup.string().max(100).required('Name is required'),
  description: Yup.string().max(500),
  price: Yup.number().required('Price is required'),
  imageUrl: Yup.string().url('Must be a valid URL').max(200),
  categoryId: Yup.number().required('Category is required'),
});

const AdminProductPage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ name: '', description: '', price: '', imageUrl: '', categoryId: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(ProductSchema)
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        productService.getAll(),
        categoryService.getAll()
      ]);
      setProducts(prodRes.data || prodRes || []);
      // Safeguard: filter only active categories
      const cats = Array.isArray(catRes.data) ? catRes.data : (Array.isArray(catRes.data?.data) ? catRes.data.data : []);
      setCategories(cats.filter(cat => cat.isActive !== false));
    } catch (err) {
      window.alert('Failed to load products or categories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
    await productService.create(data);
    reset();
      fetchData();
    } catch {
      window.alert('Failed to add product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
    await productService.remove(id);
    setProducts(products.filter(p => p.id !== id));
    } catch {
      window.alert('Failed to delete product');
    }
  };

  const startEdit = (prod) => {
    setEditingId(prod.id);
    setEditData({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      imageUrl: prod.imageUrl,
      categoryId: prod.categoryId
    });
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const saveEdit = async (id) => {
    try {
      await productService.update(id, editData);
      setEditingId(null);
      fetchData();
    } catch {
      window.alert('Failed to update product');
    }
  };

  // Image upload handler (mock, just sets imageUrl)
  const handleImageUpload = (e, cb) => {
    const file = e.target.files[0];
    if (!file) return;
    // In real app, upload to server or cloud storage
    // For now, use a local URL
    const url = URL.createObjectURL(file);
    cb(url);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const prices = products.map(p => Number(p.price) || 0);
    return {
      total: products.length,
      categories: [...new Set(products.map(p => p.categoryId))].length,
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
      avgPrice: prices.length ? (prices.reduce((a, b) => a + b, 0) / prices.length) : 0
    };
  }, [products]);
  // Sorting
  const [sortKey, setSortKey] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const sortedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      let aVal = a[sortKey], bVal = b[sortKey];
      if (sortKey === 'price') { aVal = Number(aVal); bVal = Number(bVal); }
      if (sortKey === 'categoryId') {
        aVal = categories.find(c => c.id === aVal)?.name || '';
        bVal = categories.find(c => c.id === bVal)?.name || '';
      }
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [products, sortKey, sortOrder, categories]);

  if (user?.role !== 'Admin') return <div>Not authorized</div>;

  return (
    <AdminLayout>
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Products</div>
          <div className="text-2xl font-bold text-primary-600">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Categories</div>
          <div className="text-2xl font-bold text-blue-600">{stats.categories}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Min Price</div>
          <div className="text-2xl font-bold text-green-600">₹{stats.minPrice}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Max Price</div>
          <div className="text-2xl font-bold text-red-600">₹{stats.maxPrice}</div>
        </div>
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Avg Price</div>
          <div className="text-2xl font-bold text-yellow-500">₹{stats.avgPrice.toFixed(2)}</div>
        </div>
      </div>
      {/* Add Product Form - now below stats row */}
      <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-6 mb-8 max-w-3xl mx-auto">
        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Add Product</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-1">
            <input {...register('name')} placeholder="Name" className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
            {errors.name && <span className="text-red-600 text-xs">{errors.name.message}</span>}
          </div>
          <div className="md:col-span-1">
            <input {...register('description')} placeholder="Description" className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
          </div>
          <div className="md:col-span-1">
            <input type="number" step="0.01" {...register('price')} placeholder="Price" className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
            {errors.price && <span className="text-red-600 text-xs">{errors.price.message}</span>}
          </div>
          <div className="md:col-span-1">
            <select {...register('categoryId')} className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white">
              <option value="">Select Category</option>
              {(Array.isArray(categories) ? categories : []).map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="text-red-600 text-xs">{errors.categoryId.message}</span>}
          </div>
          <div className="md:col-span-1 flex flex-col gap-2">
            <input {...register('imageUrl')} placeholder="Image URL" className="input w-full bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, url => reset({ ...editData, imageUrl: url }))} />
          </div>
          <button type="submit" className="md:col-span-5 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200">Add</button>
        </form>
      </div>
      {/* Responsive filter bar */}
      <div className="flex flex-col md:flex-row gap-2 md:gap-4 mb-6">
        <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">Sort By</label>
          <select value={sortKey} onChange={e => setSortKey(e.target.value)} className="border rounded px-2 py-1">
            <option value="name">Name</option>
            <option value="price">Price</option>
            <option value="categoryId">Category</option>
          </select>
        </div>
    <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">Order</label>
          <select value={sortOrder} onChange={e => setSortOrder(e.target.value)} className="border rounded px-2 py-1">
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>
      {/* Responsive table */}
      <div className="overflow-x-auto rounded-lg shadow mb-8">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
          <thead className="bg-gray-50 dark:bg-dark-700 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Image</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => setSortKey('name')}>Name</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Description</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => setSortKey('price')}>Price</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => setSortKey('categoryId')}>Category</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-600">
            {sortedProducts.map(prod => (
              <tr key={prod.id} className="hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
                <td className="px-4 py-2">
                  <img src={prod.imageUrl} alt={prod.name} className="h-12 w-12 object-cover rounded" />
                </td>
                <td className="px-4 py-2 text-gray-900 dark:text-white font-semibold">
                  {editingId === prod.id ? (
                    <input name="name" value={editData.name} onChange={handleEditChange} className="input bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
                  ) : (
                    prod.name
                  )}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  {editingId === prod.id ? (
                    <input name="description" value={editData.description} onChange={handleEditChange} className="input bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
                  ) : (
                    prod.description
                  )}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300 font-bold">
                  {editingId === prod.id ? (
                    <input name="price" type="number" value={editData.price} onChange={handleEditChange} className="input bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white" />
                  ) : (
                    <span className="inline-block px-2 py-1 rounded bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">₹{prod.price}</span>
                  )}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  {editingId === prod.id ? (
                    <select name="categoryId" value={editData.categoryId} onChange={handleEditChange} className="input bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-900 dark:text-white">
                      <option value="">Select Category</option>
                      {(Array.isArray(categories) ? categories : []).map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="inline-block px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400">
                      {prod.categoryName || (Array.isArray(categories) ? categories : []).find(cat => cat.id === prod.categoryId)?.name || 'N/A'}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 flex gap-2">
                  {editingId === prod.id ? (
                    <>
                      <button onClick={() => saveEdit(prod.id)} className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(prod)} className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">Edit</button>
                      <button onClick={() => handleDelete(prod.id)} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Toaster />
    </AdminLayout>
  );
};

export default AdminProductPage;
