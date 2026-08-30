'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { Property } from '@/types';
import { formatPrice } from '@/utils';
import { MapPin } from 'lucide-react';

const KIGALI_CENTER: [number, number] = [-1.9403, 30.0606];
const DEFAULT_ZOOM = 12;

interface PropertyMapProps {
  properties: Property[];
  className?: string;
  height?: string;
  onPropertyClick?: (property: Property) => void;
}

/**
 * Wait until the container has non-zero dimensions before proceeding.
 * This prevents Leaflet's _leaflet_pos crash on zero-height containers.
 */
function waitForContainer(el: HTMLElement, maxWait = 3000): Promise<boolean> {
  return new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        resolve(true);
      } else if (Date.now() - start > maxWait) {
        resolve(false);
      } else {
        requestAnimationFrame(check);
      }
    };
    requestAnimationFrame(check);
  });
}

export default function PropertyMap({ properties, height = '400px' }: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [phase, setPhase] = useState<'waiting' | 'loading' | 'ready' | 'error'>('waiting');

  const initMap = useCallback(async () => {
    const el = mapRef.current;
    if (!el || mapInstanceRef.current) return;

    setPhase('loading');

    // 1. Wait for container to have real dimensions
    const ready = await waitForContainer(el);
    if (!ready) {
      setPhase('error');
      return;
    }

    try {
      // 2. Import Leaflet
      const L = (await import('leaflet')).default;

      // 3. Inject Leaflet CSS once
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // 4. Destroy any stale instance
      if (mapInstanceRef.current) {
        try { mapInstanceRef.current.remove(); } catch {}
        mapInstanceRef.current = null;
      }

      // 5. Create the map
      const map = L.map(el, {
        center: KIGALI_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: true,
        zoomAnimation: false,
        fadeAnimation: false,
        markerZoomAnimation: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      // 6. Force Leaflet to re-measure after the DOM has settled
      //    This is the critical fix for _leaflet_pos
      requestAnimationFrame(() => {
        try { map.invalidateSize(); } catch {}
        // Double-invalidate after layout settles to catch late CSS transitions
        setTimeout(() => { try { map.invalidateSize(); } catch {} }, 300);
      });

      mapInstanceRef.current = map;

      // 7. Markers
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:linear-gradient(135deg,#10b981,#0d9488);color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(16,185,129,0.4);border:2px solid #fff"><svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30],
      });

      const valid = properties.filter((p) => Number(p.lat) !== 0 && Number(p.lng) !== 0);
      valid.forEach((p) => {
        const price = formatPrice(p.price, p.currency);
        const clr = p.status === 'for-sale' ? '#10b981' : '#3b82f6';
        const lbl = p.status === 'for-sale' ? 'For Sale' : 'For Rent';

        L.marker([Number(p.lat), Number(p.lng)], { icon })
          .bindPopup(
            `<div style="min-width:180px;font-family:system-ui,sans-serif">
              <div style="position:relative;height:90px;border-radius:6px;overflow:hidden;margin-bottom:6px">
                <img src="${p.images[0]?.url || ''}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.style.display='none'" />
                <span style="position:absolute;top:4px;left:4px;background:${clr};color:#fff;padding:1px 6px;border-radius:8px;font-size:10px;font-weight:600">${lbl}</span>
              </div>
              <div style="font-size:13px;font-weight:600;margin-bottom:2px;color:#1e293b">${p.title}</div>
              <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:4px">${price}${p.status === 'for-rent' ? '<span style="font-size:10px;color:#94a3b8">/mo</span>' : ''}</div>
              <a href="/property/${p.slug}" style="display:block;text-align:center;background:linear-gradient(135deg,#10b981,#0d9488);color:#fff;padding:5px;border-radius:5px;font-size:11px;font-weight:600;text-decoration:none">View Details</a>
            </div>`,
            { maxWidth: 220 }
          )
          .addTo(map);
      });

      if (valid.length > 0) {
        map.fitBounds(
          L.latLngBounds(valid.map((p) => [Number(p.lat), Number(p.lng)] as [number, number])),
          { padding: [40, 40], maxZoom: 15 }
        );
      }

      setPhase('ready');
    } catch (err) {
      console.error('Map init failed:', err);
      setPhase('error');
    }
  }, [properties]);

  // Use IntersectionObserver to init only when scrolled into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let observer: IntersectionObserver | null = null;
    let didInit = false;

    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !didInit) {
          didInit = true;
          initMap();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      observer?.disconnect();
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.stop();   // stop all animations first
          mapInstanceRef.current.remove();
        } catch {}
        mapInstanceRef.current = null;
      }
    };
  }, [initMap]);

  if (phase === 'error') {
    return (
      <div style={{ height, width: '100%', borderRadius: 12 }} className="bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="mt-2 text-sm text-slate-400">Map unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative" style={{ height }}>
      <div ref={mapRef} style={{ height: '100%', width: '100%', borderRadius: 12 }} />
      {phase !== 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-xl pointer-events-none">
          <div className="text-center">
            <MapPin className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto animate-bounce" />
            <p className="mt-2 text-sm text-slate-400">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}
