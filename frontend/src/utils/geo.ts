// ─── Haversine distance (metres) ─────────────────────────────────────────────
export function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number,
): number {
  const R = 6_371_000; // Earth radius in metres
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Coordinate validation ────────────────────────────────────────────────────
export function isValidLat(v: number) { return v >= -90 && v <= 90; }
export function isValidLon(v: number) { return v >= -180 && v <= 180; }

// ─── Reverse geocoding via Nominatim (no key required) ───────────────────────
export interface GeoAddress {
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoAddress> {
  const url =
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en' },
  });
  if (!res.ok) throw new Error('Nominatim request failed');
  const data = await res.json();
  const a = data.address || {};

  const locality =
    a.suburb || a.neighbourhood || a.quarter || a.village || a.county || '';
  const city =
    a.city || a.town || a.municipality || a.district || '';
  const state  = a.state || '';
  const pincode = a.postcode || '';
  const country = a.country || '';
  const address = data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

  return { address, locality, city, state, pincode, country };
}

// ─── Browser geolocation (promise wrapper) ───────────────────────────────────
export type GeoResult =
  | { ok: true; lat: number; lon: number }
  | { ok: false; reason: 'denied' | 'unavailable' | 'timeout' | 'unknown' };

export function getCurrentPosition(): Promise<GeoResult> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ ok: false, reason: 'unavailable' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ ok: true, lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => {
        if (err.code === 1) resolve({ ok: false, reason: 'denied' });
        else if (err.code === 2) resolve({ ok: false, reason: 'unavailable' });
        else if (err.code === 3) resolve({ ok: false, reason: 'timeout' });
        else resolve({ ok: false, reason: 'unknown' });
      },
      { timeout: 10_000, maximumAge: 60_000, enableHighAccuracy: true },
    );
  });
}

// ─── Duplicate detection using Haversine ─────────────────────────────────────
export interface MinComplaint {
  id: string;
  lat: number;
  lon: number;
  category: string;
}

export function findNearbyDuplicates(
  newLat: number,
  newLon: number,
  newCategory: string,
  existing: MinComplaint[],
  radiusMetres = 20,
): MinComplaint[] {
  return existing.filter((c) => {
    if (c.category !== newCategory) return false;
    return haversineDistance(newLat, newLon, c.lat, c.lon) <= radiusMetres;
  });
}
