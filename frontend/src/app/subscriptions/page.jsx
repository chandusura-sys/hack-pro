"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import { MapPin, Star, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';

export default function SubscriptionsPage() {
    const router = useRouter();
    const { user, token } = useAuthStore();
    const [subscriptions, setSubscriptions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user || user.role !== 'customer') {
            router.push('/login');
            return;
        }
        fetchSubscriptions();
    }, [user]);

    const fetchSubscriptions = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/users/customer/${user._id}/subscriptions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSubscriptions(data);
            } else {
                setError('Failed to fetch subscriptions');
            }
        } catch (err) {
            console.error(err);
            setError('Network error getting subscriptions');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <div className="min-h-screen bg-gray-50 flex justify-center items-center text-gray-500">Loading your subscribed farmers...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Your Subscriptions</h1>
                    <p className="text-gray-600 mt-2">Manage your favorite farmers and see their latest produce.</p>
                </div>

                {error && <div className="bg-red-50 text-red-500 p-4 rounded-lg mb-6 border border-red-100">{error}</div>}

                {subscriptions.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">No Subscriptions Yet</h2>
                        <p className="text-gray-500 mb-6">You aren't following any farmers right now. Discover fresh local produce and support your community!</p>
                        <Link href="/marketplace" className="inline-flex items-center justify-center px-6 py-3 bg-farm-green-600 text-white font-medium rounded-lg hover:bg-farm-green-700 transition">
                            Explore Marketplace
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {subscriptions.map((farmer) => (
                            <div key={farmer._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition group">
                                <div className="h-32 bg-farm-green-100 relative">
                                    {farmer.image ? (
                                        <img src={farmer.image} alt={farmer.name || 'Farmer'} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-farm-green-300 font-bold text-xl uppercase">
                                            {farmer.name ? farmer.name.substring(0, 2) : 'FM'}
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 relative">
                                    <div className="absolute -top-12 right-6 h-20 w-20 bg-white rounded-xl shadow-md border-4 border-white overflow-hidden flex items-center justify-center">
                                        {farmer.image ? (
                                            <img src={farmer.image} alt={farmer.name || 'Farmer'} className="h-full w-full object-cover" />
                                        ) : (
                                            <User className="h-8 w-8 text-gray-400" />
                                        )}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-1">{farmer.name || 'Unknown Farmer'}</h3>
                                    <p className="text-sm text-farm-green-600 font-medium mb-3">{farmer.tagline || 'Local Organic Farm'}</p>

                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                                        <MapPin className="h-4 w-4 text-gray-400" />
                                        {farmer.address || 'Location unknown'}
                                    </div>

                                    <Link href={`/farmer/${farmer._id}`} className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-50 hover:bg-farm-green-50 text-farm-green-700 rounded-lg font-medium transition border border-gray-200 hover:border-farm-green-200">
                                        View Farm Details <ChevronRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
