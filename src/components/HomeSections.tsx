import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  Camera,
  ChevronDown,
  CloudRain,
  CloudSun,
  FlaskConical,
  Headset,
  Heart,
  Leaf,
  Milk,
  Plane,
  Satellite,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Star,
  Tractor,
  Users,
  Wallet,
  Wheat,
} from 'lucide-react';
import { BookingTab, MarketplaceProduct, PageId } from '../types';
import {
  AGRI_NEWS,
  EXPERTS_LIST,
  FAQ_ITEMS,
  FARMER_STORIES,
  GENERATED_IMAGES,
  GOVT_SCHEMES,
  INITIAL_COMMUNITY_POSTS,
  MANDI_RECORDS,
  MARKETPLACE_PRODUCTS,
} from '../data/platformData';
import {
  getCropSpecificAdvisory,
  getRegionalMandiRecords,
  getRegionalWeather7Day,
  getSoilQuickPicks,
  getStateAgroProfile,
  SoilCategory,
} from '../data/regionalAgronomy';
import { IconRenderer } from './IconRenderer';
import { ProductVisualCard } from './ProductVisualFallback';

interface HomeSectionsProps {
  location: string;
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
  wishlist: MarketplaceProduct[];
  onToggleWishlist: (product: MarketplaceProduct) => void;
  onOpenVoiceAi?: (initialTopic?: string) => void;
}

