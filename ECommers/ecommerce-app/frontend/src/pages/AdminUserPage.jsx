import { useEffect, useState, useMemo } from 'react';
import { userService } from '../services/userService';
import AdminLayout from '../components/AdminLayout';

const AdminUserPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ role: '', isActive: true });

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, [page, pageSize]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll(page, pageSize);
      setUsers(Array.isArray(res.data) ? res.data : (Array.isArray(res) ? res : []));
      setTotal(res.total || 0);
    } catch {
      window.alert('Failed to load users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setEditData({ role: user.role, isActive: user.isActive });
  };
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };
  const saveEdit = async (id) => {
    try {
      const original = users.find(u => u.id === id);
      // If isActive changed, call setActive
      if (original.isActive !== editData.isActive) {
        await userService.setActive(id, editData.isActive);
      }
      // If role changed, call update (but don't send isActive)
      if (original.role !== editData.role) {
        await userService.update(id, { ...original, role: editData.role });
      }
      setEditingId(null);
      setEditData({ role: '', isActive: true });
      fetchUsers();
    } catch {
      window.alert('Failed to update user');
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await userService.remove(id);
      fetchUsers();
    } catch {
      window.alert('Failed to delete user');
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    let active = 0, inactive = 0, admins = 0;
    users.forEach(u => {
      if (u.isActive) active++;
      else inactive++;
      if ((u.role || '').toLowerCase() === 'admin') admins++;
    });
    return {
      total: users.length,
      active,
      inactive,
      admins
    };
  }, [users]);
  // Filter state
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  // Enhanced filtering
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.firstName.toLowerCase().includes(search.toLowerCase())
      || u.lastName.toLowerCase().includes(search.toLowerCase())
      || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || (u.isActive ? 'active' : 'inactive') === statusFilter.toLowerCase();
    const matchesRole = !roleFilter || (u.role || '').toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesRole;
  });

  return (
    <AdminLayout>
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">User Management</h2>
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 flex flex-col items-center">
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Users</div>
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
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">Admins</div>
          <div className="text-2xl font-bold text-blue-600">{stats.admins}</div>
        </div>
      </div>
      {/* Responsive filter bar */}
      <div className="flex flex-col md:flex-row gap-2 md:gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-2 border rounded w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">Status</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-2 py-1">
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1 dark:text-white">Role</label>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="border rounded px-2 py-1">
            <option value="">All</option>
            <option value="Admin">Admin</option>
            <option value="Customer">Customer</option>
          </select>
        </div>
      </div>
      {/* Responsive table */}
      <div className="overflow-x-auto rounded-lg shadow mb-8">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
          <thead className="bg-gray-50 dark:bg-dark-700">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Email</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Role</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-600">
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td className="px-4 py-2 text-gray-900 dark:text-white">
                  {user.firstName} {user.lastName}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  {user.email}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  {editingId === user.id ? (
                    <select name="role" value={editData.role} onChange={handleEditChange} className="border rounded px-2 py-1">
                      <option value="Admin">Admin</option>
                      <option value="Customer">Customer</option>
                    </select>
                  ) : (
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'Admin' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'}`}>{user.role}</span>
                  )}
                </td>
                <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  {editingId === user.id ? (
                    <input type="checkbox" name="isActive" checked={editData.isActive} onChange={handleEditChange} />
                  ) : (
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`}>{user.isActive ? 'Active' : 'Inactive'}</span>
                  )}
                </td>
                <td className="px-4 py-2 flex gap-2">
                  {editingId === user.id ? (
                    <>
                      <button onClick={() => saveEdit(user.id)} className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(user)} className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">Edit</button>
                      <button onClick={() => handleDelete(user.id)} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2 mt-4">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-gray-200 dark:bg-dark-700 disabled:opacity-50">Prev</button>
        <span>Page {page} of {Math.ceil(total / pageSize) || 1}</span>
        <button onClick={() => setPage(p => p < Math.ceil(total / pageSize) ? p + 1 : p)} disabled={page >= Math.ceil(total / pageSize)} className="px-3 py-1 rounded bg-gray-200 dark:bg-dark-700 disabled:opacity-50">Next</button>
      </div>
    </AdminLayout>
  );
};

export default AdminUserPage; 