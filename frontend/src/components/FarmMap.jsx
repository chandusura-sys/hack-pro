"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Leaf } from 'lucide-react';



// Fix for default Leaflet marker icons in Next.js
const icon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// A custom farm icon
const farmIcon = L.divIcon({
    html: `<div style="background-color: #22c55e; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A5 5 0 1 0 11 10a5 5 0 1 0 0 10Z"/><path d="M11 10V2"/><path d="M7 6h8"/><path d="M7 14h8"/></svg></div>`,
    className: 'custom-farm-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
});

// Component to dynamically update map view
function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, map.getZoom());
    }, [center, map]);
    return null;
}

export default function FarmMap({ userLocation, farmers, onFarmerSelect }) {
    // If we don't have a valid location yet (e.g., 0,0), render a placeholder
    if (userLocation[0] === 0 && userLocation[1] === 0) {
        return (
            <div className="h-full w-full bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200 rounded-xl">
                Waiting for location...
            </div>
        );
    }

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm z-0">
            <MapContainer
                center={userLocation}
                zoom={12}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapUpdater center={userLocation} />

                {/* User Marker */}
                <Marker position={userLocation} icon={icon}>
                    <Popup>You are here</Popup>
                </Marker>

                {/* Farmer Markers */}
                {farmers.map((farmer) => (
                    <Marker
                        key={farmer.id}
                        position={[farmer.lat, farmer.lng]}
                        icon={farmIcon}
                        eventHandlers={{
                            click: () => onFarmerSelect(farmer.id)
                        }}
                    >
                        <Popup>
                            <div className="text-center">
                                <h3 className="font-bold text-gray-900">{farmer.name}</h3>
                                <p className="text-sm text-gray-600 mb-2">{farmer.distance.toFixed(1)} km away</p>
                                <button
                                    onClick={() => onFarmerSelect(farmer.id)}
                                    className="bg-farm-green-600 hover:bg-farm-green-700 text-white px-3 py-1 rounded text-xs font-medium w-full"
                                >
                                    View Details
                                </button>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