export const HomeSections: React.FC<HomeSectionsProps> = ({
  location,
  onNavigate,
  onAddToCart,
  wishlist,
  onToggleWishlist,
  onOpenVoiceAi,
}) => {
  const { parsed, profile } = useMemo(() => getStateAgroProfile(location), [location]);
  const regionalWeather = useMemo(() => getRegionalWeather7Day(location), [location]);
  const regionalMandis = useMemo(() => getRegionalMandiRecords(location, MANDI_RECORDS), [location]);

  // Interactive inline homepage states synced when user changes place
  const [quickCropRec, setQuickCropRec] = useState<SoilCategory>(profile.soilType);
  const [quickWeatherCrop, setQuickWeatherCrop] = useState<string>(profile.defaultCrop);
  const [quickAcres, setQuickAcres] = useState(4);
  const [quickExpenseAcres, setQuickExpenseAcres] = useState(5);
  const [quickYieldQ, setQuickYieldQ] = useState(20);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mandiFilter, setMandiFilter] = useState('All');
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setQuickCropRec(profile.soilType);
    setQuickWeatherCrop(profile.defaultCrop);
  }, [profile.soilType, profile.defaultCrop, location]);

  const homeCropAdvisory = useMemo(
    () => getCropSpecificAdvisory(quickWeatherCrop, location, regionalWeather),
    [quickWeatherCrop, location, regionalWeather]
  );

  const soilPickData = useMemo(
    () => getSoilQuickPicks(quickCropRec, location),
    [quickCropRec, location]
  );

  const filteredMandis = useMemo(() => {
    const list =
      mandiFilter === 'All'
        ? regionalMandis
        : regionalMandis.filter((m) => m.crop.toLowerCase().includes(mandiFilter.toLowerCase()));
    return list.slice(0, 5);
  }, [mandiFilter, regionalMandis]);

  const estRevenue = quickExpenseAcres * quickYieldQ * (regionalMandis[0]?.modalPrice || 2600);
  const estCost = quickExpenseAcres * 12500;
  const estProfit = estRevenue - estCost;

  return (
    <div>
      {/* SECTION 6: AI Farming Assistant Banner */}
      <section className="bg-[#132217] text-white py-12">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold text-[#BBF7D0]">Section 06 · Live AI Agronomy</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              AI Farming &amp; Voice Assistant — Powered by Gemini
            </h2>
            <p className="text-sm text-[#D7E6DC] max-w-2xl leading-relaxed">
              Ask about fertilizer timing, pest thresholds, weed control, or irrigation schedules across all 23 Indian languages — with spoken audio playback.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            {onOpenVoiceAi && (
              <button
                type="button"
                onClick={() => onOpenVoiceAi()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#132217] hover:bg-[#F2F5F0] font-semibold text-sm transition-colors cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-[#15803D]" />
                <span>Speak &amp; Get Detailed Answer</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('ai-assistant')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#16A34A] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AI Farming Assistant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 7: Crop Disease Detection Section */}
      <section className="bg-white py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            {!failedImgs['aiDisease'] ? (
              <img
                src={GENERATED_IMAGES.aiDisease}
                alt="Agronomist inspecting crop leaves with digital scanner"
                referrerPolicy="no-referrer"
                onError={() => setFailedImgs((p) => ({ ...p, aiDisease: true }))}
                className="w-full h-72 object-cover rounded-2xl border border-[#DCE4D7]"
              />
            ) : (
              <div className="w-full h-72 rounded-2xl border border-[#DCE4D7] bg-[#F2F5F0] flex flex-col items-center justify-center text-center p-6">
                <Leaf className="w-10 h-10 text-[#15803D] mb-2" />
                <p className="text-sm font-semibold text-[#132217]">AI Leaf &amp; Pest Vision Scanner</p>
              </div>
            )}
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-[#15803D]">Instant Leaf &amp; Pest Vision Scan</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
              Detect Crop Diseases Before They Spread Across Your Field
            </h2>
            <p className="text-sm text-[#47544B] leading-relaxed">
              Upload a photo of leaf rust, early blight, powdery mildew, or insect damage. Our Gemini Vision scanner identifies probable causes and returns organic plus targeted chemical control steps.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[#E2EAE0]">
                <p className="font-bold text-[#132217]">1. Snap Leaf Photo</p>
                <p className="text-[#5A6B5F] mt-0.5">Clear daylight close-up</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[#E2EAE0]">
                <p className="font-bold text-[#132217]">2. AI Pathology Scan</p>
                <p className="text-[#5A6B5F] mt-0.5">Severity &amp; symptom match</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[#E2EAE0]">
                <p className="font-bold text-[#132217]">3. Cure &amp; Prevent</p>
                <p className="text-[#5A6B5F] mt-0.5">Organic + spray guidance</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('disease-detection')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Scan Crop Leaf Now</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 8: Weather Forecast Dashboard */}
      <section className="bg-[#F2F5F0] py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#15803D]">
                Demo Regional Climate Telemetry · {location}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
                Weather Forecast &amp; Spray Advisory
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('weather')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline"
            >
              <span>Open Full 7-Day Weather Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {regionalWeather.map((d) => (
              <div key={d.day} className="bg-white border border-[#DCE4D7] rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#132217]">{d.day}</span>
                  <span className="text-[#5A6B5F]">{d.dateLabel}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#3D4E42]">
                  {d.rainProbPct > 50 ? (
                    <CloudRain className="w-4 h-4 text-sky-600" />
                  ) : (
                    <CloudSun className="w-4 h-4 text-[#15803D]" />
                  )}
                  <span className="truncate">{d.condition}</span>
                </div>
                <div className="flex justify-between text-xs font-mono pt-1 border-t border-[#EEF3EB] tabular-nums">
                  <span className="font-bold text-[#132217]">{d.tempMax}°C</span>
                  <span className="text-sky-700">{d.rainProbPct}% rain</span>
                </div>
              </div>
            ))}
          </div>

          {/* Live Regional Crop Advisory Snapshot */}
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 flex-1 min-w-[240px]">
              <p className="text-xs font-bold text-[#15803D]">
                Crop Advisory for {parsed.place} ({homeCropAdvisory.riskLevel} · {homeCropAdvisory.crop})
              </p>
              <p className="text-xs text-[#3D4E42] leading-relaxed">
                {homeCropAdvisory.riskHeadline} {homeCropAdvisory.sprayWindowAlert}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Quick crop advisory selector"
                value={homeCropAdvisory.crop}
                onChange={(e) => setQuickWeatherCrop(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] bg-[#FAFAF7] text-xs font-semibold text-[#132217]"
              >
                {profile.primaryCrops.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                {!profile.primaryCrops.includes('Wheat') && <option value="Wheat">Wheat</option>}
                {!profile.primaryCrops.includes('Paddy (Rice)') && <option value="Paddy (Rice)">Paddy (Rice)</option>}
                {!profile.primaryCrops.includes('Cotton') && <option value="Cotton">Cotton</option>}
              </select>
              <button
                type="button"
                onClick={() => onNavigate('weather')}
                className="px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
              >
                Full Crop Plan
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: Live Mandi Price Section */}
      <section className="bg-white py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#B45309]">
                Demo Mandi Feed · Near {parsed.place}, {parsed.state}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
                Mandi Prices &amp; Best Market Suggestions
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Wheat', 'Onion', 'Paddy', 'Soybean'].map((crop) => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setMandiFilter(crop)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    mandiFilter === crop ? 'bg-[#15803D] text-white' : 'bg-[#F2F5F0] text-[#3D4E42]'
                  }`}
                >
                  {crop}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('mandi')}
                className="ml-2 text-xs font-semibold text-[#15803D] hover:underline whitespace-nowrap"
              >
                Full Dashboard →
              </button>
            </div>
          </div>

          <div className="border border-[#DCE4D7] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAFAF7] border-b border-[#DCE4D7] text-xs font-semibold text-[#47544B]">
                    <th className="py-3 px-4">Crop</th>
                    <th className="py-3 px-4">Mandi &amp; State</th>
                    <th className="py-3 px-4 text-right">Min–Max (₹)</th>
                    <th className="py-3 px-4 text-right">Modal Rate</th>
                    <th className="py-3 px-4 text-right">Sample Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3EB]">
                  {filteredMandis.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F7FAF5]">
                      <td className="py-3 px-4 font-semibold text-[#132217]">
                        {m.crop} <span className="font-normal text-xs text-[#5A6B5F]">· {m.variety}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#3D4E42]">{m.mandiName}, {m.state}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                        ₹{m.minPrice.toLocaleString('en-IN')} – ₹{m.maxPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#132217] tabular-nums">
                        ₹{m.modalPrice.toLocaleString('en-IN')}/{m.unit}
                      </td>
                      <td className={`py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums ${m.changePct >= 0 ? 'text-[#15803D]' : 'text-red-700'}`}>
                        {m.changePct >= 0 ? '+' : ''}{m.changePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: Agricultural Marketplace (Horizontal Carousel) */}
      <section className="bg-[#FAFAF7] py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#15803D]">Verified Agri-Inputs &amp; Machinery</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
                Agricultural Marketplace
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
            >
              <span>Shop All 10 Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {MARKETPLACE_PRODUCTS.map((product) => {
              const saved = wishlist.some((w) => w.id === product.id);
              return (
                <div
                  key={product.id}
                  className="min-w-[260px] max-w-[260px] bg-white border border-[#DCE4D7] rounded-2xl overflow-hidden flex flex-col justify-between shrink-0 hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="relative h-40 bg-[#F2F5F0] flex items-center justify-center overflow-hidden">
                      <ProductVisualCard
                        id={product.id}
                        name={product.name}
                        category={product.category}
                        image={product.image}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Toggle Wishlist"
                        onClick={() => onToggleWishlist(product)}
                        className={`absolute top-2 right-2 p-1.5 rounded-lg bg-white/95 border border-[#DCE4D7] ${
                          saved ? 'text-red-600' : 'text-[#5A6B5F]'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <div className="p-3.5 space-y-1">
                      <p className="text-[11px] text-[#5A6B5F]">{product.category}</p>
                      <h3 className="text-xs font-bold text-[#132217] line-clamp-2">{product.name}</h3>
                      <p className="text-[11px] text-[#5A6B5F] flex items-center gap-1">
                        <Star className="w-3 h-3 text-[#D97706] fill-current" />
                        <span className="tabular-nums">{product.rating}</span> · {product.seller}
                      </p>
                    </div>
                  </div>
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#F0F4ED] flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-[#132217] tabular-nums">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                    >
                      <ShoppingCart className="w-3 h-3" /> Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 11: Popular Seeds and Fertilizers */}
      <section className="bg-white py-12 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="font-display font-bold text-2xl text-[#132217]">
              Popular Seeds &amp; Fertilizers
            </h2>
            <button type="button" onClick={() => onNavigate('marketplace')} className="text-xs font-semibold text-[#15803D] hover:underline">
              Compare All Inputs →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MARKETPLACE_PRODUCTS.slice(0, 3).map((item) => (
              <div key={item.id} className="p-4 rounded-2xl border border-[#DCE4D7] bg-[#FAFAF7] flex items-center justify-between gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#DCE4D7] bg-white shrink-0">
                  <ProductVisualCard
                    id={item.id}
                    name={item.name}
                    category={item.category}
                    image={item.image}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-[#15803D]">{item.category} · {item.unit}</p>
                  <h3 className="text-sm font-bold text-[#132217] line-clamp-1">{item.name}</h3>
                  <p className="text-xs text-[#5A6B5F] line-clamp-1">{item.shortSpec}</p>
                  <p className="font-mono font-bold text-sm text-[#132217] pt-0.5 tabular-nums">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAddToCart(item)}
                  className="px-3 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12, 13, 14: Crop Recommendation, Soil/Fertilizer Calculator, Crop Calendar */}
      <section className="bg-[#F2F5F0] py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 12. Crop Recommendation */}
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <Wheat className="w-6 h-6 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">12. Crop Recommendation</h2>
              <select
                value={quickCropRec}
                onChange={(e) => setQuickCropRec(e.target.value as SoilCategory)}
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-xs font-semibold bg-[#FAFAF7]"
              >
                <option value="Black Cotton">Black Cotton</option>
                <option value="Alluvial">Alluvial</option>
                <option value="Red Loamy">Red Loamy</option>
                <option value="Sandy">Sandy</option>
              </select>
              <p className="text-xs text-[#47544B] leading-relaxed">
                {soilPickData.headline} Top picks: <strong>{soilPickData.crops.map((c) => c.crop).join(', ')}</strong>.
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('crop-soil')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
              Open Full Recommender →
            </button>
          </div>

          {/* 13. Soil Health & Fertilizer Calculator */}
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <FlaskConical className="w-6 h-6 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">13. Soil &amp; NPK Calculator</h2>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#47544B]">Wheat Area (Acres):</span>
                <input
                  type="number"
                  min="1"
                  value={quickAcres}
                  onChange={(e) => setQuickAcres(Math.max(1, Number(e.target.value) || 1))}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] font-mono font-bold"
                />
              </div>
              <p className="text-xs font-mono text-[#132217] bg-[#FAFAF7] p-3 rounded-xl border border-[#E8EFE4] tabular-nums">
                Est. Urea: {(quickAcres * 84)} kg · DAP: {(quickAcres * 54)} kg · MOP: {(quickAcres * 27)} kg
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('crop-soil')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
              Analyze Full Soil Report →
            </button>
          </div>

          {/* 14. Crop Management Calendar */}
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <Calendar className="w-6 h-6 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">14. Crop Calendar</h2>
              <ul className="text-xs text-[#47544B] space-y-1.5">
                <li><strong>Day 21:</strong> CRI Critical Irrigation + Urea split</li>
                <li><strong>Day 45:</strong> Tillering Micronutrient / Nano Urea</li>
                <li><strong>Day 95:</strong> Milking Stage moisture check</li>
              </ul>
            </div>
            <button type="button" onClick={() => onNavigate('crop-soil')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
              View Week-by-Week Calendar →
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 15 & 16: Government Schemes & Crop Insurance / Financial Services */}
      <section className="bg-white py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#15803D]">Direct Benefit &amp; Welfare Portals</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
                Government Schemes &amp; Crop Insurance
              </h2>
            </div>
            <button type="button" onClick={() => onNavigate('schemes')} className="text-xs font-semibold text-[#15803D] hover:underline">
              Explore All Schemes →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {GOVT_SCHEMES.slice(0, 6).map((s) => (
              <div key={s.id} className="p-5 rounded-2xl border border-[#DCE4D7] bg-[#FAFAF7] flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-9 h-9 rounded-lg bg-white border border-[#DCE4D7] text-[#15803D] flex items-center justify-center">
                      <IconRenderer name={s.icon} className="w-4.5 h-4.5" />
                    </span>
                    <span className="text-xs font-semibold text-[#5A6B5F]">{s.category}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#132217]">{s.shortName}</h3>
                  <p className="text-xs text-[#47544B] mt-1 leading-relaxed">{s.benefitSummary}</p>
                </div>
                <button type="button" onClick={() => onNavigate('schemes')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
                  Eligibility &amp; Official Portal →
                </button>
              </div>
            ))}
          </div>

          {/* 16. Crop Insurance & Financial Services Strip */}
          <div className="p-6 rounded-2xl bg-[#F2F5F0] border border-[#DCE4D7] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-[#15803D] shrink-0" />
              <div>
                <h3 className="font-display font-bold text-lg text-[#132217]">
                  PMFBY Crop Insurance &amp; KCC Loan EMI Tools
                </h3>
                <p className="text-xs text-[#47544B]">
                  Estimate 1.5% Rabi / 2% Kharif farmer insurance share and tractor loan EMIs in seconds.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
            >
              Open Financial Calculators
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 17 & 18: Drone & Equipment Booking + Agriculture Expert Consultation */}
      <section className="bg-[#FAFAF7] py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-10">
          {/* 17. Drone & Equipment Booking */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white border border-[#DCE4D7] rounded-2xl p-6">
            <div className="lg:col-span-5">
              {!failedImgs['droneService'] ? (
                <img
                  src={GENERATED_IMAGES.droneService}
                  alt="Precision agricultural spray drone over paddy fields"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImgs((p) => ({ ...p, droneService: true }))}
                  className="w-full h-56 object-cover rounded-xl border border-[#DCE4D7]"
                />
              ) : (
                <div className="w-full h-56 rounded-xl border border-[#DCE4D7] bg-[#F2F5F0] flex flex-col items-center justify-center text-center p-4">
                  <Plane className="w-9 h-9 text-[#15803D] mb-2" />
                  <p className="text-xs font-semibold text-[#132217]">Precision Drone Spraying</p>
                </div>
              )}
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold text-[#15803D]">IRCTC &amp; MakeMyTrip Inspired Booking</p>
              <h2 className="font-display font-bold text-2xl text-[#132217]">
                Book Spray Drones, Tractors &amp; Farm Services in 2 Steps
              </h2>
              <p className="text-sm text-[#47544B] leading-relaxed">
                Pick farm location, enter acreage or rental days, compare verified operator prices, select morning/evening time slots, and preview your booking pass.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={() => onNavigate('bookings', 'drone')} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-semibold">
                  <Plane className="w-4 h-4" /> Book Drone Spray
                </button>
                <button type="button" onClick={() => onNavigate('bookings', 'equipment')} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7] text-[#132217] text-xs font-semibold">
                  <Tractor className="w-4 h-4 text-[#15803D]" /> Rent Tractor / Harvester
                </button>
              </div>
            </div>
          </div>

          {/* 18. Expert Consultation */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#132217]">
                  Agriculture Expert Consultation
                </h2>
                <p className="text-xs text-[#5A6B5F]">Verified plant pathologists, soil scientists, and dairy vets</p>
              </div>
              <button type="button" onClick={() => onNavigate('bookings', 'expert')} className="text-xs font-semibold text-[#15803D] hover:underline">
                View All Slots →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {EXPERTS_LIST.map((exp) => (
                <div key={exp.id} className="bg-white border border-[#DCE4D7] rounded-2xl p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[11px] text-[#5A6B5F]">{exp.location} · {exp.experienceYears} yrs</p>
                    <h3 className="font-display font-bold text-sm text-[#132217] mt-0.5">{exp.name}</h3>
                    <p className="text-xs text-[#15803D] font-medium">{exp.title}</p>
                  </div>
                  <div className="pt-2 border-t border-[#EEF3EB] flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#132217] tabular-nums">₹{exp.feeInr}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('bookings', 'expert')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EBF3E8] text-[#15803D] text-xs font-semibold"
                    >
                      <Headset className="w-3.5 h-3.5" /> Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 19, 20, 21: Farmer Community, Satellite & Smart Farming, Dairy & Livestock */}
      <section className="bg-white py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 19. Farmer Community */}
          <div className="p-6 rounded-2xl border border-[#DCE4D7] bg-[#FAFAF7] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <Users className="w-6 h-6 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">19. Farmer Community</h2>
              <div className="space-y-2">
                {INITIAL_COMMUNITY_POSTS.slice(0, 2).map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-white border border-[#E8EFE4] text-xs">
                    <p className="font-semibold text-[#132217] line-clamp-1">{p.title}</p>
                    <p className="text-[#5A6B5F] mt-0.5">{p.author} · {p.repliesCount} replies</p>
                  </div>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => onNavigate('community')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
              Join Discussion Forum →
            </button>
          </div>

          {/* 20. Satellite & Smart Farming */}
          <div className="p-6 rounded-2xl border border-[#DCE4D7] bg-[#FAFAF7] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <Satellite className="w-6 h-6 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">20. Satellite &amp; IoT Smart Farm</h2>
              <p className="text-xs text-[#47544B] leading-relaxed">
                Inspect plot-level NDVI canopy vigor, root-zone IoT soil moisture sensors, and automated drip schedules for <strong>{parsed.place}</strong>.
              </p>
              <div className="p-3 rounded-xl bg-white border border-[#E8EFE4] text-xs font-mono flex justify-between tabular-nums">
                <span>NDVI Avg: <strong className="text-[#15803D]">{profile.ndviBase}</strong></span>
                <span>Moisture: <strong className="text-sky-700">{profile.moistureBase}%</strong></span>
              </div>
            </div>
            <button type="button" onClick={() => onNavigate('tech')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
              Open NDVI Field Map →
            </button>
          </div>

          {/* 21. Dairy & Livestock */}
          <div className="p-6 rounded-2xl border border-[#DCE4D7] bg-[#FAFAF7] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <Milk className="w-6 h-6 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">21. Dairy &amp; Livestock</h2>
              {!failedImgs['dairyFarm'] ? (
                <img
                  src={GENERATED_IMAGES.dairyFarm}
                  alt="Modern dairy farm cattle"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImgs((p) => ({ ...p, dairyFarm: true }))}
                  className="w-full h-28 object-cover rounded-xl border border-[#DCE4D7]"
                />
              ) : (
                <div className="w-full h-28 rounded-xl border border-[#DCE4D7] bg-white flex items-center justify-center">
                  <Milk className="w-7 h-7 text-[#15803D]" />
                </div>
              )}
              <p className="text-xs text-[#47544B]">
                Manage Gir &amp; Murrah milk logs, green fodder rations, vaccination reminders, and vet booking.
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('dairy')} className="text-xs font-semibold text-[#15803D] hover:underline text-left">
              Open Dairy Manager →
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 22: Farming Expense & Profit Calculator */}
      <section className="bg-[#F2F5F0] py-12 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 bg-white border border-[#DCE4D7] rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2">
            <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
              <Wallet className="w-4 h-4" /> Quick Profit Estimator
            </p>
            <h2 className="font-display font-bold text-2xl text-[#132217]">
              Farming Expense &amp; Profit Calculator
            </h2>
            <p className="text-xs text-[#47544B]">
              Adjust cultivated acres and expected yield to preview seasonal gross revenue and net profit.
            </p>
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-semibold text-[#3D4E42]">Acres</label>
              <input type="number" min="1" value={quickExpenseAcres} onChange={(e) => setQuickExpenseAcres(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-semibold text-[#3D4E42]">Yield (q/Acre)</label>
              <input type="number" min="1" value={quickYieldQ} onChange={(e) => setQuickYieldQ(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
          </div>
          <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-2">
            <div className="lg:text-right">
              <p className="text-xs text-[#5A6B5F]">Est. Net Profit (₹{(regionalMandis[0]?.modalPrice || 2600).toLocaleString('en-IN')}/q)</p>
              <p className="font-mono font-bold text-2xl text-[#15803D] tabular-nums">
                ₹{estProfit.toLocaleString('en-IN')}
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('finance')} className="text-xs font-semibold text-[#15803D] hover:underline">
              Full Finance &amp; EMI Suite →
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 23 & 24: Latest Agriculture News & Farmer Success Stories */}
      <section className="bg-white py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-12">
          <div>
            <h2 className="font-display font-bold text-2xl text-[#132217] mb-5">
              Latest Agriculture News &amp; Updates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {AGRI_NEWS.map((item) => (
                <article key={item.id} className="p-5 rounded-2xl border border-[#DCE4D7] bg-[#FAFAF7] space-y-2">
                  <p className="text-[11px] font-medium text-[#15803D]">
                    {item.category} · {item.date}
                  </p>
                  <h3 className="font-display font-bold text-base text-[#132217] leading-snug">{item.title}</h3>
                  <p className="text-xs text-[#47544B] leading-relaxed">{item.summary}</p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-bold text-2xl text-[#132217] mb-5">
              Farmer Reviews &amp; Field Outcomes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FARMER_STORIES.map((st) => (
                <div key={st.id} className="p-5 rounded-2xl border border-[#DCE4D7] bg-white space-y-3">
                  <p className="text-xs font-mono font-bold text-[#15803D]">{st.metric}</p>
                  <p className="text-sm text-[#2F3F34] leading-relaxed">"{st.quote}"</p>
                  <div className="pt-2 border-t border-[#EEF3EB] text-xs">
                    <p className="font-bold text-[#132217]">{st.name}</p>
                    <p className="text-[#5A6B5F]">{st.role} · {st.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 25: Download Our Mobile App */}
      <section className="bg-[#132217] text-white py-12">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold text-[#BBF7D0]">KrishiConnect Companion Experience</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Carry Mandi Rates, Leaf Scanner &amp; Drone Bookings in Your Pocket
            </h2>
            <p className="text-sm text-[#D7E6DC]">
              Optimized for Android &amp; iPhone browsers with offline-friendly crop calendars and voice queries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboards')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#132217] font-semibold text-xs hover:bg-[#F2F5F0]"
            >
              <Smartphone className="w-4 h-4 text-[#15803D]" />
              <span>Preview Mobile Farmer Workspace</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 26: Frequently Asked Questions */}
      <section className="bg-[#FAFAF7] py-14 border-b border-[#DCE4D7]">
        <div className="max-w-[960px] mx-auto px-4 lg:px-8 space-y-5">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217] text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="bg-white border border-[#DCE4D7] rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-sm text-[#132217]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[#47544B] leading-relaxed border-t border-[#F0F4ED] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 27: Large Professional Footer */}
      <footer className="bg-[#0F1B12] text-[#D7E6DC] pt-14 pb-20 md:pb-12">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#15803D] text-white flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </span>
              <span className="font-display font-bold text-xl text-white">KrishiConnect</span>
            </div>
            <p className="text-xs text-[#A9BEB0] max-w-sm leading-relaxed">
              One Platform for Every Farmer – From Seed to Harvest and Beyond. Combining AI agronomy, sample mandi &amp; weather intelligence, marketplace inputs, and step-by-step service bookings.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-white mb-2">Smart Farming</p>
            <button type="button" onClick={() => onNavigate('ai-assistant')} className="block hover:text-white">AI Farming Assistant</button>
            <button type="button" onClick={() => onNavigate('disease-detection')} className="block hover:text-white">Crop Disease Scan</button>
            <button type="button" onClick={() => onNavigate('crop-soil')} className="block hover:text-white">Crop &amp; Soil Lab</button>
            <button type="button" onClick={() => onNavigate('tech')} className="block hover:text-white">Satellite NDVI &amp; IoT</button>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-white mb-2">Markets &amp; Bookings</p>
            <button type="button" onClick={() => onNavigate('mandi')} className="block hover:text-white">Mandi Prices (Demo)</button>
            <button type="button" onClick={() => onNavigate('marketplace')} className="block hover:text-white">Agri Marketplace</button>
            <button type="button" onClick={() => onNavigate('bookings', 'drone')} className="block hover:text-white">Drone &amp; Equipment Booking</button>
            <button type="button" onClick={() => onNavigate('dairy')} className="block hover:text-white">Dairy &amp; Livestock</button>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-white mb-2">Platform &amp; Support</p>
            <button type="button" onClick={() => onNavigate('schemes')} className="block hover:text-white">Government Schemes</button>
            <button type="button" onClick={() => onNavigate('finance')} className="block hover:text-white">Finance &amp; Insurance</button>
            <button type="button" onClick={() => onNavigate('dashboards')} className="block hover:text-white">Role Dashboards</button>
            <button type="button" onClick={() => onNavigate('about')} className="block hover:text-white">About Us</button>
            <button type="button" onClick={() => onNavigate('contact')} className="block hover:text-white">Contact Us</button>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#95AC9C]">
          <p>© 2026 KrishiConnect Smart Farming Platform. All rights reserved.</p>
          <p>Frontend Demo Workspace · Sample weather, mandi &amp; booking previews; Live AI via server-side Gemini.</p>
        </div>
      </footer>
    </div>
  );
};
