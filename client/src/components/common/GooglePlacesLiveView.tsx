import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchLiveHealthcareFacilities, GooglePlaceHealthcareFacility, PAN_INDIA_REGIONS } from '../../services/googlePlacesService';
import { Search, MapPin, Phone, Globe, Star, Clock, Navigation, RefreshCw, Building2, Filter, AlertCircle, ExternalLink, Key, Camera } from 'lucide-react';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

interface GooglePlacesLiveViewProps {
  userCoords?: { lat: number; lng: number };
  onSelectFacility?: (facility: GooglePlaceHealthcareFacility) => void;
}

export const GooglePlacesLiveView: React.FC<GooglePlacesLiveViewProps> = ({
  userCoords: defaultUserCoords = { lat: 12.5234, lng: 76.8967 },
  onSelectFacility
}) => {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('karnataka-mandya');
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number }>(defaultUserCoords);

  const [facilities, setFacilities] = useState<GooglePlaceHealthcareFacility[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'distance' | 'rating'>('distance');
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => localStorage.getItem('google_maps_api_key') || '');
  const [showKeyConfig, setShowKeyConfig] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const handleSelectRegion = (regionId: string) => {
    setSelectedRegionId(regionId);
    const reg = PAN_INDIA_REGIONS.find((r) => r.id === regionId);
    if (reg) {
      setCurrentCoords({ lat: reg.lat, lng: reg.lng });
    }
  };

  const loadFacilities = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLiveHealthcareFacilities(
        currentCoords.lat,
        currentCoords.lng,
        30000,
        searchQuery,
        apiKeyInput
      );
      setFacilities(data);
    } catch (err) {
      console.error('Failed to fetch live facilities', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('google_maps_api_key', apiKeyInput);
    setShowKeyConfig(false);
    loadFacilities();
  };

  useEffect(() => {
    loadFacilities();
  }, [currentCoords.lat, currentCoords.lng]);

  const filteredFacilities = facilities
    .filter((f) => {
      if (selectedCategory !== 'ALL' && f.category !== selectedCategory) return false;
      if (searchQuery && !f.name.toLowerCase().includes(searchQuery.toLowerCase()) && !f.address.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return a.distanceKm - b.distanceKm;
    });

  // Render Leaflet Map Markers dynamically with Photo Thumbnails in Popups
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [currentCoords.lat, currentCoords.lng],
        zoom: 11,
        zoomControl: true
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    map.setView([currentCoords.lat, currentCoords.lng], 11);

    // Clear previous markers
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    // Patient User GPS Location Pin
    const patientIcon = L.divIcon({
      className: 'custom-user-pin',
      html: `<div style="background-color: #3b82f6; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #3b82f6;" class="animate-ping"></div>`,
      iconSize: [20, 20]
    });

    L.marker([currentCoords.lat, currentCoords.lng], { icon: patientIcon })
      .addTo(map)
      .bindPopup(`<strong>Your Selected Location</strong><br/>Lat: ${currentCoords.lat.toFixed(3)}, Lng: ${currentCoords.lng.toFixed(3)}`);

    // Plot fetched Google Places facility pins
    filteredFacilities.forEach((f) => {
      let color = '#10b981';
      if (f.category === 'Hospital') color = '#ef4444';
      if (f.category === 'Emergency Care') color = '#dc2626';
      if (f.category === 'Diagnostic Center') color = '#8b5cf6';
      if (f.category === 'Dental Clinic' || f.category === 'Eye Clinic') color = '#06b6d4';

      const customIcon = L.divIcon({
        className: 'custom-google-place-pin',
        html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color};"></div>`,
        iconSize: [20, 20]
      });

      const marker = L.marker([f.lat, f.lng], { icon: customIcon }).addTo(map);

      const popupHtml = `
        <div style="font-family: sans-serif; font-size: 11px; color: #0f172a; max-width: 220px;">
          <img src="${f.photoUrl}" alt="${f.name}" style="width: 100%; height: 95px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
          <span style="background: #e0f2fe; color: #0369a1; padding: 2px 6px; border-radius: 4px; font-weight: 700;">${f.category}</span>
          <div style="font-weight: 800; font-size: 12px; color: #0f172a; margin-top: 4px;">${f.name}</div>
          <div style="color: #64748b; margin-bottom: 4px;">${f.address}</div>
          
          <div style="display: flex; gap: 8px; font-weight: 700; margin-bottom: 6px;">
            <span>${f.distanceKm} km away</span>
            <span>~${f.estimatedTravelTimeMins} mins</span>
          </div>

          <a href="${f.googleMapsNavUrl}" target="_blank" style="display: block; text-align: center; background: #0d9488; color: white; padding: 5px; border-radius: 6px; font-weight: 700; text-decoration: none;">
            Open Google Maps Nav
          </a>
        </div>
      `;

      marker.bindPopup(popupHtml);
    });
  }, [filteredFacilities, currentCoords.lat, currentCoords.lng]);

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
            <Globe className="w-4 h-4" />
            <span>Pan-India Google Maps Live Places Engine</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 mt-0.5">
            Pan-India Healthcare Facility Discovery (With Images)
          </h2>
          <p className="text-xs text-slate-400">
            Real-time hospitals, clinics, PHCs, CHCs, and diagnostic centers with photos across India
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowKeyConfig(!showKeyConfig)}
            className="p-2 bg-slate-900 border border-slate-700 text-amber-400 rounded-xl text-xs font-bold hover:bg-slate-800 transition"
            title="Configure Google Maps API Key"
          >
            <Key className="w-4 h-4" />
          </button>

          <button
            onClick={loadFacilities}
            disabled={isLoading}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Fetching Google Maps...' : 'Refresh Live Places'}</span>
          </button>
        </div>
      </div>

      {/* Pan-India Region State Selector */}
      <div className="p-4 bg-slate-100 rounded-3xl border border-slate-200 space-y-2">
        <label className="text-xs font-black text-emerald-800 block uppercase">Select Indian State / Major Healthcare Hub:</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PAN_INDIA_REGIONS.map((reg) => (
            <button
              key={reg.id}
              onClick={() => handleSelectRegion(reg.id)}
              className={`p-2.5 rounded-full text-xs font-black text-left transition ${
                selectedRegionId === reg.id
                  ? 'btn-emerald-pill text-xs py-2 px-3 justify-start shadow-md'
                  : 'btn-frosted-pill text-xs py-2 px-3 text-slate-800'
              }`}
            >
              {reg.name}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Google Maps API Key Modal */}
      {showKeyConfig && (
        <form onSubmit={handleSaveApiKey} className="p-4 bg-white rounded-2xl border border-amber-400 space-y-3 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800">Optional: Enter Custom Google Maps API Key</span>
            <button type="button" onClick={() => setShowKeyConfig(false)} className="text-xs text-slate-500 font-bold">Close</button>
          </div>
          <input
            type="text"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="Paste AIzaSy... Google Maps API Key for high-res official place photos & reviews"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 font-mono"
          />
          <button type="submit" className="px-4 py-2 bg-amber-600 text-white font-bold text-xs rounded-xl shadow-sm">Save & Use Key</button>
        </form>
      )}

      {/* Controls: Search, Category Filters, Sorting */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hospitals, PHCs, CHCs, clinics, labs, diagnostic, eye care, dental across India..."
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-bold"
            >
              <option value="distance">Sort by Distance (Nearest)</option>
              <option value="rating">Sort by Google Rating (High-Low)</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'ALL', label: 'All Places' },
            { id: 'Hospital', label: 'Hospitals' },
            { id: 'Clinic', label: 'Clinics' },
            { id: 'PHC/CHC', label: 'PHC / CHC' },
            { id: 'Diagnostic Center', label: 'Diagnostic Centers' },
            { id: 'Emergency Care', label: 'Emergency Care' },
            { id: 'Dental Clinic', label: 'Dental Clinics' },
            { id: 'Eye Clinic', label: 'Eye Clinics' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? 'btn-primary-pill text-xs py-1.5 px-3 shadow-md'
                  : 'bg-[#F7FAFC] border border-slate-200 text-[#172B4D] hover:border-[#1565C0]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Google Places Map */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#64748B] font-bold">
          <span className="font-black text-[#172B4D]">Interactive Map ({filteredFacilities.length} Places Found)</span>
          <span>Click any marker for photo image preview & Google Maps navigation</span>
        </div>
        <div ref={mapContainerRef} className="w-full h-80 rounded-2xl border border-slate-300 shadow-inner overflow-hidden z-10" />
      </div>

      {/* Facilities Cards Grid with Photo Images */}
      {isLoading ? (
        <div className="text-center py-12 text-slate-500 text-xs flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
          <span>Fetching fresh data & photos live from Google Maps...</span>
        </div>
      ) : filteredFacilities.length === 0 ? (
        <div className="text-center py-12 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
          <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-200">No healthcare facilities found</h3>
          <p className="text-xs text-slate-500">Try selecting another Indian state or broadening your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[650px] overflow-y-auto pr-1">
          {filteredFacilities.map((f) => (
            <div
              key={f.placeId}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-teal-500/40 transition space-y-3 overflow-hidden flex flex-col justify-between"
            >
              {/* Facility Photo Header Image */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                <img
                  src={f.photoUrl}
                  alt={f.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

                <span className="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md text-teal-300 border border-teal-500/40 rounded-lg text-[10px] font-extrabold uppercase shadow-md">
                  {f.category}
                </span>

                <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md text-teal-400 font-mono text-xs font-black rounded-lg border border-slate-800">
                  {f.distanceKm} km
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-100 leading-snug">{f.name}</h3>
                    <p className="text-xs text-slate-400 flex items-start gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{f.address}</span>
                    </p>
                  </div>

                  <span className="text-[10px] text-slate-400 block font-medium shrink-0">
                    ~{f.estimatedTravelTimeMins} mins
                  </span>
                </div>

                {/* Rating, Open Hours, Lat/Lng */}
                <div className="flex flex-wrap items-center gap-3 text-xs pt-2 border-t border-slate-800/80">
                  {f.rating && (
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{f.rating}</span>
                      <span className="text-slate-500 font-normal">({f.userRatingsTotal} reviews)</span>
                    </span>
                  )}

                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${f.isOpenNow ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                    {f.isOpenNow ? 'Open Now (24/7)' : 'Closed'}
                  </span>

                  <span className="text-[10px] text-slate-500 font-mono">
                    Lat: {f.lat.toFixed(3)}, Lng: {f.lng.toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 pt-0 flex flex-wrap items-center gap-2">
                {f.phone && (
                  <a
                    href={`tel:${f.phone}`}
                    className="flex-1 px-3 py-2 bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate">{f.phone}</span>
                  </a>
                )}

                {f.website && (
                  <a
                    href={f.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
                    title="Visit Website"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                <a
                  href={f.googleMapsNavUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-md hover:scale-[1.02] transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Google Maps Nav</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
