'use client';

import { useEffect, useState, useMemo } from 'react';
import type { Property } from '@/Frontend/types';
import { formatPrice } from '@/Frontend/utils';
import { MapPin, BedDouble, Bath, Maximize, ExternalLink } from 'lucide-react';
import Link from 'next/link';

// Default center: Kigali, Rwanda
const KIGALI_CENTER: [number, number] = [-1.9403, 30.0606];
const DEFAULT_ZOOM = 12;

interface PropertyMapProps {
  properties: Property[];
  className?: string;
  height?: string;
  onPropertyClick?: (property: Property) => void;
}

// Dynamic import wrapper to avoid SSR issues with Leaflet
function MapContent({ properties, height = '600px', onPropertyClick }: PropertyMapProps) {
  const [L, setL] = useState<typeof import('leaflet') | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    // Import Leaflet CSS
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Import Leaflet JS
    import('leaflet').then((leaflet) => {
      setL(leaflet.default || leaflet);
    });
  }, []);

  useEffect(() => {
    if (!L || mapReady) return;

    const mapInstance = L.map('property-map', {
      center: KIGALI_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(mapInstance);

    // Custom marker icon
    const markerIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        background: linear-gradient(135deg, #10b981, #0d9488);
        color: white;
        border-radius: 50%;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        border: 3px solid white;
        font-size: 14px;
        font-weight: bold;
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });

    // Active marker icon (for selected/hovered property)
    const activeIcon = L.divIcon({
      className: 'custom-marker-active',
      html: `<div style="
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: white;
        border-radius: 50%;
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 20px rgba(245, 158, 11, 0.5);
        border: 3px solid white;
        font-size: 16px;
        font-weight: bold;
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 44],
      popupAnchor: [0, -44],
    });

    // Add property markers
    const markers: Array<{ marker: ReturnType<typeof L.marker>; property: Property }> = [];

    properties.forEach((property) => {
      const lat = Number(property.lat);
      const lng = Number(property.lng);
      if (!lat || !lng || lat === 0 || lng === 0) return;

      const price = formatPrice(property.price, property.currency);
      const statusLabel = property.status === 'for-sale' ? 'For Sale' : 'For Rent';
      const statusColor = property.status === 'for-sale' ? '#10b981' : '#3b82f6';

      const popupContent = `
        <div style="min-width: 220px; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
          <div style="position: relative; height: 120px; border-radius: 8px; overflow: hidden; margin-bottom: 10px;">
            <img src="${property.images[0]?.url || ''}" alt="${property.title}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'" />
            <div style="position: absolute; top: 8px; left: 8px;">
              <span style="background: ${statusColor}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">${statusLabel}</span>
            </div>
            ${property.verified ? '<div style="position: absolute; top: 8px; right: 8px;"><span style="background: #3b82f6; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">✓ Verified</span></div>' : ''}
          </div>
          <h3 style="font-size: 14px; font-weight: 600; margin: 0 0 4px 0; color: #1e293b; line-height: 1.3;">${property.title}</h3>
          <div style="font-size: 12px; color: #64748b; margin-bottom: 6px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px;"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            ${property.sector}, ${property.district}
          </div>
          <div style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 6px;">
            ${price}${property.status === 'for-rent' ? '<span style="font-size: 12px; font-weight: 400; color: #94a3b8;">/month</span>' : ''}
          </div>
          <div style="display: flex; gap: 12px; font-size: 12px; color: #64748b; margin-bottom: 10px;">
            ${property.bedrooms > 0 ? `<span>🛏 ${property.bedrooms} Beds</span>` : ''}
            ${property.bathrooms > 0 ? `<span>🚿 ${property.bathrooms} Baths</span>` : ''}
            ${property.landSize > 0 ? `<span>📐 ${property.landSize} m²</span>` : ''}
          </div>
          <a href="/property/${property.slug}" style="display: block; text-align: center; background: linear-gradient(135deg, #10b981, #0d9488); color: white; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none;">
            View Details →
          </a>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon: markerIcon })
        .bindPopup(popupContent, { maxWidth: 280, className: 'property-popup' })
        .addTo(mapInstance);

      markers.push({ marker, property });

      // Highlight marker on hover
      marker.on('mouseover', () => {
        marker.setIcon(activeIcon);
      });
      marker.on('mouseout', () => {
        marker.setIcon(markerIcon);
      });
    });

    // Fit map to show all markers
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map((m) => m.marker.getLatLng()));
      mapInstance.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }

    setMapReady(true);

    // Cleanup
    return () => {
      mapInstance.remove();
    };
  }, [L, properties, mapReady]);

  return (
    <div
      id="property-map"
      style={{ height, width: '100%', borderRadius: '16px', zIndex: 1 }}
      className="shadow-soft"
    />
  );
}

// Loading fallback
function MapSkeleton({ height = '600px' }: { height?: string }) {
  return (
    <div
      style={{ height, width: '100%', borderRadius: '16px' }}
      className="bg-slate-200 dark:bg-slate-800 animate-pulse flex items-center justify-center shadow-soft"
    >
      <div className="text-center">
        <MapPin className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto animate-bounce" />
        <p className="mt-3 text-sm text-slate-400">Loading map...</p>
      </div>
    </div>
  );
}

// Main exported component with dynamic import
export default function PropertyMap(props: PropertyMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <MapSkeleton height={props.height} />;
  }

  return <MapContent {...props} />;
}
