import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, Box, ShieldCheck, Truck, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();

    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await api.get(`/products/${id}`);
                setProduct(res.data.data.product);
            } catch (error) {
                toast.error('Failed to load product details');
                navigate('/');
            } finally {
                setIsLoading(false);
            }
        };
        fetchProduct();
    }, [id, navigate]);

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            toast.info('Please log in to add items to your cart.');
            navigate('/login');
            return;
        }

        setIsAddingToCart(true);
        try {
            await api.post('/cart', {
                productId: product._id,
                quantity: quantity
            });
            toast.success(`${quantity} ${product.name} added to cart!`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Could not add to cart');
        } finally {
            setIsAddingToCart(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-brand animate-spin" />
            </div>
        );
    }

    if (!product) return null;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex flex-col md:flex-row">

                    {/* Image Gallery Column */}
                    <div className="md:w-1/2 p-8 border-b md:border-b-0 md:border-r border-gray-100">
                        <div className="aspect-square bg-white rounded-xl overflow-hidden mb-4 flex items-center justify-center shadow-inner p-4">
                            <img
                                src={product.images[activeImage]?.url || 'https://via.placeholder.com/800'}
                                alt={product.name}
                                className="w-full h-full object-contain"
                            />
                        </div>
                        {/* Thumbnail selector */}
                        {product.images.length > 1 && (
                            <div className="flex gap-4 overflow-x-auto py-2 px-1">
                                {product.images.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setActiveImage(index)}
                                        className={`w-20 h-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all p-1 bg-white ${activeImage === index ? 'border-brand shadow-md' : 'border-gray-100 hover:border-gray-300'}`}
                                    >
                                        <img src={img.url} alt="thumbnail" className="w-full h-full object-contain" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Details Column */}
                    <div className="md:w-1/2 p-8 lg:p-12 flex flex-col">
                        <div className="mb-2 flex items-center gap-2">
                            <span className="bg-orange-100 text-brand text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                                {product.category}
                            </span>
                            <span className="text-sm text-gray-500">Sold by: {product.seller?.shopName || 'Alibaba Vendor'}</span>
                        </div>

                        <h1 className="text-3xl font-extrabold text-gray-900 mb-4 leading-tight">
                            {product.name}
                        </h1>

                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                            <div className="flex items-center gap-1 bg-gray-50 px-3 py-1 rounded-full">
                                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                                <span className="font-bold text-gray-900">{product.ratingsAverage}</span>
                                <span className="text-sm text-gray-500">({product.ratingsQuantity} Reviews)</span>
                            </div>
                            <div className="flex items-center gap-1 text-sm text-green-600 font-medium">
                                <Box className="w-5 h-5" />
                                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock!'}
                            </div>
                        </div>

                        <div className="mb-8">
                            {product.discountPrice ? (
                                <div className="flex items-end gap-3 mb-1">
                                    <span className="text-4xl font-black text-brand">${product.discountPrice.toFixed(2)}</span>
                                    <span className="text-xl text-gray-400 line-through mb-1">${product.price.toFixed(2)}</span>
                                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded mb-2 ml-2">
                                        SAVE ${((product.price - product.discountPrice)).toFixed(2)}
                                    </span>
                                </div>
                            ) : (
                                <div className="text-4xl font-black text-gray-900 mb-1">${product.price.toFixed(2)}</div>
                            )}
                        </div>

                        <p className="text-gray-600 mb-10 leading-relaxed text-lg">
                            {product.description}
                        </p>

                        {/* Actions */}
                        <div className="mt-auto space-y-4">
                            {product.stock > 0 ? (
                                <div className="flex gap-4">
                                    <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="px-4 py-3 text-gray-600 hover:text-brand transition-colors font-bold text-xl"
                                        >-</button>
                                        <span className="w-12 text-center font-bold text-gray-900">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                            className="px-4 py-3 text-gray-600 hover:text-brand transition-colors font-bold text-xl"
                                        >+</button>
                                    </div>

                                    <button
                                        onClick={handleAddToCart}
                                        disabled={isAddingToCart}
                                        className="flex-1 bg-brand text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-brand-dark transition-all hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isAddingToCart ? <Loader2 className="animate-spin" /> : <ShoppingCart />}
                                        {isAddingToCart ? 'Adding...' : 'Add to Cart'}
                                    </button>
                                </div>
                            ) : (
                                <button disabled className="w-full bg-gray-200 text-gray-500 font-bold rounded-xl py-4 flex items-center justify-center gap-2 cursor-not-allowed">
                                    Out of Stock
                                </button>
                            )}
                        </div>

                        {/* Trust Badges */}
                        <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-gray-100">
                            <div className="flex items-center gap-3">
                                <ShieldCheck className="w-8 h-8 text-green-500" />
                                <div className="text-sm text-gray-600">
                                    <strong className="block text-gray-900">Buyer Protection</strong>
                                    Full refund if not as described
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Truck className="w-8 h-8 text-blue-500" />
                                <div className="text-sm text-gray-600">
                                    <strong className="block text-gray-900">Fast Shipping</strong>
                                    Dispatched within 24 hours
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
