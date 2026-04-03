import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';

const Cart = () => {
    const [cart, setCart] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const { isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        // If not logged in, force redirection to login before attempting to fetch cart
        if (!isAuthenticated) {
            toast.info('Please log in to view your cart');
            navigate('/login');
            return;
        }

        fetchCart();
    }, [isAuthenticated, navigate]);

    const fetchCart = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/cart');
            setCart(res.data.data.cart);
        } catch (error) {
            toast.error('Failed to load cart');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveItem = async (itemId) => {
        try {
            // Optimistically update UI
            const previousCart = { ...cart };
            setCart(prev => ({
                ...prev,
                items: prev.items.filter(item => item.product._id !== itemId)
            }));

            // Server update
            const res = await api.delete(`/cart/${itemId}`);
            setCart(res.data.data.cart);
            toast.success('Item removed');
        } catch (error) {
            toast.error('Could not remove item');
            fetchCart(); // Revert back on failure
        }
    };

    const handleClearCart = async () => {
        try {
            await api.delete('/cart');
            setCart({ ...cart, items: [], totalQuantity: 0, totalPrice: 0 });
            toast.success('Cart cleared');
        } catch (error) {
            toast.error('Failed to clear cart');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-brand animate-spin" />
            </div>
        );
    }

    const isEmpty = !cart || !cart.items || cart.items.length === 0;

    if (isEmpty) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-16">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center">
                    <div className="bg-gray-50 w-32 h-32 rounded-full flex items-center justify-center mb-6">
                        <ShoppingBag className="w-16 h-16 text-gray-300" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty!</h2>
                    <p className="text-gray-500 mb-8 max-w-md">
                        Looks like you haven't added anything to your cart yet. Discover amazing products and fill it up!
                    </p>
                    <Link
                        to="/"
                        className="bg-brand text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-brand/30 hover:bg-brand-dark hover:scale-105 transition-all outline-none"
                    >
                        Start Shopping
                    </Link>
                </div>
            </div>
        );
    }

    // Calculate taxes and shipping live based on cart totals
    // Note: Backend has the final say over these numbers in Step 5 during Order creation, 
    // but we show the estimate to the user here.
    const taxEstimate = cart.totalPrice * 0.10;
    const shippingEstimate = cart.totalPrice > 500 ? 0 : 50;
    const orderTotal = cart.totalPrice + taxEstimate + shippingEstimate;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Shopping Cart <span className="text-gray-400 font-normal">({cart.totalQuantity} items)</span></h1>

            <div className="flex flex-col lg:flex-row gap-8">

                {/* Left Column: Cart Items */}
                <div className="lg:w-2/3">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                        {/* Header */}
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                            <span className="font-bold text-gray-900">Products</span>
                            <button onClick={handleClearCart} className="text-sm font-medium text-red-500 hover:text-red-700 transition-colors">
                                Clear Cart
                            </button>
                        </div>

                        {/* List */}
                        <ul className="divide-y divide-gray-100">
                            {cart.items.map((item) => (
                                <li key={item.product._id} className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-gray-50/50 transition-colors">

                                    {/* Image */}
                                    <Link to={`/product/${item.product._id}`} className="w-full sm:w-32 h-32 shrink-0 bg-white border border-gray-100 rounded-xl overflow-hidden p-2 flex items-center justify-center group">
                                        <img
                                            src={item.product.images[0]?.url || 'https://via.placeholder.com/200'}
                                            alt={item.product.name}
                                            className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform"
                                        />
                                    </Link>

                                    {/* Info */}
                                    <div className="flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <Link to={`/product/${item.product._id}`} className="font-bold text-lg text-gray-900 hover:text-brand transition-colors line-clamp-2 pr-4">
                                                {item.product.name}
                                            </Link>
                                            <span className="font-black text-xl text-brand">${item.price.toFixed(2)}</span>
                                        </div>

                                        <div className="text-sm text-green-600 font-medium mb-auto flex items-center gap-1">
                                            <ShieldCheck size={16} /> Eligible for Free Return
                                        </div>

                                        <div className="flex items-center justify-between mt-4">
                                            {/* Quantity Tag */}
                                            <div className="bg-gray-100 text-gray-700 text-sm font-bold px-4 py-2 rounded-lg">
                                                Qty: {item.quantity}
                                            </div>

                                            {/* Remove Button */}
                                            <button
                                                onClick={() => handleRemoveItem(item.product._id)}
                                                className="flex items-center gap-2 text-gray-400 hover:text-red-500 font-medium transition-colors p-2"
                                            >
                                                <Trash2 size={18} /> <span className="hidden sm:inline">Remove</span>
                                            </button>
                                        </div>
                                    </div>

                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Column: Order Summary Checkout Card */}
                <div className="lg:w-1/3">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sticky top-24">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                        <div className="space-y-4 text-sm text-gray-600 mb-6 pb-6 border-b border-gray-100">
                            <div className="flex justify-between">
                                <span>Subtotal ({cart.totalQuantity} items)</span>
                                <span className="font-medium text-gray-900">${cart.totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Estimated Tax (10%)</span>
                                <span className="font-medium text-gray-900">${taxEstimate.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Shipping Fee</span>
                                {shippingEstimate === 0 ? (
                                    <span className="font-bold text-green-500">FREE</span>
                                ) : (
                                    <span className="font-medium text-gray-900">${shippingEstimate.toFixed(2)}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-between items-center mb-8">
                            <span className="text-lg font-bold text-gray-900">Total</span>
                            <span className="text-3xl font-black text-brand">${orderTotal.toFixed(2)}</span>
                        </div>

                        <Link
                            to="/checkout"
                            className="w-full bg-brand text-white font-bold py-4 rounded-xl shadow-lg shadow-brand/20 hover:bg-brand-dark hover:scale-[1.02] transition-all flex justify-center items-center gap-2"
                        >
                            Proceed to Checkout <ArrowRight size={20} />
                        </Link>

                        <div className="mt-6 text-center text-xs text-gray-400 flex items-center justify-center gap-1">
                            <Lock size={14} /> Secure Encryption via Stripe
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Cart;
