"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, MapPin, Navigation, Store } from 'lucide-react';

export default function NearestFarmersSidebar({ isOpen, onClose }) {
    const [farmers, setFarmers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [locationStatus, setLocationStatus] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchNearestFarmers();
        }
    }, [isOpen]);

    const fetchNearestFarmers = () => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser");
            return;
        }

        setLoading(true);
        setError(null);
        setLocationStatus("Acquiring location...");

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setLocationStatus("Searching nearby farmers...");

                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/auth/nearest-farmers?lat=${latitude}&lng=${longitude}&radius=50`);
                    if (!res.ok) {
                        throw new Error('Failed to fetch nearest farmers');
                    }
                    const data = await res.json();
                    setFarmers(data);
                    setLocationStatus('');
                } catch (err) {
                    console.error("Error fetching farmers:", err);
                    setError("Could not load nearest farmers. Please try again.");
                    setLocationStatus('');
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                console.error("Geolocation error:", err);
                setError("Could not get your location. Please enable location services.");
                setLoading(false);
                setLocationStatus('');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 right-0 w-full md:w-96 bg-gray-50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

                {/* Header */}
                <div className="bg-farm-green-700 text-white p-4 flex justify-between items-center shadow-md">
                    <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-farm-green-200" />
                        <h2 className="text-lg font-bold">Nearest Farmers</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-farm-green-600 rounded-full transition-colors focus:outline-none"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">

                    {loading && (
                        <div className="flex flex-col items-center justify-center h-40 space-y-4">
                            <div className="w-8 h-8 border-4 border-farm-green-200 border-t-farm-green-600 rounded-full animate-spin"></div>
                            <p className="text-gray-600 text-sm font-medium animate-pulse">{locationStatus}</p>
                        </div>
                    )}

                    {error && !loading && (
                        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex flex-col items-center text-center">
                            <MapPin className="h-8 w-8 mb-2 opacity-50" />
                            <p className="text-sm font-medium">{error}</p>
                            <button
                                onClick={fetchNearestFarmers}
                                className="mt-3 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg text-sm font-bold transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {!loading && !error && farmers.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-60">
                            <Store className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-600 font-medium">No farmers found near your location.</p>
                            <p className="text-sm text-gray-400">Try expanding the radius or check back later.</p>
                        </div>
                    )}

                    {/* Farmers List */}
                    {!loading && !error && farmers.length > 0 && (
                        <div className="space-y-4">
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-1">
                                Found {farmers.length} farmers nearby
                            </div>

                            {farmers.map((farmer) => (
                                <Link
                                    href={`/farmer/${farmer._id}`}
                                    key={farmer._id}
                                    onClick={onClose}
                                    className="block group"
                                >
                                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 group-hover:shadow-md group-hover:border-farm-green-200 transition-all">
                                        <div className="flex items-start gap-4">
                                            <div className="relative">
                                                <img
                                                    src={farmer.image}
                                                    alt={farmer.name}
                                                    className="w-14 h-14 rounded-full object-cover border-2 border-transparent group-hover:border-farm-green-400 transition-colors"
                                                />
                                                <div className="absolute -bottom-1 -right-1 bg-farm-green-100 text-farm-green-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-white flex items-center gap-0.5">
                                                    <Navigation className="h-2 w-2" />
                                                    {farmer.distance}km
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-gray-900 truncate group-hover:text-farm-green-700 transition-colors">
                                                    {farmer.name}
                                                </h3>
                                                <p className="text-xs font-medium text-gray-500 mt-0.5 mb-1.5">
                                                    {farmer.tagline}
                                                </p>
                                                <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                                                    <MapPin className="h-3 w-3 flex-shrink-0" />
                                                    {farmer.address}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-white p-4 border-t border-gray-100 text-center">
                    <p className="text-xs text-gray-400">Distances calculate via straight-line Haversine formula based on your current device location.</p>
                </div>
            </div>
        </>
    );
}
