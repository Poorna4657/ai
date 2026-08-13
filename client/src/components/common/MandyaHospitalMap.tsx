import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Hospital } from '../../types';
import { MapPin, Navigation, Phone, Activity, Building2 } from 'lucide-react';

// Fix Leaflet default icon path issues in React Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

interface MandyaHospitalMapProps {
  hospitals?: Hospital[];
  selectedHospitalId?: string | null;
  onSelectHospital?: (hospitalId: string) => void;
  patientCoords?: { lat: number; lng: number };
  highlightRoute?: boolean;
}

const MANDYA_DEFAULT_HOSPITALS = [
  {
    id: 'mims-mandya',
    name: 'Mandya Institute of Medical Sciences (MIMS) Hospital',
    tier: 'TERTIARY',
    address: 'M.C. Road, Mandya Town, Karnataka 571401',
    lat: 12.5234,
    lng: 76.8967,
    phone: '+91-8232-224082',
    availableBeds: 142,
    availableIcuBeds: 12,
    availableOxygenBeds: 48,
    equipment: 'CT 128-Slice, MRI 3T, Cath Lab, Dialysis'
  },
  {
    id: 'gh-maddur',
    name: 'General Hospital Maddur (CHC)',
    tier: 'CHC',
    address: 'Maddur Main Road, Mandya District 571428',
    lat: 12.5843,
    lng: 77.0465,
    phone: '+91-8232-274025',
    availableBeds: 28,
    availableIcuBeds: 3,
    availableOxygenBeds: 14,
    equipment: 'Digital X-Ray, Oxygen Wards, ECG'
  },
  {
    id: 'gh-srirangapatna',
    name: 'General Hospital Srirangapatna',
    tier: 'DISTRICT',
    address: 'Bengaluru-Mysuru Highway, Srirangapatna 571438',
    lat: 12.4231,
    lng: 76.6834,
    phone: '+91-8236-252033',
    availableBeds: 35,
    availableIcuBeds: 4,
    availableOxygenBeds: 18,
    equipment: 'CT 64-Slice, Dialysis, Digital X-Ray'
  },
  {
    id: 'gh-pandavapura',
    name: 'General Hospital Pandavapura',
    tier: 'CHC',
    address: 'Railway Station Road, Pandavapura 571434',
    lat: 12.5012,
    lng: 76.6710,
    phone: '+91-8236-255100',
    availableBeds: 19,
    availableIcuBeds: 2,
    availableOxygenBeds: 9,
    equipment: 'Ultrasound, ECG, X-Ray'
  },
  {
    id: 'gh-malavalli',
    name: 'General Hospital Malavalli',
    tier: 'CHC',
    address: 'Kollagal Road, Malavalli Town 571430',
    lat: 12.3855,
    lng: 77.0542,
    phone: '+91-8231-242044',
    availableBeds: 22,
    availableIcuBeds: 2,
    availableOxygenBeds: 11,
    equipment: 'Oxygen Concentrators, OPD'
  },
  {
    id: 'phc-nagamangala',
    name: 'Primary Health Centre (PHC) Nagamangala',
    tier: 'PHC',
    address: 'Nagamangala Town, Mandya 571432',
    lat: 12.8205,
    lng: 76.7588,
    phone: '+91-8234-286012',
    availableBeds: 8,
    availableIcuBeds: 0,
    availableOxygenBeds: 3,
    equipment: 'ECG, Ultrasound'
  },
  {
    id: 'phc-krpet',
    name: 'Primary Health Centre (PHC) K.R. Pet',
    tier: 'PHC',
    address: 'Krishnarajpet Town, Mandya 571426',
    lat: 12.6625,
    lng: 76.4912,
    phone: '+91-8230-262015',
    availableBeds: 11,
    availableIcuBeds: 0,
    availableOxygenBeds: 4,
    equipment: 'Primary OPD, ECG'
  },
  {
    id: 'phc-basaralu',
    name: 'Primary Health Centre (PHC) Basaralu',
    tier: 'PHC',
    address: 'Basaralu Village, Mandya 571416',
    lat: 12.6288,
    lng: 76.8402,
    phone: '+91-8232-282005',
    availableBeds: 5,
    availableIcuBeds: 0,
    availableOxygenBeds: 2,
    equipment: 'Basic Triage, ECG'
  }
];

