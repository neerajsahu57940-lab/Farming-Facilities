import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Cpu,
  Map,
  Milk,
  Radio,
  Satellite,
  Stethoscope,
  Syringe,
} from 'lucide-react';
import { BookingTab, PageId } from '../../types';
import { GENERATED_IMAGES } from '../../data/platformData';

export const TechPage: React.FC<{ onNavigate: (page: PageId, tab?: BookingTab) => void }> = ({
  onNavigate,
}) => {
  const [selectedZone, setSelectedZone] = useState<'A' | 'B' | 'C' | 'D'>('B');
  const [dripActive, setDripActive] = useState(true);

  const zones = {
    A: { name: 'Plot A · North Wheat', ndvi: 0.78, moisture: 38, status: 'Healthy Canopy' },
    B: { name: 'Plot B · Central Cotton', ndvi: 0.54, moisture: 22, status: 'Mild Water Stress' },
    C: { name: 'Plot C · East Gram', ndvi: 0.72, moisture: 35, status: 'Nominal Growth' },
    D: { name: 'Plot D · South Onion', ndvi: 0.81, moisture: 42, status: 'Peak Vigor' },
  };

  const active = zones[selectedZone];

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-6">
      <div>
        <button type="button" onClick={() => onNavigate('home')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Satellite NDVI, Farm Mapping &amp; IoT Smart Irrigation
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Interactive precision farming simulation · Click field zones to inspect NDVI canopy &amp; sensor moisture readings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive SVG Farm Map + NDVI */}
        <div className="lg:col-span-7 bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Satellite className="w-5 h-5 text-[#15803D]" />
              <h2 className="font-display font-bold text-lg text-[#132217]">Interactive NDVI Plot Map</h2>
            </div>
            <span className="text-xs font-mono text-[#5A6B5F]">8.5 Acres Mapped</span>
          </div>

          <svg viewBox="0 0 500 260" className="w-full rounded-xl border border-[#DCE4D7] bg-[#E8EFE4]">
            <g onClick={() => setSelectedZone('A')} className="cursor-pointer">
              <rect x="20" y="20" width="220" height="105" rx="8" fill="#15803D" opacity={selectedZone === 'A' ? 0.95 : 0.78} stroke="#FFFFFF" strokeWidth="3" />
              <text x="130" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">Plot A · Wheat</text>
              <text x="130" y="88" textAnchor="middle" fill="#DCFCE7" fontSize="11" fontFamily="monospace">NDVI 0.78</text>
            </g>
            <g onClick={() => setSelectedZone('B')} className="cursor-pointer">
              <rect x="255" y="20" width="225" height="105" rx="8" fill="#D97706" opacity={selectedZone === 'B' ? 0.95 : 0.78} stroke="#FFFFFF" strokeWidth="3" />
              <text x="367" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">Plot B · Cotton</text>
              <text x="367" y="88" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontFamily="monospace">NDVI 0.54 (Stress)</text>
            </g>
            <g onClick={() => setSelectedZone('C')} className="cursor-pointer">
              <rect x="20" y="138" width="220" height="102" rx="8" fill="#16A34A" opacity={selectedZone === 'C' ? 0.95 : 0.78} stroke="#FFFFFF" strokeWidth="3" />
              <text x="130" y="185" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">Plot C · Gram</text>
              <text x="130" y="205" textAnchor="middle" fill="#DCFCE7" fontSize="11" fontFamily="monospace">NDVI 0.72</text>
            </g>
            <g onClick={() => setSelectedZone('D')} className="cursor-pointer">
              <rect x="255" y="138" width="225" height="102" rx="8" fill="#166534" opacity={selectedZone === 'D' ? 0.95 : 0.78} stroke="#FFFFFF" strokeWidth="3" />
              <text x="367" y="185" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">Plot D · Onion</text>
              <text x="367" y="205" textAnchor="middle" fill="#DCFCE7" fontSize="11" fontFamily="monospace">NDVI 0.81</text>
            </g>
          </svg>
        </div>

        {/* Selected Zone IoT Telemetry & Valve */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#5A6B5F]">Selected Zone Telemetry (Demo)</p>
                <h2 className="font-display font-bold text-xl text-[#132217]">{active.name}</h2>
              </div>
              <Activity className="w-5 h-5 text-[#15803D]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
                <p className="text-xs text-[#5A6B5F]">NDVI Vigor Index</p>
                <p className="font-mono font-bold text-2xl text-[#132217] tabular-nums">{active.ndvi}</p>
                <p className="text-[11px] text-[#15803D]">{active.status}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
                <p className="text-xs text-[#5A6B5F] flex items-center gap-1"><Cpu className="w-3.5 h-3.5" /> Root Moisture</p>
                <p className="font-mono font-bold text-2xl text-sky-700 tabular-nums">{active.moisture}%</p>
                <p className="text-[11px] text-[#5A6B5F]">Target: 32%–42%</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F2F5F0] border border-[#DCE4D7] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#132217] flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-[#15803D]" /> Smart Drip Valve Controller
                </p>
                <p className="text-[11px] text-[#5A6B5F]">
                  {dripActive ? 'Automated 45-min morning pulse enabled' : 'Manual override active'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDripActive((p) => !p)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  dripActive ? 'bg-[#15803D] text-white' : 'bg-white border border-[#DCE4D7] text-[#3D4E42]'
                }`}
              >
                {dripActive ? 'Drip ON' : 'Drip OFF'}
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#132217] flex items-center gap-1.5">
                <Map className="w-4 h-4 text-[#15803D]" /> Variable-Rate Drone Spray
              </p>
              <p className="text-xs text-[#5A6B5F]">Target stressed Plot B directly via drone</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bookings', 'drone')}
              className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
            >
              Book Drone
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DairyPage: React.FC<{ onNavigate: (page: PageId, tab?: BookingTab) => void }> = ({
  onNavigate,
}) => {
  const [cattleCount, setCattleCount] = useState(8);
  const [avgYieldPerAnimal, setAvgYieldPerAnimal] = useState(11);
  const [milkLogs, setMilkLogs] = useState([
    { day: 'Mon', morning: 44, evening: 42 },
    { day: 'Tue', morning: 45, evening: 43 },
    { day: 'Wed', morning: 46, evening: 44 },
    { day: 'Thu', morning: 47, evening: 43 },
  ]);
  const [newMorning, setNewMorning] = useState('46');
  const [newEvening, setNewEvening] = useState('44');
  const [dairyImgFailed, setDairyImgFailed] = useState(false);

  const greenFodderKg = cattleCount * 22;
  const dryRoughageKg = cattleCount * 6;
  const concentrateKg = Math.round((cattleCount * avgYieldPerAnimal) / 2.5 + cattleCount * 1.5);

  const addLog = (e: React.FormEvent) => {
    e.preventDefault();
    const mVal = Number(newMorning);
    const eVal = Number(newEvening);
    setMilkLogs((prev) => [
      ...prev.slice(-5),
      {
        day: 'Today',
        morning: Number.isFinite(mVal) && mVal >= 0 ? mVal : 40,
        evening: Number.isFinite(eVal) && eVal >= 0 ? eVal : 38,
      },
    ]);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-6">
      <div>
        <button type="button" onClick={() => onNavigate('home')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Dairy &amp; Livestock Management
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Cow, buffalo, goat &amp; poultry herd tracking, daily milk production logs, feed ration calculator, and vaccination schedule
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#DCE4D7] rounded-2xl overflow-hidden">
          {!dairyImgFailed ? (
            <img
              src={GENERATED_IMAGES.dairyFarm}
              alt="Healthy Gir dairy cattle in sunlit ventilated barn"
              referrerPolicy="no-referrer"
              onError={() => setDairyImgFailed(true)}
              className="w-full h-48 object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-[#F2F5F0] flex flex-col items-center justify-center">
              <Milk className="w-9 h-9 text-[#15803D] mb-1.5" />
              <p className="text-xs font-semibold text-[#132217]">Dairy &amp; Livestock Herd</p>
            </div>
          )}
          <div className="p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-[#132217]">Herd &amp; Livestock Modules</h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
                <p className="font-bold text-[#132217]">Cow &amp; Buffalo</p>
                <p className="text-[#5A6B5F]">Gir, Sahiwal &amp; Murrah lactation</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
                <p className="font-bold text-[#132217]">Goat &amp; Poultry</p>
                <p className="text-[#5A6B5F]">Weight gain &amp; FCR logs</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bookings', 'expert')}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-semibold"
            >
              <Stethoscope className="w-4 h-4" /> Book Veterinary Consultation
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Daily Milk Log */}
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Milk className="w-5 h-5 text-[#15803D]" />
                <h2 className="font-display font-bold text-lg text-[#132217]">Milk Production Log (Litres)</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {milkLogs.map((log, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#F2F5F0] border border-[#DCE4D7] text-xs">
                  <p className="font-bold text-[#132217]">{log.day}</p>
                  <p className="font-mono font-bold text-lg text-[#15803D] tabular-nums mt-0.5">
                    {log.morning + log.evening} L
                  </p>
                  <p className="text-[11px] text-[#5A6B5F] tabular-nums">AM {log.morning} · PM {log.evening}</p>
                </div>
              ))}
            </div>
            <form onSubmit={addLog} className="flex flex-wrap items-end gap-3 pt-2">
              <div className="text-xs">
                <label className="text-[#47544B] font-medium">Morning (L)</label>
                <input type="number" value={newMorning} onChange={(e) => setNewMorning(e.target.value)} className="mt-1 w-24 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] font-mono block" />
              </div>
              <div className="text-xs">
                <label className="text-[#47544B] font-medium">Evening (L)</label>
                <input type="number" value={newEvening} onChange={(e) => setNewEvening(e.target.value)} className="mt-1 w-24 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] font-mono block" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold">
                Log Today's Yield
              </button>
            </form>
          </div>

          {/* Feed Ration Calculator + Vaccination */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#132217]">Daily Feed Ration Calculator</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[#5A6B5F]">Milking Animals</label>
                  <input type="number" min="1" value={cattleCount} onChange={(e) => setCattleCount(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] font-mono" />
                </div>
                <div>
                  <label className="text-[#5A6B5F]">Avg L/Animal</label>
                  <input type="number" min="1" value={avgYieldPerAnimal} onChange={(e) => setAvgYieldPerAnimal(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] font-mono" />
                </div>
              </div>
              <div className="text-xs space-y-1 pt-2 border-t border-[#EEF3EB] font-mono tabular-nums">
                <p>Green Fodder: <strong>{greenFodderKg} kg/day</strong></p>
                <p>Dry Roughage: <strong>{dryRoughageKg} kg/day</strong></p>
                <p className="text-[#15803D]">Concentrate Pellets: <strong>{concentrateKg} kg/day</strong></p>
              </div>
            </div>

            <div className="bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#132217] flex items-center gap-1.5">
                <Syringe className="w-4 h-4 text-[#B45309]" /> Vaccination Calendar
              </h3>
              <ul className="text-xs text-[#3D4E42] space-y-2">
                <li><strong>FMD (Foot &amp; Mouth):</strong> Bi-annual · Due Next Month</li>
                <li><strong>HS &amp; BQ:</strong> Pre-monsoon (May–June)</li>
                <li><strong>Deworming:</strong> Every 90 days across calves &amp; adults</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
