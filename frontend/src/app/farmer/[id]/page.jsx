"use client";

import { useState, useEffect } from 'react';
import { useCartStore } from '../../../store/useCartStore';
import { MapPin, Star, ShoppingCart, MessageSquare, CheckCircle, UserPlus, UserMinus } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '../../../store/useAuthStore';
import { useParams } from 'next/navigation';

export default function FarmerProfile() {
    const params = useParams();
    const { addItem } = useCartStore();
    const [activeTab, setActiveTab] = useState('products');
    const [reviewText, setReviewText] = useState('');
    const [rating, setRating] = useState(5);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [addedMessage, setAddedMessage] = useState(null);

    const { user, token } = useAuthStore();
    const [farmer, setFarmer] = useState(null);
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);

    useEffect(() => {
        if (params?.id) {
            fetchFarmerProfile();
            fetchFarmerProducts();
        }
    }, [params?.id, user]);

    const fetchFarmerProfile = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/users/farmer/${params?.id}`);
            if (res.ok) {
                const data = await res.json();
                setFarmer(data);
                if (user && data.followers) {
                    setIsFollowing(data.followers.includes(user._id));
                }
            }
        } catch (err) {
            console.error("Failed to fetch farmer profile:", err);
        }
    };

    const fetchFarmerProducts = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products/farmer/${params?.id}`);
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (err) {
            console.error("Failed to fetch farmer products:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFollowToggle = async () => {
        if (!user || !token) {
            alert('Please log in to follow farmers');
            return;
        }

        setFollowLoading(true);
        try {
            const endpoint = isFollowing ? 'unfollow' : 'follow';
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/users/farmer/${params?.id}/${endpoint}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setIsFollowing(!isFollowing);
                fetchFarmerProfile();
            } else {
                const errData = await res.json();
                alert(errData.message || `Failed to ${endpoint} farmer`);
            }
        } catch (err) {
            console.error(`Error toggling follow:`, err);
        } finally {
            setFollowLoading(false);
        }
    };

    const [reviews, setReviews] = useState([
        { id: 1, author: 'Emily Clark', rating: 5, date: 'October 12, 2023', text: 'Absolutely the best tomatoes I have ever tasted! Will definitely buy again.' },
        { id: 2, author: 'Michael Wong', rating: 4, date: 'September 28, 2023', text: 'Great quality produce, but delivery was a bit late.' },
    ]);

    const handleAddToCart = (product) => {
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            farmerId: farmer._id,
            farmerName: farmer.name,
            unit: product.unit,
            image: product.imageURL || product.image
        });

        setAddedMessage(product.id);
        setTimeout(() => setAddedMessage(null), 2000);
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        if (!reviewText.trim()) return;

        setIsSubmitting(true);
        setTimeout(() => {
            const newReview = {
                id: Date.now(),
                author: 'Current User', // Mocked user
                rating,
                date: 'Just now',
                text: reviewText
            };
            setReviews([newReview, ...reviews]);
            setReviewText('');
            setRating(5);
            setIsSubmitting(false);
        }, 800);
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Loading farmer profile...</div>;
    }

    if (!farmer) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Farmer not found.</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            {/* Farmer Hero Profile */}
            <div className="bg-white border-b border-gray-200">
                <div className="h-48 md:h-64 w-full relative">
                    <img src={farmer.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'} alt="Farm Cover" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-16 sm:-mt-24 pb-8">
                    <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
                        <div className="h-32 w-32 rounded-full border-4 border-white bg-farm-green-100 flex items-center justify-center shadow-md overflow-hidden flex-shrink-0 text-4xl font-bold text-farm-green-700">
                            {farmer.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <h1 className="text-3xl font-extrabold text-white sm:text-gray-900 drop-shadow-md sm:drop-shadow-none mb-1 sm:mt-12">{farmer.name}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-sm mt-2">
                                <div className="flex items-center gap-1 text-farm-green-600 font-medium">
                                    <Star className="h-4 w-4 fill-current" /> {farmer.rating || 4.5} ({farmer.reviewCount || 10} reviews)
                                </div>
                                <div className="flex items-center gap-1 text-gray-500">
                                    <MapPin className="h-4 w-4" /> {farmer.address || 'Address not listed'}
                                </div>
                                <div className="flex items-center gap-1 text-gray-500">
                                    <span className="font-semibold text-gray-900">{farmer.followers?.length || 0}</span> followers
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 mt-4 sm:mt-0">
                            {user && user._id !== farmer._id && (
                                <button
                                    onClick={handleFollowToggle}
                                    disabled={followLoading}
                                    className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition shadow-sm mb-4 sm:mb-0 ${isFollowing
                                        ? 'bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-200'
                                        : 'bg-white text-farm-green-700 border border-farm-green-600 hover:bg-farm-green-50'
                                        } disabled:opacity-70`}
                                >
                                    {isFollowing ? (
                                        <><UserMinus className="h-5 w-5" /> Unfollow</>
                                    ) : (
                                        <><UserPlus className="h-5 w-5" /> Follow</>
                                    )}
                                </button>
                            )}
                            <Link href="/cart" className="flex items-center gap-2 bg-farm-green-600 hover:bg-farm-green-700 text-white px-6 py-2 rounded-lg font-medium transition shadow-sm mb-4 sm:mb-0">
                                <ShoppingCart className="h-5 w-5" /> View Cart
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
                        <div className="md:col-span-2">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">About the Farm</h3>
                            <p className="text-gray-700 leading-relaxed">
                                {farmer.description || 'Welcome to our farm! We provide the freshest local produce directly to your table.'}
                            </p>
                        </div>
                        <div>
                            <div className="bg-farm-green-50 rounded-xl p-4 border border-farm-green-100">
                                <h4 className="font-bold text-farm-green-800 mb-3">Farm Practices</h4>
                                <div className="flex flex-wrap gap-2">
                                    {(farmer.practices || ['Local Produce', 'Freshly Picked', 'Eco-Friendly']).map((practice, i) => (
                                        <span key={i} className="bg-white text-farm-green-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-farm-green-200">
                                            {practice}
                                        </span>
                                    ))}
                                </div>
                                <div className="mt-4 pt-4 border-t border-farm-green-200 text-sm text-farm-green-800 flex justify-between">
                                    <span><strong>Size:</strong> {farmer.farmSize || 'N/A'}</span>
                                    <span><strong>Member Since:</strong> {farmer.memberSince || '2023'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Navigation Tabs */}
                <div className="flex border-b border-gray-200 mb-8">
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`pb-4 px-6 font-medium text-sm transition-colors border-b-2 ${activeTab === 'products' ? 'border-farm-green-600 text-farm-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Available Products
                    </button>
                    <button
                        onClick={() => setActiveTab('reviews')}
                        className={`pb-4 px-6 font-medium text-sm transition-colors border-b-2 ${activeTab === 'reviews' ? 'border-farm-green-600 text-farm-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Reviews & Ratings
                    </button>
                </div>

                {/* Tab Content */}
                {activeTab === 'products' && (
                    <>
                        {products.length === 0 ? (
                            <div className="bg-white p-12 text-center rounded-xl border border-gray-100 shadow-sm">
                                <h3 className="text-lg font-bold text-gray-900 mb-2">No products available</h3>
                                <p className="text-gray-500">This farmer hasn&apos;t added any products yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {products.map(product => (
                                    <div key={product._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                                        <div className="h-48 w-full overflow-hidden relative bg-gray-100 flex items-center justify-center">
                                            {product.imageURL ? (
                                                <img src={product.imageURL} alt={product.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <ShoppingCart className="h-12 w-12 text-gray-300" />
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <div className="text-xs text-farm-green-600 font-medium mb-1 uppercase tracking-wider">{product.category}</div>
                                            <h3 className="font-bold text-gray-900 mb-2 line-clamp-1">{product.name}</h3>
                                            <div className="text-lg font-bold text-gray-900 mb-4">₹{Number(product.price).toFixed(2)} <span className="text-sm font-normal text-gray-500">/ {product.unit}</span></div>

                                            <button
                                                onClick={() => handleAddToCart({ ...product, id: product._id })}
                                                disabled={Number(product.quantity) === 0}
                                                className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg font-medium transition ${Number(product.quantity) === 0
                                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                    : addedMessage === product._id
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-farm-green-50 hover:bg-farm-green-100 text-farm-green-700'
                                                    }`}
                                            >
                                                {Number(product.quantity) === 0 ? (
                                                    'Out of Stock'
                                                ) : addedMessage === product._id ? (
                                                    <><CheckCircle className="h-4 w-4" /> Added to Cart</>
                                                ) : (
                                                    <><ShoppingCart className="h-4 w-4" /> Add to Cart</>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'reviews' && (
                    <div className="max-w-3xl">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-farm-green-600" /> Leave a Review
                            </h3>
                            <form onSubmit={handleReviewSubmit}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setRating(star)}
                                                className="focus:outline-none"
                                            >
                                                <Star className={`h-8 w-8 transition ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Feedback</label>
                                    <textarea
                                        rows={4}
                                        required
                                        value={reviewText}
                                        onChange={(e) => setReviewText(e.target.value)}
                                        placeholder="Share your experience with this farmer's products..."
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-farm-green-500 outline-none resize-none"
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`bg-farm-green-600 hover:bg-farm-green-700 text-white px-6 py-2 rounded-lg font-medium transition ${isSubmitting ? 'opacity-70' : ''}`}
                                >
                                    {isSubmitting ? 'Submitting...' : 'Post Review'}
                                </button>
                            </form>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Customer Reviews ({reviews.length})</h3>
                            {reviews.map((review) => (
                                <div key={review.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="font-bold text-gray-900">{review.author}</h4>
                                            <p className="text-xs text-gray-500">{review.date}</p>
                                        </div>
                                        <div className="flex gap-0.5">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-gray-700 mt-2">{review.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
