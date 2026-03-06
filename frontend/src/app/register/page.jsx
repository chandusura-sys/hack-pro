"use client";

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Leaf, MapPin } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

function RegisterForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialRole = searchParams?.get('role') === 'farmer' ? 'farmer' : 'customer';

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        role: initialRole,
        lat: 0,
        lng: 0,
    });

    const [locationStatus, setLocationStatus] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // If param changes, update state
        if (searchParams?.get('role')) {
            setFormData(prev => ({ ...prev, role: searchParams.get('role') }));
        }
    }, [searchParams]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const getLocation = () => {
        setLocationStatus('Locating...');
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setFormData({
                        ...formData,
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                    setLocationStatus('Location captured!');
                },
                () => {
                    setLocationStatus('Failed to get location. Please allow access.');
                }
            );
        } else {
            setLocationStatus('Geolocation is not supported by your browser.');
        }
    };

    const setAuth = useAuthStore(state => state.setAuth);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (formData.lat === 0 && formData.lng === 0) {
            alert("Please capture your location for better nearby recommendations.");
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                setAuth({
                    _id: data._id,
                    name: data.name,
                    email: data.email,
                    role: data.role
                }, data.token);

                if (data.role === 'farmer') {
                    router.push('/farmer/dashboard');
                } else {
                    router.push('/marketplace');
                }
            } else {
                alert(data.message || 'Registration failed');
            }
        } catch (err) {
            alert('Network error connecting to backend');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
                <div className="text-center">
                    <Leaf className="mx-auto h-12 w-12 text-farm-green-600" />
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Create your account</h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-farm-green-600 hover:text-farm-green-500 transition">
                            Log in instead
                        </Link>
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                            <input id="name" name="name" type="text" required
                                value={formData.name} onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-farm-green-500 focus:border-farm-green-500 sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                            <input id="email" name="email" type="email" required
                                value={formData.email} onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-farm-green-500 focus:border-farm-green-500 sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <input id="password" name="password" type="password" required
                                value={formData.password} onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-farm-green-500 focus:border-farm-green-500 sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                            <input id="phone" name="phone" type="text" required
                                value={formData.phone} onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-farm-green-500 focus:border-farm-green-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">I want to use FarmDirect as a:</label>
                        <div className="grid grid-cols-2 gap-4">
                            <div
                                onClick={() => setFormData({ ...formData, role: 'customer' })}
                                className={`p-4 border rounded-xl cursor-pointer text-center transition ${formData.role === 'customer' ? 'border-farm-green-500 bg-farm-green-50 ring-2 ring-farm-green-200' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                            >
                                <div className="font-bold text-gray-900 mb-1">Customer</div>
                                <div className="text-xs text-gray-500">I want to buy fresh produce</div>
                            </div>
                            <div
                                onClick={() => setFormData({ ...formData, role: 'farmer' })}
                                className={`p-4 border rounded-xl cursor-pointer text-center transition ${formData.role === 'farmer' ? 'border-farm-green-500 bg-farm-green-50 ring-2 ring-farm-green-200' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                            >
                                <div className="font-bold text-gray-900 mb-1">Farmer</div>
                                <div className="text-xs text-gray-500">I want to sell my products</div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-2 border-t border-gray-100">
                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700">Physical Address / Farm Location</label>
                            <input id="address" name="address" type="text" required placeholder="123 Farm Road, City"
                                value={formData.address} onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-farm-green-500 focus:border-farm-green-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">GPS Location <span className="text-xs text-gray-500 font-normal">(Required for nearby matching)</span></label>
                            <div className="mt-1 flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={getLocation}
                                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-farm-green-500"
                                >
                                    <MapPin className="h-4 w-4 text-farm-green-600" />
                                    Get Location
                                </button>
                                <span className={`text-sm ${locationStatus.includes('captured') ? 'text-farm-green-600 font-medium' : locationStatus.includes('Failed') ? 'text-red-500' : 'text-gray-500'}`}>
                                    {locationStatus || 'Location not set'}
                                </span>
                            </div>
                            {formData.lat !== 0 && (
                                <div className="mt-1 text-xs text-gray-400">Lat: {formData.lat.toFixed(4)}, Lng: {formData.lng.toFixed(4)}</div>
                            )}
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-farm-green-600 hover:bg-farm-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-farm-green-500 transition ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? 'Creating account...' : `Create ${formData.role === 'farmer' ? 'Farmer' : 'Customer'} Account`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Register() {
    return (
        <Suspense fallback={<div className="flex-1 flex items-center justify-center p-12">Loading...</div>}>
            <RegisterForm />
        </Suspense>
    );
}
