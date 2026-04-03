import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, Package } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuthStore();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [keyword, setKeyword] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (keyword.trim()) {
            navigate(`/?keyword=${keyword}`);
        } else {
            navigate('/');
        }
    };

    const handleLogout = () => {
        // In step 10 we'll also call the backend API, but here we clear state
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo Section */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-brand text-white p-1.5 rounded-lg group-hover:scale-105 transition-transform">
                                <Package size={24} />
                            </div>
                            <span className="font-bold text-2xl text-gray-900 tracking-tight">
                                Alibaba<span className="text-brand">Clone</span>
                            </span>
                        </Link>
                    </div>

                    {/* Center Search Bar (Hidden on Mobile) */}
                    <div className="hidden md:flex flex-1 max-w-2xl mx-8">
                        <form onSubmit={handleSearch} className="w-full relative flex items-center">
                            <input
                                type="text"
                                placeholder="Search products, brands, and categories..."
                                className="w-full py-2 pl-4 pr-12 rounded-full border border-gray-300 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-colors"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="absolute right-0 bg-brand text-white h-full px-4 rounded-r-full hover:bg-brand-dark transition-colors"
                            >
                                <Search size={18} />
                            </button>
                        </form>
                    </div>

                    {/* Right Action Icons */}
                    <div className="hidden md:flex items-center space-x-6">

                        {/* Cart */}
                        <Link to="/cart" className="relative text-gray-600 hover:text-brand transition-colors">
                            <ShoppingCart size={24} />
                            {/* Fake cart counter badge for now */}
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                                3
                            </span>
                        </Link>

                        {/* User Account */}
                        {isAuthenticated ? (
                            <div className="relative group cursor-pointer">
                                <div className="flex items-center space-x-2 text-gray-600 hover:text-brand transition-colors">
                                    <User size={24} />
                                    <span className="font-medium text-sm">Hi, {user?.name?.split(' ')[0]}</span>
                                </div>

                                {/* Dropdown Menu (Appears on Hover) */}
                                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-lg shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                    {user?.role === 'admin' && (
                                        <Link to="/admin/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand hover:text-white">Admin Dashboard</Link>
                                    )}
                                    {user?.role === 'seller' && (
                                        <Link to="/seller/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand hover:text-white">Seller Dashboard</Link>
                                    )}
                                    <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand hover:text-white">My Profile</Link>
                                    <Link to="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand hover:text-white">My Orders</Link>
                                    <hr className="my-1 border-gray-100" />
                                    <button
                                        onClick={handleLogout}
                                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                                    >
                                        Log Out
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <Link to="/login" className="flex items-center space-x-2 text-gray-600 hover:text-brand transition-colors">
                                <User size={24} />
                                <span className="font-medium">Sign In</span>
                            </Link>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-gray-600 hover:text-brand"
                        >
                            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 pb-4 px-4 shadow-inner">
                    <form onSubmit={handleSearch} className="mt-4 relative flex items-center">
                        <input
                            type="text"
                            placeholder="Search products..."
                            className="w-full py-2 pl-4 pr-12 rounded-lg border border-gray-300 focus:outline-none focus:border-brand"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                        <button type="submit" className="absolute right-0 bg-brand text-white h-full px-4 rounded-r-lg">
                            <Search size={18} />
                        </button>
                    </form>

                    <div className="mt-4 flex flex-col space-y-3">
                        <Link to="/cart" className="flex items-center gap-3 text-gray-700 hover:text-brand font-medium">
                            <ShoppingCart size={20} /> Cart (3 items)
                        </Link>
                        {isAuthenticated ? (
                            <>
                                <Link to="/profile" className="flex items-center gap-3 text-gray-700 hover:text-brand font-medium">
                                    <User size={20} /> My Profile
                                </Link>
                                <button onClick={handleLogout} className="text-left text-red-500 font-medium mt-2">Log Out</button>
                            </>
                        ) : (
                            <Link to="/login" className="bg-brand text-white text-center py-2 rounded-lg font-medium shadow-md">
                                Sign In / Register
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
