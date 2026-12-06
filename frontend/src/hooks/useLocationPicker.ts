import { useState, useCallback } from 'react';
import { reverseGeocode, GeoAddress, getCurrentPosition, isValidLat, isValidLon } from '../utils/geo';

export interface LocationState {
  lat: number | null;
  lon: number | null;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  confirmed: boolean;
  geocoding: boolean;
  geocodeError: string;
}

const EMPTY: LocationState = {
  lat: null,
  lon: null,
  address: '',
  locality: '',
  city: '',
  state: '',
  pincode: '',
  confirmed: false,
  geocoding: false,
  geocodeError: '',
};

export function useLocationPicker() {
  const [loc, setLoc] = useState<LocationState>(EMPTY);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // Internal: apply lat/lon and attempt reverse geocode
  const applyCoords = useCallback(async (lat: number, lon: number) => {
    setLoc((prev) => ({
      ...prev,
      lat,
      lon,
      confirmed: false,
      geocoding: true,
      geocodeError: '',
      address: '',
      locality: '',
      city: '',
      state: '',
      pincode: '',
    }));

    try {
      const geo: GeoAddress = await reverseGeocode(lat, lon);
      setLoc((prev) => ({
        ...prev,
        geocoding: false,
        address: geo.address,
        locality: geo.locality,
        city: geo.city,
        state: geo.state,
        pincode: geo.pincode,
      }));
    } catch {
      setLoc((prev) => ({
        ...prev,
        geocoding: false,
        geocodeError: 'Could not retrieve address. You can enter it manually below.',
      }));
    }
  }, []);

  // GPS detect
  const detectGPS = useCallback(async () => {
    setGpsError('');
    setGpsLoading(true);
    const result = await getCurrentPosition();
    setGpsLoading(false);

    if (!result.ok) {
      const msgs: Record<string, string> = {
        denied: 'Location permission was denied. Please allow location access or enter coordinates manually.',
        unavailable: 'Location is currently unavailable. Please enter coordinates manually.',
        timeout: 'Location request timed out. Please try again or enter coordinates manually.',
        unknown: 'An unknown error occurred while detecting location.',
      };
      setGpsError(msgs[result.reason] || msgs.unknown);
      return;
    }
    await applyCoords(result.lat, result.lon);
  }, [applyCoords]);

  // Map click / marker drag
  const setFromMap = useCallback(async (lat: number, lon: number) => {
    await applyCoords(lat, lon);
  }, [applyCoords]);

  // Manual input validation and apply
  const setManual = useCallback(async (latStr: string, lonStr: string): Promise<string> => {
    const lat = parseFloat(latStr);
    const lon = parseFloat(lonStr);
    if (isNaN(lat) || isNaN(lon)) return 'Please enter valid numeric coordinates.';
    if (!isValidLat(lat)) return 'Latitude must be between -90 and +90.';
    if (!isValidLon(lon)) return 'Longitude must be between -180 and +180.';
    await applyCoords(lat, lon);
    return '';
  }, [applyCoords]);

  // Manual address override
  const setAddressField = useCallback((field: keyof LocationState, value: string) => {
    setLoc((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Confirm
  const confirm = useCallback(() => {
    setLoc((prev) => ({ ...prev, confirmed: true }));
  }, []);

  const reset = useCallback(() => {
    setLoc(EMPTY);
    setGpsError('');
  }, []);

  const isReady = loc.lat !== null && loc.lon !== null;

  return {
    loc, gpsLoading, gpsError,
    detectGPS, setFromMap, setManual,
    setAddressField, confirm, reset, isReady,
  };
}
