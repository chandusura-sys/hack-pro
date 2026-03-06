"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    BarChart,
    Package,
    ShoppingBag,
    Plus,
    Edit,
    Trash2,
    CheckCircle,
    XCircle,
    Clock,
    Star,
    RefreshCw,
    Users
} from 'lucide-react';
import { useAuthStore } from '../../../store/useAuthStore';

export default function FarmerDashboard() {
    const router = useRouter();
    const { user, token } = useAuthStore();
    const [activeTab, setActiveTab] = useState('products');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [subscribers, setSubscribers] = useState([]);
    const [isLoadingOrders, setIsLoadingOrders] = useState(false);
    const [isLoadingProducts, setIsLoadingProducts] = useState(false);
    const [isLoadingSubscribers, setIsLoadingSubscribers] = useState(false);
    const [isAddingProduct, setIsAddingProduct] = useState(false);
    const [isEditingProduct, setIsEditingProduct] = useState(false);
    const [newProduct, setNewProduct] = useState({ name: '', price: '', unit: 'kg', quantity: '', category: 'Vegetables', description: '', imageURL: '', harvestDate: '', badges: '' });
    const [editProduct, setEditProduct] = useState({ _id: '', name: '', price: '', unit: 'kg', quantity: '', category: 'Vegetables', description: '', imageURL: '', harvestDate: '', badges: '' });

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setIsAddingProduct(true);
        try {
            const productData = {
                ...newProduct,
                status: Number(newProduct.quantity) > 0 ? 'available' : 'sold_out',
                badges: newProduct.badges ? newProduct.badges.split(',').map(b => b.trim()) : []
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(productData)
            });
            if (res.ok) {
                const addedProduct = await res.json();
                addedProduct.status = Number(addedProduct.quantity) > 0 ? 'available' : 'sold_out';
                setProducts([...products, addedProduct]);
                setShowAddModal(false);
                setNewProduct({ name: '', price: '', unit: 'kg', quantity: '', category: 'Vegetables', description: '', imageURL: '', harvestDate: '', badges: '' });
                alert('Product added successfully!');
            } else {
                const errData = await res.json();
                alert(`Failed to add product: ${errData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error adding product:', error);
            alert('Error adding product');
        } finally {
            setIsAddingProduct(false);
        }
    };

    // Redirect if not logged in as farmer
    useEffect(() => {
        if (!user || user.role !== 'farmer') {
            router.push('/login');
        }
    }, [user, router]);

    // Fetch incoming orders
    useEffect(() => {
        if (user?.role === 'farmer') {
            fetchOrders();
        }
    }, [user]);

    const fetchOrders = async () => {
        setIsLoadingOrders(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/farmer/${user._id}`);
            if (res.ok) {
                const data = await res.json();
                setOrders(data || []);
            } else {
                console.error('Failed to fetch orders');
                // Fallback to dummy data if API fails
                setOrders([
                    { _id: 'ORD-001', customerId: { name: 'Alice Smith' }, items: '2x Tomatoes, 1x Eggs', total: 15.0, status: 'pending', createdAt: new Date().toISOString() },
                    { _id: 'ORD-002', customerId: { name: 'Bob Johnson' }, items: '5x Carrots', total: 10.0, status: 'accepted', createdAt: new Date(Date.now() - 86400000).toISOString() },
                ]);
            }
        } catch (err) {
            console.error('Error fetching orders:', err);
            // Fallback to dummy data
            setOrders([
                { _id: 'ORD-001', customerId: { name: 'Alice Smith' }, items: '2x Tomatoes, 1x Eggs', total: 15.0, status: 'pending', createdAt: new Date().toISOString() },
                { _id: 'ORD-002', customerId: { name: 'Bob Johnson' }, items: '5x Carrots', total: 10.0, status: 'accepted', createdAt: new Date(Date.now() - 86400000).toISOString() },
            ]);
        } finally {
            setIsLoadingOrders(false);
        }
    };

    // Fetch farmer's products
    useEffect(() => {
        if (user?.role === 'farmer') {
            fetchProducts();
        }
    }, [user]);

    const fetchProducts = async () => {
        setIsLoadingProducts(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products/farmer/${user._id}`);
            if (res.ok) {
                const data = await res.json();
                setProducts(data || []);
            } else {
                // Fallback to dummy data
                setProducts([
                    { _id: 1, name: 'Organic Tomatoes', price: 4.5, unit: 'kg', quantity: 50, status: 'available' },
                    { _id: 2, name: 'Fresh Carrots', price: 2.0, unit: 'bunch', quantity: 200, status: 'available' },
                    { _id: 3, name: 'Free Range Eggs', price: 6.0, unit: 'dozen', quantity: 0, status: 'sold_out' },
                ]);
            }
        } catch (err) {
            console.error('Error fetching products:', err);
            // Fallback to dummy data
            setProducts([
                { _id: 1, name: 'Organic Tomatoes', price: 4.5, unit: 'kg', quantity: 50, status: 'available' },
                { _id: 2, name: 'Fresh Carrots', price: 2.0, unit: 'bunch', quantity: 200, status: 'available' },
                { _id: 3, name: 'Free Range Eggs', price: 6.0, unit: 'dozen', quantity: 0, status: 'sold_out' },
            ]);
        } finally {
            setIsLoadingProducts(false);
        }
    };

    // Fetch subscribers
    useEffect(() => {
        if (user?.role === 'farmer') {
            fetchSubscribers();
        }
    }, [user]);

    const fetchSubscribers = async () => {
        setIsLoadingSubscribers(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/users/farmer/${user._id}/subscribers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSubscribers(data || []);
            }
        } catch (err) {
            console.error('Error fetching subscribers:', err);
        } finally {
            setIsLoadingSubscribers(false);
        }
    };

    // Handle accept order
    const handleAcceptOrder = async (orderId) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/${orderId}/accept`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status: 'accepted' })
            });

            if (res.ok) {
                setOrders(orders.map(o => o._id === orderId ? { ...o, status: 'accepted' } : o));
                alert('Order accepted!');
            } else {
                alert('Failed to accept order');
            }
        } catch (err) {
            console.error('Error accepting order:', err);
            alert('Error accepting order');
        }
    };

    // Handle reject order
    const handleRejectOrder = async (orderId) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/${orderId}/reject`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status: 'rejected' })
            });

            if (res.ok) {
                setOrders(orders.map(o => o._id === orderId ? { ...o, status: 'rejected' } : o));
                alert('Order rejected!');
            } else {
                alert('Failed to reject order');
            }
        } catch (err) {
            console.error('Error rejecting order:', err);
            alert('Error rejecting order');
        }
    };

    // Dummy stats
    const stats = [
        { label: 'Total Sales (This Month)', value: '₹1,245.00', color: 'text-farm-green-600', trend: '+12.5%' },
        { label: 'Active Orders', value: orders.filter(o => o.status === 'accepted').length, color: 'text-blue-600', trend: '+3' },
        { label: 'Products Listed', value: products.length, color: 'text-orange-600', trend: 'Stable' },
        { label: 'Pending Orders', value: orders.filter(o => o.status === 'pending').length, color: 'text-purple-600', trend: '+1' },
    ];

    const renderOverview = () => (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900">Analytics Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center relative overflow-hidden">
                        <span className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">{s.label}</span>
                        <div className="flex items-baseline gap-2">
                            <span className={`text-3xl font-extrabold ${s.color}`}>{s.value}</span>
                            <span className={`text-xs font-bold ${s.trend.startsWith('+') ? 'text-green-500' : 'text-gray-400'}`}>{s.trend}</span>
                        </div>
                        <div className={`absolute -right-4 -bottom-4 opacity-5 ${s.color}`}>
                            <BarChart className="h-24 w-24" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col justify-between">
                    <h4 className="font-bold text-gray-900 mb-4">Revenue Chart (Simulated)</h4>
                    <div className="flex-1 flex items-end justify-between gap-2 border-b border-gray-100 pb-2">
                        {[40, 70, 45, 90, 65, 120, 100].map((h, i) => (
                            <div key={i} className="w-full bg-farm-green-100 rounded-t-md relative group">
                                <div className="absolute bottom-0 w-full bg-farm-green-500 rounded-t-md transition-all duration-500" style={{ height: `${h}%` }}></div>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-2">
                        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 overflow-hidden flex flex-col">
                    <h4 className="font-bold text-gray-900 mb-4">Recent Activity</h4>
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                        <div className="flex gap-3 items-start">
                            <div className="bg-blue-100 p-2 rounded-full text-blue-600"><ShoppingBag className="h-4 w-4" /></div>
                            <div>
                                <p className="text-sm text-gray-900"><strong>Alice S.</strong> placed an order</p>
                                <p className="text-xs text-gray-500">10 mins ago</p>
                            </div>
                        </div>
                        <div className="flex gap-3 items-start">
                            <div className="bg-green-100 p-2 rounded-full text-green-600"><CheckCircle className="h-4 w-4" /></div>
                            <div>
                                <p className="text-sm text-gray-900">Order <strong>#ORD-002</strong> delivered</p>
                                <p className="text-xs text-gray-500">2 hours ago</p>
                            </div>
                        </div>
                        <div className="flex gap-3 items-start">
                            <div className="bg-yellow-100 p-2 rounded-full text-yellow-600"><Star className="h-4 w-4" /></div>
                            <div>
                                <p className="text-sm text-gray-900">New 5-star review received</p>
                                <p className="text-xs text-gray-500">Yesterday</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderProducts = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">My Products</h3>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchProducts}
                        disabled={isLoadingProducts}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition text-sm font-medium border border-gray-200"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoadingProducts ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="bg-farm-green-600 hover:bg-farm-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition text-sm font-medium"
                    >
                        <Plus className="h-4 w-4" /> Add Product
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {products.map((product) => (
                            <tr key={product._id}>
                                <td className="px-6 py-4 whitespace-nowrap flex items-center gap-3">
                                    {product.imageURL ? (
                                        <img src={product.imageURL} alt={product.name} className="h-10 w-10 rounded-md object-cover" />
                                    ) : (
                                        <div className="h-10 w-10 rounded-md bg-gray-100 flex items-center justify-center text-gray-400"><Package className="h-5 w-5" /></div>
                                    )}
                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">₹{product.price.toFixed(2)} / {product.unit}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{product.quantity} {product.unit}s</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.quantity > 0 || product.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {product.quantity > 0 || product.status === 'available' ? 'Available' : 'Sold Out'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end gap-3">
                                        <button onClick={() => openEditModal(product)} className="text-indigo-600 hover:text-indigo-900"><Edit className="h-4 w-4" /></button>
                                        <button className="text-red-600 hover:text-red-900"><Trash2 className="h-4 w-4" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderOrders = () => (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900">Manage Orders</h3>
            {isLoadingOrders ? (
                <div className="text-center py-8 text-gray-500">Loading orders...</div>
            ) : orders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No orders yet</div>
            ) : (
                <div className="grid gap-4">
                    {orders.map((order) => (
                        <div key={order._id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-gray-900 cursor-pointer hover:text-farm-green-600" onClick={() => router.push(`/farmer/orders/${order._id}`)}>
                                        {order._id}
                                    </span>
                                    <span className={`text-xs px-2 py-1 rounded border ${order.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : order.status === 'accepted' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                        {order.status.toUpperCase()}
                                    </span>
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="text-sm text-gray-800 font-medium mb-1">Customer: {order.customerId?.name || 'Unknown'}</div>
                                <div className="text-sm text-gray-600">Items: {order.items || 'N/A'}</div>
                            </div>

                            <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
                                <div className="text-lg font-bold text-gray-900">₹{order.total?.toFixed(2) || '0.00'}</div>
                                {order.status === 'pending' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleAcceptOrder(order._id)}
                                            className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-md text-sm font-medium hover:bg-green-200 transition"
                                        >
                                            <CheckCircle className="h-4 w-4" /> Accept
                                        </button>
                                        <button
                                            onClick={() => handleRejectOrder(order._id)}
                                            className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition"
                                        >
                                            <XCircle className="h-4 w-4" /> Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Farmer Dashboard</h1>
                    <p className="text-gray-600 mt-2">Manage your farm, products, and incoming orders.</p>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Navigation */}
                    <div className="md:w-64 flex-shrink-0">
                        <nav className="space-y-2">
                            <button
                                onClick={() => setActiveTab('overview')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${activeTab === 'overview' ? 'bg-farm-green-600 text-white shadow-md' : 'text-gray-600 hover:bg-white hover:text-gray-900 border border-transparent'}`}
                            >
                                <BarChart className="h-5 w-5" /> Analytics Overview
                            </button>
                            <button
                                onClick={() => setActiveTab('products')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${activeTab === 'products' ? 'bg-farm-green-600 text-white shadow-md' : 'text-gray-600 hover:bg-white hover:text-gray-900 border border-transparent'}`}
                            >
                                <Package className="h-5 w-5" /> My Products
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${activeTab === 'orders' ? 'bg-farm-green-600 text-white shadow-md' : 'text-gray-600 hover:bg-white hover:text-gray-900 border border-transparent'}`}
                            >
                                <ShoppingBag className="h-5 w-5" /> Incoming Orders
                                {orders.filter(o => o.status === 'pending').length > 0 && (
                                    <span className="ml-auto bg-red-500 text-white text-xs py-0.5 px-2 rounded-full">
                                        {orders.filter(o => o.status === 'pending').length}
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('subscribers')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${activeTab === 'subscribers' ? 'bg-farm-green-600 text-white shadow-md' : 'text-gray-600 hover:bg-white hover:text-gray-900 border border-transparent'}`}
                            >
                                <Users className="h-5 w-5" /> Subscribers
                            </button>
                        </nav>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1">
                        {activeTab === 'overview' && renderOverview()}
                        {activeTab === 'products' && renderProducts()}
                        {activeTab === 'orders' && renderOrders()}
                        {activeTab === 'subscribers' && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-bold text-gray-900">Your Subscribers</h3>

                                {isLoadingSubscribers ? (
                                    <div className="text-center py-8 text-gray-500">Loading subscribers...</div>
                                ) : subscribers.length === 0 ? (
                                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
                                        <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                        <h4 className="text-lg font-bold text-gray-900 mb-2">No subscribers yet</h4>
                                        <p className="text-gray-500">When customers follow your farm, they will appear here.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {subscribers.map((subscriber) => (
                                            <div key={subscriber._id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-full bg-farm-green-100 text-farm-green-700 font-bold flex flex-shrink-0 items-center justify-center text-lg">
                                                    {subscriber.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-gray-900 truncate">{subscriber.name}</h4>
                                                    <p className="text-sm text-gray-500 truncate">{subscriber.email}</p>
                                                    {subscriber.address && (
                                                        <p className="text-xs text-gray-400 truncate mt-1">{subscriber.address}</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Add/Edit Product Modal */}
            {(showAddModal || showEditModal) && (() => {
                const isEdit = showEditModal;
                const modalData = isEdit ? editProduct : newProduct;
                const setModalData = isEdit ? setEditProduct : setNewProduct;
                const handleSubmit = isEdit ? handleEditProduct : handleAddProduct;
                const isSubmitting = isEdit ? isEditingProduct : isAddingProduct;
                const title = isEdit ? 'Edit Product' : 'Add New Product';
                const buttonText = isEdit ? (isSubmitting ? 'Updating...' : 'Update Product') : (isSubmitting ? 'Saving...' : 'Save Product');

                return (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
                            <button onClick={() => isEdit ? setShowEditModal(false) : setShowAddModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                                <XCircle className="h-6 w-6" />
                            </button>
                            <h2 className="text-2xl font-bold mb-6">{title}</h2>
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Product Name *</label>
                                        <input type="text" value={modalData.name} onChange={(e) => setModalData({ ...modalData, name: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2" required placeholder="e.g. Fresh Apples" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Category *</label>
                                        <select value={modalData.category} onChange={(e) => setModalData({ ...modalData, category: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2 bg-white">
                                            <option>Vegetables</option>
                                            <option>Fruits</option>
                                            <option>Dairy</option>
                                            <option>Meat</option>
                                            <option>Grains</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Price (₹) *</label>
                                            <input type="number" step="0.01" value={modalData.price} onChange={(e) => setModalData({ ...modalData, price: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2" required placeholder="0.00" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Unit *</label>
                                            <select value={modalData.unit} onChange={(e) => setModalData({ ...modalData, unit: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2 bg-white">
                                                <option>kg</option>
                                                <option>bunch</option>
                                                <option>dozen</option>
                                                <option>liter</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Quantity Available *</label>
                                        <input type="number" value={modalData.quantity} onChange={(e) => setModalData({ ...modalData, quantity: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2" required placeholder="e.g. 50" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Harvest Date</label>
                                        <input type="date" value={modalData.harvestDate} onChange={(e) => setModalData({ ...modalData, harvestDate: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Image URL</label>
                                        <input type="url" value={modalData.imageURL} onChange={(e) => setModalData({ ...modalData, imageURL: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2" placeholder="https://example.com/image.jpg" />
                                        {modalData.imageURL && <img src={modalData.imageURL} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded-md border" />}
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Badges (comma separated)</label>
                                        <input type="text" value={modalData.badges} onChange={(e) => setModalData({ ...modalData, badges: e.target.value })} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm border p-2" placeholder="e.g. Organic, Best Seller" />
                                    </div>
                                </div>
                                <div className="pt-6">
                                    <button type="submit" disabled={isSubmitting} className="w-full bg-farm-green-600 text-white py-3 rounded-lg font-bold hover:bg-farm-green-700 transition disabled:opacity-50">
                                        {buttonText}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
