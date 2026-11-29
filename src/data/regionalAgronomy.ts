import { MandiRecord, WeatherDay } from '../types';
import { INDIA_STATES_AND_UTS, resolvePinPrefixToState } from './indiaLocations';

export type ClimateZone =
  | 'himalayan'
  | 'arid'
  | 'indo-gangetic'
  | 'central-deccan'
  | 'eastern-ne'
  | 'coastal-south';

export type SoilCategory = 'Alluvial' | 'Black Cotton' | 'Red Loamy' | 'Sandy';

export interface ParsedIndiaLocation {
  raw: string;
  place: string;
  district: string;
  state: string;
  hash: number;
}

export interface StateAgroProfile {
  zone: ClimateZone;
  soilType: SoilCategory;
  soilN: number;
  soilP: number;
  soilK: number;
  soilPh: number;
  primaryCrops: string[];
  defaultCrop: string;
  ndviBase: number;
  moistureBase: number;
  apmcTemplates: Array<{
    crop: string;
    variety: string;
    baseModal: number;
    mandiSuffix: string;
    demand: 'High' | 'Steady' | 'Moderate';
  }>;
  rotation: {
    kharif: string;
    rabi: string;
    zaid: string;
  };
  stateSchemeName: string;
  stateSchemePortal: string;
  stateSchemeBenefit: string;
}

export interface CropAdvisoryReport {
  crop: string;
  growthStageFocus: string;
  riskLevel: 'Favorable' | 'Caution' | 'High Alert';
  riskHeadline: string;
  sprayWindowAlert: string;
  irrigationAction: string;
  diseasePestWatch: string;
  recommendedDose: string;
  nutrientDosageTip: string;
  regionalSuitability: string;
  aiPromptTopic: string;
}

export const CROP_ADVISORY_LIST = [
  'Wheat',
  'Paddy (Rice)',
  'Cotton',
  'Soybean',
  'Mustard',
  'Maize',
  'Sugarcane',
  'Onion',
  'Vegetables (Tomato/Chilli)',
  'Pulses (Chana)',
] as const;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const KNOWN_STATES = INDIA_STATES_AND_UTS.map((s) => s.state);

export function parseIndiaLocation(location: string): ParsedIndiaLocation {
  const clean = (location || 'Indore, Madhya Pradesh').trim();
  const parts = clean
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  let state = '';
  // 1. Check trailing segment or exact match against known 36 States/UTs
  for (let i = parts.length - 1; i >= 0; i--) {
    const seg = parts[i].toLowerCase();
    const matched = KNOWN_STATES.find(
      (st) => st.toLowerCase() === seg || seg.includes(st.toLowerCase()) || st.toLowerCase().includes(seg)
    );
    if (matched) {
      state = matched;
      break;
    }
  }

  // 2. Check PIN inside custom string e.g. "(PIN 452001)"
  if (!state) {
    const pinMatch = clean.match(/\b(\d{6})\b/);
    if (pinMatch) {
      state = resolvePinPrefixToState(pinMatch[1]) || '';
    }
  }

  // 3. Check district or place names against dataset
  if (!state) {
    const low = clean.toLowerCase();
    for (const entry of INDIA_STATES_AND_UTS) {
      const hit = entry.districts.some(
        (d) =>
          low.includes(d.district.toLowerCase()) ||
          d.places.some((pl) => low.includes(pl.split('(')[0].trim().toLowerCase()))
      );
      if (hit) {
        state = entry.state;
        break;
      }
    }
  }

  if (!state) {
    state = 'Madhya Pradesh';
  }

  const place = parts[0] || clean;
  const district = parts.length >= 3 ? parts[1] : parts[0] || state;
  return {
    raw: clean,
    place,
    district,
    state,
    hash: hashString(clean.toLowerCase()),
  };
}

const ZONE_DEFAULTS: Record<
  ClimateZone,
  {
    tempMaxBase: number;
    tempMinBase: number;
    humidityBase: number;
    rainBase: number;
    windBase: number;
  }
> = {
  himalayan: { tempMaxBase: 16, tempMinBase: 4, humidityBase: 52, rainBase: 24, windBase: 14 },
  arid: { tempMaxBase: 35, tempMinBase: 20, humidityBase: 32, rainBase: 6, windBase: 15 },
  'indo-gangetic': { tempMaxBase: 28, tempMinBase: 14, humidityBase: 56, rainBase: 14, windBase: 9 },
  'central-deccan': { tempMaxBase: 30, tempMinBase: 17, humidityBase: 48, rainBase: 18, windBase: 11 },
  'eastern-ne': { tempMaxBase: 28, tempMinBase: 19, humidityBase: 76, rainBase: 42, windBase: 10 },
  'coastal-south': { tempMaxBase: 31, tempMinBase: 23, humidityBase: 74, rainBase: 36, windBase: 13 },
};

