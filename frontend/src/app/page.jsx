"use client";

import Link from 'next/link';
import { ArrowRight, Leaf, ShieldCheck, MapPin, Sprout } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function Home() {
  const { user } = useAuthStore();
  const isFarmer = user?.role === 'farmer';

  if (isFarmer) {
    // Keep the existing farmer-focused view intact
    return (
      <div className="flex flex-col min-h-screen">
        <section className="relative bg-farm-green-700 text-white overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-20">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
              alt="Farm background"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-24 md:py-32">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 leading-tight">
                Growing food is our pride.
              </h1>
              <p className="text-lg md:text-xl text-farm-green-50 mb-10 max-w-xl">
                Connecting directly with consumers empowers farmers.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/farmer/dashboard" className="bg-white text-farm-green-700 hover:bg-farm-green-50 px-6 py-3 rounded-lg font-bold text-center flex items-center justify-center gap-2 transition shadow-lg">
                  Go to Dashboard
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} FarmDirect. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  // Original UI for unauthenticated users & customers
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <section className="relative bg-farm-green-700 text-white overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
            alt="Farm background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-24 md:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 leading-tight">
              Fresh from the farm, direct to your door.
            </h1>
            <p className="text-lg md:text-xl text-farm-green-50 mb-10 max-w-xl">
              Support local farmers and enjoy the freshest produce available. No middlemen, just honest food.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/marketplace" className="bg-white text-farm-green-700 hover:bg-farm-green-50 px-6 py-3 rounded-lg font-bold text-center flex items-center justify-center gap-2 transition shadow-lg">
                Shop Fresh Produce
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/marketplace" className="bg-transparent border-2 border-white hover:bg-white/10 px-6 py-3 rounded-lg font-bold text-center transition">
                Find Nearby Farmers
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Why choose FarmDirect?</h2>
            <p className="mt-4 text-xl text-gray-500">We're changing how local food systems work.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-farm-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Leaf className="h-8 w-8 text-farm-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">100% Fresh & Local</h3>
              <p className="text-gray-600">Produce is harvested and delivered within hours, not weeks. Taste the difference of truly fresh food.</p>
            </div>

            <div className="text-center">
              <div className="bg-farm-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="h-8 w-8 text-farm-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Fair Prices for All</h3>
              <p className="text-gray-600">By eliminating middlemen, farmers earn more for their hard work while you pay less for premium quality.</p>
            </div>

            <div className="text-center">
              <div className="bg-farm-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Sprout className="h-8 w-8 text-farm-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Sustainable Farming</h3>
              <p className="text-gray-600">We prioritize farmers who use sustainable, regenerative, and organic practices to protect our earth.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-12 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} FarmDirect. All rights reserved.</p>
      </footer>
    </div>
  );
}
