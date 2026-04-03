import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';

const Login = () => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [isLoading, setIsLoading] = useState(false);
    const { login, isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    // If already logged in, push them away from the login page
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isLoginView) {
                // LOGIN API CALL
                const res = await api.post('/auth/login', {
                    email: formData.email,
                    password: formData.password
                });

                localStorage.setItem('accessToken', res.data.data.accessToken);
                login(res.data.data.user);
                toast.success(res.data.message || 'Welcome back!');
                navigate('/');
            } else {
                // REGISTER API CALL
                const res = await api.post('/auth/register', formData);

                localStorage.setItem('accessToken', res.data.data.accessToken);
                login(res.data.data.user);
                toast.success(res.data.message || 'Account created successfully!');
                navigate('/');
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Something went wrong. Please try again.';
            toast.error(errorMsg);

            if (error.response?.data?.errors) {
                toast.error(error.response.data.errors[0].message);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-100">

                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="bg-brand text-white p-3 rounded-xl shadow-lg">
                            <Package size={32} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        {isLoginView ? 'Welcome Back' : 'Create an Account'}
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">
                        {isLoginView ? 'Sign in to access your orders and wishlist.' : 'Join millions of shoppers worldwide.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Only show Name field if registering */}
                    {!isLoginView && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                    <User size={18} />
                                </div>
                                <input
                                    type="text"
                                    required
                                    className="pl-10 w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-all"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email"
                                required
                                className="pl-10 w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-all"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            {isLoginView && (
                                <a href="#" className="text-sm font-medium text-brand hover:text-brand-dark transition-colors">
                                    Forgot password?
                                </a>
                            )}
                        </div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                <Lock size={18} />
                            </div>
                            <input
                                type="password"
                                required
                                className="pl-10 w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-all"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-brand hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand hover:scale-[1.02] transition-all disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <>
                                {isLoginView ? 'Sign In' : 'Create Account'}
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-600">
                        {isLoginView ? "Don't have an account?" : "Already have an account?"}{' '}
                        <button
                            onClick={() => setIsLoginView(!isLoginView)}
                            className="font-bold text-brand hover:text-brand-dark transition-colors outline-none"
                        >
                            {isLoginView ? 'Sign up' : 'Sign in'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
