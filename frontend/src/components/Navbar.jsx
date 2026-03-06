"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Leaf, Search, User, Store, LogOut, MapPin, Bell } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../store/useAuthStore';
import NearestFarmersSidebar from './NearestFarmersSidebar';

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [isNearestSidebarOpen, setIsNearestSidebarOpen] = useState(false);
    const searchRef = useRef(null);

    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const notificationsRef = useRef(null);

    const { user, token, logout } = useAuthStore();
    const isLoggedIn = !!user;
    const role = user?.role || 'customer';

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    useEffect(() => {
        if (isLoggedIn && token) {
            fetchNotifications();
        }
    }, [isLoggedIn, token]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
            }
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (err) {
            console.error("Failed to mark as read:", err);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const delaySearch = setTimeout(async () => {
            if (isLoggedIn && searchQuery.trim().length > 1) {
                try {
                    // Search for opposite role - farmers search for customers, customers search for farmers
                    const targetRole = role === 'farmer' ? 'customer' : 'farmer';
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/auth/search?q=${searchQuery}&role=${targetRole}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSearchResults(data);
                        setShowDropdown(true);
                    }
                } catch (err) {
                    console.error("Search failed:", err);
                }
            } else {
                setSearchResults([]);
                setShowDropdown(false);
            }
        }, 300);

        return () => clearTimeout(delaySearch);
    }, [searchQuery, isLoggedIn, role]);



    return (
        <nav className="bg-farm-green-700 text-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    <Link href="/" className="flex items-center gap-2">
                        <Leaf className="h-6 w-6 text-farm-green-100" />
                        <span className="font-bold text-xl tracking-tight">FarmDirect</span>
                    </Link>

                    {/* Search Bar - Only for Logged In Users */}
                    {isLoggedIn && (
                        <div className="hidden md:flex flex-1 max-w-md mx-6 relative" ref={searchRef}>
                            <div className="relative w-full text-gray-900">
                                <input
                                    type="text"
                                    placeholder={role === 'farmer' ? 'Find customers...' : 'Find farmers...'}
                                    className="w-full pl-10 pr-4 py-2 rounded-full border-none focus:ring-2 focus:ring-farm-green-300 text-sm shadow-inner"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                                />
                                <Search className="absolute left-3 top-1/2 -translate-y-[50%] h-4 w-4 text-gray-400" />
                            </div>

                            {/* Search Results Dropdown */}
                            {showDropdown && searchResults.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50">
                                    <ul className="max-h-80 overflow-y-auto">
                                        {searchResults.map(result => (
                                            <li key={result._id} className="border-b border-gray-50 last:border-none">
                                                <Link
                                                    href={result.role === 'farmer' ? `/farmer/${result._id}` : '#'}
                                                    onClick={() => setShowDropdown(false)}
                                                    className={`block px-4 py-3 hover:bg-gray-50 transition ${result.role !== 'farmer' && role === 'customer' ? 'cursor-default pointer-events-none' : ''}`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        {result.image ? (
                                                            <img src={result.image} alt={result.name} className="h-10 w-10 rounded-full object-cover border border-gray-200" />
                                                        ) : (
                                                            <div className={`p-2 rounded-full flex-shrink-0 ${result.role === 'farmer' ? 'bg-farm-green-100 text-farm-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                                                {result.role === 'farmer' ? <Store className="h-5 w-5" /> : <User className="h-5 w-5" />}
                                                            </div>
                                                        )}
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-sm font-bold text-gray-900 truncate">{result.name}</div>
                                                            <div className="text-xs text-gray-500 flex items-center gap-1.5 truncate mt-0.5">
                                                                <span className={`uppercase font-semibold text-[10px] tracking-wider px-1.5 py-0.5 rounded ${result.role === 'farmer' ? 'bg-farm-green-100 text-farm-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                                    {result.role}
                                                                </span>
                                                                {result.tagline && <span className="truncate text-gray-600 font-medium">• {result.tagline}</span>}
                                                                {result.address && <span className="truncate">• {result.address}</span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {showDropdown && searchQuery.length > 1 && searchResults.length === 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 p-4 text-center z-50 text-gray-500 text-sm">
                                    No {role === 'farmer' ? 'customers' : 'farmers'} found matching "{searchQuery}"
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex-1"></div>

                    <div className="hidden md:flex items-center gap-6">
                        <Link href="/" className={`${pathname === '/' ? 'text-farm-green-100 font-medium' : 'text-gray-200 hover:text-white transition'}`}>
                            Home
                        </Link>

                        {(!isLoggedIn || role === 'customer') && (
                            <button
                                onClick={() => setIsNearestSidebarOpen(true)}
                                className="text-gray-200 hover:text-white transition flex items-center gap-1 text-sm font-medium bg-farm-green-800/50 px-3 py-1.5 rounded-full hover:bg-farm-green-800"
                            >
                                <MapPin className="h-4 w-4 text-farm-green-300" />
                                Find Nearby
                            </button>
                        )}

                        {isLoggedIn ? (
                            <div className="flex items-center gap-4">
                                {role === 'customer' ? (
                                    <>
                                        <Link href="/marketplace" className={`${pathname === '/marketplace' ? 'text-farm-green-100 font-medium' : 'text-gray-200 hover:text-white transition'}`}>
                                            Marketplace
                                        </Link>
                                        <Link href="/subscriptions" className={`${pathname === '/subscriptions' ? 'text-farm-green-100 font-medium' : 'text-gray-200 hover:text-white transition'}`}>
                                            Subscriptions
                                        </Link>
                                        <Link href="/track-orders" className={`${pathname === '/track-orders' ? 'text-farm-green-100 font-medium' : 'text-gray-200 hover:text-white transition'}`}>
                                            Track Orders
                                        </Link>
                                    </>
                                ) : (
                                    <Link href="/farmer/dashboard" className={`${pathname === '/farmer/dashboard' ? 'text-farm-green-100 font-medium' : 'text-gray-200 hover:text-white transition'}`}>
                                        Dashboard
                                    </Link>
                                )}

                                <div className="relative" ref={notificationsRef}>
                                    <button
                                        onClick={() => setShowNotifications(!showNotifications)}
                                        className="text-gray-200 hover:text-white transition relative p-2"
                                    >
                                        <Bell className="h-5 w-5" />
                                        {notifications.filter(n => !n.read).length > 0 && (
                                            <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-farm-green-700"></span>
                                        )}
                                    </button>

                                    {showNotifications && (
                                        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50">
                                            <div className="p-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                                                <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                                                <span className="text-xs text-gray-500">{notifications.filter(n => !n.read).length} unread</span>
                                            </div>
                                            <div className="max-h-80 overflow-y-auto">
                                                {notifications.length === 0 ? (
                                                    <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                                                ) : (
                                                    <ul className="divide-y divide-gray-50">
                                                        {notifications.map(notification => (
                                                            <li
                                                                key={notification._id}
                                                                className={`p-4 hover:bg-gray-50 transition cursor-pointer ${!notification.read ? 'bg-blue-50/30' : ''}`}
                                                                onClick={() => {
                                                                    if (!notification.read) markAsRead(notification._id);
                                                                    if (notification.type === 'new_product') {
                                                                        router.push(`/farmer/${notification.farmerId}`);
                                                                        setShowNotifications(false);
                                                                    }
                                                                }}
                                                            >
                                                                <div className="flex gap-3">
                                                                    <div className="flex-shrink-0 mt-0.5">
                                                                        <div className="h-2 w-2 rounded-full bg-farm-green-500 mt-1.5"></div>
                                                                    </div>
                                                                    <div>
                                                                        <p className={`text-sm ${!notification.read ? 'text-gray-900 font-semibold' : 'text-gray-600'}`}>
                                                                            {notification.message}
                                                                        </p>
                                                                        <p className="text-xs text-gray-400 mt-1">
                                                                            {new Date(notification.createdAt).toLocaleDateString()}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <Link href="/profile" className="flex items-center gap-3 ml-2 pl-4 border-l border-farm-green-600 hover:text-farm-green-100 transition">
                                    <div className="flex flex-col items-end">
                                        <span className="text-sm font-bold leading-tight">{user.name}</span>
                                        <span className="text-[10px] uppercase font-medium text-farm-green-200 tracking-wider px-1.5 rounded bg-farm-green-800">{user.role}</span>
                                    </div>
                                    <div className="h-8 w-8 rounded-full bg-white text-farm-green-700 flex items-center justify-center font-bold shadow-inner">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="ml-2 text-farm-green-200 hover:text-white transition"
                                    title="Log Out"
                                >
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link href="/login" className="text-gray-200 hover:text-white transition text-sm font-medium">
                                    Log In
                                </Link>
                                <Link href="/register" className="bg-white text-farm-green-700 hover:bg-farm-green-50 px-4 py-2 rounded-md font-medium transition text-sm shadow-sm">
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="md:hidden flex items-center">
                        {/* Mobile menu button could go here */}
                        <span className="text-sm">Menu</span>
                    </div>

                </div>
            </div>

            <NearestFarmersSidebar
                isOpen={isNearestSidebarOpen}
                onClose={() => setIsNearestSidebarOpen(false)}
            />
        </nav>
    );
}
