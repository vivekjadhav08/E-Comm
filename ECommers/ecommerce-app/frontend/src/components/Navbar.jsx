import { NavLink, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Package,
  ChevronDown,
  Settings,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher.jsx";
import { useState, useRef, useEffect } from "react";

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { getCartItemCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");

  // Define handleLogout function early
  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
  };

  // If user is admin and not on admin page, don't show navbar
  if (isAdmin() && !isAdminPage) {
    return null;
  }

  // If user is admin and on admin page, show minimal admin navbar
  if (isAdmin() && isAdminPage) {
    return (
      <nav className="bg-white dark:bg-dark-800 shadow-md transition-colors duration-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <NavLink to="/admin" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
                V-Commerce Admin
              </span>
            </NavLink>

            {/* Admin Controls */}
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors duration-200"
                aria-label={t("theme.toggleTheme")}
              >
                {isDark ? (
                  <Sun className="h-5 w-5 text-yellow-500" />
                ) : (
                  <Moon className="h-5 w-5 text-gray-600" />
                )}
              </button>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-700 flex items-center justify-center">
                    <span className="text-base font-bold text-primary-600 dark:text-primary-200">
                      {(user?.firstName?.[0] || "").toUpperCase()}
                    </span>
                  </div>
                  <span className="font-medium">{user?.firstName}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-800 rounded-lg shadow-lg border border-gray-200 dark:border-dark-700 py-1 z-50">
                    <NavLink
                      to="/admin/profile"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <Settings className="h-4 w-4" />
                      <span>Profile Settings</span>
                    </NavLink>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 w-full text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t("navigation.logout")}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  // navLinks for mobile menu - organized properly
  const navLinks = [
    {
      to: "/products",
      label: t("navigation.products"),
    },
    {
      to: "/cart",
      label: t("navigation.cart") || "Cart",
      icon: <ShoppingCart className="h-5 w-5" />,
      badge: getCartItemCount(),
    },
    isAuthenticated && {
      to: "/orders",
      label: "My Orders",
      icon: <Package className="h-5 w-5" />,
    },
  ].filter(Boolean);

  return (
    <nav className="bg-white dark:bg-dark-800 shadow-md transition-colors duration-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <NavLink to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">V</span>
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
              V-Commerce
            </span>
          </NavLink>

          {/* Hamburger for mobile */}
          <button
            className="md:hidden p-2 ml-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-dark-700 rounded-lg focus:outline-none"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center space-x-4 flex-1 justify-end">
            <div className="flex-1 max-w-lg mx-8">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder={t("navigation.searchProducts")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-colors duration-200"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-500" />
              </form>
            </div>

            <NavLink
              to="/products"
              className={({ isActive }) =>
                `text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 ${
                  isActive ? "font-bold text-primary-600 dark:text-primary-400" : ""
                }`
              }
            >
              {t("navigation.products")}
            </NavLink>

            <LanguageSwitcher />

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors duration-200"
              aria-label={t("theme.toggleTheme")}
            >
              {isDark ? (
                <Sun className="h-5 w-5 text-yellow-500" />
              ) : (
                <Moon className="h-5 w-5 text-gray-600" />
              )}
            </button>

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `relative text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 ${
                  isActive ? "font-bold text-primary-600 dark:text-primary-400" : ""
                }`
              }
            >
              <ShoppingCart className="h-6 w-6" />
              {getCartItemCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getCartItemCount()}
                </span>
              )}
            </NavLink>

            {/* My Orders - Desktop */}
            {isAuthenticated && (
              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  `relative text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 ${
                    isActive ? "font-bold text-primary-600 dark:text-primary-400" : ""
                  }`
                }
              >
                <Package className="h-6 w-6" />
              </NavLink>
            )}

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {/* Profile Dropdown */}
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-700 flex items-center justify-center">
                      <span className="text-base font-bold text-primary-600 dark:text-primary-200">
                        {(user?.firstName?.[0] || "").toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium">{user?.firstName}</span>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-800 rounded-lg shadow-lg border border-gray-200 dark:border-dark-700 py-1 z-50">
                      <NavLink
                        to="/profile"
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <Settings className="h-4 w-4" />
                        <span>Profile Settings</span>
                      </NavLink>
                      <NavLink
                        to="/orders"
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <Package className="h-4 w-4" />
                        <span>My Orders</span>
                      </NavLink>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 w-full text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{t("navigation.logout")}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 ${
                      isActive ? "font-bold text-primary-600 dark:text-primary-400" : ""
                    }`
                  }
                >
                  {t("navigation.login")}
                </NavLink>
                <NavLink
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200"
                >
                  {t("navigation.register")}
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex md:hidden">
          <div className="relative bg-white dark:bg-dark-800 w-full max-w-sm h-full shadow-xl flex flex-col p-4 sm:p-6 overflow-y-auto">
            <button
              className="absolute top-4 right-4 p-2 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-dark-700 rounded-lg focus:outline-none"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-6 w-6" />
            </button>
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">V-Commerce</span>
            </div>

            <form onSubmit={handleSearch} className="relative mb-4">
              <input
                type="text"
                placeholder={t("navigation.searchProducts")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-colors duration-200"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-500" />
            </form>

            <nav className="flex flex-col space-y-0 flex-1">
              {navLinks.map((link, idx) =>
                link.btn ? (
                  <NavLink
                    key={idx}
                    to={link.to}
                    className="bg-primary-600 text-white px-4 py-3 rounded-lg hover:bg-primary-700 transition-colors duration-200 text-center font-semibold mb-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                ) : (
                  <NavLink
                    key={idx}
                    to={link.to}
                    className={({ isActive }) =>
                      `relative flex items-center justify-between text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200 px-4 py-3 rounded-lg border-b border-gray-200 dark:border-dark-700 min-h-[60px] ${
                        isActive ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-semibold" : ""
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="text-gray-600 dark:text-gray-300">
                        {link.icon}
                      </div>
                      <span className="font-medium text-gray-700 dark:text-white">{link.label}</span>
                    </div>
                    {link.badge && link.badge > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-semibold ml-2">
                        {link.badge}
                      </span>
                    )}
                  </NavLink>
                )
              )}

              {/* Profile and Logout for Mobile */}
              {isAuthenticated && (
                <>
                  <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                      `relative flex items-center justify-between text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200 px-4 py-3 rounded-lg border-b border-gray-200 dark:border-dark-700 min-h-[60px] ${
                        isActive ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-semibold" : ""
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center space-x-3">
                      <Settings className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                      <span className="font-medium">Profile Settings</span>
                    </div>
                  </NavLink>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-between text-gray-700 dark:text-white hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 px-4 py-3 rounded-lg border-b border-gray-200 dark:border-dark-700 w-full min-h-[60px]"
                  >
                    <div className="flex items-center space-x-3">
                      <LogOut className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                      <span className="font-medium">{t("navigation.logout")}</span>
                    </div>
                  </button>
                </>
              )}
            </nav>

            <div className="flex items-center space-x-4 mt-6 pt-4 border-t border-gray-200 dark:border-dark-700">
              <LanguageSwitcher />
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors duration-200"
                aria-label={t("theme.toggleTheme")}
              >
                {isDark ? <Sun className="h-5 w-5 text-yellow-500" /> : <Moon className="h-5 w-5 text-gray-600" />}
              </button>
            </div>
          </div>

          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </nav>
  );
};

export default Navbar;
