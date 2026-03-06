"use client";

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/useAuthStore';
import io from 'socket.io-client';
import { CheckCircle, Clock, MapPin, Package, Truck, Phone, ArrowLeft, Navigation } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

// Dummy Map Component if we don't have Leaflet ready immediately
const MapViewer = () => (
    <div className="h-full w-full bg-blue-50 flex flex-col items-center justify-center text-blue-600 border border-blue-200 shadow-inner">
        <MapPin className="h-10 w-10 mb-2 animate-bounce" />
        <p className="font-bold">Live GPS Tracking Active</p>
        <p className="text-sm text-blue-400">Driver is en route to delivery address.</p>
    </div>
);

export default function TrackOrder() {
    const params = useParams();
    const router = useRouter();
    const { user, token } = useAuthStore();
    const [order, setOrder] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [socket, setSocket] = useState(null);

    const STAGES = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered'];

    const getStageIndex = (status) => {
        const index = STAGES.indexOf(status);
        if (status === 'rejected' || status === 'cancelled') return -1;
        return index !== -1 ? index : 0;
    };

    const fetchOrderDetails = useCallback(async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005'}/api/orders/${params.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                setOrder(data);
            }
        } catch (err) {
            console.error('Error fetching order for tracking:', err);
        } finally {
            setIsLoading(false);
        }
    }, [params.id, token]);

    useEffect(() => {
        if (!user || user.role !== 'customer') {
            router.push('/login');
            return;
        }
        fetchOrderDetails();
    }, [fetchOrderDetails, user, router]);

    useEffect(() => {
        if (!process.env.NEXT_PUBLIC_API_URL || !order) return;

        // Initialize Socket.IO connection
        const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005', {
            transports: ['websocket', 'polling']
        });

        setSocket(newSocket);

        newSocket.on('connect', () => {
            console.log('Socket connected, joining order room:', params.id);
            newSocket.emit('join_order', params.id);
        });

        // Listen for status updates
        newSocket.on('orderStatusUpdated', (data) => {
            if (data.orderId === params.id) {
                console.log('Live Status Update:', data.status);
                setOrder(prev => prev ? { ...prev, status: data.status, statusHistory: data.statusHistory } : prev);
            }
        });

        // Listen for location updates
        newSocket.on('orderLocationUpdated', (data) => {
            if (data.orderId === params.id) {
                console.log('Live Location Update:', data.currentLocation);
                setOrder(prev => prev ? { ...prev, currentLocation: data.currentLocation } : prev);
            }
        });

        return () => newSocket.close();
    }, [params.id, order !== null]);


    if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Loading tracking data...</div>;
    if (!order) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-500">Order not found or tracking unavailable.</div>;

    const currentStageIndex = getStageIndex(order.status);
    const isCancelled = order.status === 'rejected' || order.status === 'cancelled';

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-6">

                <Link href="/track-orders" className="inline-flex items-center gap-2 text-farm-green-700 hover:text-farm-green-800 font-medium transition">
                    <ArrowLeft className="h-4 w-4" /> Back to Orders
                </Link>

                {/* Header Information */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Package className="h-6 w-6 text-farm-green-600" /> Track Order
                        </h1>
                        <p className="text-gray-500 mt-1">Order ID: <span className="font-mono text-xs">{order._id}</span></p>
                    </div>
                    {isCancelled ? (
                        <div className="px-4 py-2 bg-red-100 text-red-800 rounded-lg font-bold border border-red-200">
                            Order {order.status === 'rejected' ? 'Rejected' : 'Cancelled'}
                        </div>
                    ) : (
                        <div className="px-4 py-2 bg-farm-green-50 text-farm-green-800 rounded-lg font-bold border border-farm-green-200 uppercase tracking-wider text-sm shadow-sm transition-all duration-300">
                            {order.status.replace(/_/g, ' ')}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Progress Vertical Tracker */}
                    <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-6 border-b pb-2">Order Status</h2>
                        <div className="relative pl-4 space-y-8">
                            {/* Vertical Line */}
                            {!isCancelled && (
                                <div className="absolute left-6 top-4 bottom-4 w-px bg-gray-200 -z-10"></div>
                            )}

                            {isCancelled ? (
                                <div className="flex gap-4 items-start">
                                    <div className="h-5 w-5 rounded-full bg-red-500 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                                        <div className="h-2 w-2 rounded-full bg-white"></div>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-red-600">Order Terminated</h4>
                                        <p className="text-sm text-gray-500">This order cannot be fulfilled.</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <TrackerStep
                                        icon={<Clock size={16} />}
                                        title="Order Placed"
                                        desc="Waiting for farmer confirmation"
                                        isCompleted={currentStageIndex >= 0}
                                        isActive={currentStageIndex === 0}
                                    />
                                    <TrackerStep
                                        icon={<CheckCircle size={16} />}
                                        title="Order Accepted"
                                        desc="Farmer has accepted your order"
                                        isCompleted={currentStageIndex >= 1}
                                        isActive={currentStageIndex === 1}
                                    />
                                    <TrackerStep
                                        icon={<Package size={16} />}
                                        title="Preparing"
                                        desc="Packing your fresh produce"
                                        isCompleted={currentStageIndex >= 2}
                                        isActive={currentStageIndex === 2}
                                    />
                                    <TrackerStep
                                        icon={<Truck size={16} />}
                                        title="Out for Delivery"
                                        desc="On the way to your address"
                                        isCompleted={currentStageIndex >= 3}
                                        isActive={currentStageIndex === 3}
                                    />
                                    <TrackerStep
                                        icon={<MapPin size={16} />}
                                        title="Delivered"
                                        desc="Enjoy your fresh food!"
                                        isCompleted={currentStageIndex >= 4}
                                        isActive={currentStageIndex === 4}
                                    />
                                </>
                            )}
                        </div>
                    </div>

                    {/* Live Tracking Map & Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {order.status === 'out_for_delivery' && (
                            <div className="bg-white rounded-xl shadow-sm border border-blue-200 p-1 h-96 overflow-hidden relative">
                                <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow font-bold text-blue-600 text-sm flex items-center gap-2 border border-blue-100">
                                    <Truck className="h-4 w-4 animate-pulse" /> Live Tracking Active
                                </div>
                                <MapViewer />
                            </div>
                        )}

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Farmer Details</h3>
                                <div className="flex items-start gap-3">
                                    <div className="h-10 w-10 rounded-full bg-farm-green-100 flex items-center justify-center text-farm-green-700 shrink-0 uppercase font-bold text-lg">
                                        {order.farmerId?.name?.charAt(0) || 'F'}
                                    </div>
                                    <div className="mt-0.5">
                                        <p className="font-bold text-gray-900 leading-tight">{order.farmerId?.name}</p>
                                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Phone className="h-3 w-3" /> {order.farmerId?.phone || 'Not available'}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Delivery Address</h3>
                                <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <MapPin className="h-5 w-5 text-gray-400 shrink-0 mt-0.5" />
                                    <p className="text-gray-900 text-sm leading-relaxed">{order.deliveryAddress || 'No location specified'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100">
                                <h3 className="text-lg font-bold text-gray-900">Order Summary</h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-3">
                                                {item.productId?.imageURL ? (
                                                    <img src={item.productId.imageURL} alt={item.productId.name} className="h-12 w-12 rounded-lg object-cover shadow-sm border border-gray-100" />
                                                ) : (
                                                    <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                                                        <Package className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm leading-tight">{item.productId?.name}</p>
                                                    <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                                                </div>
                                            </div>
                                            <span className="font-bold text-gray-900 border px-3 py-1 rounded bg-gray-50">₹{item.price.toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-farm-green-50/50 p-6 border-t border-gray-100 flex justify-between items-center">
                                <span className="font-bold text-gray-700 uppercase tracking-widest text-sm">Amount Paid</span>
                                <span className="text-2xl font-extrabold text-farm-green-700">₹{order.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TrackerStep({ icon, title, desc, isCompleted, isActive }) {
    return (
        <div className={`flex gap-4 items-start relative ${isCompleted ? 'opacity-100' : 'opacity-40 grayscale'}`}>
            <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm transition-all duration-300 z-10 ${isActive ? 'bg-farm-green-600 ring-4 ring-farm-green-100' :
                    isCompleted ? 'bg-farm-green-600' : 'bg-gray-200'
                }`}>
                <div className={`h-2.5 w-2.5 rounded-full ${isCompleted ? 'bg-white' : 'bg-transparent'}`}></div>
            </div>
            <div>
                <h4 className={`font-bold ${isActive ? 'text-farm-green-700' : isCompleted ? 'text-gray-900' : 'text-gray-500'}`}>{title}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
            </div>
        </div>
    );
}
