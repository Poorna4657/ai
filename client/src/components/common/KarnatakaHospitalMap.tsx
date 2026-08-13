import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Building2, Navigation, Activity, Phone, Shield, Filter, MapPin, RefreshCw } from 'lucide-react';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

export interface HospitalMapData {
  id: string;
  name: string;
  tier: 'TERTIARY' | 'DISTRICT' | 'CHC' | 'PHC';
  district: string;
  address: string;
  lat: number;
  lng: number;
  availableBeds: number;
  availableIcuBeds: number;
  availableOxygenBeds: number;
  phone: string;
  equipment?: string;
}

export const KARNATAKA_DISTRICT_HOSPITALS: HospitalMapData[] = [
  {
    id: 'victoria-bengaluru',
    name: 'Victoria Hospital (BMCRI Tertiary Center)',
    tier: 'TERTIARY',
    district: 'Bengaluru Urban',
    address: 'Fort Road, Near KR Market, Bengaluru 560002',
    lat: 12.9634,
    lng: 77.5755,
    availableBeds: 240,
    availableIcuBeds: 28,
    availableOxygenBeds: 95,
    phone: '+91-80-26701150',
    equipment: 'CT 128-Slice, MRI 3T, Dialysis, Ventilators'
  },
  {
    id: 'jayadeva-bengaluru',
    name: 'Sri Jayadeva Institute of Cardiology',
    tier: 'TERTIARY',
    district: 'Bengaluru Urban',
    address: 'Bannerghatta Road, Jayanagar 9th Block, Bengaluru 560069',
    lat: 12.9172,
    lng: 77.5968,
    availableBeds: 110,
    availableIcuBeds: 18,
    availableOxygenBeds: 62,
    phone: '+91-80-22977400',
    equipment: 'Cath Lab, Cardiac ICU, CT Scanner'
  },
  {
    id: 'kr-hospital-mysuru',
    name: 'K.R. Hospital (MMCRI Mysore Medical College)',
    tier: 'TERTIARY',
    district: 'Mysuru',
    address: 'Irwin Road, Sayyaji Rao Road, Mysuru 570001',
    lat: 12.3125,
    lng: 76.6508,
    availableBeds: 180,
    availableIcuBeds: 15,
    availableOxygenBeds: 74,
    phone: '+91-821-2520512',
    equipment: 'CT 64-Slice, Dialysis Unit, ICU'
  },
  {
    id: 'mims-mandya',
    name: 'Mandya Institute of Medical Sciences (MIMS) Hospital',
    tier: 'TERTIARY',
    district: 'Mandya',
    address: 'M.C. Road, Mandya Town, Karnataka 571401',
    lat: 12.5234,
    lng: 76.8967,
    availableBeds: 142,
    availableIcuBeds: 12,
    availableOxygenBeds: 48,
    phone: '+91-8232-224082',
    equipment: 'CT 128-Slice, MRI 3T, Cath Lab, Dialysis'
  },
  {
    id: 'gh-maddur',
    name: 'General Hospital Maddur',
    tier: 'CHC',
    district: 'Mandya',
    address: 'Maddur Main Road, Mandya District 571428',
    lat: 12.5843,
    lng: 77.0465,
    availableBeds: 28,
    availableIcuBeds: 3,
    availableOxygenBeds: 14,
    phone: '+91-8232-274025',
    equipment: 'Digital X-Ray, Oxygen Wards, ECG'
  },
  {
    id: 'gh-srirangapatna',
    name: 'General Hospital Srirangapatna',
    tier: 'CHC',
    district: 'Mandya',
    address: 'Mysore-Bangalore Highway, Srirangapatna 571438',
    lat: 12.4231,
    lng: 76.6845,
    availableBeds: 32,
    availableIcuBeds: 4,
    availableOxygenBeds: 16,
    phone: '+91-8236-252033',
    equipment: 'Oxygen Wards, ECG, Emergency Room'
  },
  {
    id: 'wenlock-mangaluru',
    name: 'District Wenlock Hospital Mangaluru',
    tier: 'DISTRICT',
    district: 'Dakshina Kannada',
    address: 'Hampankatta, Mangaluru, Dakshina Kannada 575001',
    lat: 12.8702,
    lng: 74.8436,
    availableBeds: 165,
    availableIcuBeds: 14,
    availableOxygenBeds: 58,
    phone: '+91-824-2423851',
    equipment: 'Advanced Ventilators, ICU, CT Scan'
  },
  {
    id: 'kims-hubballi',
    name: 'KIMS Medical College & Hospital Hubballi',
    tier: 'TERTIARY',
    district: 'Dharwad',
    address: 'PB Road, Vidya Nagar, Hubballi, Dharwad 580022',
    lat: 15.3582,
    lng: 75.1415,
    availableBeds: 195,
    availableIcuBeds: 16,
    availableOxygenBeds: 82,
    phone: '+91-836-2372222',
    equipment: 'CT Scanner 64-Slice, ICU, Dialysis'
  },
  {
    id: 'rims-kalaburagi',
    name: 'RIMS Super Specialty Hospital Kalaburagi',
    tier: 'TERTIARY',
    district: 'Kalaburagi',
    address: 'Sedam Road, Kalaburagi, Karnataka 585105',
    lat: 17.3297,
    lng: 76.8343,
    availableBeds: 130,
    availableIcuBeds: 9,
    availableOxygenBeds: 46,
    phone: '+91-8472-278600',
    equipment: 'CT Scan, Trauma ICU, Dialysis'
  },
  {
    id: 'bims-belagavi',
    name: 'Belagavi Institute of Medical Sciences (BIMS)',
    tier: 'DISTRICT',
    district: 'Belagavi',
    address: 'Dr. B.R. Ambedkar Road, Belagavi 590001',
    lat: 15.8497,
    lng: 74.5086,
    availableBeds: 155,
    availableIcuBeds: 11,
    availableOxygenBeds: 60,
    phone: '+91-831-2403123',
    equipment: 'Trauma Care, X-Ray, Ventilators'
  },
  {
    id: 'sims-shimoga',
    name: 'McGann District Teaching Hospital (SIMS Shimoga)',
    tier: 'DISTRICT',
    district: 'Shivamogga',
    address: 'Sagar Road, Shivamogga, Karnataka 577201',
    lat: 13.9299,
    lng: 75.5681,
    availableBeds: 115,
    availableIcuBeds: 8,
    availableOxygenBeds: 42,
    phone: '+91-8182-222341',
    equipment: 'Digital X-Ray, Dialysis, ICU'
  },
  {
    id: 'udupi-district',
    name: 'District Government Hospital Udupi',
    tier: 'DISTRICT',
    district: 'Udupi',
    address: 'Ajjarkad, Udupi, Karnataka 576101',
    lat: 13.3409,
    lng: 74.7421,
    availableBeds: 62,
    availableIcuBeds: 5,
    availableOxygenBeds: 24,
    phone: '+91-820-2520200',
    equipment: 'ICU, Emergency Ward, X-Ray'
  },
  {
    id: 'phc-basaralu',
    name: 'Primary Health Centre (PHC) Basaralu',
    tier: 'PHC',
    district: 'Mandya',
    address: 'Basaralu Village, Mandya 571416',
    lat: 12.6288,
    lng: 76.8402,
    availableBeds: 5,
    availableIcuBeds: 0,
    availableOxygenBeds: 2,
    phone: '+91-8232-282005',
    equipment: 'Basic Triage, ECG'
  }
];

