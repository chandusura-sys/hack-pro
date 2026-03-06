"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import { Clock, Package, MapPin, ChevronRight, Truck, User } from 'lucide-react';
import Link from 'next/link';

export default function TrackOrdersPage() {
    const router = useRouter();
    const { user, token } = useAuthStore();
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user || user.role !== 'customer') {
            router.push('/login');
            return;
        }
        fetchOrders();
    }, [user]);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005'}/api/orders`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setOrders(data);
            } else {
                setError('Failed to fetch orders');
            }
        } catch (err) {
            console.error(err);
            setError('Network error tracking orders');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <div className="min-h-screen bg-gray-50 flex justify-center items-center text-gray-500">Loading your orders...</div>;
    }

    // Sort active orders first
    const activeStatuses = ['pending', 'accepted'];
    const sortedOrders = [...orders].sort((a, b) => {
        const aActive = activeStatuses.includes(a.status);
        const bActive = activeStatuses.includes(b.status);
        if (aActive && !bActive) return -1;
        if (!aActive && bActive) return 1;
        return new Date(b.createdAt) < new Date(a.createdAt) ? 1 : -1;
    });

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Track Orders</h1>
                    <p className="text-gray-600 mt-2">Monitor the status of your fresh produce deliveries.</p>
                </div>

                {error && <div className="bg-red-50 text-red-500 p-4 rounded-lg mb-6 border border-red-100">{error}</div>}

                {sortedOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">No Orders Yet</h2>
                        <p className="text-gray-500 mb-6">You haven't placed any orders. Start exploring the marketplace!</p>
                        <Link href="/marketplace" className="inline-flex items-center justify-center px-6 py-3 bg-farm-green-600 text-white font-medium rounded-lg hover:bg-farm-green-700 transition">
                            Explore Marketplace
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sortedOrders.map((order) => {
                            const firstItem = order.items && order.items.length > 0 ? order.items[0] : null;
                            const isActive = activeStatuses.includes(order.status);

                            return (
                                <Link href={`/track-orders/${order._id}`} key={order._id} className="block bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                                    <div className="flex flex-col md:flex-row md:items-center gap-4">

                                        {/* Image */}
                                        <div className="hidden md:flex flex-shrink-0 h-20 w-20 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                            {firstItem && firstItem.productId?.imageURL ? (
                                                <img src={firstItem.productId.imageURL} alt={firstItem.name} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-gray-400">
                                                    <Package className="w-8 h-8" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Detail summary */}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <span className="text-xs font-mono text-gray-500 mb-1 block">Order #{order._id.substring(order._id.length - 8).toUpperCase()}</span>
                                                    <h3 className="font-bold text-gray-900 truncate pr-4">
                                                        {firstItem ? `${firstItem.name} ${order.items.length > 1 ? `+${order.items.length - 1} more` : ''}` : 'Fresh Produce'}
                                                    </h3>
                                                </div>
                                                <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                                    order.status === 'accepted' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                                                        order.status === 'delivered' ? 'bg-green-100 text-green-800 border border-green-200' :
                                                            'bg-red-100 text-red-800 border border-red-200'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-3">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <User className="h-4 w-4 text-farm-green-600" />
                                                    <span>Farmer: <strong className="text-gray-900">{order.farmerId?.name || 'Local Farmer'}</strong></span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <MapPin className="h-4 w-4 text-farm-green-600" />
                                                    <span className="truncate">{order.deliveryAddress || 'Your Address'}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Clock className="h-4 w-4 text-farm-green-600" />
                                                    <span>Placed: {new Date(order.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                {isActive && (
                                                    <div className="flex items-center gap-2 text-indigo-600 font-medium">
                                                        <Truck className="h-4 w-4" />
                                                        <span>Est. Arrival: Processing</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="hidden md:flex ml-4">
                                            <div className="h-10 w-10 bg-gray-50 flex items-center justify-center rounded-full text-gray-400 group-hover:bg-farm-green-50 group-hover:text-farm-green-600 transition">
                                                <ChevronRight className="h-5 w-5" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
