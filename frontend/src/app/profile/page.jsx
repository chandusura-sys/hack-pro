"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, MapPin, Edit2, LogOut, ChevronRight, Navigation, Repeat } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function ProfilePage() {
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: user?.address || '',
        tagline: user?.tagline || '',
        location: user?.location || { type: 'Point', coordinates: [0, 0] }
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [isSwitchingRole, setIsSwitchingRole] = useState(false);
    const [locationStatus, setLocationStatus] = useState('idle'); // idle | loading | success | error
    const [locationMessage, setLocationMessage] = useState('');

    const handleSwitchRole = async () => {
        setIsSwitchingRole(true);
        const targetRole = user.role === 'farmer' ? 'customer' : 'farmer';

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/auth/switch-role`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${useAuthStore.getState().token}`
                },
                body: JSON.stringify({ targetRole })
            });

            if (res.ok) {
                const updatedUser = await res.json();
                useAuthStore.getState().setAuth(updatedUser, updatedUser.token);
                alert(`Successfully switched to ${targetRole} account!`);
                router.push(targetRole === 'farmer' ? '/farmer/dashboard' : '/marketplace');
            } else {
                const err = await res.json();
                alert(`Failed to switch role: ${err.message}`);
            }
        } catch (err) {
            alert('Network error: ' + err.message);
        } finally {
            setIsSwitchingRole(false);
        }
    };

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        setIsFetchingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setFormData({
                    ...formData,
                    location: {
                        type: 'Point',
                        coordinates: [longitude, latitude] // GeoJSON expects [lng, lat]
                    }
                });
                setIsFetchingLocation(false);
            },
            (error) => {
                console.error('Error fetching location:', error);
                alert('Unable to retrieve your location. Please check your permissions.');
                setIsFetchingLocation(false);
            }
        );
    };

    const handleAllowLocation = () => {
        if (!navigator.geolocation) {
            setLocationStatus('error');
            setLocationMessage('Geolocation is not supported by your browser.');
            return;
        }

        setLocationStatus('loading');
        setLocationMessage('');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005'}/api/users/location`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${useAuthStore.getState().token}`
                        },
                        body: JSON.stringify({ lat: latitude, lng: longitude })
                    });

                    if (res.ok) {
                        const updatedUser = await res.json();
                        useAuthStore.getState().setAuth(updatedUser, useAuthStore.getState().token);
                        setLocationStatus('success');
                        setLocationMessage('Location saved successfully!');

                        // Also update the local form data map so the UI coordinates input updates dynamically if user is editing
                        setFormData(prev => ({
                            ...prev,
                            location: {
                                type: 'Point',
                                coordinates: [longitude, latitude]
                            }
                        }));

                        setTimeout(() => {
                            setLocationStatus('idle');
                            setLocationMessage('');
                        }, 5000);
                    } else {
                        const err = await res.json();
                        setLocationStatus('error');
                        setLocationMessage(err.message || 'Failed to update location.');
                    }
                } catch (err) {
                    console.error('API Error updating location:', err);
                    setLocationStatus('error');
                    setLocationMessage('Network error updating location.');
                }
            },
            (error) => {
                console.error('Browser Location Error:', error);
                setLocationStatus('error');
                setLocationMessage('Permission denied. Please allow location access in your browser settings.');
            }
        );
    };

    useEffect(() => {
        if (!user) {
            router.push('/login');
        }
    }, [user, router]);

    if (!user) {
        return null;
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/auth/profile/${user._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const updatedUser = await res.json();
                useAuthStore.getState().setAuth(updatedUser.user || updatedUser, useAuthStore.getState().token);
                alert('Profile updated successfully');
                setIsEditing(false);
            } else {
                alert('Failed to update profile');
            }
        } catch (err) {
            alert('Network error: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-8 mb-6">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-6">
                            <div className="h-20 w-20 rounded-full bg-farm-green-100 text-farm-green-700 flex items-center justify-center text-4xl font-bold shadow-md">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
                                <p className="text-sm text-gray-500 mt-1 uppercase font-semibold tracking-wide px-3 py-1 rounded bg-farm-green-100 text-farm-green-700 w-fit">
                                    {user.role}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className="flex items-center gap-2 px-4 py-2 bg-farm-green-600 text-white rounded-lg hover:bg-farm-green-700 transition font-medium"
                        >
                            <Edit2 className="h-4 w-4" />
                            {isEditing ? 'Cancel' : 'Edit Profile'}
                        </button>
                    </div>
                </div>

                {/* Profile Form or View */}
                <div className="bg-white rounded-lg shadow-md p-8 mb-6">
                    {isEditing ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-farm-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-farm-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-farm-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-farm-green-500"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Location (Coordinates)</label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="text"
                                            readOnly
                                            value={formData.location?.coordinates?.[0] !== 0 ? `${formData.location.coordinates[1].toFixed(4)}, ${formData.location.coordinates[0].toFixed(4)}` : 'Not Set'}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleGetLocation}
                                            disabled={isFetchingLocation}
                                            className="whitespace-nowrap flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg font-medium transition disabled:opacity-50"
                                        >
                                            <Navigation className="h-4 w-4" />
                                            {isFetchingLocation ? 'Locating...' : 'Get Location'}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">Required for FarmMap functionality.</p>
                                </div>
                            </div>
                            {user.role === 'farmer' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Tagline/Bio</label>
                                    <textarea
                                        name="tagline"
                                        value={formData.tagline}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-farm-green-500"
                                        placeholder="Describe your farm or products..."
                                    />
                                </div>
                            )}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3 bg-farm-green-600 text-white rounded-lg hover:bg-farm-green-700 transition font-medium disabled:opacity-50"
                            >
                                {isLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                                <Mail className="h-5 w-5 text-farm-green-600" />
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Email</p>
                                    <p className="text-gray-900 font-medium">{user.email}</p>
                                </div>
                            </div>
                            {user.phone && (
                                <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                                    <Phone className="h-5 w-5 text-farm-green-600" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Phone</p>
                                        <p className="text-gray-900 font-medium">{user.phone}</p>
                                    </div>
                                </div>
                            )}
                            {user.address && (
                                <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                                    <MapPin className="h-5 w-5 text-farm-green-600" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Address</p>
                                        <p className="text-gray-900 font-medium">{user.address}</p>
                                    </div>
                                </div>
                            )}
                            {user.tagline && (
                                <div className="bg-farm-green-50 border border-farm-green-200 rounded-lg p-4">
                                    <p className="text-xs text-farm-green-700 uppercase tracking-wide font-semibold mb-1">Bio</p>
                                    <p className="text-gray-900">{user.tagline}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Location Settings */}
                <div className="bg-white rounded-lg shadow-md p-8 mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Location Settings</h2>
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div>
                            <p className="text-gray-600 mb-2">Allow FarmDirect to access your location to find nearby farms and customers.</p>
                            {user.location && user.location.coordinates[0] !== 0 ? (
                                <p className="text-sm font-medium text-farm-green-700">
                                    Current Location: Latitude {user.location.coordinates[1].toFixed(4)}, Longitude {user.location.coordinates[0].toFixed(4)}
                                </p>
                            ) : (
                                <p className="text-sm text-gray-500">Location not set.</p>
                            )}
                            {locationMessage && (
                                <p className={`text-sm mt-2 font-medium ${locationStatus === 'error' ? 'text-red-500' : 'text-farm-green-600'}`}>
                                    {locationMessage}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={handleAllowLocation}
                            disabled={locationStatus === 'loading' || locationStatus === 'success'}
                            className="flex items-center gap-2 px-5 py-2.5 bg-farm-green-600 text-white rounded-lg hover:bg-farm-green-700 transition font-medium disabled:opacity-50 whitespace-nowrap"
                        >
                            <MapPin className="h-5 w-5" />
                            {locationStatus === 'loading' ? 'Locating...' : locationStatus === 'success' ? 'Location Updated' : 'Allow Location'}
                        </button>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {user.role === 'farmer' ? (
                        <>
                            <Link href="/farmer/dashboard" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-farm-green-600">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-900">Dashboard</h3>
                                        <p className="text-sm text-gray-600 mt-1">Manage your products and orders</p>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-gray-400" />
                                </div>
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link href="/marketplace" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-farm-green-600">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-900">Marketplace</h3>
                                        <p className="text-sm text-gray-600 mt-1">Browse fresh products</p>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-gray-400" />
                                </div>
                            </Link>
                            <Link href="/cart" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-farm-green-600">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-900">My Cart</h3>
                                        <p className="text-sm text-gray-600 mt-1">View your shopping cart</p>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-gray-400" />
                                </div>
                            </Link>
                        </>
                    )}
                </div>

                {/* Role Switch */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="font-bold text-gray-900">Manage Account Roles</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                You are currently logged in as a <strong>{user.role}</strong>.
                                You can switch to a {user.role === 'farmer' ? 'customer' : 'farmer'} account using the same email.
                            </p>
                        </div>
                        <button
                            onClick={handleSwitchRole}
                            disabled={isSwitchingRole}
                            className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50 flex-shrink-0"
                        >
                            <Repeat className={`h-5 w-5 ${isSwitchingRole ? 'animate-spin' : ''}`} />
                            {isSwitchingRole ? 'Switching...' : `Switch to ${user.role === 'farmer' ? 'Customer' : 'Farmer'}`}
                        </button>
                    </div>
                </div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="w-full py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
                >
                    <LogOut className="h-5 w-5" />
                    Log Out
                </button>
            </div>
        </div>
    );
}
