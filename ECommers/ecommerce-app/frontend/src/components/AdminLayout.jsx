import { Link, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, List, Package, ArrowLeft, Menu, Users as UsersIcon, ShoppingBag, Sun, Moon, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { to: '/admin/categories', label: 'Categories', icon: <List className="h-5 w-5" /> },
  { to: '/admin/products', label: 'Products', icon: <Package className="h-5 w-5" /> },
  { to: '/admin/users', label: 'Users', icon: <UsersIcon className="h-5 w-5" /> },
  { to: '/admin/orders', label: 'Orders', icon: <ShoppingBag className="h-5 w-5" /> },
];

const AdminLayout = ({ children }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { theme, toggleTheme } = useTheme ? useTheme() : { theme: 'light', toggleTheme: () => {} };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleSidebarSize = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-dark-900">
      {/* Sidebar */}
      <div>
        {/* Toggle button for desktop */}
        <button
          className="hidden md:flex fixed top-4 left-4 z-50 p-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 focus:outline-none shadow-lg transition-all duration-200"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Mobile hamburger */}
        <button
          className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 focus:outline-none"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          <Menu className="h-6 w-6" />
        </button>

        <aside
          className={`fixed top-0 left-0 h-full bg-white dark:bg-dark-800 shadow-xl flex flex-col z-40 transition-all duration-300 overflow-y-auto
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            ${sidebarCollapsed ? 'w-16' : 'w-64'}
          `}
        >
          {/* Logo and controls */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-700">
            {!sidebarCollapsed && (
              <Link to="/admin" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">V</span>
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">V-Commerce</span>
              </Link>
            )}
            
            {sidebarCollapsed && (
              <Link to="/admin" className="flex items-center justify-center">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">V</span>
                </div>
              </Link>
            )}

            <div className="flex items-center gap-2">
              {/* Size toggle button */}
              <button
                onClick={toggleSidebarSize}
                className="p-1 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200"
                aria-label="Toggle sidebar size"
              >
                {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>

              {/* Close button for mobile */}
              <button
                className="md:hidden p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex-1 p-4 space-y-2">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg font-semibold transition-all duration-200 w-full group
                  ${location.pathname === link.to
                    ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 shadow'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-700 hover:shadow'
                  }
                  ${sidebarCollapsed ? 'justify-center' : ''}
                `}
                onClick={() => setSidebarOpen(false)}
                title={sidebarCollapsed ? link.label : ''}
              >
                <div className="flex-shrink-0">
                  {link.icon}
                </div>
                {!sidebarCollapsed && (
                  <span className="truncate">{link.label}</span>
                )}
                {sidebarCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                    {link.label}
                  </div>
                )}
              </Link>
            ))}
          </nav>

          {/* Section separator */}
          <div className="mx-4 border-t border-gray-200 dark:border-dark-700" />

          {/* Theme toggle and logout */}
          <div className="p-4 space-y-2">
            <button
              onClick={toggleTheme}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-200 dark:bg-dark-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-dark-600 font-medium transition-colors duration-200 w-full
                ${sidebarCollapsed ? 'justify-center' : ''}
              `}
              title={sidebarCollapsed ? (theme === 'dark' ? 'Light Mode' : 'Dark Mode') : ''}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              {!sidebarCollapsed && (
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              )}
            </button>
            <button
              onClick={logout}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-semibold transition-colors duration-200 shadow w-full
                ${sidebarCollapsed ? 'justify-center' : ''}
              `}
              title={sidebarCollapsed ? 'Logout' : ''}
            >
              <LogOut className="h-5 w-5" />
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-30 z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
        )}
      </div>

      {/* Main Content */}
      <main className={`flex-1 p-8 overflow-y-auto transition-all duration-300 
        ${sidebarOpen 
          ? (sidebarCollapsed ? 'md:ml-16' : 'md:ml-64') 
          : 'md:ml-0'
        } 
        ml-0`}
      >
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;