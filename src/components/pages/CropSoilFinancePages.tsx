import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Calculator,
  CalendarCheck,
  Droplet,
  FlaskConical,
  Layers,
  RefreshCw,
  Wheat,
} from 'lucide-react';
import { PageId } from '../../types';

export const CropSoilPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({ onNavigate }) => {
  const [season, setSeason] = useState<'Rabi' | 'Kharif' | 'Zaid'>('Rabi');
  const [soilType, setSoilType] = useState<'Alluvial' | 'Black Cotton' | 'Red Loamy' | 'Sandy'>('Black Cotton');
  const [acres, setAcres] = useState(4);
  const [soilN, setSoilN] = useState(210);
  const [soilP, setSoilP] = useState(18);
  const [soilK, setSoilK] = useState(240);
  const [soilPh, setSoilPh] = useState(7.3);
  const [fertCrop, setFertCrop] = useState<'Wheat' | 'Paddy' | 'Soybean' | 'Cotton' | 'Maize'>('Wheat');

  const recommendations = useMemo(() => {
    if (season === 'Rabi') {
      return soilType === 'Black Cotton'
        ? [
            { crop: 'Lokwan / Sharbati Wheat', yieldEst: '20–23 q/acre', duration: '125–135 days', note: 'High protein milling demand in MP/MH mandis' },
            { crop: 'Desi Chickpea (Chana JG-14)', yieldEst: '8–10 q/acre', duration: '110 days', note: 'Fixes atmospheric nitrogen; low irrigation need' },
            { crop: 'Rabi Onion (Bhima Shakti)', yieldEst: '110–130 q/acre', duration: '130 days', note: 'Ideal for storage & post-March market rates' },
          ]
        : [
            { crop: 'HD-3226 Wheat', yieldEst: '22–25 q/acre', duration: '140 days', note: 'Rust-resistant cultivar suited for irrigated loam' },
            { crop: 'Mustard (RH-749)', yieldEst: '9–11 q/acre', duration: '135 days', note: 'High oil content (41%), minimal water requirement' },
            { crop: 'Potato (Kufri Jyoti)', yieldEst: '100–120 q/acre', duration: '95 days', note: 'Strong winter cash crop with short cycle' },
          ];
    }
    if (season === 'Kharif') {
      return [
        { crop: 'Soybean (JS-9560)', yieldEst: '8–10 q/acre', duration: '95 days', note: 'Short-duration Kharif oilseed leaving timely Rabi window' },
        { crop: 'Basmati Paddy (PB-1121)', yieldEst: '18–21 q/acre', duration: '135 days', note: 'High export price realization with AWD irrigation' },
        { crop: 'Bt Cotton / Hybrid Maize', yieldEst: '12–15 q/acre', duration: '150 days', note: 'Best paired with drip fertigation in black soil' },
      ];
    }
    return [
      { crop: 'Summer Moong (Green Gram)', yieldEst: '5–6 q/acre', duration: '65 days', note: 'Bonus summer legume improving soil organic carbon' },
      { crop: 'Watermelon / Muskmelon', yieldEst: '90–110 q/acre', duration: '75 days', note: 'High summer demand with mulching + drip' },
    ];
  }, [season, soilType]);

  const fertCalc = useMemo(() => {
    const targetMap: Record<typeof fertCrop, { n: number; p: number; k: number }> = {
      Wheat: { n: 50, p: 25, k: 16 },
      Paddy: { n: 48, p: 24, k: 20 },
      Soybean: { n: 12, p: 32, k: 16 },
      Cotton: { n: 60, p: 30, k: 30 },
      Maize: { n: 55, p: 25, k: 20 },
    };
    const t = targetMap[fertCrop];
    const adjFactor = soilN < 240 ? 1 : 0.85;
    const dapKg = Math.round((t.p / 0.46) * acres);
    const nFromDap = dapKg * 0.18;
    const remN = Math.max(0, t.n * acres * adjFactor - nFromDap);
    const ureaKg = Math.round(remN / 0.46);
    const mopKg = Math.round((t.k / 0.6) * acres);
    return {
      ureaKg,
      dapKg,
      mopKg,
      ureaBags: (ureaKg / 45).toFixed(1),
      dapBags: (dapKg / 50).toFixed(1),
      mopBags: (mopKg / 50).toFixed(1),
    };
  }, [fertCrop, acres, soilN]);

  const cropCalendarStages = [
    { week: 'Week 1–2', stage: 'Basal Dose & Sowing', irrigation: 'Pre-sowing palewa', action: 'Apply full DAP + MOP + 1/3 Urea; seed treatment with Trichoderma.' },
    { week: 'Week 3–4', stage: 'Crown Root Initiation (CRI)', irrigation: 'Critical Irrigation #1 (21 DAS)', action: 'Top-dress 1/3 Urea or spray Nano Urea 4 ml/L; check weeds.' },
    { week: 'Week 6–8', stage: 'Active Tillering / Vegetative', irrigation: 'Irrigation #2 & #3', action: 'Remaining Urea split; monitor for aphids or fungal rust spots.' },
    { week: 'Week 11–14', stage: 'Flowering & Grain Filling', irrigation: 'Milk-stage light irrigation', action: 'Spray 0:52:34 NPK (1%) if moisture stress appears.' },
    { week: 'Week 17–19', stage: 'Physiological Maturity & Harvest', irrigation: 'Stop irrigation 15 days prior', action: 'Harvest at 14–16% grain moisture; sun-dry to 12% before mandi/storage.' },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-8">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Crop &amp; Soil Management Suite
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Crop recommendation, soil test health interpretation, NPK fertilizer bag calculator, irrigation &amp; crop rotation
        </p>
      </div>

      {/* Crop Recommendation + Soil Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Wheat className="w-5 h-5 text-[#15803D]" />
              <h2 className="font-display font-bold text-lg text-[#132217]">Crop Recommendation Engine</h2>
            </div>
            <div className="flex gap-2">
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as typeof season)}
                className="px-3 py-1.5 rounded-lg border border-[#DCE4D7] text-xs font-semibold bg-[#FAFAF7]"
              >
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Zaid">Zaid (Summer)</option>
              </select>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value as typeof soilType)}
                className="px-3 py-1.5 rounded-lg border border-[#DCE4D7] text-xs font-semibold bg-[#FAFAF7]"
              >
                <option>Black Cotton</option>
                <option>Alluvial</option>
                <option>Red Loamy</option>
                <option>Sandy</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.crop} className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-sm text-[#132217]">{rec.crop}</h3>
                  <p className="text-xs text-[#47544B] mt-0.5">{rec.note}</p>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <p className="font-bold text-[#15803D]">{rec.yieldEst}</p>
                  <p className="text-[#5A6B5F]">{rec.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Soil Health Report Card */}
        <div className="lg:col-span-5 bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">Soil Test Report Analyzer</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-medium text-[#47544B]">Nitrogen (kg/ha)</label>
              <input type="number" min="0" value={soilN} onChange={(e) => setSoilN(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Phosphorus (kg/ha)</label>
              <input type="number" min="0" value={soilP} onChange={(e) => setSoilP(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Potassium (kg/ha)</label>
              <input type="number" min="0" value={soilK} onChange={(e) => setSoilK(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Soil pH</label>
              <input type="number" min="0" max="14" step="0.1" value={soilPh} onChange={(e) => setSoilPh(Math.min(14, Math.max(0, Number(e.target.value) || 0)))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F2F5F0] border border-[#DCE4D7] space-y-2 text-xs">
            <p className="font-semibold text-[#132217]">Soil Diagnostic Summary</p>
            <p className="text-[#3D4E42]">
              Nitrogen: <strong className="font-mono">{soilN < 280 ? 'Low' : soilN < 560 ? 'Medium' : 'High'}</strong> ·
              Phosphorus: <strong className="font-mono">{soilP < 12 ? 'Low' : soilP < 25 ? 'Medium' : 'High'}</strong> ·
              pH: <strong className="font-mono">{soilPh < 6.5 ? 'Acidic (Add Lime)' : soilPh > 7.8 ? 'Alkaline (Add Gypsum)' : 'Neutral Ideal'}</strong>
            </p>
            <p className="text-[#5A6B5F]">
              Recommendation: Incorporate 2 tonnes/acre enriched vermicompost before sowing to lift organic carbon.
            </p>
          </div>
        </div>
      </div>

      {/* Fertilizer Calculator */}
      <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#15803D]" />
            <div>
              <h2 className="font-display font-bold text-lg text-[#132217]">Precision NPK Fertilizer Calculator</h2>
              <p className="text-xs text-[#5A6B5F]">Calculate exact Urea (45 kg), DAP (50 kg), and MOP (50 kg) bags for your plot</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={fertCrop}
              onChange={(e) => setFertCrop(e.target.value as typeof fertCrop)}
              className="px-3 py-2 rounded-lg border border-[#DCE4D7] text-xs font-semibold bg-[#FAFAF7]"
            >
              <option>Wheat</option>
              <option>Paddy</option>
              <option>Soybean</option>
              <option>Cotton</option>
              <option>Maize</option>
            </select>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-medium text-[#47544B]">Acres:</span>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={acres}
                onChange={(e) => setAcres(Math.max(0.5, Number(e.target.value) || 1))}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] font-mono font-semibold"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#DCE4D7]">
            <p className="text-xs text-[#5A6B5F]">Neem-Coated Urea (46% N)</p>
            <p className="font-mono font-bold text-2xl text-[#132217] mt-1 tabular-nums">{fertCalc.ureaKg} kg</p>
            <p className="text-xs text-[#15803D] font-semibold mt-0.5 tabular-nums">≈ {fertCalc.ureaBags} bags (45 kg)</p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#DCE4D7]">
            <p className="text-xs text-[#5A6B5F]">DAP (18-46-0)</p>
            <p className="font-mono font-bold text-2xl text-[#132217] mt-1 tabular-nums">{fertCalc.dapKg} kg</p>
            <p className="text-xs text-[#15803D] font-semibold mt-0.5 tabular-nums">≈ {fertCalc.dapBags} bags (50 kg)</p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#DCE4D7]">
            <p className="text-xs text-[#5A6B5F]">Muriate of Potash (60% K)</p>
            <p className="font-mono font-bold text-2xl text-[#132217] mt-1 tabular-nums">{fertCalc.mopKg} kg</p>
            <p className="text-xs text-[#15803D] font-semibold mt-0.5 tabular-nums">≈ {fertCalc.mopBags} bags (50 kg)</p>
          </div>
        </div>
      </div>

      {/* Crop Calendar, Irrigation, Harvesting & Rotation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#DCE4D7] rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <CalendarCheck className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">
              Crop, Irrigation &amp; Harvesting Calendar ({fertCrop})
            </h2>
          </div>
          <div className="divide-y divide-[#EEF3EB]">
            {cropCalendarStages.map((st) => (
              <div key={st.week} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                <div className="sm:col-span-2 font-mono font-bold text-[#15803D]">{st.week}</div>
                <div className="sm:col-span-3 font-semibold text-[#132217]">{st.stage}</div>
                <div className="sm:col-span-3 text-sky-700 font-medium flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5 shrink-0" /> {st.irrigation}
                </div>
                <div className="sm:col-span-4 text-[#47544B]">{st.action}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">3-Season Crop Rotation</h2>
          </div>
          <p className="text-xs text-[#47544B] leading-relaxed">
            Rotating cereals with nitrogen-fixing legumes disrupts pest lifecycles and cuts synthetic urea demand by 18–25%.
          </p>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-white border border-[#DCE4D7]">
              <p className="font-bold text-[#132217]">1. Kharif: Soybean / Moong</p>
              <p className="text-[#5A6B5F]">Adds 25–35 kg natural root-nodule nitrogen/ha</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#DCE4D7]">
              <p className="font-bold text-[#132217]">2. Rabi: Wheat / Chickpea</p>
              <p className="text-[#5A6B5F]">Utilizes residual moisture and mineralized nitrogen</p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#DCE4D7]">
              <p className="font-bold text-[#132217]">3. Zaid: Dhaincha Green Manure</p>
              <p className="text-[#5A6B5F]">Plough back at 45 days for humus enrichment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FinancePage: React.FC<{ onNavigate: (page: PageId) => void }> = ({ onNavigate }) => {
  const [acres, setAcres] = useState(5);
  const [seedCost, setSeedCost] = useState(2200);
  const [fertCost, setFertCost] = useState(3400);
  const [labourCost, setLabourCost] = useState(4800);
  const [irrEquipCost, setIrrEquipCost] = useState(2100);
  const [expectedYieldQ, setExpectedYieldQ] = useState(20);
  const [expectedRate, setExpectedRate] = useState(2600);

  // EMI Calculator
  const [loanAmount, setLoanAmount] = useState(450000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureMonths, setTenureMonths] = useState(48);

  // PMFBY Insurance
  const [sumInsuredPerAcre, setSumInsuredPerAcre] = useState(32000);
  const [insSeason, setInsSeason] = useState<'Kharif' | 'Rabi' | 'Horticulture'>('Rabi');

  const totalExpense = (seedCost + fertCost + labourCost + irrEquipCost) * acres;
  const grossRevenue = expectedYieldQ * expectedRate * acres;
  const netProfit = grossRevenue - totalExpense;
  const roiPct = totalExpense > 0 ? Math.round((netProfit / totalExpense) * 100) : 0;

  const safeTenure = Math.max(1, tenureMonths);
  const monthlyRate = Math.max(0, interestRate) / 12 / 100;
  const emi =
    monthlyRate > 0
      ? Math.round(
          (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, safeTenure)) /
            (Math.pow(1 + monthlyRate, safeTenure) - 1)
        )
      : Math.round(loanAmount / safeTenure);

  const premiumRate = insSeason === 'Kharif' ? 0.02 : insSeason === 'Rabi' ? 0.015 : 0.05;
  const farmerPremium = Math.round(sumInsuredPerAcre * acres * premiumRate);

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-8">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Farming Finance, Profit &amp; Insurance Suite
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Interactive expense, seasonal profit &amp; loss, tractor/KCC loan EMI, and PMFBY crop insurance calculators
        </p>
      </div>

      {/* Expense, Investment & Profit/Loss Calculator */}
      <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">
              Crop Expense, Investment &amp; Profit Calculator
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-medium text-[#47544B]">Cultivated Acres</label>
              <input type="number" min="1" value={acres} onChange={(e) => setAcres(Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Seed Cost / Acre (₹)</label>
              <input type="number" min="0" value={seedCost} onChange={(e) => setSeedCost(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Fertilizer &amp; Spray / Acre (₹)</label>
              <input type="number" min="0" value={fertCost} onChange={(e) => setFertCost(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Labour &amp; Harvesting / Acre (₹)</label>
              <input type="number" min="0" value={labourCost} onChange={(e) => setLabourCost(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Tractor &amp; Irrigation / Acre (₹)</label>
              <input type="number" min="0" value={irrEquipCost} onChange={(e) => setIrrEquipCost(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Expected Yield (q/Acre)</label>
              <input type="number" min="0" value={expectedYieldQ} onChange={(e) => setExpectedYieldQ(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
          </div>

          <div className="max-w-xs text-xs">
            <label className="font-medium text-[#47544B]">Expected Selling Price (₹ / Quintal)</label>
            <input type="number" min="0" value={expectedRate} onChange={(e) => setExpectedRate(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F2F5F0] border border-[#DCE4D7] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="font-display font-bold text-base text-[#132217]">Estimated Seasonal P&amp;L</h3>
            <div className="flex justify-between text-sm">
              <span className="text-[#47544B]">Total Investment ({acres} acres)</span>
              <span className="font-mono font-semibold text-[#132217] tabular-nums">₹{totalExpense.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#47544B]">Estimated Gross Revenue</span>
              <span className="font-mono font-semibold text-[#132217] tabular-nums">₹{grossRevenue.toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-3 border-t border-[#DCE4D7] flex justify-between items-baseline">
              <span className="font-bold text-[#132217]">Net Estimated {netProfit >= 0 ? 'Profit' : 'Loss'}</span>
              <span className={`font-mono font-bold text-2xl tabular-nums ${netProfit >= 0 ? 'text-[#15803D]' : 'text-red-700'}`}>
                ₹{netProfit.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <p className="text-xs font-mono text-[#3D4E42] tabular-nums">
            Return on Investment: {roiPct}% · Cost per Acre: ₹{(totalExpense / acres).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Loan EMI + PMFBY Insurance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#132217]">Agricultural Loan &amp; Tractor EMI Calculator</h2>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-medium text-[#47544B]">Loan (₹)</label>
              <input type="number" min="0" step="10000" value={loanAmount} onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Rate (% p.a.)</label>
              <input type="number" min="0" step="0.5" value={interestRate} onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Months</label>
              <input type="number" step="6" min="6" value={tenureMonths} onChange={(e) => setTenureMonths(Math.max(6, Number(e.target.value) || 6))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5A6B5F]">Estimated Monthly EMI</p>
              <p className="font-mono font-bold text-2xl text-[#15803D] tabular-nums">₹{emi.toLocaleString('en-IN')}/mo</p>
            </div>
            <div className="text-right text-xs text-[#47544B] font-mono tabular-nums">
              <p>Total Payable: ₹{(emi * safeTenure).toLocaleString('en-IN')}</p>
              <p>Total Interest: ₹{Math.max(0, emi * safeTenure - loanAmount).toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#132217]">PMFBY Crop Insurance Premium Estimator</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-medium text-[#47544B]">Season Cap</label>
              <select value={insSeason} onChange={(e) => setInsSeason(e.target.value as typeof insSeason)} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white font-semibold">
                <option value="Kharif">Kharif (2.0% Farmer Share)</option>
                <option value="Rabi">Rabi (1.5% Farmer Share)</option>
                <option value="Horticulture">Annual / Horticulture (5.0%)</option>
              </select>
            </div>
            <div>
              <label className="font-medium text-[#47544B]">Sum Insured / Acre (₹)</label>
              <input type="number" min="0" step="1000" value={sumInsuredPerAcre} onChange={(e) => setSumInsuredPerAcre(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCE4D7] font-mono" />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5A6B5F]">Farmer Premium ({acres} Acres)</p>
              <p className="font-mono font-bold text-2xl text-[#132217] tabular-nums">₹{farmerPremium.toLocaleString('en-IN')}</p>
            </div>
            <div className="text-right text-xs text-[#47544B] font-mono tabular-nums">
              <p>Total Cover: ₹{(sumInsuredPerAcre * acres).toLocaleString('en-IN')}</p>
              <p className="text-[#15803D]">Balance subsidized by Govt</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
