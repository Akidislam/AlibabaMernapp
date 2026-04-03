import React, { useState, useEffect } from 'react';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// SKELETON LOADER COMPONENT
// Beautiful loading animation so the screen doesn't look blank!
// -------------------------------------------------------------
const ProductSkeleton = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-[380px] flex flex-col animate-pulse">
        <div className="h-56 bg-gray-200"></div>
        <div className="p-4 flex flex-col flex-grow">
            <div className="h-3 bg-gray-200 rounded w-1/3 mb-3"></div>
            <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
            <div className="flex items-center mt-auto justify-between">
                <div className="h-6 bg-gray-300 rounded w-1/4"></div>
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
            </div>
        </div>
    </div>
);

// -------------------------------------------------------------
// PRODUCT CARD COMPONENT
// -------------------------------------------------------------
const ProductCard = ({ product }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group flex flex-col relative w-full h-[380px]">

            {/* Discount Badge */}
            {product.discountPrice && (
                <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
                    SALE
                </div>
            )}

            {/* Wishlist Button */}
            <button className="absolute top-3 right-3 text-gray-400 hover:text-red-500 z-10 transition-colors">
                <Heart size={20} />
            </button>

            {/* Product Image */}
            <Link
                to={`/product/${product._id}`}
                className="block relative h-52 overflow-hidden bg-white shrink-0 p-4 pb-0 flex items-center justify-center"
            >
                <img
                    src={product.images[0]?.url || 'https://via.placeholder.com/600'}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
            </Link>

            {/* Product Info */}
            <div className="p-4 pt-3 flex flex-col flex-grow">
                <p className="text-xs text-gray-500 mb-1 truncate">
                    {product.category} • {product.seller?.shopName || 'Alibaba Seller'}
                </p>

                <Link to={`/product/${product._id}`}>
                    <h3 className="font-medium text-gray-900 line-clamp-2 hover:text-brand transition-colors text-sm leading-snug">
                        {product.name}
                    </h3>
                </Link>

                {/* Ratings */}
                <div className="flex items-center mt-1 mb-2">
                    <Star className="text-yellow-400 fill-current" size={14} />
                    <span className="text-sm font-medium text-gray-700 ml-1">{product.ratingsAverage}</span>
                    <span className="text-xs text-gray-400 ml-1">({product.ratingsQuantity})</span>
                </div>

                <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-end gap-2">
                        {product.discountPrice ? (
                            <>
                                <span className="text-lg font-bold text-brand">${product.discountPrice.toFixed(2)}</span>
                                <span className="text-sm text-gray-400 line-through">${product.price.toFixed(2)}</span>
                            </>
                        ) : (
                            <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
                        )}
                    </div>

                    <button className="bg-orange-50 text-brand p-2 rounded-full hover:bg-brand hover:text-white transition-colors">
                        <ShoppingCart size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

// -------------------------------------------------------------
// MAIN HOME PAGE
// -------------------------------------------------------------
const Home = () => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get('keyword');

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                // Construct API URL based on if there's a search keyword or not
                const url = keyword ? `/products?keyword=${keyword}` : '/products';
                const res = await api.get(url);

                setProducts(res.data.data.products);
            } catch (error) {
                toast.error('Failed to load products');
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, [keyword]); // Re-run if keyword changes!

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* Hero Banner Area (Only show if not searching) */}
            {!keyword && (
                <div className="rounded-2xl overflow-hidden mb-12 relative bg-gradient-to-r from-gray-900 to-gray-800 h-80 flex items-center shadow-2xl">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-light via-transparent to-transparent"></div>

                    <div className="relative z-10 px-8 md:px-16 w-full md:w-2/3">
                        <span className="inline-block py-1 px-3 rounded-full bg-brand/20 text-brand font-semibold text-sm mb-4 border border-brand/40">
                            MEGA CLEARANCE SALE
                        </span>
                        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 tracking-tight">
                            Discover What You <span className="text-brand">Love</span>
                        </h1>
                        <p className="text-gray-300 text-lg mb-8 max-w-xl">
                            Millions of products at your fingertips. From electronics to fashion, find exactly what you're looking for.
                        </p>
                        <button className="bg-brand text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-brand-dark transition-all hover:scale-105 hover:shadow-brand/30">
                            Shop Now
                        </button>
                    </div>
                </div>
            )}

            {/* Filter and Sort Header */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 relative inline-block">
                    {keyword ? `Search Results for "${keyword}"` : 'Trending Products'}
                    <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-brand rounded-full"></span>
                </h2>

                <select className="border-gray-200 text-sm rounded-lg focus:ring-brand focus:border-brand py-2 px-3 bg-white shadow-sm cursor-pointer border outline-none">
                    <option>Sort by: Recommended</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Newest Arrivals</option>
                </select>
            </div>

            {/* Grid Layout (Skeleton OR Real Data) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {isLoading
                    ? Array.from({ length: 10 }).map((_, index) => <ProductSkeleton key={index} />)
                    : products.map((product) => <ProductCard key={product._id} product={product} />)
                }
            </div>

            {/* Empty State */}
            {!isLoading && products.length === 0 && (
                <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <ShoppingCart className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                    <p className="text-gray-500">We couldn't find anything matching your criteria. Try adjusting your search.</p>
                </div>
            )}

        </div>
    );
};

export default Home;
