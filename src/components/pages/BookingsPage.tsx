import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Headset,
  MapPin,
  Plane,
  Tractor,
  Wrench,
} from 'lucide-react';
import { BookingRecord, BookingTab, PageId } from '../../types';
import {
  EQUIPMENT_RENTALS,
  EXPERTS_LIST,
  GENERATED_IMAGES,
} from '../../data/platformData';
import { ProductVisualCard } from '../ProductVisualFallback';

interface BookingsPageProps {
  initialTab: BookingTab;
  location: string;
  onOpenLocationPicker: () => void;
  bookings: BookingRecord[];
  onAddBooking: (record: BookingRecord) => void;
  onNavigate: (page: PageId) => void;
}

const TIME_SLOTS = ['06:30 AM – 09:00 AM', '09:30 AM – 12:00 PM', '03:00 PM – 05:30 PM'];

export const BookingsPage: React.FC<BookingsPageProps> = ({
  initialTab,
  location,
  onOpenLocationPicker,
  bookings,
  onAddBooking,
  onNavigate,
}) => {
  const [tab, setTab] = useState<BookingTab>(initialTab);
  const [farmLoc, setFarmLoc] = useState(location);
  const [droneImgFailed, setDroneImgFailed] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setLatestPreview(null);
  }, [initialTab]);

  useEffect(() => {
    setFarmLoc(location);
  }, [location]);

  const [date, setDate] = useState('2026-12-03');
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [latestPreview, setLatestPreview] = useState<BookingRecord | null>(null);

  // Drone state
  const [droneService, setDroneService] = useState('Nano Urea Foliar Spray');
  const [droneAcres, setDroneAcres] = useState(5);
  const [droneProviderIdx, setDroneProviderIdx] = useState(0);

  // Expert state
  const [selectedExpertId, setSelectedExpertId] = useState(EXPERTS_LIST[0].id);
  const [consultType, setConsultType] = useState<'Video Call' | 'Voice Call' | 'Field Visit'>('Video Call');

  // Equipment state
  const [selectedEquipId, setSelectedEquipId] = useState(EQUIPMENT_RENTALS[1].id);
  const [rentalDays, setRentalDays] = useState(2);

  // Farm service state
  const [farmServiceType, setFarmServiceType] = useState('Soil Testing (Lab Pickup + Report)');
  const [farmServiceUnits, setFarmServiceUnits] = useState(3);

  const droneProviders = [
    { name: 'VayuKrishi Drone Pilots', ratePerAcre: 480, drone: '10L Hexacopter + DGCA Pilot' },
    { name: 'Garuda Agri Aviation', ratePerAcre: 540, drone: '16L Multispectral Spray Drone' },
  ];

  const farmServicesCatalog: Record<string, number> = {
    'Seed Delivery (Certified FPO Dispatch)': 250,
    'Soil Testing (Lab Pickup + Report)': 400,
    'Tractor Rental with Operator': 1800,
    'Drip Irrigation Installation Survey': 1200,
    'Drone Spraying Package': 500,
    'Skilled Agricultural Labour Team (5 Workers)': 2250,
  };

  const confirmDemoBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLocation = farmLoc.trim() || location;
    let record: BookingRecord;

    if (tab === 'drone') {
      const prov = droneProviders[droneProviderIdx];
      record = {
        id: `KC-DRN-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'drone',
        title: `Drone: ${droneService}`,
        provider: prov.name,
        location: cleanLocation,
        date,
        slot,
        areaOrDuration: `${droneAcres} Acres`,
        estimatedTotal: prov.ratePerAcre * droneAcres,
        status: 'Demo Preview Confirmed',
        createdAt: 'Just now',
      };
    } else if (tab === 'expert') {
      const exp = EXPERTS_LIST.find((x) => x.id === selectedExpertId) || EXPERTS_LIST[0];
      const surcharge = consultType === 'Field Visit' ? 450 : 0;
      record = {
        id: `KC-EXP-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'expert',
        title: `${consultType} with ${exp.name}`,
        provider: exp.title,
        location: cleanLocation,
        date,
        slot,
        areaOrDuration: '30 min Session',
        estimatedTotal: exp.feeInr + surcharge,
        status: 'Demo Preview Confirmed',
        createdAt: 'Just now',
      };
    } else if (tab === 'equipment') {
      const eq = EQUIPMENT_RENTALS.find((x) => x.id === selectedEquipId) || EQUIPMENT_RENTALS[0];
      record = {
        id: `KC-EQP-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'equipment',
        title: eq.name,
        provider: eq.provider,
        location: cleanLocation,
        date,
        slot,
        areaOrDuration: `${rentalDays} Day(s)`,
        estimatedTotal: eq.ratePerDay * rentalDays,
        status: 'Demo Preview Confirmed',
        createdAt: 'Just now',
      };
    } else {
      const unitRate = farmServicesCatalog[farmServiceType] || 500;
      record = {
        id: `KC-SRV-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'farm-service',
        title: farmServiceType,
        provider: 'KrishiConnect Verified Hub',
        location: cleanLocation,
        date,
        slot,
        areaOrDuration: `${farmServiceUnits} Unit(s)/Acres`,
        estimatedTotal: unitRate * farmServiceUnits,
        status: 'Demo Preview Confirmed',
        createdAt: 'Just now',
      };
    }

    onAddBooking(record);
    setLatestPreview(record);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Farm Service, Drone, Equipment &amp; Expert Booking Hub
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Frontend Demo Booking Flow · Compare providers, pick slots, and preview booking passes without real payment
        </p>
      </div>

      {/* Booking Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: 'drone' as BookingTab, label: 'Drone Spraying', icon: Plane, sub: 'Nano urea & crop spray' },
          { id: 'expert' as BookingTab, label: 'Expert Consultation', icon: Headset, sub: 'Video, voice & field' },
          { id: 'equipment' as BookingTab, label: 'Equipment Rental', icon: Tractor, sub: 'Tractors & harvesters' },
          { id: 'farm-service' as BookingTab, label: 'Farm Services', icon: Wrench, sub: 'Soil test, labour & drip' },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setLatestPreview(null);
              }}
              className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                active
                  ? 'bg-[#15803D] text-white border-[#15803D] shadow-md'
                  : 'bg-white text-[#132217] border-[#DCE4D7] hover:bg-[#F7FAF5]'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${active ? 'text-white' : 'text-[#15803D]'}`} />
              <div>
                <p className="text-sm font-bold">{item.label}</p>
                <p className={`text-[11px] ${active ? 'text-white/85' : 'text-[#5A6B5F]'}`}>{item.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Step-by-step Booking Form */}
        <form onSubmit={confirmDemoBooking} className="lg:col-span-8 bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-5">
          {tab === 'drone' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-[#EEF3EB]">
                {!droneImgFailed ? (
                  <img
                    src={GENERATED_IMAGES.droneService}
                    alt="Agricultural hexacopter drone spraying fields"
                    referrerPolicy="no-referrer"
                    onError={() => setDroneImgFailed(true)}
                    className="w-24 h-16 object-cover rounded-xl border border-[#DCE4D7] shrink-0"
                  />
                ) : (
                  <div className="w-24 h-16 rounded-xl border border-[#DCE4D7] bg-[#F2F5F0] flex items-center justify-center shrink-0">
                    <Plane className="w-6 h-6 text-[#15803D]" />
                  </div>
                )}
                <div>
                  <h2 className="font-display font-bold text-lg text-[#132217]">Step 1: Configure Drone Operation</h2>
                  <p className="text-xs text-[#5A6B5F]">Select spray formulation, acreage, and compare pilot packages</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-[#2F3F34]">Spray Service Type</label>
                  <select value={droneService} onChange={(e) => setDroneService(e.target.value)} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] bg-white text-sm">
                    <option>Nano Urea Foliar Spray</option>
                    <option>Fungicide / Pest Control Spray</option>
                    <option>Micronutrient &amp; Zinc Spray</option>
                    <option>Multispectral Crop Stress Mapping</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#2F3F34]">Farm Area (Acres)</label>
                  <input type="number" min="1" max="100" value={droneAcres} onChange={(e) => setDroneAcres(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] font-mono text-sm" />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2F3F34] mb-2">Compare Verified Drone Service Providers</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {droneProviders.map((prov, idx) => (
                    <button
                      key={prov.name}
                      type="button"
                      onClick={() => setDroneProviderIdx(idx)}
                      className={`p-3.5 rounded-xl border text-left transition-colors ${
                        droneProviderIdx === idx ? 'border-[#15803D] bg-[#EBF3E8]' : 'border-[#DCE4D7] bg-[#FAFAF7]'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#132217]">{prov.name}</p>
                      <p className="text-xs text-[#5A6B5F] mt-0.5">{prov.drone}</p>
                      <p className="text-sm font-mono font-bold text-[#15803D] mt-2 tabular-nums">
                        ₹{prov.ratePerAcre}/acre · Est. ₹{(prov.ratePerAcre * droneAcres).toLocaleString('en-IN')}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'expert' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-lg text-[#132217]">Step 1: Select Agronomist &amp; Mode</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EXPERTS_LIST.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedExpertId(exp.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      selectedExpertId === exp.id ? 'border-[#15803D] bg-[#EBF3E8]' : 'border-[#DCE4D7] bg-[#FAFAF7]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#132217]">{exp.name}</p>
                    <p className="text-xs text-[#15803D] font-medium">{exp.title}</p>
                    <p className="text-[11px] text-[#5A6B5F] mt-1">{exp.specialization}</p>
                    <p className="text-xs font-mono font-bold text-[#132217] mt-2 tabular-nums">₹{exp.feeInr} base fee</p>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Video Call', 'Voice Call', 'Field Visit'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setConsultType(mode)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                      consultType === mode ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-white text-[#2F3F34] border-[#DCE4D7]'
                    }`}
                  >
                    {mode} {mode === 'Field Visit' ? '(+₹450 travel)' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'equipment' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-lg text-[#132217]">Step 1: Select Machinery &amp; Duration</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {EQUIPMENT_RENTALS.map((eq) => (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => setSelectedEquipId(eq.id)}
                    className={`rounded-xl border text-left overflow-hidden transition-colors flex flex-col ${
                      selectedEquipId === eq.id ? 'border-[#15803D] bg-[#EBF3E8]' : 'border-[#DCE4D7] bg-[#FAFAF7]'
                    }`}
                  >
                    <div className="h-36 w-full bg-[#F2F5F0] border-b border-[#DCE4D7]/60 overflow-hidden">
                      <ProductVisualCard
                        id={eq.id}
                        name={eq.name}
                        category={eq.type}
                        image={eq.image}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="text-[11px] font-medium text-[#5A6B5F]">{eq.type} · {eq.availability}</p>
                      <p className="text-sm font-bold text-[#132217]">{eq.name}</p>
                      <p className="text-xs text-[#47544B] mt-1">{eq.specs}</p>
                      <p className="text-xs font-mono font-bold text-[#15803D] mt-2 tabular-nums">
                        ₹{eq.ratePerDay.toLocaleString('en-IN')}/day · ₹{eq.ratePerHour}/hr
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="max-w-xs text-xs">
                <label className="font-semibold text-[#2F3F34]">Rental Duration (Days)</label>
                <input type="number" min="1" max="30" value={rentalDays} onChange={(e) => setRentalDays(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE4D7] font-mono text-sm" />
              </div>
            </div>
          )}

          {tab === 'farm-service' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-lg text-[#132217]">Step 1: Select On-Farm Service Package</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(farmServicesCatalog).map(([srvName, rate]) => (
                  <button
                    key={srvName}
                    type="button"
                    onClick={() => setFarmServiceType(srvName)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      farmServiceType === srvName ? 'border-[#15803D] bg-[#EBF3E8]' : 'border-[#DCE4D7] bg-[#FAFAF7]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#132217]">{srvName}</p>
                    <p className="text-xs font-mono font-semibold text-[#15803D] mt-1 tabular-nums">
                      ₹{rate.toLocaleString('en-IN')} / unit
                    </p>
                  </button>
                ))}
              </div>
              <div className="max-w-xs text-xs">
                <label className="font-semibold text-[#2F3F34]">Units / Plots / Acres</label>
                <input type="number" min="1" value={farmServiceUnits} onChange={(e) => setFarmServiceUnits(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE4D7] font-mono text-sm" />
              </div>
            </div>
          )}

          {/* Common Step 2: Location, Date & Time Slot */}
          <div className="pt-4 border-t border-[#E8EFE4] space-y-4">
            <h3 className="font-display font-bold text-base text-[#132217]">Step 2: Choose Location, Date &amp; Time Slot</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-semibold text-[#2F3F34] flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#15803D]" /> Village / City / PIN</span>
                  <button type="button" onClick={onOpenLocationPicker} className="text-[11px] font-semibold text-[#15803D] hover:underline">Browse India</button>
                </label>
                <input
                  type="text"
                  value={farmLoc}
                  onChange={(e) => setFarmLoc(e.target.value)}
                  placeholder="Enter Village, City, or PIN"
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE4D7] bg-white text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#2F3F34] flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#15803D]" /> Preferred Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE4D7] font-mono text-sm" />
              </div>
              <div>
                <label className="font-semibold text-[#2F3F34] flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#15803D]" /> Time Slot</label>
                <select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] bg-white text-xs font-semibold">
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Preview Demo Booking Pass
            </button>
          </div>
        </form>

        {/* Preview & Booking History */}
        <div className="lg:col-span-4 space-y-5">
          {latestPreview && (
            <div className="bg-[#F2F5F0] border border-[#15803D]/30 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#15803D]">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-bold">Demo Booking Preview</span>
              </div>
              <p className="text-xs font-mono font-semibold text-[#132217]">Pass ID: {latestPreview.id}</p>
              <div className="text-xs text-[#3D4E42] space-y-1">
                <p><strong>Service:</strong> {latestPreview.title}</p>
                <p><strong>Provider:</strong> {latestPreview.provider}</p>
                <p><strong>Schedule:</strong> {latestPreview.date} · {latestPreview.slot}</p>
                <p><strong>Scale:</strong> {latestPreview.areaOrDuration}</p>
                <p className="font-mono font-bold text-base text-[#132217] pt-1 tabular-nums">
                  Est. ₹{latestPreview.estimatedTotal.toLocaleString('en-IN')}
                </p>
              </div>
              <p className="text-[11px] text-[#5A6B5F]">
                Demo preview only — no real payment or field dispatch was triggered.
              </p>
            </div>
          )}

          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-[#132217]">Recent Booking History (Session)</h2>
            {bookings.length === 0 ? (
              <p className="text-xs text-[#5A6B5F]">No demo bookings created yet in this session.</p>
            ) : (
              <div className="space-y-2.5">
                {bookings.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-[#15803D]">{b.id}</span>
                      <span className="text-[#5A6B5F]">{b.date}</span>
                    </div>
                    <p className="font-semibold text-[#132217]">{b.title}</p>
                    <p className="text-[#47544B]">{b.provider} · ₹{b.estimatedTotal.toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
