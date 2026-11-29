import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  Search,
  SunMedium,
  TrendingDown,
  TrendingUp,
  Wind,
  AlertTriangle,
  Store,
  CheckCircle2,
} from 'lucide-react';
import { PageId } from '../../types';
import { MANDI_RECORDS, WEATHER_7_DAY } from '../../data/platformData';

export const WeatherPage: React.FC<{
  location: string;
  onOpenLocationPicker: () => void;
  onNavigate: (page: PageId) => void;
}> = ({ location, onOpenLocationPicker, onNavigate }) => {
  const [range, setRange] = useState<'5' | '7'>('7');
  const [selectedCrop, setSelectedCrop] = useState('Wheat');

  const days = range === '5' ? WEATHER_7_DAY.slice(0, 5) : WEATHER_7_DAY;
  const today = WEATHER_7_DAY[0];

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
            Weather &amp; Crop Climate Advisory
          </h1>
          <p className="text-xs text-[#5A6B5F] mt-1">
            Frontend Demo Weather Forecast · Sample regional telemetry for spray &amp; irrigation planning
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenLocationPicker}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white hover:border-[#15803D] text-xs font-semibold text-[#132217] cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
            <span className="max-w-[210px] truncate">{location}</span>
            <span className="text-[#15803D]">Change</span>
          </button>
          <div className="flex p-1 rounded-lg bg-[#F2F5F0] border border-[#DCE4D7]">
            <button
              type="button"
              onClick={() => setRange('5')}
              className={`px-3 py-1 text-xs font-semibold rounded-md ${range === '5' ? 'bg-white text-[#132217] shadow-xs' : 'text-[#5A6B5F]'}`}
            >
              5-Day
            </button>
            <button
              type="button"
              onClick={() => setRange('7')}
              className={`px-3 py-1 text-xs font-semibold rounded-md ${range === '7' ? 'bg-white text-[#132217] shadow-xs' : 'text-[#5A6B5F]'}`}
            >
              7-Day
            </button>
          </div>
        </div>
      </div>

      {/* Current Overview + Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="lg:col-span-7 bg-white border border-[#DCE4D7] rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {location} · Sample Reading
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="font-display font-bold text-5xl text-[#132217] tabular-nums">
                  {today.tempMax}°C
                </span>
                <span className="text-sm text-[#5A6B5F] tabular-nums">
                  Low {today.tempMin}°C · {today.condition}
                </span>
              </div>
            </div>
            <CloudSun className="w-12 h-12 text-[#B45309]" />
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-[#E8EFE4] text-xs">
            <div>
              <span className="text-[#5A6B5F] flex items-center gap-1"><CloudRain className="w-3.5 h-3.5" /> Rain Chance</span>
              <p className="font-mono font-semibold text-base text-[#132217] mt-1 tabular-nums">{today.rainProbPct}%</p>
            </div>
            <div>
              <span className="text-[#5A6B5F] flex items-center gap-1"><Droplets className="w-3.5 h-3.5" /> Humidity</span>
              <p className="font-mono font-semibold text-base text-[#132217] mt-1 tabular-nums">{today.humidityPct}%</p>
            </div>
            <div>
              <span className="text-[#5A6B5F] flex items-center gap-1"><Wind className="w-3.5 h-3.5" /> Wind Speed</span>
              <p className="font-mono font-semibold text-base text-[#132217] mt-1 tabular-nums">{today.windKmph} km/h</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#132217]">Crop-Specific Advisory</h2>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-[#DCE4D7] bg-white text-xs font-semibold"
            >
              <option>Wheat</option>
              <option>Paddy</option>
              <option>Cotton</option>
              <option>Vegetables</option>
            </select>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
            <div className="text-xs text-[#47544B]">
              <p className="font-semibold text-[#132217]">Mid-Week Rain Window (Day 4–5)</p>
              <p className="mt-0.5">
                Complete foliar spraying for {selectedCrop} within the next 48 hours while wind remains below 12 km/h.
              </p>
            </div>
          </div>
          <p className="text-xs text-[#47544B] leading-relaxed">
            {today.advisory}
          </p>
        </div>
      </div>

      {/* Forecast Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {days.map((d) => (
          <div key={d.day} className="bg-white border border-[#DCE4D7] rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#132217]">{d.day}</span>
                <span className="text-[#5A6B5F]">{d.dateLabel}</span>
              </div>
              <div className="my-3 flex items-center gap-2">
                {d.rainProbPct > 50 ? (
                  <CloudRain className="w-6 h-6 text-sky-600" />
                ) : d.condition === 'Sunny' || d.condition === 'Clear' ? (
                  <SunMedium className="w-6 h-6 text-[#D97706]" />
                ) : (
                  <CloudSun className="w-6 h-6 text-[#15803D]" />
                )}
                <span className="text-xs font-medium text-[#3D4E42]">{d.condition}</span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#EEF3EB] space-y-1 text-xs">
              <div className="flex justify-between font-mono tabular-nums">
                <span className="font-bold text-[#132217]">{d.tempMax}°</span>
                <span className="text-[#5A6B5F]">{d.tempMin}°</span>
              </div>
              <p className="text-[11px] text-sky-700 font-medium tabular-nums">Rain {d.rainProbPct}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MandiPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [cropFilter, setCropFilter] = useState('All');
  const [sellCrop, setSellCrop] = useState('Wheat');
  const [sellQty, setSellQty] = useState('40');
  const [sellPrice, setSellPrice] = useState('2650');
  const [sellSubmitted, setSellSubmitted] = useState(false);

  const states = ['All', ...Array.from(new Set(MANDI_RECORDS.map((m) => m.state)))];
  const crops = ['All', ...Array.from(new Set(MANDI_RECORDS.map((m) => m.crop)))];

  const filtered = useMemo(() => {
    return MANDI_RECORDS.filter((m) => {
      const matchState = stateFilter === 'All' || m.state === stateFilter;
      const matchCrop = cropFilter === 'All' || m.crop === cropFilter;
      const q = searchTerm.toLowerCase().trim();
      const matchSearch =
        !q ||
        m.crop.toLowerCase().includes(q) ||
        m.mandiName.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q);
      return matchState && matchCrop && matchSearch;
    });
  }, [searchTerm, stateFilter, cropFilter]);

  const bestMandi = useMemo(() => {
    return [...filtered].sort((a, b) => b.modalPrice - a.modalPrice)[0];
  }, [filtered]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Mandi Prices &amp; Direct Produce Selling
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Frontend Demo Mandi Feed · Sample APMC rates for price comparison &amp; selling workflow preview
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#DCE4D7] rounded-2xl p-4 mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7]">
          <Search className="w-4 h-4 text-[#5A6B5F]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by crop, mandi yard, or district..."
            className="w-full text-sm bg-transparent outline-none"
          />
        </div>
        <select
          aria-label="Filter by State"
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#DCE4D7] bg-white text-sm"
        >
          {states.map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All States' : s}</option>
          ))}
        </select>
        <select
          aria-label="Filter by Crop"
          value={cropFilter}
          onChange={(e) => setCropFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#DCE4D7] bg-white text-sm"
        >
          {crops.map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All Crops' : c}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table + Price Trend */}
        <div className="lg:col-span-8 space-y-6">
          {bestMandi && (
            <div className="bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#15803D]">Best Sample Mandi Suggestion</p>
                <p className="text-base font-bold text-[#132217]">
                  {bestMandi.mandiName} ({bestMandi.state}) — {bestMandi.crop}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-xl text-[#132217] tabular-nums">
                  ₹{bestMandi.modalPrice.toLocaleString('en-IN')}/{bestMandi.unit}
                </p>
                <p className="text-xs text-[#5A6B5F]">{bestMandi.distanceKm} km · {bestMandi.demandLevel} Demand</p>
              </div>
            </div>
          )}

          <div className="bg-white border border-[#DCE4D7] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFAF7] border-b border-[#DCE4D7] text-xs font-semibold text-[#47544B]">
                    <th className="py-3 px-4">Crop &amp; Variety</th>
                    <th className="py-3 px-4">Mandi Yard</th>
                    <th className="py-3 px-4 text-right">Min–Max (₹)</th>
                    <th className="py-3 px-4 text-right">Modal (₹/q)</th>
                    <th className="py-3 px-4 text-right">Trend</th>
                    <th className="py-3 px-4">Demand</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3EB] text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 px-4 text-center space-y-2">
                        <p className="text-sm font-semibold text-[#132217]">No matching mandi records found</p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            setStateFilter('All');
                            setCropFilter('All');
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                        >
                          Reset Mandi Filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => (
                      <tr key={row.id} className="hover:bg-[#F7FAF5] transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#132217]">{row.crop}</p>
                          <p className="text-xs text-[#5A6B5F]">{row.variety}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#132217]">{row.mandiName}</p>
                          <p className="text-xs text-[#5A6B5F]">{row.state} · {row.distanceKm} km</p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-[#47544B] tabular-nums">
                          ₹{row.minPrice.toLocaleString('en-IN')} – ₹{row.maxPrice.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#132217] tabular-nums">
                          ₹{row.modalPrice.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                          <span className={`inline-flex items-center gap-0.5 font-semibold ${row.changePct >= 0 ? 'text-[#15803D]' : 'text-red-700'}`}>
                            {row.changePct >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                            {row.changePct >= 0 ? '+' : ''}{row.changePct}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-[#3D4E42]">{row.demandLevel}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6-Month Sample Price Trend SVG */}
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display font-bold text-base text-[#132217]">
                  6-Month Modal Price Trend (Sample Wheat Benchmark ₹/Quintal)
                </h2>
                <p className="text-xs text-[#5A6B5F]">June to November seasonal movement</p>
              </div>
              <span className="text-xs font-mono text-[#15803D] font-semibold">₹2,310 → ₹2,640</span>
            </div>
            <svg viewBox="0 0 600 130" className="w-full h-32">
              <line x1="30" y1="100" x2="580" y2="100" stroke="#E5EBE1" strokeWidth="1" />
              <line x1="30" y1="55" x2="580" y2="55" stroke="#E5EBE1" strokeDasharray="4 4" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#15803D"
                strokeWidth="3"
                points="40,92 145,84 250,74 355,66 460,48 565,30"
              />
              {[
                { x: 40, y: 92, label: 'Jun', val: '2310' },
                { x: 145, y: 84, label: 'Jul', val: '2360' },
                { x: 250, y: 74, label: 'Aug', val: '2420' },
                { x: 355, y: 66, label: 'Sep', val: '2480' },
                { x: 460, y: 48, label: 'Oct', val: '2560' },
                { x: 565, y: 30, label: 'Nov', val: '2640' },
              ].map((pt) => (
                <g key={pt.label}>
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#15803D" />
                  <text x={pt.x} y={pt.y - 10} textAnchor="middle" fontSize="10" fill="#132217" fontFamily="monospace">
                    ₹{pt.val}
                  </text>
                  <text x={pt.x} y="120" textAnchor="middle" fontSize="11" fill="#5A6B5F">
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Sell Agricultural Produce Form */}
        <div className="lg:col-span-4 bg-white border border-[#DCE4D7] rounded-2xl p-5 h-fit">
          <div className="flex items-center gap-2 mb-3">
            <Store className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">Sell Harvest Directly</h2>
          </div>
          <p className="text-xs text-[#5A6B5F] mb-4">
            List your graded produce lot for FPO and bulk buyer quotes (Demo Listing).
          </p>

          {sellSubmitted ? (
            <div className="p-4 rounded-xl bg-[#F2F5F0] border border-[#DCE4D7] space-y-2 text-center">
              <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto" />
              <p className="text-sm font-bold text-[#132217]">Demo Harvest Lot Listed</p>
              <p className="text-xs text-[#47544B]">
                {sellQty} Quintals of {sellCrop} listed at expected ₹{sellPrice}/q.
              </p>
              <button
                type="button"
                onClick={() => setSellSubmitted(false)}
                className="text-xs font-semibold text-[#15803D] hover:underline"
              >
                List Another Lot
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(sellQty) > 0 && Number(sellPrice) > 0) {
                  setSellSubmitted(true);
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-[#3D4E42] mb-1">Crop Commodity</label>
                <select
                  value={sellCrop}
                  onChange={(e) => setSellCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm bg-white"
                >
                  <option>Wheat</option>
                  <option>Paddy (Basmati)</option>
                  <option>Soybean</option>
                  <option>Onion</option>
                  <option>Cotton</option>
                  <option>Turmeric</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#3D4E42] mb-1">Quantity (Quintals)</label>
                  <input
                    type="number"
                    min="1"
                    value={sellQty}
                    onChange={(e) => setSellQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3D4E42] mb-1">Expected ₹/q</label>
                  <input
                    type="number"
                    min="500"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm font-mono"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Publish Demo Harvest Lot
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
