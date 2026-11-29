import React, { useState, useMemo } from 'react';
import {
  Check,
  Compass,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  INDIA_STATES_AND_UTS,
  resolvePinPrefixToState,
} from '../data/indiaLocations';

interface IndiaLocationModalProps {
  isOpen: boolean;
  currentLocation: string;
  onSelectLocation: (loc: string) => void;
  onClose: () => void;
}

export const IndiaLocationModal: React.FC<IndiaLocationModalProps> = ({
  isOpen,
  currentLocation,
  onSelectLocation,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [customVillage, setCustomVillage] = useState('');
  const [customDistrict, setCustomDistrict] = useState('');
  const [customState, setCustomState] = useState('Uttar Pradesh');
  const [customPin, setCustomPin] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const flattenedMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const results: Array<{ label: string; state: string; district: string; type: string }> = [];

    for (const st of INDIA_STATES_AND_UTS) {
      if (selectedState !== 'All' && st.state !== selectedState) continue;
      for (const dist of st.districts) {
        for (const place of dist.places) {
          const full = `${place}, ${dist.district}, ${st.state}`;
          if (
            !q ||
            place.toLowerCase().includes(q) ||
            dist.district.toLowerCase().includes(q) ||
            st.state.toLowerCase().includes(q)
          ) {
            results.push({
              label: full,
              state: st.state,
              district: dist.district,
              type: st.type,
            });
          }
        }
      }
    }
    return results.slice(0, 48);
  }, [searchQuery, selectedState]);

  if (!isOpen) return null;

  const handlePinChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 6);
    setCustomPin(digits);
    if (digits.length === 6) {
      const detectedState = resolvePinPrefixToState(digits);
      if (detectedState) {
        setCustomState(detectedState);
      }
    }
  };

  const handleApplyCustomVillage = (e: React.FormEvent) => {
    e.preventDefault();
    const villagePart = customVillage.trim();
    const districtPart = customDistrict.trim();
    if (!villagePart && !customPin) return;

    const parts = [
      villagePart || null,
      districtPart || null,
      customState,
      customPin ? `PIN ${customPin}` : null,
    ].filter(Boolean);

    onSelectLocation(parts.join(', '));
    onClose();
  };

  const handleDetectGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('GPS is unavailable in this browser. Please select your state or enter your PIN code.');
      return;
    }
    setGpsStatus('Requesting device GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let zone = 'Central India';
        if (lat > 28) zone = 'Northern Plains / Himalayan Belt';
        else if (lat < 16) zone = 'Southern Peninsular Belt';
        else if (lng > 85) zone = 'Eastern / North-East Belt';
        else if (lng < 74) zone = 'Western India Belt';

        const gpsLabel = `GPS (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E) · ${zone}`;
        setGpsStatus(`Location captured (${zone}). Click Use GPS or type your Village below.`);
        onSelectLocation(gpsLabel);
      },
      () => {
        setGpsStatus('Location permission denied. Choose any State, City, Village, or PIN code below.');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#DCE4D7] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E8EFE4] bg-[#F7FAF5] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[#132217]">
              Select Any Village, Town, City or District in India
            </h2>
            <p className="text-xs text-[#5A6B5F]">
              Covers all 28 States &amp; 8 Union Territories · Current: <strong className="text-[#15803D]">{currentLocation}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location modal"
            className="p-1.5 rounded-lg hover:bg-[#E5EBE1] text-[#3D4E42]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* GPS + Search Bar */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7]">
              <Search className="w-4 h-4 text-[#5A6B5F]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any state, district, tehsil, city, or village..."
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>
            <select
              aria-label="Filter by Indian State or UT"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#DCE4D7] bg-white text-xs font-semibold text-[#132217]"
            >
              <option value="All">All 36 States &amp; UTs</option>
              {INDIA_STATES_AND_UTS.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.state} ({s.type === 'Union Territory' ? 'UT' : 'State'})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleDetectGps}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EBF3E8] hover:bg-[#DCE9D7] text-[#15803D] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Use GPS</span>
            </button>
          </div>

          {gpsStatus && (
            <p className="text-xs text-[#15803D] bg-[#F2F5F0] px-3 py-2 rounded-lg border border-[#DCE4D7]">
              {gpsStatus}
            </p>
          )}

          {/* Custom Village / Gram Panchayat / PIN Entry */}
          <form
            onSubmit={handleApplyCustomVillage}
            className="p-4 rounded-xl bg-[#FAFAF7] border border-[#DCE4D7] space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#132217]">
              <Compass className="w-4 h-4 text-[#15803D]" />
              <span>Enter Your Exact Village / Gram Panchayat / Town &amp; PIN Code</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <input
                type="text"
                value={customVillage}
                onChange={(e) => setCustomVillage(e.target.value)}
                placeholder="Village / Town / Block"
                className="px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white outline-none focus:border-[#15803D]"
              />
              <input
                type="text"
                value={customDistrict}
                onChange={(e) => setCustomDistrict(e.target.value)}
                placeholder="District (optional)"
                className="px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white outline-none focus:border-[#15803D]"
              />
              <input
                type="text"
                inputMode="numeric"
                value={customPin}
                onChange={(e) => handlePinChange(e.target.value)}
                placeholder="6-Digit PIN Code"
                className="px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white font-mono outline-none focus:border-[#15803D]"
              />
              <select
                value={customState}
                onChange={(e) => setCustomState(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white font-semibold"
              >
                {INDIA_STATES_AND_UTS.map((s) => (
                  <option key={s.state} value={s.state}>{s.state}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#5A6B5F]">
                Entering a 6-digit Indian PIN code automatically selects the matching State.
              </span>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Set My Village / PIN
              </button>
            </div>
          </form>

          {/* Pan-India Directory Grid */}
          <div>
            <p className="text-xs font-semibold text-[#5A6B5F] mb-2">
              Pan-India Cities, Mandis, Tehsils &amp; Villages ({flattenedMatches.length} shown)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
              {flattenedMatches.map((item) => {
                const isSelected = currentLocation === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onSelectLocation(item.label);
                      onClose();
                    }}
                    className={`p-2.5 rounded-xl border text-left flex items-start justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'border-[#15803D] bg-[#EBF3E8]'
                        : 'border-[#E8EFE4] hover:border-[#15803D] hover:bg-[#F7FAF5]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#132217] truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#15803D] shrink-0" />
                        <span className="truncate">{item.label.split(',')[0]}</span>
                      </p>
                      <p className="text-[11px] text-[#5A6B5F] truncate">
                        {item.district} · {item.state}
                      </p>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
