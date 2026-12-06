import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin, Crosshair, CheckCircle,
  AlertCircle, Loader, Edit2, X
} from 'lucide-react';
import { useLocationPicker } from '../../hooks/useLocationPicker';

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -41],
});

function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lon: number) => void }) {
  useMapEvents({ click(e) { onMapClick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

function FlyToCoords({ lat, lon }: { lat: number | null; lon: number | null }) {
  const map = useMap();
  useEffect(() => {
    if (lat !== null && lon !== null) map.flyTo([lat, lon], Math.max(map.getZoom(), 16), { duration: 1 });
  }, [lat, lon, map]);
  return null;
}

function DraggableMarker({ lat, lon, onDragEnd }: { lat: number; lon: number; onDragEnd: (lat: number, lon: number) => void }) {
  const markerRef = useRef<L.Marker>(null);
  return (
    <Marker
      ref={markerRef} position={[lat, lon]} icon={markerIcon} draggable
      eventHandlers={{ dragend() { const m = markerRef.current; if (m) { const { lat, lng } = m.getLatLng(); onDragEnd(lat, lng); } } }}
    />
  );
}

interface LocationPickerProps {
  onConfirm?: (loc: any) => void;
}

export default function LocationPicker({ onConfirm }: LocationPickerProps) {
  const { loc, gpsLoading, gpsError, detectGPS, setFromMap, setManual, setAddressField, confirm, reset, isReady } = useLocationPicker();
  const [showManual, setShowManual] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLon, setManualLon] = useState('');

  useEffect(() => {
    if (loc.lat !== null) setManualLat(loc.lat.toFixed(6));
    if (loc.lon !== null) setManualLon(loc.lon.toFixed(6));
  }, [loc.lat, loc.lon]);

  const handleConfirm = () => {
    confirm();
    if (onConfirm && loc.lat !== null && loc.lon !== null) {
      onConfirm({ lat: loc.lat, lon: loc.lon, address: loc.address, locality: loc.locality, city: loc.city, state: loc.state, pincode: loc.pincode });
    }
  };

  return (
    <div className="space-y-4">
      {/* Map Container */}
      <div className="relative rounded-[16px] overflow-hidden border border-border shadow-sm group">
        <div className="h-[280px] w-full relative z-0">
          <MapContainer center={[12.9716, 77.5946]} zoom={12} className="w-full h-full" zoomControl={false}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapClickHandler onMapClick={setFromMap} />
            <FlyToCoords lat={loc.lat} lon={loc.lon} />
            {loc.lat !== null && loc.lon !== null && <DraggableMarker lat={loc.lat} lon={loc.lon} onDragEnd={setFromMap} />}
          </MapContainer>
        </div>

        {/* Floating Map Controls */}
        <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
          <button
            type="button"
            onClick={detectGPS}
            disabled={gpsLoading}
            className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all disabled:opacity-50"
            title="Use current location"
          >
            {gpsLoading ? <Loader className="w-5 h-5 animate-spin" /> : <Crosshair className="w-5 h-5" />}
          </button>
        </div>

        {/* Instruction Overlay */}
        {!isReady && (
          <div className="absolute inset-0 bg-black/10 z-[300] flex items-center justify-center pointer-events-none transition-opacity duration-300">
            <div className="bg-white/95 backdrop-blur shadow-lg rounded-full px-5 py-2.5 text-sm font-semibold text-text-primary flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary animate-bounce" />
              Click anywhere on the map to drop a pin
            </div>
          </div>
        )}
        
        {/* GPS Error Toast */}
        {gpsError && (
          <div className="absolute bottom-4 left-4 right-4 z-[400] bg-critical text-white text-xs px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1">{gpsError}</span>
            <button onClick={reset}><X className="w-4 h-4" /></button>
          </div>
        )}
      </div>

      {/* Address & Coordinates Card */}
      {isReady && (
        <div className={`transition-all duration-300 ${loc.confirmed ? 'opacity-70 pointer-events-none' : ''}`}>
          <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="bg-gray-50 border-b border-border px-4 py-3 flex justify-between items-center">
              <div className="flex items-center gap-2 text-primary">
                {loc.geocoding ? <Loader className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                <span className="text-xs font-bold uppercase tracking-wider">Issue Location Details</span>
              </div>
              <button 
                type="button" 
                onClick={() => setShowManual(!showManual)} 
                className="text-[11px] font-semibold text-text-secondary hover:text-text-primary flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Address / Street</label>
                  <input type="text" value={loc.address} onChange={(e) => setAddressField('address', e.target.value)} className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-primary rounded-lg px-3 py-2 text-sm transition-colors" placeholder="Street address" />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Locality</label>
                  <input type="text" value={loc.locality} onChange={(e) => setAddressField('locality', e.target.value)} className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-primary rounded-lg px-3 py-2 text-sm transition-colors" placeholder="Locality" />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">City</label>
                  <input type="text" value={loc.city} onChange={(e) => setAddressField('city', e.target.value)} className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-primary rounded-lg px-3 py-2 text-sm transition-colors" placeholder="City" />
                </div>
              </div>

              {/* Manual Coord Override */}
              {showManual && (
                <div className="pt-4 border-t border-border grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Latitude</label>
                    <div className="flex gap-2">
                      <input type="number" step="any" value={manualLat} onChange={(e) => setManualLat(e.target.value)} className="w-full bg-white border border-border focus:border-primary rounded-lg px-3 py-1.5 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Longitude</label>
                    <div className="flex gap-2">
                      <input type="number" step="any" value={manualLon} onChange={(e) => setManualLon(e.target.value)} className="w-full bg-white border border-border focus:border-primary rounded-lg px-3 py-1.5 text-sm" />
                      <button type="button" onClick={() => setManual(manualLat, manualLon)} className="bg-gray-100 text-text-primary px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-200 shrink-0">Apply</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleConfirm}
              className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-sm shadow-primary/20 transition-all transform hover:scale-105"
            >
              <CheckCircle className="w-4 h-4" /> Confirm Location
            </button>
          </div>
        </div>
      )}

      {loc.confirmed && (
        <div className="flex justify-end mt-2">
          <button type="button" onClick={reset} className="text-[11px] text-text-secondary hover:text-text-primary underline">Change Location</button>
        </div>
      )}
    </div>
  );
}
