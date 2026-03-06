"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '../../../../store/useAuthStore';
import { ArrowLeft, Clock, MapPin, Phone, User, Package, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';

export default function FarmerOrderDetailPage() {
    const router = useRouter();
    const params = useParams();
    const orderId = params.id;
    const { user, token } = useAuthStore();
    const [order, setOrder] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user || user.role !== 'farmer') {
            router.push('/login');
            return;
        }
        if (orderId) {
            fetchOrderDetails();
        }
    }, [user, orderId]);

    const fetchOrderDetails = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/${orderId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setOrder(data);
            } else {
                const errData = await res.json();
                setError(errData.message || 'Failed to fetch order details');
            }
        } catch (err) {
            console.error(err);
            setError('Network error getting order detail');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateStatus = async (status) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders/${order._id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status })
            });

            if (res.ok) {
                setOrder({ ...order, status });
                alert(`Order marked as ${status}!`);
            } else {
                alert('Failed to update order status');
            }
        } catch (err) {
            alert('Error updating order');
        }
    };

    if (isLoading) {
        return <div className="min-h-screen bg-gray-50 p-8 flex justify-center items-center">Loading order details...</div>;
    }

    if (error || !order) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex flex-col justify-center items-center">
                <p className="text-red-500 mb-4">{error || 'Order not found'}</p>
                <Link href="/farmer/dashboard" className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                <Link href="/farmer/dashboard" className="inline-flex items-center gap-2 text-farm-green-700 hover:text-farm-green-800 font-medium mb-6 transition">
                    <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </Link>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Header */}
                    <div className="bg-farm-green-600 text-white p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold">Order Details</h1>
                            <p className="text-farm-green-100 flex items-center gap-2 mt-1">
                                <span className="font-mono text-sm opacity-90">{order._id}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`px-3 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase shadow-sm ${order.status === 'pending' ? 'bg-yellow-400 text-yellow-900' :
                                    order.status === 'accepted' ? 'bg-green-400 text-green-900' :
                                        order.status === 'preparing' ? 'bg-orange-400 text-orange-900' :
                                            order.status === 'out_for_delivery' ? 'bg-blue-400 text-blue-900' :
                                                order.status === 'delivered' ? 'bg-gray-400 text-gray-900' :
                                                    'bg-red-400 text-red-900'
                                }`}>
                                {order.status.replace(/_/g, ' ')}
                            </span>
                        </div>
                    </div>

                    <div className="p-6">
                        {/* Time & Action */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center py-4 border-b border-gray-100 mb-6 gap-4">
                            <div className="flex items-center gap-2 text-gray-600">
                                <Clock className="h-5 w-5 text-farm-green-600" />
                                <span>Placed on: {new Date(order.createdAt).toLocaleString()}</span>
                            </div>

                            {order.status === 'pending' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleUpdateStatus('accepted')} className="flex items-center gap-1 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-bold hover:bg-green-200 transition">
                                        <CheckCircle className="h-4 w-4" /> Accept
                                    </button>
                                    <button onClick={() => handleUpdateStatus('rejected')} className="flex items-center gap-1 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-bold hover:bg-red-200 transition">
                                        <XCircle className="h-4 w-4" /> Reject
                                    </button>
                                </div>
                            )}
                            {order.status === 'accepted' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleUpdateStatus('preparing')} className="flex items-center gap-1 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-bold hover:bg-orange-200 transition">
                                        <Clock className="h-4 w-4" /> Start Preparing
                                    </button>
                                </div>
                            )}
                            {order.status === 'preparing' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleUpdateStatus('out_for_delivery')} className="flex items-center gap-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-bold hover:bg-blue-200 transition">
                                        <Clock className="h-4 w-4" /> Mark Out for Delivery
                                    </button>
                                </div>
                            )}
                            {order.status === 'out_for_delivery' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleUpdateStatus('delivered')} className="flex items-center gap-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-200 transition">
                                        <CheckCircle className="h-4 w-4" /> Mark as Delivered
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Customer Info Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">Customer Details</h3>
                                <div className="flex items-start gap-3">
                                    <User className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="font-medium text-gray-900">{order.customerId?.name || 'Unknown User'}</p>
                                        <p className="text-sm text-gray-500">{order.customerId?.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-gray-900">{order.customerId?.phone || 'No phone provided'}</p>
                                        <button className="text-sm text-farm-green-600 font-medium hover:underline mt-1">Contact Customer</button>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">Delivery Information</h3>
                                <div className="flex items-start gap-3">
                                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-gray-900">{order.deliveryAddress || order.customerId?.address || 'No address provided'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Items */}
                        <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">Order Items</h3>
                        <div className="space-y-4 mb-8">
                            {order.items?.map((item, index) => (
                                <div key={index} className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    {item.productId?.imageURL ? (
                                        <img src={item.productId.imageURL} alt={item.name} className="h-16 w-16 object-cover rounded-lg shadow-sm" />
                                    ) : (
                                        <div className="h-16 w-16 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-300">
                                            <Package className="h-8 w-8" />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-900">{item.name}</h4>
                                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                    </div>
                                    <div className="font-bold text-gray-900 text-lg">
                                        ₹{item.price.toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Total Summary */}
                        <div className="border-t border-gray-100 pt-6 flex justify-end">
                            <div className="w-full md:w-64 space-y-3">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{order.total?.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Tax & Fees</span>
                                    <span>₹0.00</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-gray-900 border-t border-gray-100 pt-3">
                                    <span>Total Value</span>
                                    <span className="text-farm-green-600">₹{order.total?.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
