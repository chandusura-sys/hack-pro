"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowLeft, Plus, Minus, ShoppingCart, Star } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';

export default function Marketplace() {
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const { addItem } = useCartStore();
    const [addedMessage, setAddedMessage] = useState(null);
    const [quantities, setQuantities] = useState({});
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar toggle

    const handleQuantityChange = (productId, delta) => {
        setQuantities(prev => {
            const current = prev[productId] || 1;
            const newQuantity = Math.max(1, current + delta);
            return { ...prev, [productId]: newQuantity };
        });
    };

    const handleAddToCart = (product) => {
        const qty = quantities[product.id] || 1;
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            farmerId: product.farmerId,
            farmerName: product.farmerName,
            unit: product.unit,
            image: product.image,
            quantity: qty
        });

        setAddedMessage(product.id);
        setTimeout(() => setAddedMessage(null), 2000);
        setQuantities(prev => ({ ...prev, [product.id]: 1 }));
    };

    const categories = [
        { name: 'All', icon: '🛒' },
        { name: 'Fresh Vegetables', icon: '🥕' },
        { name: 'Leafy and Seasonings', icon: '🥬' },
        { name: 'Pooja & Festive', icon: '🪔' },
        { name: 'Premium Produce', icon: '🥦' },
        { name: 'Exotic Vegetables', icon: '🫑' },
    ];

    const products = [
        { id: '607f1f77bcf86cd799439014', name: 'Heirloom Tomatoes', farmerId: '507f1f77bcf86cd799439011', farmerName: 'Green Valley Organic', category: 'Fresh Vegetables', price: 5.5, originalPrice: 6.5, discount: '15% OFF', unit: 'kg', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80', rating: 4.8, quantity: 15 },
        { id: '607f1f77bcf86cd799439015', name: 'Fresh Strawberries', farmerId: '507f1f77bcf86cd799439011', farmerName: 'Green Valley Organic', category: 'Premium Produce', price: 6.0, originalPrice: 7.0, discount: '14% OFF', unit: 'punnet', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80', rating: 4.9, quantity: 0 }, // Sold Out Example
        { id: '607f1f77bcf86cd799439016', name: 'Fresh Spinach', farmerId: '507f1f77bcf86cd799439012', farmerName: 'Sunrise Dairy & Veg', category: 'Leafy and Seasonings', price: 4.5, unit: 'bunch', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80', rating: 4.5, quantity: 20 },
        { id: '607f1f77bcf86cd799439017', name: 'Marigold Garland', farmerId: '507f1f77bcf86cd799439012', farmerName: 'Sunrise Dairy & Veg', category: 'Pooja & Festive', price: 2.5, unit: 'piece', image: 'https://images.unsplash.com/photo-1610486801062-8e1008d5ed6e?w=400&q=80', rating: 4.6, quantity: 50 },
        { id: '607f1f77bcf86cd799439018', name: 'Avocados', farmerId: '507f1f77bcf86cd799439013', farmerName: 'Oak Tree Orchards', category: 'Exotic Vegetables', price: 3.0, unit: 'piece', image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&q=80', rating: 4.9, quantity: 12 },
        { id: '607f1f77bcf86cd799439019', name: 'Bell Peppers', farmerId: '507f1f77bcf86cd799439013', farmerName: 'Oak Tree Orchards', category: 'Exotic Vegetables', price: 7.0, originalPrice: 8.0, discount: '12% OFF', unit: 'kg', image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80', rating: 4.7, quantity: 8 },
    ];

    const filteredProducts = products.filter(p => {
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.farmerName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 pb-16">

            {/* Top Navigation Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-200">
                <div className="flex items-center justify-between px-4 py-3 max-w-7xl mx-auto w-full">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-gray-600 hover:text-farm-green-600 transition">
                            <ArrowLeft className="h-6 w-6" />
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900 truncate hidden sm:block">
                            {categoryFilter === 'All' ? 'FarmDirect Market' : categoryFilter}
                        </h1>
                    </div>

                    <div className="flex-1 max-w-md mx-4">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search products..."
                                className="block w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-farm-green-500 transition text-sm"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <Link href="/cart" className="relative p-2 text-gray-600 hover:text-farm-green-600 transition">
                        <ShoppingCart className="h-6 w-6" />
                        {/* You can add cart item count badge here from cart store if you want */}
                    </Link>
                </div>
            </header>

            {/* Main Content Area */}
            <div className="flex flex-1 mt-16 max-w-7xl mx-auto w-full">

                {/* Left Category Sidebar (Desktop/Tablet) */}
                <aside className="hidden md:block w-[220px] lg:w-[260px] flex-shrink-0 border-r border-gray-200 bg-white h-[calc(100vh-64px)] overflow-y-auto sticky top-16">
                    <div className="py-4 px-3">
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-3">Categories</h2>
                        <ul className="space-y-1">
                            {categories.map((cat) => (
                                <li key={cat.name}>
                                    <button
                                        onClick={() => setCategoryFilter(cat.name)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${categoryFilter === cat.name
                                                ? 'bg-farm-green-50 text-farm-green-700 border-l-4 border-farm-green-600'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
                                            }`}
                                    >
                                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 bg-white shadow-sm border border-gray-100 text-lg">
                                            {cat.icon}
                                        </div>
                                        <span className="truncate">{cat.name}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                {/* Mobile Category Horizontal Scroll */}
                <div className="md:hidden w-full bg-white border-b border-gray-200 py-3 px-4 sticky top-16 z-40 overflow-x-auto hide-scrollbar">
                    <div className="flex gap-3">
                        {categories.map((cat) => (
                            <button
                                key={cat.name}
                                onClick={() => setCategoryFilter(cat.name)}
                                className={`flex flex-col items-center gap-1 min-w-[70px] ${categoryFilter === cat.name ? 'opacity-100' : 'opacity-60 grayscale'
                                    }`}
                            >
                                <div className={`h-12 w-12 rounded-full flex items-center justify-center text-2xl shadow-sm border ${categoryFilter === cat.name ? 'border-farm-green-500 bg-farm-green-50' : 'border-gray-200 bg-gray-50'
                                    }`}>
                                    {cat.icon}
                                </div>
                                <span className={`text-[10px] font-medium text-center leading-tight truncate w-full ${categoryFilter === cat.name ? 'text-farm-green-700 font-bold' : 'text-gray-600'
                                    }`}>{cat.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Product Grid */}
                <main className="flex-1 p-4 md:p-6 pb-24 lg:pb-6 overflow-y-auto">

                    {/* Results Header */}
                    <div className="flex items-center justify-between mb-4 md:hidden">
                        <h2 className="text-lg font-bold text-gray-900">{categoryFilter === 'All' ? 'Fresh Products' : categoryFilter}</h2>
                        <span className="text-sm text-gray-500">{filteredProducts.length} items</span>
                    </div>

                    {/* Grid Elements */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                        {filteredProducts.map(product => {
                            const isSoldOut = product.quantity === 0;

                            return (
                                <div
                                    key={product.id}
                                    className={`bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden transition ${isSoldOut ? 'opacity-70 grayscale-[30%]' : 'hover:shadow-md'
                                        }`}
                                >
                                    {/* Product Image Area */}
                                    <div className="relative h-44 bg-gray-100 flex-shrink-0 overflow-hidden group">
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                        />

                                        {/* Overlays */}
                                        {product.discount && !isSoldOut && (
                                            <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-md uppercase shadow-sm">
                                                {product.discount}
                                            </div>
                                        )}
                                        {isSoldOut && (
                                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                                <div className="bg-red-600 text-white font-bold px-4 py-1.5 rounded uppercase tracking-wider text-sm shadow-lg transform -rotate-12">
                                                    Sold Out
                                                </div>
                                            </div>
                                        )}
                                        <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] font-bold text-gray-700 shadow-sm flex items-center gap-1">
                                            <Star className="h-3 w-3 text-yellow-500 fill-current" /> {product.rating}
                                        </div>
                                    </div>

                                    {/* Product Details Area */}
                                    <div className="p-3 flex flex-col flex-1">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1 line-clamp-2" title={product.name}>
                                                {product.name}
                                            </h3>
                                            <p className="text-[11px] text-gray-500 mb-2 truncate">By {product.farmerName}</p>
                                            <p className="text-xs text-gray-600 bg-gray-50 inline-block px-1.5 py-0.5 rounded mb-3 border border-gray-100">
                                                Quantity: 1 {product.unit}
                                            </p>
                                        </div>

                                        {/* Pricing & Add Area */}
                                        <div className="flex items-end justify-between mt-auto">
                                            <div>
                                                {product.originalPrice && (
                                                    <div className="text-[11px] text-gray-400 line-through">₹{product.originalPrice.toFixed(2)}</div>
                                                )}
                                                <div className="text-lg font-bold text-gray-900 leading-none">
                                                    ₹{product.price.toFixed(2)}
                                                </div>
                                            </div>

                                            {/* Action Button - Simplified Add to Cart matching mobile grocery apps */}
                                            {isSoldOut ? (
                                                <button disabled className="bg-gray-100 text-gray-400 font-bold py-1.5 px-4 rounded-lg text-sm border border-gray-200 cursor-not-allowed">
                                                    Out
                                                </button>
                                            ) : (
                                                addedMessage === product.id ? (
                                                    <div className="bg-green-100 border border-green-200 text-green-700 py-1.5 px-3 rounded-lg flex items-center gap-1 font-bold text-sm">
                                                        Added
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => handleAddToCart(product)}
                                                        className="bg-farm-green-50 text-farm-green-700 hover:bg-farm-green-600 hover:text-white border border-farm-green-200 hover:border-farm-green-600 font-bold py-1.5 px-4 rounded-lg text-sm transition shadow-sm bg-white"
                                                    >
                                                        ADD
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredProducts.length === 0 && (
                            <div className="col-span-full py-16 text-center">
                                <span className="text-4xl mb-3 block">🧐</span>
                                <h3 className="text-lg font-bold text-gray-900">No products found</h3>
                                <p className="text-gray-500">Try adjusting your filters or search query.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Sticky Delivery Banner */}
            <div className="fixed bottom-0 left-0 right-0 z-50 p-3 pointer-events-none md:p-6 md:flex md:justify-center">
                <div className="bg-indigo-50 border border-indigo-100 rounded-full shadow-lg p-3 text-center pointer-events-auto md:w-auto md:px-8">
                    <p className="text-sm font-medium text-indigo-800 flex items-center justify-center gap-2">
                        <span>🚚</span> Free delivery on orders above ₹149
                    </p>
                </div>
            </div>

        </div>
    );
}
