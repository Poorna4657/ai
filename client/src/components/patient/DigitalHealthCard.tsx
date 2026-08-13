import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { PatientProfileData } from './PatientProfileEditor';
import { QrCode, Shield, UserCheck, Heart, Phone, MapPin } from 'lucide-react';

interface DigitalHealthCardProps {
  profile?: PatientProfileData;
}

export const DigitalHealthCard: React.FC<DigitalHealthCardProps> = ({ profile }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const name = profile?.name || user?.name || 'Kumaraswamy B.';
  const abhaId = profile?.abhaId || user?.abhaId || 'ABHA-4455667788';
  const bloodGroup = profile?.bloodGroup || 'O+ (Positive)';
  const emergencyContact = profile?.emergencyContact || '+91 9845445500';
  const address = profile?.address || 'Basaralu Village, Mandya District';

  const qrPayload = JSON.stringify({
    abhaId,
    name,
    bloodGroup,
    emergencyContact,
    address,
    chronicConditions: profile?.chronicConditions || 'Hypertension'
  });

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">{t('digitalHealthCard')}</h2>
            <p className="text-xs text-slate-400">Dynamic ABHA QR Scan for Doctors</p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full text-[11px] font-semibold">
          ABHA Verified
        </span>
      </div>

      {/* Card UI */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950/80 border border-teal-500/30 shadow-xl flex flex-col sm:flex-row items-center gap-6">
        {/* QR Code */}
        <div className="p-3 bg-white rounded-xl shadow-lg shrink-0">
          <QRCodeSVG value={qrPayload} size={110} level="H" />
        </div>

        {/* Patient Details */}
        <div className="space-y-2 text-left w-full">
          <div>
            <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider block">ABHA Identity Token</span>
            <div className="text-lg font-extrabold text-slate-100 font-mono">{abhaId}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">Patient Name</span>
              <span className="font-semibold text-slate-200">{name}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Blood Group</span>
              <span className="font-semibold text-emerald-400">{bloodGroup}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Emergency Contact</span>
              <span className="font-semibold text-slate-200">{emergencyContact}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Address & District</span>
              <span className="font-semibold text-slate-200 truncate block">{address}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
