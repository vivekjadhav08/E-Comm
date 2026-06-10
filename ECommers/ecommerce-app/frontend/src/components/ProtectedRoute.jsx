import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
  const { user, token, loading, isAdmin } = useAuth()

  if (loading) return <div>Loading...</div>;
  
  if (!user || !token || !user.isActive) {
    return <Navigate to="/login" />;
  }

  // If route is admin-only, check if user is admin
  if (adminOnly && !isAdmin()) {
    return <Navigate to="/" />;
  }

  // If route is user-only, check if user is NOT admin (regular user)
  if (userOnly && isAdmin()) {
    return <Navigate to="/admin" />;
  }

  return children;
}

export default ProtectedRoute 