const STATE_PROFILES: Record<string, StateAgroProfile> = {
  'Andhra Pradesh': {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 235,
    soilP: 21,
    soilK: 270,
    soilPh: 7.0,
    primaryCrops: ['Paddy (Rice)', 'Cotton', 'Vegetables (Tomato/Chilli)', 'Maize'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.76,
    moistureBase: 37,
    apmcTemplates: [
      { crop: 'Cotton', variety: 'MCU-5 Long Staple', baseModal: 7480, mandiSuffix: 'Guntur APMC', demand: 'High' },
      { crop: 'Paddy (BPT)', variety: 'Sona Masoori', baseModal: 2540, mandiSuffix: 'Vijayawada Rythu Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Paddy (MTU-1010) or Bt Cotton + Red Gram intercrop',
      rabi: 'Black Gram / Chickpea (JG-11) or Rabi Maize',
      zaid: 'Sesame (Til) / Green Gram for residual moisture capture',
    },
    stateSchemeName: 'YSR Rythu Bharosa & AP e-Panta Micro-Irrigation',
    stateSchemePortal: 'ysrrythubharosa.ap.gov.in',
    stateSchemeBenefit: 'Direct input investment assistance plus 50–90% drip subsidy for chilli & horticulture belts.',
  },
  'Arunachal Pradesh': {
    zone: 'himalayan',
    soilType: 'Red Loamy',
    soilN: 295,
    soilP: 16,
    soilK: 215,
    soilPh: 5.7,
    primaryCrops: ['Paddy (Rice)', 'Maize', 'Vegetables (Tomato/Chilli)', 'Mustard'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.81,
    moistureBase: 41,
    apmcTemplates: [
      { crop: 'Maize', variety: 'Hill Yellow Local', baseModal: 2380, mandiSuffix: 'Pasighat APMC', demand: 'Steady' },
      { crop: 'Ginger', variety: 'Nadia Organic', baseModal: 6850, mandiSuffix: 'Itanagar Agri Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Wet Rice / Upland Maize with Ginger intercrop',
      rabi: 'Mustard (TS-38) & French Bean / Cabbage',
      zaid: 'Large Cardamom shade mulching & Buckwheat',
    },
    stateSchemeName: 'Atma Nirbhar Krishi & Bagwani Yojana (Arunachal)',
    stateSchemePortal: 'agri.arunachal.gov.in',
    stateSchemeBenefit: '45% capital back-ended credit subsidy for terrace horticulture, kiwi & ginger clusters.',
  },
  Assam: {
    zone: 'eastern-ne',
    soilType: 'Alluvial',
    soilN: 265,
    soilP: 17,
    soilK: 210,
    soilPh: 5.8,
    primaryCrops: ['Paddy (Rice)', 'Mustard', 'Vegetables (Tomato/Chilli)', 'Sugarcane'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.79,
    moistureBase: 43,
    apmcTemplates: [
      { crop: 'Paddy (Sali)', variety: 'Ranjit Sub-1', baseModal: 2360, mandiSuffix: 'Guwahati Pamohi Market', demand: 'High' },
      { crop: 'Mustard', variety: 'TS-38 Toria', baseModal: 5540, mandiSuffix: 'Nagaon Haibargaon Yard', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Flood-tolerant Sali Paddy (Ranjit Sub-1 / Bahadur)',
      rabi: 'Toria Mustard / Potato / Winter Bhut Jolokia',
      zaid: 'Summer Ahu Paddy or Black Gram',
    },
    stateSchemeName: 'Assam Chief Minister Samagra Gramya Unnayan & DBT',
    stateSchemePortal: 'diragri.assam.gov.in',
    stateSchemeBenefit: 'Free certified Sali/Boro paddy mini-kits, tractor CHC grants, and solar pump subsidies.',
  },
  Bihar: {
    zone: 'indo-gangetic',
    soilType: 'Alluvial',
    soilN: 220,
    soilP: 19,
    soilK: 245,
    soilPh: 7.4,
    primaryCrops: ['Paddy (Rice)', 'Wheat', 'Maize', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Maize',
    ndviBase: 0.74,
    moistureBase: 36,
    apmcTemplates: [
      { crop: 'Maize', variety: 'Gulabgarh Hybrid', baseModal: 2340, mandiSuffix: 'Purnia Gulabbagh Mandi', demand: 'High' },
      { crop: 'Wheat', variety: 'HD-2967 FAQ', baseModal: 2515, mandiSuffix: 'Patna Musallahpur Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Swarna Sub-1 Paddy or Flood-safe Kharif Maize',
      rabi: 'Rabi Maize (High-Yield) or HD-2967 Wheat / Lentil',
      zaid: 'Summer Moong (SML-668) to fix nitrogen',
    },
    stateSchemeName: 'Bihar Krishi Input Anudan & Diesel Anudan Yojana',
    stateSchemePortal: 'dbtagriculture.bihar.gov.in',
    stateSchemeBenefit: 'DBT diesel irrigation subsidy, Makhana/horticulture grants & 50% seed subsidy.',
  },
  Chhattisgarh: {
    zone: 'central-deccan',
    soilType: 'Red Loamy',
    soilN: 215,
    soilP: 16,
    soilK: 235,
    soilPh: 6.7,
    primaryCrops: ['Paddy (Rice)', 'Pulses (Chana)', 'Soybean', 'Wheat'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.75,
    moistureBase: 35,
    apmcTemplates: [
      { crop: 'Paddy (Swarna)', variety: 'Mahamaya / Swarna', baseModal: 2490, mandiSuffix: 'Raipur Bhatapara APMC', demand: 'High' },
      { crop: 'Pulses (Chana)', variety: 'JG-14 Desi', baseModal: 5720, mandiSuffix: 'Durg Dhamtari Yard', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Swarna / Rajeshwari Paddy or Soybean on uplands',
      rabi: 'Lakh/Tiwra relay pulse or Desi Chickpea / Wheat',
      zaid: 'Summer Groundnut or Moong with borewell drip',
    },
    stateSchemeName: 'Krishak Unnati Yojana (Chhattisgarh Paddy Procurement)',
    stateSchemePortal: 'agriportal.cg.nic.in',
    stateSchemeBenefit: 'Procurement bonus support for paddy cultivators plus pulse/millet diversification incentive.',
  },
  Goa: {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 250,
    soilP: 18,
    soilK: 225,
    soilPh: 6.1,
    primaryCrops: ['Paddy (Rice)', 'Vegetables (Tomato/Chilli)', 'Maize'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.80,
    moistureBase: 40,
    apmcTemplates: [
      { crop: 'Paddy (Jaya)', variety: 'Goa Dhan-1', baseModal: 2460, mandiSuffix: 'Margao GAMS Yard', demand: 'Steady' },
      { crop: 'Vegetables', variety: 'Alsando / Coastal Chilli', baseModal: 4200, mandiSuffix: 'Ponda Mapusa Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'Saline/Coastal Jaya Paddy',
      rabi: 'Alsando Cowpea, Sweet Potato & Coastal Chilli',
      zaid: 'Cashew/Coconut intercrop vermicompost mulching',
    },
    stateSchemeName: 'Shetkari Adhar Nidhi & Krishi Card (Goa)',
    stateSchemePortal: 'agri.goa.gov.in',
    stateSchemeBenefit: 'Assured support price top-up on paddy, coconut & cashew plus 75% fencing/machinery aid.',
  },
  Gujarat: {
    zone: 'arid',
    soilType: 'Black Cotton',
    soilN: 205,
    soilP: 20,
    soilK: 280,
    soilPh: 7.7,
    primaryCrops: ['Cotton', 'Wheat', 'Onion', 'Mustard'],
    defaultCrop: 'Cotton',
    ndviBase: 0.67,
    moistureBase: 28,
    apmcTemplates: [
      { crop: 'Cotton', variety: 'Shankar-6', baseModal: 7490, mandiSuffix: 'Rajkot Gondal APMC', demand: 'High' },
      { crop: 'Onion', variety: 'Mahuva Red / White', baseModal: 2420, mandiSuffix: 'Mahuva APMC', demand: 'High' },
    ],
    rotation: {
      kharif: 'Shankar-6 Cotton or Groundnut (GJG-22)',
      rabi: 'Cumin (GC-4), Lokwan Wheat or Bhavnagar Onion',
      zaid: 'Summer Bajra / Sesame (Gujarat Til-2)',
    },
    stateSchemeName: 'i-Khedut Portal & Mukhyamantri Kisan Sahay',
    stateSchemePortal: 'ikhedut.gujarat.gov.in',
    stateSchemeBenefit: 'Subsidies for solar water pumps, drip kits, smart tractors & tarpaulin storage on i-Khedut.',
  },
  Haryana: {
    zone: 'indo-gangetic',
    soilType: 'Alluvial',
    soilN: 240,
    soilP: 21,
    soilK: 265,
    soilPh: 7.6,
    primaryCrops: ['Wheat', 'Paddy (Rice)', 'Mustard', 'Cotton'],
    defaultCrop: 'Wheat',
    ndviBase: 0.75,
    moistureBase: 34,
    apmcTemplates: [
      { crop: 'Wheat', variety: 'HD-2967 / WH-1105', baseModal: 2465, mandiSuffix: 'Karnal Grain Market', demand: 'High' },
      { crop: 'Mustard', variety: 'RH-749 High Oil', baseModal: 5790, mandiSuffix: 'Hisar Rewari Mandi', demand: 'High' },
    ],
    rotation: {
      kharif: 'PB-1121 Basmati Paddy (DSR method) or Pearl Millet',
      rabi: 'HD-3086 Wheat or RH-749 Mustard',
      zaid: 'Summer Moong (MH-421) between wheat & paddy',
    },
    stateSchemeName: 'Meri Fasal Mera Byora & Bhavantar Bharpai Yojana',
    stateSchemePortal: 'fasal.haryana.gov.in',
    stateSchemeBenefit: 'Price-deficit protection for 21 horticulture/millet crops & ₹7,000/acre paddy-to-pulse incentive.',
  },
  'Himachal Pradesh': {
    zone: 'himalayan',
    soilType: 'Red Loamy',
    soilN: 270,
    soilP: 19,
    soilK: 230,
    soilPh: 6.4,
    primaryCrops: ['Wheat', 'Maize', 'Vegetables (Tomato/Chilli)', 'Pulses (Chana)'],
    defaultCrop: 'Vegetables (Tomato/Chilli)',
    ndviBase: 0.74,
    moistureBase: 36,
    apmcTemplates: [
      { crop: 'Tomato', variety: 'Solan Red Hybrid', baseModal: 2480, mandiSuffix: 'Solan APMC Yard', demand: 'High' },
      { crop: 'Maize', variety: 'Hill Bajoura Hybrid', baseModal: 2320, mandiSuffix: 'Kangra Palampur Mandi', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Hill Maize / Off-season Solan Tomato & Capsicum',
      rabi: 'Hill Pea (Azad P-1) & Snow-tolerant Wheat (HS-507)',
      zaid: 'Polyhouse Cucumber / Ginger bed mulching',
    },
    stateSchemeName: 'Himachal Prakritik Kheti Khushhal Kisan & Mukhyamantri Khet Sanrakshan',
    stateSchemePortal: 'agriculture.hp.gov.in',
    stateSchemeBenefit: '80% grant on solar fencing against wild animals plus natural farming zero-budget input support.',
  },
  Jharkhand: {
    zone: 'eastern-ne',
    soilType: 'Red Loamy',
    soilN: 205,
    soilP: 14,
    soilK: 215,
    soilPh: 6.2,
    primaryCrops: ['Paddy (Rice)', 'Maize', 'Pulses (Chana)', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.70,
    moistureBase: 32,
    apmcTemplates: [
      { crop: 'Paddy (Sahbhagi)', variety: 'Drought Tolerant', baseModal: 2340, mandiSuffix: 'Ranchi Pandra APMC', demand: 'Steady' },
      { crop: 'Tomato', variety: 'Chotanagpur Desi', baseModal: 1960, mandiSuffix: 'Hazaribagh Agri Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Sahbhagi Dhan (Direct Seeded) or Arhar/Urad',
      rabi: 'Kharif-residual Linseed / Chickpea / Winter Pea',
      zaid: 'Drip-irrigated Bottle Gourd & Okra',
    },
    stateSchemeName: 'Jharkhand Krishi Rin Maafi & Birsa Harit Gram',
    stateSchemePortal: 'jkrmy.jharkhand.gov.in',
    stateSchemeBenefit: 'Short-term crop loan waiver support plus orchard & mango plantation livelihood grants.',
  },
  Karnataka: {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 225,
    soilP: 19,
    soilK: 255,
    soilPh: 6.8,
    primaryCrops: ['Maize', 'Sugarcane', 'Cotton', 'Onion'],
    defaultCrop: 'Maize',
    ndviBase: 0.74,
    moistureBase: 34,
    apmcTemplates: [
      { crop: 'Maize', variety: 'Yellow Feed Hybrid', baseModal: 2390, mandiSuffix: 'Davanagere APMC', demand: 'High' },
      { crop: 'Onion', variety: 'Bellary Red', baseModal: 2290, mandiSuffix: 'Hubballi Amargol APMC', demand: 'High' },
    ],
    rotation: {
      kharif: 'Ragi / Hybrid Maize or Tur (TS-3R) in Kalaburagi',
      rabi: 'Rabi Jowar (M-35-1) or Bengal Gram',
      zaid: 'Groundnut / Drip Watermelon',
    },
    stateSchemeName: 'Karnataka Raitha Shakti & Krishi Bhagya Yojana',
    stateSchemePortal: 'raitamitra.karnataka.gov.in',
    stateSchemeBenefit: 'Subsidized Krishi Honda farm ponds, diesel fuel DBT & micro-irrigation kits.',
  },
  Kerala: {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 275,
    soilP: 18,
    soilK: 205,
    soilPh: 5.6,
    primaryCrops: ['Paddy (Rice)', 'Vegetables (Tomato/Chilli)', 'Maize'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.83,
    moistureBase: 44,
    apmcTemplates: [
      { crop: 'Paddy (Uma)', variety: 'Palakkad Matta', baseModal: 2820, mandiSuffix: 'Palakkad VFPCK Yard', demand: 'High' },
      { crop: 'Vegetables', variety: 'Nendran / Chilli', baseModal: 3950, mandiSuffix: 'Ernakulam Aluva Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'Virippu Paddy (Uma MO-16) / Pokkali system',
      rabi: 'Mundakan Paddy or Cowpea + Amaranthus',
      zaid: 'Puncha Vegetables / Shade Turmeric & Black Pepper',
    },
    stateSchemeName: 'Subhiksha Keralam & Karshaka Pension / Soil Liming',
    stateSchemePortal: 'aims.kerala.gov.in',
    stateSchemeBenefit: 'Free agricultural lime for acidic laterite soils plus fallow-land vegetable cultivation subsidies.',
  },
  'Madhya Pradesh': {
    zone: 'central-deccan',
    soilType: 'Black Cotton',
    soilN: 210,
    soilP: 18,
    soilK: 245,
    soilPh: 7.4,
    primaryCrops: ['Wheat', 'Soybean', 'Pulses (Chana)', 'Onion'],
    defaultCrop: 'Wheat',
    ndviBase: 0.72,
    moistureBase: 34,
    apmcTemplates: [
      { crop: 'Wheat', variety: 'Sharbati / Lokwan', baseModal: 2660, mandiSuffix: 'Indore Laxmibai APMC', demand: 'High' },
      { crop: 'Soybean', variety: 'JS-9560 Yellow', baseModal: 4720, mandiSuffix: 'Ujjain Krishi Upaj Mandi', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Soybean (JS-9560 / RVS 2001-4) or Maize',
      rabi: 'Sharbati Wheat / Chickpea (JG-14) / Garlic',
      zaid: 'Summer Moong (Pusa Vishal) for bonus pulse income',
    },
    stateSchemeName: 'MP Mukhyamantri Kisan Kalyan & E-Krishi Yantra Anudan',
    stateSchemePortal: 'dbt.mpdage.org',
    stateSchemeBenefit: '₹6,000/yr state top-up over PM-KISAN + 40–50% DBT subsidy on seed drills, rotavators & sprinklers.',
  },
  Maharashtra: {
    zone: 'central-deccan',
    soilType: 'Black Cotton',
    soilN: 215,
    soilP: 17,
    soilK: 260,
    soilPh: 7.5,
    primaryCrops: ['Onion', 'Cotton', 'Sugarcane', 'Soybean'],
    defaultCrop: 'Onion',
    ndviBase: 0.71,
    moistureBase: 31,
    apmcTemplates: [
      { crop: 'Onion', variety: 'Red Nasik Rangda', baseModal: 2410, mandiSuffix: 'Lasalgaon APMC', demand: 'High' },
      { crop: 'Soybean', variety: 'MAUS-71 Yellow', baseModal: 4680, mandiSuffix: 'Latur / Nagpur APMC', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Soybean or Bt Cotton + Tur strip intercropping',
      rabi: 'Rangda Onion (Bhima Shakti), Rabi Jowar or Chana',
      zaid: 'Sugarcane drip fertigation / Summer Groundnut',
    },
    stateSchemeName: 'MahaDBT Krishi & Namo Shetkari Mahasanman Nidhi',
    stateSchemePortal: 'mahadbt.maharashtra.gov.in',
    stateSchemeBenefit: '₹6,000/yr state honorarium + up to 80% Magel Tyala Shet-Tale farm pond & drip subsidy.',
  },
  Manipur: {
    zone: 'eastern-ne',
    soilType: 'Red Loamy',
    soilN: 260,
    soilP: 15,
    soilK: 205,
    soilPh: 5.9,
    primaryCrops: ['Paddy (Rice)', 'Maize', 'Vegetables (Tomato/Chilli)', 'Mustard'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.78,
    moistureBase: 39,
    apmcTemplates: [
      { crop: 'Paddy (Chakhao)', variety: 'Black Aromatic', baseModal: 4850, mandiSuffix: 'Imphal Khwairamband Yard', demand: 'High' },
      { crop: 'Vegetables', variety: 'U-Morok / King Chilli', baseModal: 7200, mandiSuffix: 'Thoubal Agri Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'Chakhao Black Rice or Valley Paddy',
      rabi: 'Rapeseed Mustard, Pea & Broad Bean',
      zaid: 'King Chilli (U-Morok) & Ginger',
    },
    stateSchemeName: 'Manipur Organic Mission Agency (MOMA) Cluster Grant',
    stateSchemePortal: 'agrimanipur.gov.in',
    stateSchemeBenefit: 'Organic certification, Chakhao black rice processing & cold-chain FPO subsidies.',
  },
  Meghalaya: {
    zone: 'eastern-ne',
    soilType: 'Red Loamy',
    soilN: 280,
    soilP: 15,
    soilK: 195,
    soilPh: 5.5,
    primaryCrops: ['Paddy (Rice)', 'Maize', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Maize',
    ndviBase: 0.82,
    moistureBase: 45,
    apmcTemplates: [
      { crop: 'Turmeric', variety: 'Lakadong Curcumin 7%+', baseModal: 15400, mandiSuffix: 'Shillong Bara Bazar Yard', demand: 'High' },
      { crop: 'Maize', variety: 'Khasi Hill Maize', baseModal: 2440, mandiSuffix: 'Tura Garo Mandi', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Hill Maize / Upland Rice + Lakadong Turmeric',
      rabi: 'Khasi Potato (Kufri Megha) & Cole Crops',
      zaid: 'Ginger & Khasi Mandarin orchard care',
    },
    stateSchemeName: 'Meghalaya Lakadong Mission & FOCUS Collective Grant',
    stateSchemePortal: 'megagriculture.gov.in',
    stateSchemeBenefit: 'Direct producer group cash grant + solar turmeric dryers & ginger market linkage.',
  },
  Mizoram: {
    zone: 'eastern-ne',
    soilType: 'Red Loamy',
    soilN: 265,
    soilP: 15,
    soilK: 200,
    soilPh: 5.8,
    primaryCrops: ['Paddy (Rice)', 'Maize', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.80,
    moistureBase: 41,
    apmcTemplates: [
      { crop: 'Maize', variety: 'Mizoram Yellow', baseModal: 2410, mandiSuffix: 'Aizawl Bawngkawn Market', demand: 'Steady' },
      { crop: 'Vegetables', variety: 'Mizo Bird Eye Chilli', baseModal: 6950, mandiSuffix: 'Lunglei Agri Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Terrace Wet Rice & Contour Maize',
      rabi: 'Bird Eye Chilli, Pea & Mustard',
      zaid: 'Oil Palm / Ginger raised beds',
    },
    stateSchemeName: 'Bana Kaih (Handholding Scheme) & Focus Mizoram',
    stateSchemePortal: 'agriculturemizoram.nic.in',
    stateSchemeBenefit: 'Minimum support procurement for ginger, turmeric, broomstick & bird-eye chilli farmers.',
  },
  Nagaland: {
    zone: 'eastern-ne',
    soilType: 'Red Loamy',
    soilN: 270,
    soilP: 16,
    soilK: 210,
    soilPh: 5.7,
    primaryCrops: ['Paddy (Rice)', 'Maize', 'Soybean', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.79,
    moistureBase: 40,
    apmcTemplates: [
      { crop: 'Soybean', variety: 'Naga Axone Organic', baseModal: 5120, mandiSuffix: 'Dimapur Agri Hub', demand: 'High' },
      { crop: 'Paddy', variety: 'Terrace Aromatic', baseModal: 2680, mandiSuffix: 'Kohima Tseminyu Yard', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Alder-based Terrace Paddy or Naga King Chilli',
      rabi: 'Organic Soybean / Naga French Bean & Mustard',
      zaid: 'Pineapple / Kiwi canopy management',
    },
    stateSchemeName: 'NEEDS & Naga Organic Spice Mission',
    stateSchemePortal: 'agri.nagaland.gov.in',
    stateSchemeBenefit: 'Certified organic cluster support for Raja Mircha, Naga Ginger & Pineapple growers.',
  },
  Odisha: {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 215,
    soilP: 15,
    soilK: 225,
    soilPh: 6.3,
    primaryCrops: ['Paddy (Rice)', 'Pulses (Chana)', 'Mustard', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.76,
    moistureBase: 38,
    apmcTemplates: [
      { crop: 'Paddy (Swarna)', variety: 'Bargarh FAQ', baseModal: 2420, mandiSuffix: 'Bargarh Attabira Mandi', demand: 'High' },
      { crop: 'Vegetables', variety: 'Coastal Brinjal/Chilli', baseModal: 2280, mandiSuffix: 'Cuttack Malgodown Yard', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Swarna Sub-1 / Bina-11 Cyclone-resilient Paddy',
      rabi: 'Green Gram / Black Gram (Pairy cropping) or Mustard',
      zaid: 'Summer Groundnut / Sesame',
    },
    stateSchemeName: 'CM-KISAN Odisha & Balaram Landless Credit',
    stateSchemePortal: 'kalia.odisha.gov.in',
    stateSchemeBenefit: '₹4,000/yr assistance for cultivators & livelihood support for sharecroppers via Krushak Odisha.',
  },
  Punjab: {
    zone: 'indo-gangetic',
    soilType: 'Alluvial',
    soilN: 255,
    soilP: 23,
    soilK: 270,
    soilPh: 7.7,
    primaryCrops: ['Wheat', 'Paddy (Rice)', 'Cotton', 'Maize'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.78,
    moistureBase: 36,
    apmcTemplates: [
      { crop: 'Paddy (Basmati)', variety: 'PB-1121 Steam', baseModal: 3960, mandiSuffix: 'Khanna / Ludhiana Mandi', demand: 'High' },
      { crop: 'Wheat', variety: 'PBW-826 FAQ', baseModal: 2495, mandiSuffix: 'Patiala Rajpura Grain Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'DSR Basmati Paddy (PB-1509 / PB-1121) or Bathinda Cotton',
      rabi: 'PBW-826 / DBW-187 Wheat or Raya Mustard',
      zaid: 'Summer Moong (SML-832) + Paddy residue in-situ mulching',
    },
    stateSchemeName: 'Punjab DSR Paddy Incentive & Happy Seeder Subsidy',
    stateSchemePortal: 'agrimachinerypb.com',
    stateSchemeBenefit: '₹1,500/acre incentive for Direct Seeded Rice + 50–80% subsidy on Super Seeder & Bailing machines.',
  },
  Rajasthan: {
    zone: 'arid',
    soilType: 'Sandy',
    soilN: 175,
    soilP: 15,
    soilK: 250,
    soilPh: 7.9,
    primaryCrops: ['Mustard', 'Wheat', 'Cotton', 'Pulses (Chana)'],
    defaultCrop: 'Mustard',
    ndviBase: 0.62,
    moistureBase: 24,
    apmcTemplates: [
      { crop: 'Mustard', variety: '42% Oilseed FAQ', baseModal: 5860, mandiSuffix: 'Kota Ramganj / Alwar APMC', demand: 'High' },
      { crop: 'Wheat', variety: 'Raj-4079 / Lokwan', baseModal: 2590, mandiSuffix: 'Jaipur Muhana / Sri Ganganagar', demand: 'High' },
    ],
    rotation: {
      kharif: 'Pearl Millet (HHB-67), Guar or Moong',
      rabi: 'Mustard (RH-749 / Giriraj), Jeera (Cumin) or Chickpea',
      zaid: 'Fodder Sorghum / Drip Tinda & Watermelon',
    },
    stateSchemeName: 'RajKisan Sathi Portal & Diggi / Farm Pond Grant',
    stateSchemePortal: 'rajkisan.rajasthan.gov.in',
    stateSchemeBenefit: 'Up to 75% subsidy on water storage Diggi, sprinkler sets, solar pumps & tarbandi wire fencing.',
  },
  Sikkim: {
    zone: 'himalayan',
    soilType: 'Red Loamy',
    soilN: 300,
    soilP: 18,
    soilK: 225,
    soilPh: 5.7,
    primaryCrops: ['Maize', 'Vegetables (Tomato/Chilli)', 'Paddy (Rice)'],
    defaultCrop: 'Vegetables (Tomato/Chilli)',
    ndviBase: 0.80,
    moistureBase: 40,
    apmcTemplates: [
      { crop: 'Vegetables', variety: 'Dalle Khursani Chilli', baseModal: 9400, mandiSuffix: 'Gangtok Lal Bazar Hub', demand: 'High' },
      { crop: 'Maize', variety: 'Sikkim Organic Local', baseModal: 2520, mandiSuffix: 'Jorethang Organic Yard', demand: 'Steady' },
    ],
    rotation: {
      kharif: '100% Organic Maize + Soy/French Bean intercrop',
      rabi: 'Organic Mustard, Buckwheat & Sikkim Cole Crops',
      zaid: 'Large Cardamom shade pruning & Ginger organic beds',
    },
    stateSchemeName: 'Sikkim State Organic Farming & Milk/Ginger Support',
    stateSchemePortal: 'sikkimagrisnet.org',
    stateSchemeBenefit: '100% organic bio-input distribution, greenhouse subsidies & GI-tagged Large Cardamom/Dalle export aid.',
  },
  'Tamil Nadu': {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 230,
    soilP: 19,
    soilK: 260,
    soilPh: 7.1,
    primaryCrops: ['Paddy (Rice)', 'Sugarcane', 'Maize', 'Cotton'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.77,
    moistureBase: 36,
    apmcTemplates: [
      { crop: 'Paddy (ADT-43)', variety: 'Cauvery Kuruvai', baseModal: 2480, mandiSuffix: 'Thanjavur Direct Yard', demand: 'High' },
      { crop: 'Turmeric', variety: 'Erode Salem Finger', baseModal: 14350, mandiSuffix: 'Erode Turmeric Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'Kuruvai Paddy (ADT-43 / CO-51) or Pollachi Coconut-Maize',
      rabi: 'Thaladi Paddy followed by Rice-Fallow Black Gram (VBN-8)',
      zaid: 'Gingelly (Sesame TMV-7) or Drip Banana',
    },
    stateSchemeName: 'Tamil Nadu Kalaignar All Village Agri & Uzhavan Portal',
    stateSchemePortal: 'tnagrisnet.tn.gov.in',
    stateSchemeBenefit: '100% micro-irrigation subsidy for small farmers, Kuruvai package & free agricultural power.',
  },
  Telangana: {
    zone: 'central-deccan',
    soilType: 'Black Cotton',
    soilN: 220,
    soilP: 18,
    soilK: 255,
    soilPh: 7.3,
    primaryCrops: ['Paddy (Rice)', 'Cotton', 'Maize', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Cotton',
    ndviBase: 0.73,
    moistureBase: 33,
    apmcTemplates: [
      { crop: 'Turmeric', variety: 'Nizamabad / Warangal', baseModal: 14250, mandiSuffix: 'Warangal Enumamula APMC', demand: 'High' },
      { crop: 'Cotton', variety: 'High-Density Bt', baseModal: 7390, mandiSuffix: 'Karimnagar / Khammam Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Vanakalam Paddy (Telangana Sona) or High-Density Cotton',
      rabi: 'Yasangi Maize, Groundnut or Red Chilli',
      zaid: 'Green Gram / Sesamum under drip',
    },
    stateSchemeName: 'Rythu Bharosa Telangana & Rythu Bima Protection',
    stateSchemePortal: 'rythubandhu.telangana.gov.in',
    stateSchemeBenefit: 'Per-acre seasonal investment assistance + ₹5 lakh farmer life insurance cover.',
  },
  Tripura: {
    zone: 'eastern-ne',
    soilType: 'Red Loamy',
    soilN: 255,
    soilP: 15,
    soilK: 205,
    soilPh: 5.7,
    primaryCrops: ['Paddy (Rice)', 'Vegetables (Tomato/Chilli)', 'Mustard'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.79,
    moistureBase: 41,
    apmcTemplates: [
      { crop: 'Paddy (Aman)', variety: 'Gomati / Naveen', baseModal: 2380, mandiSuffix: 'Agartala Maharajganj Yard', demand: 'Steady' },
      { crop: 'Vegetables', variety: 'Queen Pineapple / Chilli', baseModal: 3450, mandiSuffix: 'Dhalai Ambassa Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'Aman Paddy (Gomati) or Upland Rice',
      rabi: 'Potato (Kufri Jyoti), Mustard & Winter Tomato',
      zaid: 'Boro Paddy or Queen Pineapple mulching',
    },
    stateSchemeName: 'Tripura Mukhyamantri Swanirbhar Parivar & Rice Bio-Village',
    stateSchemePortal: 'agri.tripura.gov.in',
    stateSchemeBenefit: 'Bio-village organic input kit support, power tillers & Queen Pineapple export subsidies.',
  },
  'Uttar Pradesh': {
    zone: 'indo-gangetic',
    soilType: 'Alluvial',
    soilN: 235,
    soilP: 20,
    soilK: 255,
    soilPh: 7.5,
    primaryCrops: ['Wheat', 'Sugarcane', 'Paddy (Rice)', 'Mustard'],
    defaultCrop: 'Wheat',
    ndviBase: 0.74,
    moistureBase: 35,
    apmcTemplates: [
      { crop: 'Wheat', variety: 'DBW-187 / HD-2967', baseModal: 2510, mandiSuffix: 'Varanasi / Kanpur Mandi', demand: 'High' },
      { crop: 'Sugarcane', variety: 'Co-0238 / CoS-13235', baseModal: 375, mandiSuffix: 'Meerut / Lakhimpur Mill Gate', demand: 'High' },
    ],
    rotation: {
      kharif: 'Basmati/Non-Basmati Paddy or Autumn Sugarcane',
      rabi: 'Wheat (DBW-187) or Potato + Mustard intercrop',
      zaid: 'Summer Mentha (Mint) or Urad/Moong',
    },
    stateSchemeName: 'UP Paradarshi Kisan Seva Yojana (DBT)',
    stateSchemePortal: 'agriculture.up.gov.in',
    stateSchemeBenefit: '50% certified seed subsidy, free mini-kits, Kisan Pathshala & solar pump DBT transfers.',
  },
  Uttarakhand: {
    zone: 'himalayan',
    soilType: 'Alluvial',
    soilN: 260,
    soilP: 19,
    soilK: 235,
    soilPh: 6.7,
    primaryCrops: ['Wheat', 'Paddy (Rice)', 'Sugarcane', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.76,
    moistureBase: 36,
    apmcTemplates: [
      { crop: 'Paddy (Basmati)', variety: 'Dehraduni / Pant Basmati', baseModal: 4240, mandiSuffix: 'Dehradun / Rudrapur Mandi', demand: 'High' },
      { crop: 'Wheat', variety: 'Pant Wheat UP-2565', baseModal: 2540, mandiSuffix: 'Haldwani APMC Yard', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Dehraduni Basmati Paddy (Valleys) / Finger Millet (Hills)',
      rabi: 'Pant Wheat or Ramgarh Off-season Pea',
      zaid: 'Summer Vegetable Seedbeds & Green Manure',
    },
    stateSchemeName: 'Uttarakhand Kisan Pension & Polyhouse / Millet Mission',
    stateSchemePortal: 'agriculture.uk.gov.in',
    stateSchemeBenefit: 'Up to 70% polyhouse subsidy for hill horticulture & MSP procurement for Mandua/Jhangora millets.',
  },
  'West Bengal': {
    zone: 'eastern-ne',
    soilType: 'Alluvial',
    soilN: 245,
    soilP: 18,
    soilK: 230,
    soilPh: 6.4,
    primaryCrops: ['Paddy (Rice)', 'Mustard', 'Vegetables (Tomato/Chilli)', 'Maize'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.78,
    moistureBase: 40,
    apmcTemplates: [
      { crop: 'Paddy (Gobindobhog)', variety: 'Bardhaman Aromatic', baseModal: 3420, mandiSuffix: 'Bardhaman Kalna APMC', demand: 'High' },
      { crop: 'Potato', variety: 'Jyoti / Chandramukhi', baseModal: 1640, mandiSuffix: 'Hooghly Pandua Cold Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Aman Paddy (Gobindobhog / Swarna) or Jute',
      rabi: 'Hooghly Potato (Kufri Jyoti) or B-9 Yellow Mustard',
      zaid: 'Boro Paddy / Sesame (Til)',
    },
    stateSchemeName: 'Krishak Bandhu (West Bengal) & Bangla Shasya Bima',
    stateSchemePortal: 'krishakbandhu.net',
    stateSchemeBenefit: '₹10,000/yr financial aid per acre (2 installments) + zero-premium state crop insurance.',
  },
  // 8 Union Territories
  'Andaman & Nicobar Islands': {
    zone: 'coastal-south',
    soilType: 'Red Loamy',
    soilN: 255,
    soilP: 16,
    soilK: 210,
    soilPh: 5.9,
    primaryCrops: ['Paddy (Rice)', 'Vegetables (Tomato/Chilli)', 'Maize'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.81,
    moistureBase: 44,
    apmcTemplates: [
      { crop: 'Paddy (CARI Dhan)', variety: 'Salt-Tolerant', baseModal: 2450, mandiSuffix: 'Sri Vijaya Puram Hub', demand: 'Steady' },
      { crop: 'Vegetables', variety: 'Island Okra / Chilli', baseModal: 3780, mandiSuffix: 'Diglipur Market', demand: 'High' },
    ],
    rotation: {
      kharif: 'Salt-tolerant CARI Dhan-5 Paddy',
      rabi: 'Black Pepper / Coconut multi-tier spices & Okra',
      zaid: 'Broad Bed & Furrow Raised Vegetable Systems',
    },
    stateSchemeName: 'Andaman Coconut & Organic Spice Island Mission',
    stateSchemePortal: 'agri.andaman.gov.in',
    stateSchemeBenefit: '100% seed support, rainwater harvesting pond subsidy & inter-island cold transport aid.',
  },
  Chandigarh: {
    zone: 'indo-gangetic',
    soilType: 'Alluvial',
    soilN: 250,
    soilP: 22,
    soilK: 265,
    soilPh: 7.5,
    primaryCrops: ['Wheat', 'Paddy (Rice)', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Wheat',
    ndviBase: 0.75,
    moistureBase: 35,
    apmcTemplates: [
      { crop: 'Wheat', variety: 'PBW-826 FAQ', baseModal: 2490, mandiSuffix: 'Chandigarh Sector 26 Mandi', demand: 'High' },
      { crop: 'Vegetables', variety: 'Peri-Urban Tomato/Pea', baseModal: 2050, mandiSuffix: 'Manimajra Apni Mandi', demand: 'High' },
    ],
    rotation: {
      kharif: 'Short-duration Paddy or Peri-Urban Okra/Bottle Gourd',
      rabi: 'Wheat or Cauliflower / Carrot / Pea for Apni Mandi',
      zaid: 'Summer Moong or Cucumber',
    },
    stateSchemeName: 'Chandigarh Apni Mandi Direct Farmer Link & SHC',
    stateSchemePortal: 'chandigarh.gov.in',
    stateSchemeBenefit: 'Zero-middleman Apni Mandi stall allocation & free soil testing for peri-urban growers.',
  },
  'Dadra & Nagar Haveli and Daman & Diu': {
    zone: 'coastal-south',
    soilType: 'Black Cotton',
    soilN: 215,
    soilP: 17,
    soilK: 240,
    soilPh: 7.1,
    primaryCrops: ['Paddy (Rice)', 'Sugarcane', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.74,
    moistureBase: 36,
    apmcTemplates: [
      { crop: 'Paddy (Jaya)', variety: 'Coastal Grade A', baseModal: 2410, mandiSuffix: 'Silvassa Agri Market', demand: 'Steady' },
      { crop: 'Vegetables', variety: 'Mango / Chickoo / Chilli', baseModal: 3250, mandiSuffix: 'Daman Coastal Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'Paddy (Jaya / GR-11) or Finger Millet (Nagli)',
      rabi: 'Indian Bean (Val) & Coastal Vegetables',
      zaid: 'Sapota (Chickoo) & Mango basin mulching',
    },
    stateSchemeName: 'UT Agricultural Subsidy & PMKSY Drip Scheme (DNH & DD)',
    stateSchemePortal: 'ddd.gov.in',
    stateSchemeBenefit: 'Subsidized paddy threshers, power tillers, and horticulture orchard rejuvenation kits.',
  },
  'Delhi (NCT)': {
    zone: 'indo-gangetic',
    soilType: 'Alluvial',
    soilN: 230,
    soilP: 21,
    soilK: 260,
    soilPh: 7.6,
    primaryCrops: ['Wheat', 'Vegetables (Tomato/Chilli)', 'Mustard'],
    defaultCrop: 'Vegetables (Tomato/Chilli)',
    ndviBase: 0.71,
    moistureBase: 32,
    apmcTemplates: [
      { crop: 'Tomato', variety: 'Hybrid Desi', baseModal: 1920, mandiSuffix: 'Azadpur APMC Mandi', demand: 'High' },
      { crop: 'Wheat', variety: 'Pusa HD-3226', baseModal: 2540, mandiSuffix: 'Najafgarh / Narela Mandi', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Pusa Basmati-1509 or Kharif Okra/Spinach',
      rabi: 'Pusa Wheat (HD-3226) or Mustard / Polyhouse Capsicum',
      zaid: 'Summer Leafy Greens & Bottle Gourd for Azadpur',
    },
    stateSchemeName: 'Delhi Free Bio-Decomposer Spray & Narela/Azadpur e-NAM',
    stateSchemePortal: 'development.delhi.gov.in',
    stateSchemeBenefit: 'Free Pusa bio-decomposer spraying on paddy stubble & direct e-NAM Azadpur auction access.',
  },
  'Jammu & Kashmir': {
    zone: 'himalayan',
    soilType: 'Alluvial',
    soilN: 265,
    soilP: 20,
    soilK: 240,
    soilPh: 6.8,
    primaryCrops: ['Paddy (Rice)', 'Wheat', 'Maize', 'Vegetables (Tomato/Chilli)'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.73,
    moistureBase: 35,
    apmcTemplates: [
      { crop: 'Paddy (Basmati)', variety: 'RS Pura Ranbir', baseModal: 4480, mandiSuffix: 'RS Pura Jammu Mandi', demand: 'High' },
      { crop: 'Vegetables', variety: 'Kashmiri Knol-Khol / Apple', baseModal: 5200, mandiSuffix: 'Sopore / Parimpora Mandi', demand: 'High' },
    ],
    rotation: {
      kharif: 'RS Pura Basmati (Jammu) / High-Density Apple & Saffron (Valley)',
      rabi: 'Mustard (Gulchin), Snow Wheat & Kashmiri Garlic',
      zaid: 'Walnut / Saffron corm mulching & Green Pea',
    },
    stateSchemeName: 'HADPU (Holistic Agri Dev) & High-Density Apple Subsidy',
    stateSchemePortal: 'diragrikmr.nic.in',
    stateSchemeBenefit: '50% subsidy on high-density orchards, saffron irrigation & refrigerated fruit grading.',
  },
  Ladakh: {
    zone: 'himalayan',
    soilType: 'Sandy',
    soilN: 165,
    soilP: 14,
    soilK: 210,
    soilPh: 7.8,
    primaryCrops: ['Wheat', 'Vegetables (Tomato/Chilli)', 'Pulses (Chana)'],
    defaultCrop: 'Vegetables (Tomato/Chilli)',
    ndviBase: 0.56,
    moistureBase: 26,
    apmcTemplates: [
      { crop: 'Barley / Wheat', variety: 'Ladakh Grim / Local', baseModal: 3150, mandiSuffix: 'Leh Cooperative Mandi', demand: 'Steady' },
      { crop: 'Vegetables', variety: 'Cold-Desert Pea / Apricot', baseModal: 4900, mandiSuffix: 'Kargil Agri Yard', demand: 'High' },
    ],
    rotation: {
      kharif: 'High-Altitude Grim (Naked Barley), Wheat & Green Pea',
      rabi: 'Passive Solar Greenhouse Spinach, Coriander & Turnip',
      zaid: 'Apricot & Seabuckthorn glacial-channel irrigation',
    },
    stateSchemeName: 'Ladakh Organic Mission & Solar Passive Greenhouse Grant',
    stateSchemePortal: 'ladakh.gov.in',
    stateSchemeBenefit: '75–90% grant for solar poly-greenhouses enabling winter vegetable harvests at -15°C.',
  },
  Lakshadweep: {
    zone: 'coastal-south',
    soilType: 'Sandy',
    soilN: 190,
    soilP: 15,
    soilK: 185,
    soilPh: 7.6,
    primaryCrops: ['Vegetables (Tomato/Chilli)', 'Maize'],
    defaultCrop: 'Vegetables (Tomato/Chilli)',
    ndviBase: 0.77,
    moistureBase: 41,
    apmcTemplates: [
      { crop: 'Coconut / Copra', variety: 'Laccadive Micro', baseModal: 10800, mandiSuffix: 'Kavaratti Coop Yard', demand: 'High' },
      { crop: 'Vegetables', variety: 'Island Brinjal / Chilli', baseModal: 4100, mandiSuffix: 'Minicoy Agri Market', demand: 'Steady' },
    ],
    rotation: {
      kharif: '100% Organic Coconut basin intercropping with Cowpea',
      rabi: 'Brinjal, Pumpkin, Chilli & Papaya raised beds',
      zaid: 'Hydroponic/Coco-peat kitchen vegetable units',
    },
    stateSchemeName: 'Lakshadweep 100% Organic UT Mission & Copra Support',
    stateSchemePortal: 'lakshadweep.gov.in',
    stateSchemeBenefit: 'Organic certification across all islands, coir composting units & MSP copra procurement.',
  },
  Puducherry: {
    zone: 'coastal-south',
    soilType: 'Alluvial',
    soilN: 235,
    soilP: 19,
    soilK: 245,
    soilPh: 7.0,
    primaryCrops: ['Paddy (Rice)', 'Sugarcane', 'Cotton'],
    defaultCrop: 'Paddy (Rice)',
    ndviBase: 0.77,
    moistureBase: 38,
    apmcTemplates: [
      { crop: 'Paddy (Ponni)', variety: 'Karaikal Fine Grade', baseModal: 2510, mandiSuffix: 'Puducherry Thattanchavady Yard', demand: 'High' },
      { crop: 'Pulses', variety: 'Karaikal Black Gram', baseModal: 7250, mandiSuffix: 'Karaikal Regulated Market', demand: 'Steady' },
    ],
    rotation: {
      kharif: 'Kuruvai Paddy (ADT-43 / CO-51)',
      rabi: 'Samba Paddy followed by Rice-Fallow Black Gram',
      zaid: 'Groundnut (TMV-7) or Sugarcane drip fertigation',
    },
    stateSchemeName: 'Puducherry Rain Relief & PASIC Free Input Subsidy',
    stateSchemePortal: 'agri.py.gov.in',
    stateSchemeBenefit: 'Free green manure seeds, bio-fertilizers via PASIC & solar pump subsidies.',
  },
};

export function getStateAgroProfile(location: string): {
  parsed: ParsedIndiaLocation;
  profile: StateAgroProfile;
} {
  const parsed = parseIndiaLocation(location);
  const profile = STATE_PROFILES[parsed.state] || STATE_PROFILES['Madhya Pradesh'];
  return { parsed, profile };
}

export function getRegionalWeather7Day(location: string): WeatherDay[] {
  const { parsed, profile } = getStateAgroProfile(location);
  const base = ZONE_DEFAULTS[profile.zone];
  const h = parsed.hash;

  // Deterministic micro-climate variations per city/village/PIN (-3..+3 °C)
  const tempOffset = (h % 7) - 3;
  const humidOffset = ((h >> 3) % 13) - 6;
  const rainOffset = ((h >> 5) % 15) - 5;
  const windOffset = ((h >> 7) % 5) - 2;
  const rainPeakIndex = 2 + (h % 3); // Day 3, 4, or 5 gets regional shower pulse

  const dayMeta = [
    { day: 'Today', dateLabel: 'Day 1' },
    { day: 'Mon', dateLabel: 'Day 2' },
    { day: 'Tue', dateLabel: 'Day 3' },
    { day: 'Wed', dateLabel: 'Day 4' },
    { day: 'Thu', dateLabel: 'Day 5' },
    { day: 'Fri', dateLabel: 'Day 6' },
    { day: 'Sat', dateLabel: 'Day 7' },
  ];

  const tempWave = [0, 1, 2, -2, -3, -1, 1];
  const rainWave = [0, -4, 8, 36, 42, 10, -4];

  return dayMeta.map((dm, idx) => {
    const isPeak = idx === rainPeakIndex || idx === rainPeakIndex + 1;
    const rawRain = base.rainBase + rainOffset + rainWave[idx] + (isPeak ? 12 : 0);
    const rainProbPct = Math.max(5, Math.min(92, rawRain));

    const tempMax = Math.max(4, base.tempMaxBase + tempOffset + tempWave[idx] - (rainProbPct > 60 ? 2 : 0));
    const tempMin = Math.max(-6, Math.min(tempMax - 5, base.tempMinBase + Math.round(tempOffset / 2) + (idx > 4 ? -1 : 0)));
    const humidityPct = Math.max(22, Math.min(94, base.humidityBase + humidOffset + (rainProbPct > 50 ? 18 : -4)));
    const windKmph = Math.max(4, Math.min(28, base.windBase + windOffset + (rainProbPct > 55 ? 5 : 0)));

    let condition: WeatherDay['condition'] = 'Partly Cloudy';
    if (rainProbPct >= 62) condition = 'Scattered Showers';
    else if (rainProbPct >= 42) condition = 'Light Rain';
    else if (humidityPct < 50 && rainProbPct < 15) condition = 'Sunny';
    else if (windKmph <= 9 && rainProbPct < 20) condition = 'Clear';

    let advisory = `Calm window in ${parsed.place} (${parsed.state}) for routine weeding and morning foliar nutrition.`;
    if (rainProbPct >= 55) {
      advisory = `Pause pesticide/fungicide spraying in ${parsed.place}; open bund drains before ${rainProbPct}% shower chance.`;
    } else if (tempMax >= 35) {
      advisory = `High afternoon heat (${tempMax}°C) in ${parsed.place}: shift irrigation and foliar sprays to 5:30–8:30 AM.`;
    } else if (tempMin <= 6) {
      advisory = `Cold/frost risk (${tempMin}°C low) in ${parsed.place}: apply light evening irrigation to protect standing crops.`;
    } else if (windKmph >= 16) {
      advisory = `Breezy winds (${windKmph} km/h) in ${parsed.place}: avoid drone/boom spraying due to drift risk.`;
    }

    return {
      day: dm.day,
      dateLabel: dm.dateLabel,
      condition,
      tempMax,
      tempMin,
      rainProbPct,
      humidityPct,
      windKmph,
      advisory,
    };
  });
}

function normalizeCropName(crop: string): (typeof CROP_ADVISORY_LIST)[number] {
  const low = crop.toLowerCase();
  if (low.includes('paddy') || low.includes('rice')) return 'Paddy (Rice)';
  if (low.includes('cotton')) return 'Cotton';
  if (low.includes('soy')) return 'Soybean';
  if (low.includes('mustard') || low.includes('rapeseed')) return 'Mustard';
  if (low.includes('maize') || low.includes('corn')) return 'Maize';
  if (low.includes('sugar')) return 'Sugarcane';
  if (low.includes('onion')) return 'Onion';
  if (low.includes('veg') || low.includes('tomato') || low.includes('chilli')) return 'Vegetables (Tomato/Chilli)';
  if (low.includes('pulse') || low.includes('chana') || low.includes('gram')) return 'Pulses (Chana)';
  return 'Wheat';
}

export function getCropSpecificAdvisory(
  rawCrop: string,
  location: string,
  weatherDays: WeatherDay[]
): CropAdvisoryReport {
  const crop = normalizeCropName(rawCrop);
  const { parsed, profile } = getStateAgroProfile(location);
  const today = weatherDays[0];
  const peakTemp = Math.max(...weatherDays.map((d) => d.tempMax));
  const lowestMin = Math.min(...weatherDays.map((d) => d.tempMin));
  const peakHumidity = Math.max(...weatherDays.map((d) => d.humidityPct));
  const maxRainDay = [...weatherDays].sort((a, b) => b.rainProbPct - a.rainProbPct)[0];
  const calmDay = weatherDays.find((d) => d.rainProbPct < 30 && d.windKmph <= 13) || today;

  const isSuitableInState = profile.primaryCrops.some((c) => c === crop);
  const regionalSuitability = isSuitableInState
    ? `${crop} is a core regional crop in ${parsed.place}, ${parsed.state} (${profile.soilType} soil belt, typical pH ${profile.soilPh}).`
    : `${crop} is a secondary/diversification crop for ${parsed.state} (${profile.soilType} zone; primary belt favors ${profile.primaryCrops.slice(0, 2).join(' & ')}). Ensure drainage & variety matching.`;

  const wetRisk = maxRainDay.rainProbPct >= 55;
  const humidRisk = peakHumidity >= 72;
  const heatStress = peakTemp >= 34;
  const frostStress = lowestMin <= 5;
  const windyToday = today.windKmph >= 15;

  const sprayTimingSuffix = windyToday
    ? `Winds today are ${today.windKmph} km/h — wait for calm early morning on ${calmDay.day} (wind ${calmDay.windKmph} km/h, rain ${calmDay.rainProbPct}%).`
    : wetRisk
      ? `Spray before ${maxRainDay.day} (${maxRainDay.rainProbPct}% rain forecast); apply between 6:30–9:30 AM using a sticker/spreader.`
      : `Good 72-hour spray window in ${parsed.place} (wind ${today.windKmph} km/h, rain ${today.rainProbPct}% today).`;

  switch (crop) {
    case 'Wheat': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        heatStress || (humidRisk && peakTemp >= 25) ? 'High Alert' : wetRisk || frostStress ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Tillering / Booting / Grain Filling',
        riskLevel,
        riskHeadline: heatStress
          ? `Terminal Heat Warning (${peakTemp}°C): Risk of grain shriveling in wheat spikes.`
          : humidRisk
            ? `Yellow/Brown Rust Alert (${peakHumidity}% RH): Scout lower leaves for orange powdery stripes.`
            : frostStress
              ? `Cold Wave Alert (${lowestMin}°C): Protect late-sown wheat from frost injury.`
              : `Optimal Wheat Weather (${today.tempMax}°C/${today.tempMin}°C) for healthy tillering & ear emergence.`,
        sprayWindowAlert: `Wheat Foliar Window: ${sprayTimingSuffix}`,
        irrigationAction: wetRisk
          ? `Skip supplemental irrigation ahead of ${maxRainDay.day} (${maxRainDay.rainProbPct}% rain). Avoid waterlogging during milking stage if wind exceeds 16 km/h to prevent lodging.`
          : heatStress
            ? `Give light evening sprinkler or surface irrigation immediately to cool canopy micro-climate by 2–3°C at grain filling.`
            : `Ensure critical irrigation at CRI (21 DAS) & Booting (65 DAS) stages for ${profile.soilType} soil.`,
        diseasePestWatch: humidRisk
          ? `Monitor for Yellow Rust (Puccinia striiformis) and Aphids (Chepa) on earheads.`
          : `Check stem base for termites in light soils and aphids on tender flag leaves.`,
        recommendedDose: humidRisk
          ? `Propiconazole 25% EC @ 1 ml/L water (200 ml/acre) for rust; Imidacloprid 17.8% SL @ 0.5 ml/L only if aphids > 10/ear.`
          : `Preventive Sulphur 80% WDG @ 2 g/L or Neem Azadirachtin 1500 ppm @ 3 ml/L against sucking pests.`,
        nutrientDosageTip: heatStress
          ? `Spray Potassium Nitrate (13:0:45) @ 10 g/L (2 kg in 200 L/acre) to improve grain weight under heat stress.`
          : `Apply Nano Urea @ 4 ml/L at 35–45 DAS + Zinc Sulphate (0.5%) if leaf tips show chlorosis.`,
        regionalSuitability,
        aiPromptTopic: `Detailed ${crop} advisory for ${parsed.place}, ${parsed.state} at ${today.tempMax}°C max, ${today.humidityPct}% humidity, ${maxRainDay.rainProbPct}% rain chance`,
      };
    }

    case 'Paddy (Rice)': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        humidRisk || peakHumidity >= 75 ? 'High Alert' : wetRisk || heatStress ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Active Tillering / Panicle Initiation',
        riskLevel,
        riskHeadline: humidRisk
          ? `Blast & Sheath Blight Alert (${peakHumidity}% RH): High fungal spore pressure on lush paddy canopy.`
          : heatStress
            ? `Panicle Sterility Caution (${peakTemp}°C): Maintain standing water to prevent pollen desiccation.`
            : `Steady Paddy Climate (${today.humidityPct}% RH): Maintain Alternate Wetting & Drying (AWD).`,
        sprayWindowAlert: `Paddy Spray Timing: ${sprayTimingSuffix} Avoid spraying when dew is still heavy on leaves.`,
        irrigationAction: wetRisk
          ? `Drain excess field water above 5 cm ahead of ${maxRainDay.day} (${maxRainDay.rainProbPct}% rain) so Brown Plant Hopper (BPH) doesn't multiply at tiller base.`
          : `Maintain 2–3 cm thin water film during panicle initiation; drain field 10 days before harvest.`,
        diseasePestWatch: `Inspect tiller base by parting plants for Brown Plant Hopper (BPH/Teliya) & watch for spindle-shaped Neck Blast lesions.`,
        recommendedDose: humidRisk
          ? `Tricyclazole 75% WP @ 0.6 g/L (or Azoxystrobin + Difenoconazole @ 1 ml/L) for Blast; Pymetrozine 50% WG @ 0.6 g/L for BPH.`
          : `Cartap Hydrochloride 4G granules @ 7.5 kg/acre or Neem Oil 1500 ppm @ 3 ml/L for Stem Borer management.`,
        nutrientDosageTip: `Split top-dress Urea carefully using Leaf Colour Chart (avoid excess Urea which attracts BPH). Apply Zinc Sulphate 21% @ 10 kg/acre if Khaira rust spots appear.`,
        regionalSuitability,
        aiPromptTopic: `Detailed ${crop} blast, BPH & AWD irrigation plan for ${parsed.place}, ${parsed.state} at ${today.tempMax}°C and ${today.humidityPct}% RH`,
      };
    }

    case 'Cotton': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        wetRisk && today.rainProbPct > 45 ? 'High Alert' : humidRisk || heatStress ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Square Formation / Flowering & Boll Burst',
        riskLevel,
        riskHeadline: wetRisk
          ? `Square Drop & Boll Rot Caution (${maxRainDay.rainProbPct}% rain on ${maxRainDay.day}): Drain black cotton furrows promptly.`
          : peakTemp >= 32
            ? `Sucking Pest Window (${today.tempMax}°C): Whitefly & Thrips build rapidly on dry cotton leaves.`
            : `Ideal Cotton Boll Development (${today.tempMax}°C): Low shedding risk with timely potash.`,
        sprayWindowAlert: `Cotton Boll Spray Window: ${sprayTimingSuffix}`,
        irrigationAction: wetRisk
          ? `Never irrigate cotton prior to ${maxRainDay.day}'s rain forecast — black cotton soil holds excess water and drops young squares.`
          : `Irrigate at square initiation & peak flowering (50–60% depletion). Alternate furrow irrigation saves 35% water.`,
        diseasePestWatch: `Install 5 Pink Bollworm (Gulabi Sundi) pheromone traps/acre; monitor leaf undersides for Whitefly & Jassids (>2 nymphs/leaf threshold).`,
        recommendedDose: `Neem Oil 1500 ppm @ 5 ml/L + Yellow sticky traps (15/acre) first; if Pink Bollworm rosette flowers >10%, spray Profenofos 50% EC @ 2 ml/L or Emamectin Benzoate @ 0.5 g/L.`,
        nutrientDosageTip: `To stop leaf reddening (Lal Patta), spray Magnesium Sulphate (MgSO4) @ 10 g/L + 13:0:45 (Potassium Nitrate) @ 10 g/L at boll development.`,
        regionalSuitability,
        aiPromptTopic: `Cotton Pink Bollworm, Whitefly and leaf reddening advisory for ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Soybean': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        wetRisk ? 'Caution' : humidRisk ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Flowering (R1) to Pod Filling (R5)',
        riskLevel,
        riskHeadline: wetRisk
          ? `Pod Blight & Drainage Watch (${maxRainDay.rainProbPct}% rain): Keep ridge-furrow drainage open.`
          : `Girdle Beetle & Yellow Mosaic Watch (${today.tempMax}°C): Inspect upper trifoliate leaves early morning.`,
        sprayWindowAlert: `Soybean Canopy Spray: ${sprayTimingSuffix}`,
        irrigationAction: wetRisk
          ? `Do not irrigate ahead of ${maxRainDay.day} rain. Prolonged wet feet causes collar rot in black soil.`
          : `Give one protective life-saving irrigation at pod-filling (R5) if dry spell exceeds 12 days.`,
        diseasePestWatch: `Scout for Whitefly vector (Yellow Mosaic Virus), Girdle Beetle ring-cuts on stems, and Semilooper caterpillars.`,
        recommendedDose: `Thiamethoxam + Lambda-Cyhalothrin @ 0.4 ml/L for Girdle Beetle/Whitefly; Chlorantraniliprole 18.5% SC @ 0.3 ml/L for Green Semilooper.`,
        nutrientDosageTip: `Spray NPK 0:52:34 @ 5 g/L + Boron (20%) @ 1 g/L at pod initiation to boost bold seed filling by 12–15%.`,
        regionalSuitability,
        aiPromptTopic: `Soybean pod-filling, girdle beetle & yellow mosaic management in ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Mustard': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        humidRisk ? 'High Alert' : heatStress ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Flowering & Siliqua (Pod) Formation',
        riskLevel,
        riskHeadline: humidRisk
          ? `Alternaria Blight & Aphid Risk (${peakHumidity}% RH): Cloudy/humid spells speed up Mohla (Aphid) colonies.`
          : `Cool Crisp Oilseed Window (${today.tempMin}°C–${today.tempMax}°C): Ideal conditions for high oil accumulation.`,
        sprayWindowAlert: `Pollinator-Safe Spray Window: ${sprayTimingSuffix} Spray ONLY after 4 PM when honeybees leave mustard flowers.`,
        irrigationAction: `Mustard needs just 2 light irrigations: 30 DAS (branching) and 65 DAS (siliqua filling). Skip if rain probability > 50%.`,
        diseasePestWatch: `Check central shoot tip for Mustard Aphid (Chepa/Mohla) colonies and lower leaves for dark concentric Alternaria spots / White Rust.`,
        recommendedDose: `For Aphids: Imidacloprid 17.8% SL @ 0.4 ml/L or Thiamethoxam 25% WG @ 0.25 g/L (late evening for bee safety). For White Rust: Metalaxyl + Mancozeb @ 2 g/L.`,
        nutrientDosageTip: `Ensure Sulphur (Bentonite S @ 10 kg/acre basal or Wettable Sulphur foliar @ 2 g/L) — Sulphur boosts mustard oil % by 2–3%.`,
        regionalSuitability,
        aiPromptTopic: `Mustard aphid pollinator-safe spray and sulphur oil-booster plan in ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Maize': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        windyToday && wetRisk ? 'High Alert' : humidRisk ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Knee-High / Tasseling & Silking',
        riskLevel,
        riskHeadline: wetRisk
          ? `Waterlogging & Stalk Rot Caution (${maxRainDay.rainProbPct}% rain): Maize roots suffocate within 48 hrs of standing water.`
          : `Fall Armyworm (FAW) Alert (${today.tempMax}°C): Inspect central leaf whorls for sawdust-like frass.`,
        sprayWindowAlert: `Whorl-Directed Spray Window: ${sprayTimingSuffix} Target spray nozzle straight into plant leaf whorl.`,
        irrigationAction: wetRisk
          ? `Clear surface bund outlets immediately before ${maxRainDay.day} rain. Never let water stand in maize rows.`
          : `Tasseling & Silking are zero-tolerance moisture stages — even 3 days of drought cuts cob grain set by 20%.`,
        diseasePestWatch: `High vigil for Fall Armyworm (Spodoptera frugiperda) in whorl and Turcicum Leaf Blight in humid pockets.`,
        recommendedDose: `Sand + Lime/Neem powder whorl application early; if FAW damage >10% plants, spray Spinetoram 11.7% SC @ 0.5 ml/L or Emamectin Benzoate 5% SG @ 0.4 g/L.`,
        nutrientDosageTip: `Top-dress Urea at knee-high (30 DAS) and pre-tasseling (45 DAS); add Zinc Sulphate @ 10 kg/acre if white-bud leaf striping appears.`,
        regionalSuitability,
        aiPromptTopic: `Maize Fall Armyworm whorl spray & tasseling irrigation plan in ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Sugarcane': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        heatStress ? 'Caution' : humidRisk ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Tillering / Earthing-Up & Grand Growth',
        riskLevel,
        riskHeadline: heatStress
          ? `Early Shoot Borer Risk (${peakTemp}°C): Hot dry spells increase dead-heart shoots.`
          : `Top Borer & Red Rot Vigil (${today.humidityPct}% RH): Inspect midrib redness and trash mulching.`,
        sprayWindowAlert: `Cane Canopy Window: ${sprayTimingSuffix}`,
        irrigationAction: heatStress
          ? `Apply trash mulching between rows to cut evaporation by 30% and irrigate every 8–10 days during tillering.`
          : `Use drip fertigation or alternate-furrow irrigation; stop watering 25 days before crushing for higher Brix sugar %.`,
        diseasePestWatch: `Scout for Early Shoot Borer dead-hearts, Red Rot (alcohol smell in split stalks), and Pokkah Boeng top-rot during rains.`,
        recommendedDose: `Soil drench Fipronil 5% SC @ 2 ml/L or Chlorantraniliprole 0.4% GR @ 7.5 kg/acre at earthing-up for shoot/top borers; Copper Oxychloride @ 2.5 g/L for Pokkah Boeng.`,
        nutrientDosageTip: `Fertigate NPK 19:19:19 @ 5 kg/acre/week during grand growth; foliar Ferrous Sulphate (0.5%) corrects lime-induced yellow chlorosis.`,
        regionalSuitability,
        aiPromptTopic: `Sugarcane shoot borer, red rot & trash mulching schedule for ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Onion': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        humidRisk || wetRisk ? 'High Alert' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Vegetative Leafing & Bulb Initiation',
        riskLevel,
        riskHeadline: humidRisk || wetRisk
          ? `Purple Blotch & Anthracnose Alert (${peakHumidity}% RH / ${maxRainDay.rainProbPct}% rain): High risk of tip-burn & neck rot.`
          : `Ideal Bulbing Climate (${today.tempMax}°C): Focus on thrips control & potash nutrition.`,
        sprayWindowAlert: `Onion Leaf Wax Warning: ${sprayTimingSuffix} ALWAYS mix silicon-based sticker (0.5 ml/L) or droplets roll off vertical onion leaves.`,
        irrigationAction: wetRisk
          ? `Halt irrigation immediately before ${maxRainDay.day} rain. Excess moisture during bulbing causes split/double bulbs and poor storage life.`
          : `Light frequent irrigation (drip/micro-sprinkler); stop watering completely 12–15 days prior to harvesting so necks cure cleanly.`,
        diseasePestWatch: `Watch silver streaks on inner leaf sheath (Thrips) and purple sunken lesions (Stemphylium / Purple Blotch).`,
        recommendedDose: `Fipronil 5% SC @ 1.5 ml/L or Spinosad @ 0.4 ml/L + Silicon sticker for Thrips; Mancozeb 75% WP @ 2.5 g/L or Tebuconazole + Trifloxystrobin @ 0.6 g/L for Purple Blotch.`,
        nutrientDosageTip: `Avoid Urea after 45 DAT (thick necks won't cure). Spray 0:0:50 (Sulphate of Potash) @ 5 g/L + Boron @ 1 g/L at 60 DAT for tight red skin & 5-month storage.`,
        regionalSuitability,
        aiPromptTopic: `Onion Purple Blotch, Thrips & storage bulb curing advisory for ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Vegetables (Tomato/Chilli)': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        humidRisk || wetRisk ? 'High Alert' : heatStress ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Flowering, Fruit Set & Picking',
        riskLevel,
        riskHeadline: humidRisk || wetRisk
          ? `Late Blight / Dieback Alert (${peakHumidity}% RH): Fungal spread in tomato & anthracnose in chilli accelerates rapidly.`
          : heatStress
            ? `Flower Drop & Mite/Thrips Alert (${peakTemp}°C): Blossom drop rises above 34°C without micro-climate cooling.`
            : `Balanced Horticultural Window (${today.tempMax}°C): Support fruit set with Boron & Calcium.`,
        sprayWindowAlert: `Horticulture Harvest-Safe Window: ${sprayTimingSuffix} Maintain strict 3–5 day Pre-Harvest Interval (PHI) before picking.`,
        irrigationAction: `Daily short drip pulses (30–45 min) keep root moisture steady without blossom-end rot. Avoid overhead evening watering during humid spells.`,
        diseasePestWatch: `Tomato: Leaf Curl Virus (Whitefly vector), Fruit Borer, Early/Late Blight. Chilli: Leaf Curl Complex (Thrips & Yellow Mites).`,
        recommendedDose: `Yellow/Blue sticky traps + Neem Oil 1500 ppm @ 3 ml/L; Diafenthiuron 50% WP @ 1 g/L for mites/whitefly; Cymoxanil + Mancozeb @ 2.5 g/L for Late Blight.`,
        nutrientDosageTip: `Spray Calcium Nitrate @ 5 g/L + Boron (20%) @ 0.5 g/L at flowering to stop tomato Blossom End Rot & flower drop.`,
        regionalSuitability,
        aiPromptTopic: `Tomato & Chilli blight, leaf curl virus, and fruit set advisory for ${parsed.place}, ${parsed.state}`,
      };
    }

    case 'Pulses (Chana)': {
      const riskLevel: CropAdvisoryReport['riskLevel'] =
        wetRisk ? 'High Alert' : humidRisk ? 'Caution' : 'Favorable';
      return {
        crop,
        growthStageFocus: 'Branching, Nipping & Pod Formation',
        riskLevel,
        riskHeadline: wetRisk || humidRisk
          ? `Wilt & Pod Borer Watch (${maxRainDay.rainProbPct}% rain / ${peakHumidity}% RH): Excess moisture invites Fusarium Wilt & Ascochyta Blight.`
          : `Ideal Pulse Weather (${today.tempMax}°C): Perform nipping at 35 DAS & set up bird perches for Pod Borer.`,
        sprayWindowAlert: `Pod Borer Evening Window: ${sprayTimingSuffix} Helicoverpa larvae feed actively at dusk.`,
        irrigationAction: wetRisk
          ? `NEVER flood-irrigate Chickpea/Chana ahead of ${maxRainDay.day} rain — standing water causes sudden plant yellowing/wilt.`
          : `Apply only 1 light irrigation at pre-flowering (45 DAS) or pod-development (75 DAS) if winter rains fail.`,
        diseasePestWatch: `High watch for Gram Pod Borer (Helicoverpa armigera) boring round holes into pods, and vascular Fusarium Wilt.`,
        recommendedDose: `Install 15 T-shaped bird perches/acre + HaNPV @ 1 ml/L; if Pod Borer exceeds 1 larva/m row, spray Emamectin Benzoate 5% SG @ 0.4 g/L or Chlorantraniliprole @ 0.3 ml/L.`,
        nutrientDosageTip: `Spray DAP (2% solution: 20 g/L soaked overnight) or NPK 19:19:19 @ 5 g/L at flowering to lift pod retention by 15–18%.`,
        regionalSuitability,
        aiPromptTopic: `Chickpea/Chana wilt prevention & Helicoverpa pod borer management in ${parsed.place}, ${parsed.state}`,
      };
    }
  }
}

export function getRegionalMandiRecords(
  location: string,
  baseRecords: MandiRecord[]
): MandiRecord[] {
  const { parsed, profile } = getStateAgroProfile(location);
  const h = parsed.hash;
  const priceJitter = ((h % 9) - 4) * 15; // -60 to +60 regional variation

  // Generate 2 bespoke local APMC mandi rows for the exact selected State & Place/District
  const localRows: MandiRecord[] = profile.apmcTemplates.map((tpl, idx) => {
    const baseModal = tpl.baseModal + (idx === 0 ? priceJitter : Math.round(priceJitter * 0.7));
    const spread = Math.max(40, Math.round(baseModal * 0.08));
    const changePct = Number(((((h >> (idx * 3)) % 61) - 18) / 10).toFixed(1));
    const dist = idx === 0 ? 8 + (h % 14) : 24 + ((h >> 2) % 28);
    const mandiDisplay =
      idx === 0 && parsed.place && !tpl.mandiSuffix.toLowerCase().includes(parsed.place.split('(')[0].trim().toLowerCase())
        ? `${parsed.place.split('(')[0].trim()} / ${tpl.mandiSuffix}`
        : tpl.mandiSuffix;

    return {
      id: `local-${parsed.state}-${idx}`,
      crop: tpl.crop,
      variety: tpl.variety,
      mandiName: mandiDisplay,
      state: parsed.state,
      district: parsed.district,
      minPrice: baseModal - spread,
      maxPrice: baseModal + spread,
      modalPrice: baseModal,
      unit: 'Quintal',
      changePct,
      demandLevel: tpl.demand,
      updatedLabel: `Regional Sample · ${parsed.place}`,
      distanceKm: dist,
    };
  });

  // Adjust benchmark national mandis: recompute distanceKm relative to selected state
  const adjustedBenchmarks = baseRecords
    .filter((rec) => !localRows.some((lr) => lr.mandiName.toLowerCase().includes(rec.mandiName.toLowerCase().split(' ')[0])))
    .map((rec, idx) => {
      const sameState = rec.state.toLowerCase() === parsed.state.toLowerCase();
      const computedDist = sameState
        ? 18 + ((h + idx * 17) % 45)
        : 280 + ((h + idx * 193) % 850);
      return {
        ...rec,
        distanceKm: computedDist,
      };
    });

  return [...localRows, ...adjustedBenchmarks];
}

export function getSoilQuickPicks(
  soilType: SoilCategory,
  location: string
): { headline: string; crops: Array<{ crop: string; yieldEst: string; duration: string; note: string }> } {
  const { parsed, profile } = getStateAgroProfile(location);
  const regionalFocus = profile.primaryCrops.slice(0, 2).join(' & ');

  switch (soilType) {
    case 'Black Cotton':
      return {
        headline: `Heavy moisture-retentive clay-loam in ${parsed.place} (${parsed.state}); ideal for ${regionalFocus}.`,
        crops: [
          { crop: 'Sharbati / Lokwan Wheat', yieldEst: '20–23 q/acre', duration: '125–135 days', note: `High milling premium across ${parsed.state} & Central India` },
          { crop: 'Desi Chickpea (Chana JG-14)', yieldEst: '8–10 q/acre', duration: '110 days', note: 'Thrives on residual black-soil moisture with just 1 irrigation' },
          { crop: 'Rangda Onion (Bhima Shakti)', yieldEst: '110–130 q/acre', duration: '130 days', note: 'High post-harvest storage shelf life when topped with 0:0:50' },
        ],
      };
    case 'Alluvial':
      return {
        headline: `Fertile deep silt-loam in ${parsed.place} (${parsed.state}); supports high-cropping intensity (${regionalFocus}).`,
        crops: [
          { crop: 'HD-3226 / DBW-187 Wheat', yieldEst: '22–26 q/acre', duration: '138 days', note: 'Top rust-tolerant wheat for irrigated alluvial plains' },
          { crop: 'Basmati Paddy (PB-1121 / 1509)', yieldEst: '18–21 q/acre', duration: '125 days', note: 'High export realization; saves 25% water under DSR method' },
          { crop: 'Kufri Jyoti Potato / Mustard RH-749', yieldEst: '105 q / 10 q/acre', duration: '95–130 days', note: 'Fast winter cash crop fitting rice–wheat–moong rotation' },
        ],
      };
    case 'Red Loamy':
      return {
        headline: `Well-drained iron-rich red soil in ${parsed.place} (${parsed.state}); ideal for drip horticulture & ${regionalFocus}.`,
        crops: [
          { crop: 'Turmeric / Red Chilli / Tomato', yieldEst: '22–140 q/acre', duration: '135–210 days', note: `Excellent drainage prevents root rot in ${parsed.state} monsoon` },
          { crop: 'Hybrid Maize / Finger Millet (Ragi)', yieldEst: '16–20 q/acre', duration: '105 days', note: 'Resilient rainfed grain with strong poultry/feed demand' },
          { crop: 'Groundnut (TAG-24) / Red Gram', yieldEst: '9–12 q/acre', duration: '115 days', note: 'Builds soil nitrogen naturally while resisting mid-season dry spells' },
        ],
      };
    case 'Sandy':
      return {
        headline: `Light fast-draining sandy-loam in ${parsed.place} (${parsed.state}); pairs best with sprinklers & low-water crops.`,
        crops: [
          { crop: 'Mustard (RH-749 / Giriraj)', yieldEst: '9–11 q/acre', duration: '130 days', note: '41%+ oil content; thrives with just 2 sprinkler irrigations' },
          { crop: 'Pearl Millet (Bajra) / Cumin (Jeera)', yieldEst: '11 q / 4 q/acre', duration: '85–115 days', note: 'High drought resilience and strong Rajasthan/Gujarat APMC demand' },
          { crop: 'Cluster Bean (Guar) / Moong', yieldEst: '5–7 q/acre', duration: '75–90 days', note: 'Fixes nitrogen and protects sandy topsoil from wind erosion' },
        ],
      };
  }
}

export function getRegionalMandiTrend(location: string, cropName: string): {
  benchmarkCrop: string;
  points: Array<{ label: string; val: number }>;
} {
  const { parsed, profile } = getStateAgroProfile(location);
  const effectiveCrop = cropName !== 'All' ? cropName : profile.apmcTemplates[0]?.crop || 'Wheat';
  const matchingTemplate = profile.apmcTemplates.find((t) =>
    t.crop.toLowerCase().includes(effectiveCrop.toLowerCase().split(' ')[0])
  );
  const anchorVal = matchingTemplate
    ? matchingTemplate.baseModal
    : effectiveCrop.toLowerCase().includes('cotton')
      ? 7400
      : effectiveCrop.toLowerCase().includes('soy')
        ? 4690
        : effectiveCrop.toLowerCase().includes('onion')
          ? 2340
          : effectiveCrop.toLowerCase().includes('mustard')
            ? 5780
            : effectiveCrop.toLowerCase().includes('turmeric')
              ? 14100
              : effectiveCrop.toLowerCase().includes('paddy')
                ? 3650
                : 2580;

  const shift = ((parsed.hash % 7) - 3) * 15;
  const factors = [0.87, 0.89, 0.92, 0.94, 0.97, 1.0];
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

  return {
    benchmarkCrop: effectiveCrop,
    points: months.map((label, i) => ({
      label,
      val: Math.round((anchorVal + shift) * factors[i]),
    })),
  };
}