export const MandyaHospitalMap: React.FC<MandyaHospitalMapProps> = ({
  hospitals,
  selectedHospitalId,
  onSelectHospital,
  patientCoords = { lat: 12.6288, lng: 76.8402 }, // Basaralu PHC default
  highlightRoute = true
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const displayHospitals = hospitals && hospitals.length > 0 ? hospitals : MANDYA_DEFAULT_HOSPITALS;

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet Map centered on Mandya District, Karnataka (12.5234, 76.8967)
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [12.5234, 76.8967],
        zoom: 10,
        zoomControl: true
      });

      // Dark Mode / High Contrast OpenStreetMap Tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers & layers
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    // Add Patient Marker
    if (patientCoords) {
      const patientIcon = L.divIcon({
        className: 'custom-patient-pin',
        html: `<div style="background-color: #3b82f6; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #3b82f6;" class="animate-ping"></div>`,
        iconSize: [20, 20]
      });

      L.marker([patientCoords.lat, patientCoords.lng], { icon: patientIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; color: #0f172a;">
            <strong>Patient Triage Location</strong><br/>
            Basaralu Village, Mandya District<br/>
            <em>Lat: ${patientCoords.lat}, Lng: ${patientCoords.lng}</em>
          </div>
        `);
    }

    // Custom Marker Pin Generator
    const getMarkerColor = (tier: string) => {
      switch (tier) {
        case 'TERTIARY':
          return '#ef4444'; // Red MIMS Mandya
        case 'DISTRICT':
          return '#06b6d4'; // Cyan District
        case 'CHC':
          return '#f59e0b'; // Amber CHC
        default:
          return '#10b981'; // Green PHC
      }
    };

    // Plot Hospital Markers
    displayHospitals.forEach((h: any) => {
      const color = getMarkerColor(h.tier);
      const isSelected = selectedHospitalId === h.id;

      const customIcon = L.divIcon({
        className: 'custom-hospital-pin',
        html: `<div style="background-color: ${color}; width: ${isSelected ? '22px' : '16px'}; height: ${isSelected ? '22px' : '16px'}; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 ${isSelected ? '20px' : '8px'} ${color};"></div>`,
        iconSize: [24, 24]
      });

      const marker = L.marker([h.lat, h.lng], { icon: customIcon }).addTo(map);

      const popupContent = `
        <div style="font-family: sans-serif; padding: 4px; min-width: 200px; color: #0f172a;">
          <div style="font-weight: 800; font-size: 13px; color: #0f172a; margin-bottom: 2px;">${h.name}</div>
          <div style="font-size: 10px; color: #64748b; margin-bottom: 6px;">${h.address}</div>
          
          <div style="display: flex; gap: 4px; font-size: 10px; font-weight: 700; margin-bottom: 6px;">
            <span style="background: #e0f2fe; color: #0369a1; padding: 2px 6px; border-radius: 4px;">General: ${h.availableBeds} Free</span>
            <span style="background: #fee2e2; color: #b91c1c; padding: 2px 6px; border-radius: 4px;">ICU: ${h.availableIcuBeds} Free</span>
          </div>

          <div style="font-size: 10px; color: #334155; margin-bottom: 8px;">
            <strong>Phone:</strong> ${h.phone}<br/>
            <strong>Equipment:</strong> ${h.equipment || 'ECG, X-Ray, Oxygen'}
          </div>

          <button id="btn-select-${h.id}" style="width: 100%; background: #0d9488; color: white; border: none; padding: 6px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer;">
            Select / Refer Here
          </button>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-select-${h.id}`);
        if (btn && onSelectHospital) {
          btn.onclick = () => onSelectHospital(h.id);
        }
      });
    });

    // Draw Emergency Referral Route Polyline (Basaralu PHC -> MIMS Mandya)
    if (highlightRoute && patientCoords) {
      const mimsCoords: [number, number] = [12.5234, 76.8967]; // MIMS Mandya
      const routeLine = L.polyline([[patientCoords.lat, patientCoords.lng], mimsCoords], {
        color: '#ef4444',
        weight: 4,
        dashArray: '8, 8',
        opacity: 0.85
      }).addTo(map);

      routeLine.bindTooltip('108 Emergency Referral Transit Route (18.5 km to MIMS Mandya)', { permanent: false, sticky: true });
    }
  }, [displayHospitals, selectedHospitalId, patientCoords, highlightRoute]);

  return (
    <div className="glass-panel p-4 rounded-3xl border border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-teal-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-100">Mandya District Real Healthcare GIS Map</h3>
            <p className="text-[11px] text-slate-400">Live Hospital Beds & Emergency Referral Network (Karnataka, India)</p>
          </div>
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center gap-3 text-[10px] font-semibold text-slate-300">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm" /> MIMS Tertiary
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm" /> Sub-District
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm" /> CHC
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm" /> Rural PHC
          </span>
        </div>
      </div>

      {/* Leaflet Map Canvas Container */}
      <div
        ref={mapContainerRef}
        className="w-full h-80 rounded-2xl border border-slate-700 shadow-inner z-10 overflow-hidden"
      />
    </div>
  );
};
