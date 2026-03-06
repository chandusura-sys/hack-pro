"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../store/useCartStore';
import { MapPin, CreditCard, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
    const router = useRouter();
    const { items, getTotal, clearCart } = useCartStore();
    const [mounted, setMounted] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [formData, setFormData] = useState({
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '555-123-4567',
        address: '456 Home Street',
        city: 'Los Angeles',
        zipCode: '90001',
        notes: 'Please leave at the front porch'
    });

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    // If directly navigated to checkout without items
    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
                <Link href="/marketplace" className="text-farm-green-600 hover:underline">Return to Marketplace</Link>
            </div>
        );
    }

    const subtotal = getTotal();
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCheckout = (e) => {
        e.preventDefault();
        setIsProcessing(true);

        // Simulate API Call for creating backend Order
        setTimeout(() => {
            setIsProcessing(false);
            clearCart();
            // Normally, redirect to a success page
            alert("Order placed successfully! The farmer has been notified.");
            router.push('/marketplace');
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Secure Checkout</h1>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Checkout Form */}
                    <div className="flex-1 space-y-6">
                        <form onSubmit={handleCheckout} id="checkout-form">
                            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 mb-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-farm-green-600" /> Delivery Details
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <input required type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
                                        <input required type="text" name="address" value={formData.address} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                        <input required type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                                        <input required type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Instructions (Optional)</label>
                                        <textarea name="notes" rows={2} value={formData.notes} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none"></textarea>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-farm-green-600" /> Payment
                                </h2>

                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4 text-center">
                                    <p className="text-gray-600 text-sm">This is a mock application. No real payment details are required.</p>
                                </div>

                                <div className="border border-farm-green-500 bg-farm-green-50 p-4 rounded-xl flex items-center gap-3 cursor-pointer">
                                    <input type="radio" checked readOnly className="h-4 w-4 text-farm-green-600 focus:ring-farm-green-500" />
                                    <span className="font-medium text-gray-900">Pay on Delivery (Cash / Card)</span>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="w-full lg:w-96">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 sticky top-24">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="h-16 w-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                                            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.name}</h4>
                                            <p className="text-xs text-gray-500 mb-1">{item.farmerName}</p>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-gray-600">Qty: {item.quantity}</span>
                                                <span className="font-bold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3 pt-6 border-t border-gray-100 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Platform Fee (5%)</span>
                                    <span className="font-medium">₹{tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t border-gray-100">
                                    <span>Total</span>
                                    <span>₹{total.toFixed(2)}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                form="checkout-form"
                                disabled={isProcessing}
                                className={`w-full flex items-center justify-center gap-2 bg-farm-green-600 hover:bg-farm-green-700 text-white py-4 px-4 rounded-xl font-bold transition shadow-md text-lg ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {isProcessing ? 'Processing...' : `Place Order - ₹${total.toFixed(2)}`}
                            </button>

                            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
                                <ShieldCheck className="h-4 w-4 text-green-500" /> Safe and secure transaction
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