interface KarnatakaHospitalMapProps {
  selectedHospitalId?: string;
  onSelectHospital?: (hospitalId: string) => void;
  patientCoords?: { lat: number; lng: number };
  highlightRoute?: boolean;
}

export const KarnatakaHospitalMap: React.FC<KarnatakaHospitalMapProps> = ({
  selectedHospitalId,
  onSelectHospital,
  patientCoords = { lat: 12.6288, lng: 76.8402 },
  highlightRoute = true
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');

  const filteredHospitals = KARNATAKA_DISTRICT_HOSPITALS.filter((h) => {
    if (selectedDistrict !== 'ALL' && h.district !== selectedDistrict) return false;
    return true;
  });

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [14.5204, 75.7224],
        zoom: 7,
        zoomControl: true
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    // Patient Pin
    const patientIcon = L.divIcon({
      className: 'custom-patient-pin',
      html: `<div style="background-color: #3b82f6; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #3b82f6;" class="animate-ping"></div>`,
      iconSize: [20, 20]
    });

    const patientMarker = L.marker([patientCoords.lat, patientCoords.lng], { icon: patientIcon })
      .addTo(map)
      .bindPopup(`<strong>Patient Current Location</strong><br/>Basaralu Rural PHC Sector`);

    // Plot Hospitals
    filteredHospitals.forEach((h) => {
      let color = '#10b981'; // Green PHC
      if (h.tier === 'TERTIARY') color = '#ef4444'; // Red Tertiary
      if (h.tier === 'DISTRICT') color = '#06b6d4'; // Cyan District
      if (h.tier === 'CHC') color = '#f59e0b'; // Amber CHC

      const isSelected = h.id === selectedHospitalId;

      const customIcon = L.divIcon({
        className: 'custom-hospital-pin',
        html: `<div style="background-color: ${color}; width: ${isSelected ? 22 : 16}px; height: ${isSelected ? 22 : 16}px; border-radius: 50%; border: 2.5px solid white; box-shadow: 0 0 12px ${color};"></div>`,
        iconSize: [20, 20]
      });

      const marker = L.marker([h.lat, h.lng], { icon: customIcon }).addTo(map);

      const popupHtml = `
        <div style="font-family: sans-serif; font-size: 11px; color: #0f172a; min-width: 190px;">
          <span style="background: #e0f2fe; color: #0369a1; padding: 2px 5px; border-radius: 4px; font-weight: 700;">${h.tier} CENTER</span>
          <div style="font-weight: 800; font-size: 13px; color: #0f172a; margin-top: 4px;">${h.name}</div>
          <div style="color: #64748b; margin-bottom: 6px;">${h.address}</div>
          
          <div style="display: flex; gap: 6px; font-weight: 700; margin-bottom: 6px;">
            <span style="color: #059669;">General: ${h.availableBeds}</span>
            <span style="color: #dc2626;">ICU: ${h.availableIcuBeds}</span>
            <span style="color: #0284c7;">O2: ${h.availableOxygenBeds}</span>
          </div>

          <div style="margin-bottom: 6px; font-size: 10px; color: #475569;">Equipment: ${h.equipment || 'ECG, X-Ray'}</div>

          <a href="tel:${h.phone}" style="display: block; text-align: center; background: #0d9488; color: white; padding: 5px; border-radius: 6px; font-weight: 700; text-decoration: none;">
            Call ER: ${h.phone}
          </a>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('click', () => {
        if (onSelectHospital) onSelectHospital(h.id);
      });
    });

    // Draw Transit Polyline
    if (highlightRoute) {
      const targetHosp = filteredHospitals.find((h) => h.id === (selectedHospitalId || 'mims-mandya')) || filteredHospitals[0];
      if (targetHosp) {
        const polyline = L.polyline(
          [
            [patientCoords.lat, patientCoords.lng],
            [targetHosp.lat, targetHosp.lng]
          ],
          { color: '#ef4444', weight: 3.5, dashArray: '8, 8', opacity: 0.85 }
        ).addTo(map);
      }
    }
  }, [selectedHospitalId, selectedDistrict, patientCoords.lat, patientCoords.lng]);

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
            <Building2 className="w-4 h-4" />
            <span>Karnataka Statewide GIS Network</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-100">
            Statewide Real Hospital Network ({filteredHospitals.length} Centers)
          </h3>
        </div>

        {/* District Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
          >
            <option value="ALL">All Karnataka Districts</option>
            <option value="Mandya">Mandya District</option>
            <option value="Bengaluru Urban">Bengaluru Urban</option>
            <option value="Mysuru">Mysuru District</option>
            <option value="Dakshina Kannada">Dakshina Kannada (Mangaluru)</option>
            <option value="Dharwad">Dharwad (Hubballi)</option>
            <option value="Kalaburagi">Kalaburagi District</option>
            <option value="Belagavi">Belagavi District</option>
            <option value="Shivamogga">Shivamogga District</option>
            <option value="Udupi">Udupi District</option>
          </select>
        </div>
      </div>

      {/* ACCURATE MAP INDICATORS & COLOR LEGEND BAR */}
      <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-extrabold text-slate-300">Accurate Map Color Indicators & Legend:</span>
        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 shadow-sm border border-white" />
            <span className="text-slate-300 font-semibold">Tertiary / Medical College (ICU/Ventilators)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-sm border border-white" />
            <span className="text-slate-300 font-semibold">District Teaching Hospital</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm border border-white" />
            <span className="text-slate-300 font-semibold">Community Health Centre (CHC)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm border border-white" />
            <span className="text-slate-300 font-semibold">Primary Health Centre (PHC)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-500 animate-ping border border-white" />
            <span className="text-slate-300 font-semibold">Patient Current Location</span>
          </div>
        </div>
      </div>

      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-96 rounded-2xl border border-slate-700 shadow-inner overflow-hidden z-10" />
    </div>
  );
};
