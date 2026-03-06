"use client";

import Link from 'next/link';
import { useCartStore } from '../../store/useCartStore';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';

export default function CartPage() {
    const [mounted, setMounted] = useState(false);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();
    const { user, token } = useAuthStore();
    const router = useRouter();

    // Prevent hydration mismatch for persisted store
    useEffect(() => {
        setMounted(true);

        // Auto-cleanup legacy items that don't have valid 24-char Mongoose ObjectIds
        items.forEach(item => {
            const isValidId = (id) => typeof id === 'string' && id.length === 24;
            if (!isValidId(item.id) || !isValidId(item.farmerId)) {
                removeItem(item.id);
            }
        });
    }, [items, removeItem]);

    if (!mounted) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading cart...</div>;

    const total = getTotal();
    const tax = total * 0.05; // 5% platform fee
    const orderTotal = total + tax;

    const handleCheckout = async () => {
        if (!user) {
            router.push('/login?redirect=/cart');
            return;
        }

        if (items.length === 0) return;

        setIsCheckingOut(true);
        try {
            // Group items by farmer (simplified for this example - assuming all items from same farmer)
            // A more robust app would create separate orders per farmer if cart has mixed items
            const farmerId = items[0].farmerId;

            const orderItems = items.map(item => ({
                productId: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price
            }));

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005'}/api/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    farmerId: farmerId,
                    orderItems: orderItems,
                    totalPrice: orderTotal,
                    deliveryAddress: user.address || 'User Default Address'
                })
            });

            if (res.ok) {
                const newOrder = await res.json();
                clearCart();
                router.push(`/track-orders/${newOrder._id}`);
            } else {
                const errData = await res.json();
                alert(`Checkout failed: ${errData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error during checkout:', error);
            alert('A network error occurred during checkout.');
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                    <ShoppingBag className="h-8 w-8 text-farm-green-600" />
                    Your Shopping Cart
                </h1>

                {items.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                        <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShoppingBag className="h-10 w-10 text-gray-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
                        <p className="text-gray-500 mb-8 max-w-sm mx-auto">Looks like you haven't added any fresh farm produce to your cart yet.</p>
                        <Link href="/marketplace" className="inline-flex items-center gap-2 bg-farm-green-600 hover:bg-farm-green-700 text-white px-6 py-3 rounded-xl font-bold transition">
                            Browse Marketplace <ArrowRight className="h-5 w-5" />
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-8">
                        <div className="flex-1 space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                                    <div className="h-24 w-24 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                                        <p className="text-sm text-gray-500 mb-2">From: <span className="text-farm-green-600 font-medium">{item.farmerName}</span></p>
                                        <div className="font-bold text-gray-900">₹{item.price.toFixed(2)} / {item.unit}</div>
                                    </div>

                                    <div className="flex items-center gap-4 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                                        <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 transition"
                                            >
                                                <Minus className="h-4 w-4" />
                                            </button>
                                            <div className="px-4 py-2 font-medium min-w-[2.5rem] text-center border-x border-gray-300">
                                                {item.quantity}
                                            </div>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 transition"
                                            >
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="font-bold text-lg w-20 text-right">
                                            ₹{(item.price * item.quantity).toFixed(2)}
                                        </div>

                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                                            title="Remove item"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="w-full lg:w-80">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 pb-4 border-b border-gray-100">Order Summary</h3>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span className="font-medium">₹{total.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Platform Fee (5%)</span>
                                        <span className="font-medium">₹{tax.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold text-gray-900 pt-3 border-t border-gray-100">
                                        <span>Total</span>
                                        <span>₹{orderTotal.toFixed(2)}</span>
                                    </div>
                                </div>

                                <Link href="/checkout" className="w-full flex items-center justify-center gap-2 bg-white border-2 border-farm-green-600 text-farm-green-700 hover:bg-farm-green-50 py-3 px-4 rounded-xl font-bold transition shadow-sm mb-3">
                                    Proceed to Checkout
                                </Link>

                                <button
                                    onClick={handleCheckout}
                                    disabled={isCheckingOut}
                                    className="w-full flex items-center justify-center gap-2 bg-farm-green-600 hover:bg-farm-green-700 text-white py-3 px-4 rounded-xl font-bold transition shadow-sm disabled:opacity-50"
                                >
                                    {isCheckingOut ? 'Processing...' : 'Buy Now'} <ArrowRight className="h-4 w-4" />
                                </button>

                                <div className="mt-4 text-center">
                                    <Link href="/marketplace" className="text-sm text-farm-green-600 font-medium hover:underline">
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div >
    );
}
