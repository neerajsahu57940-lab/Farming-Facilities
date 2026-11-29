export type LanguageCode =
  | 'en'
  | 'hi'
  | 'mr'
  | 'pa'
  | 'bn'
  | 'te'
  | 'ta'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'or'
  | 'as'
  | 'ur'
  | 'mai'
  | 'sat'
  | 'ks'
  | 'ne'
  | 'kok'
  | 'sd'
  | 'doi'
  | 'mni'
  | 'brx'
  | 'sa';

export interface IndianLanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
  regionHint: string;
}

export interface AccessibilitySettings {
  fontScale: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
}

export type PageId =
  | 'home'
  | 'services'
  | 'ai-assistant'
  | 'disease-detection'
  | 'weather'
  | 'mandi'
  | 'marketplace'
  | 'crop-soil'
  | 'schemes'
  | 'finance'
  | 'bookings'
  | 'community'
  | 'tech'
  | 'dairy'
  | 'dashboards'
  | 'about'
  | 'contact';

export type UserRole = 'farmer' | 'seller' | 'expert' | 'provider' | 'admin';

export type BookingTab = 'drone' | 'expert' | 'equipment' | 'farm-service';

export interface UserSession {
  name: string;
  phone: string;
  email: string;
  location: string;
  role: UserRole;
  farmSizeAcres: number;
}

export interface QuickServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  icon: string;
  targetPage: PageId;
  bookingTab?: BookingTab;
  accentTint: string;
}

export interface CategoryFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  targetPage: PageId;
  bookingTab?: BookingTab;
  highlightTag: string;
}

export interface ServiceCategory {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  accentColor: string;
  targetPage: PageId;
  features: CategoryFeatureItem[];
}

export type MarketplaceCategory =
  | 'All'
  | 'Seeds'
  | 'Fertilizers'
  | 'Pesticides'
  | 'Insecticides'
  | 'Farming Equipment'
  | 'Tractors'
  | 'Irrigation Equipment'
  | 'Organic Products'
  | 'Animal Feed'
  | 'Gardening Products';

export interface MarketplaceProduct {
  id: string;
  name: string;
  category: Exclude<MarketplaceCategory, 'All'>;
  price: number;
  mrp: number;
  unit: string;
  rating: number;
  reviewsCount: number;
  seller: string;
  sellerLocation: string;
  stockStatus: 'In Stock' | 'Limited Stock';
  image?: string;
  shortSpec: string;
  description: string;
}

export interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
}

export interface MandiRecord {
  id: string;
  crop: string;
  variety: string;
  mandiName: string;
  state: string;
  district: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  changePct: number;
  demandLevel: 'High' | 'Steady' | 'Moderate';
  updatedLabel: string;
  distanceKm: number;
}

export interface WeatherDay {
  day: string;
  dateLabel: string;
  condition: 'Sunny' | 'Partly Cloudy' | 'Light Rain' | 'Scattered Showers' | 'Clear';
  tempMax: number;
  tempMin: number;
  rainProbPct: number;
  humidityPct: number;
  windKmph: number;
  advisory: string;
}

export interface GovtScheme {
  id: string;
  name: string;
  shortName: string;
  ministry: string;
  benefitSummary: string;
  eligibility: string;
  documentsRequired: string[];
  applicationSteps: string[];
  officialUrl: string;
  category: 'Income Support' | 'Insurance' | 'Credit' | 'Irrigation & Soil' | 'State & Subsidy';
  icon: string;
}

export interface ExpertProfile {
  id: string;
  name: string;
  title: string;
  specialization: string;
  experienceYears: number;
  languages: string[];
  feeInr: number;
  rating: number;
  consultationsDone: number;
  nextSlot: string;
  location: string;
}

export interface EquipmentRentalItem {
  id: string;
  name: string;
  type: 'Tractor' | 'Harvester' | 'Rotavator' | 'Seed Drill' | 'Drone';
  provider: string;
  location: string;
  ratePerHour: number;
  ratePerDay: number;
  availability: string;
  specs: string;
  image?: string;
}

export interface BookingRecord {
  id: string;
  type: BookingTab;
  title: string;
  provider: string;
  location: string;
  date: string;
  slot: string;
  areaOrDuration: string;
  estimatedTotal: number;
  status: 'Demo Preview Confirmed';
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  location: string;
  crop: string;
  title: string;
  body: string;
  repliesCount: number;
  upvotes: number;
  timeAgo: string;
  expertVerified: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  category: 'Weather' | 'Mandi' | 'Booking' | 'Scheme';
  read: boolean;
}
