import React, { useEffect, useState, useMemo } from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Package,
  Plane,
  Shield,
  Stethoscope,
  Tractor,
  TrendingUp,
  Wallet,
  Wheat,
} from 'lucide-react';
import {
  BookingRecord,
  NotificationItem,
  PageId,
  UserRole,
  UserSession,
} from '../../types';
import { MANDI_RECORDS, MARKETPLACE_PRODUCTS } from '../../data/platformData';
import {
  getRegionalMandiRecords,
  getRegionalWeather7Day,
  getStateAgroProfile,
} from '../../data/regionalAgronomy';

interface DashboardsPageProps {
  location: string;
  onOpenLocationPicker: () => void;
  user: UserSession | null;
  bookings: BookingRecord[];
  notifications: NotificationItem[];
  onNavigate: (page: PageId) => void;
  onOpenAuth: () => void;
}

const ROLE_TABS: Array<{ id: UserRole; label: string }> = [
  { id: 'farmer', label: '1. Farmer Dashboard' },
  { id: 'seller', label: '2. Seller Dashboard' },
  { id: 'expert', label: '3. Agriculture Expert' },
  { id: 'provider', label: '4. Service Provider' },
  { id: 'admin', label: '5. Administrator' },
];

export const DashboardsPage: React.FC<DashboardsPageProps> = ({
  location,
  onOpenLocationPicker,
  user,
  bookings,
  notifications,
  onNavigate,
  onOpenAuth,
}) => {
  const [activeRole, setActiveRole] = useState<UserRole>(user?.role || 'farmer');

  const { parsed, profile } = useMemo(() => getStateAgroProfile(location), [location]);
  const weatherDays = useMemo(() => getRegionalWeather7Day(location), [location]);
  const regionalMandis = useMemo(() => getRegionalMandiRecords(location, MANDI_RECORDS), [location]);
  const todayWeather = weatherDays[0];
  const peakRainDay = useMemo(
    () => [...weatherDays].sort((a, b) => b.rainProbPct - a.rainProbPct)[0],
    [weatherDays]
  );

  useEffect(() => {
    if (user?.role) {
      setActiveRole(user.role);
    }
  }, [user?.role]);
  const [tasks, setTasks] = useState([
    { id: 't1', text: 'Apply 2nd split Urea on Plot A crop (21 DAS)', done: true },
    { id: 't2', text: 'Inspect Plot B leaf undersides for sucking pests', done: false },
    { id: 't3', text: 'Download Soil Health Card PDF before subsidy filing', done: false },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button type="button" onClick={() => onNavigate('home')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </button>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
            Role-Based Ecosystem Dashboards
          </h1>
          <p className="text-xs text-[#5A6B5F] mt-0.5">
            Demo Workspace for {parsed.place}, {parsed.state} · Switch between Farmer, Seller, Expert, Provider &amp; Admin consoles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenLocationPicker}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE4D7] bg-white hover:border-[#15803D] text-xs font-semibold text-[#132217] cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
            <span className="max-w-[200px] truncate">{location}</span>
            <span className="text-[#15803D]">Change</span>
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-xl border border-[#DCE4D7] bg-white hover:bg-[#F2F5F0] text-xs font-semibold text-[#132217]"
          >
            {user ? `Signed in: ${user.name}` : 'Sign In / Customize Profile'}
          </button>
        </div>
      </div>

      {/* Role Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 border-b border-[#E8EFE4]">
        {ROLE_TABS.map((rt) => (
          <button
            key={rt.id}
            type="button"
            onClick={() => setActiveRole(rt.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeRole === rt.id
                ? 'bg-[#15803D] text-white'
                : 'bg-[#F2F5F0] text-[#3D4E42] hover:bg-[#E4ECE0]'
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      {/* 1. FARMER DASHBOARD */}
      {activeRole === 'farmer' && (
        <div className="space-y-6">
          {/* Top KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5">
              <p className="text-xs text-[#5A6B5F] flex items-center gap-1.5"><Wheat className="w-4 h-4 text-[#15803D]" /> My Farms &amp; Crops</p>
              <p className="font-mono font-bold text-2xl text-[#132217] mt-1 tabular-nums">
                {user?.farmSizeAcres || 8.5} Acres
              </p>
              <p className="text-xs text-[#15803D] mt-1 truncate">
                {profile.primaryCrops.slice(0, 3).join(', ')}
              </p>
            </div>
            <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5">
              <p className="text-xs text-[#5A6B5F] flex items-center gap-1.5"><Wallet className="w-4 h-4 text-[#B45309]" /> Season Expenses (Demo)</p>
              <p className="font-mono font-bold text-2xl text-[#132217] mt-1 tabular-nums">₹64,200</p>
              <p className="text-xs text-[#5A6B5F] mt-1">Seeds, Fertilizer, Drone &amp; Labour</p>
            </div>
            <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5">
              <p className="text-xs text-[#5A6B5F] flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-[#15803D]" /> Est. Net Profit (Demo)</p>
              <p className="font-mono font-bold text-2xl text-[#15803D] mt-1 tabular-nums">₹1,84,500</p>
              <p className="text-xs text-[#5A6B5F] mt-1">{parsed.state} Regional Benchmark</p>
            </div>
            <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5">
              <p className="text-xs text-[#5A6B5F] flex items-center gap-1.5"><CalendarCheck className="w-4 h-4 text-[#15803D]" /> Crop Health &amp; Weather</p>
              <p className="font-mono font-bold text-2xl text-[#132217] mt-1 tabular-nums">
                {todayWeather.tempMax}°C · {todayWeather.condition.split(' ')[0]}
              </p>
              <p className="text-xs text-[#5A6B5F] mt-1">
                NDVI Avg {profile.ndviBase} · Peak Rain {peakRainDay.day} ({peakRainDay.rainProbPct}%)
              </p>
            </div>
          </div>

          {/* Crop Progress + Expense Chart + Upcoming Tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-5">
              <h2 className="font-display font-bold text-lg text-[#132217]">
                My Crops &amp; Growth Progress ({parsed.place})
              </h2>
              <div className="space-y-4">
                {[
                  { name: `Plot A · ${profile.primaryCrops[0] || 'Wheat'} (4 Acres)`, stage: 'Vegetative · Day 42/130', pct: 32, health: 'Healthy' },
                  { name: `Plot C · ${profile.primaryCrops[1] || 'Pulses'} (2.5 Acres)`, stage: 'Flowering / Pod Set · Day 68/110', pct: 62, health: 'Healthy' },
                  { name: `Plot D · ${profile.primaryCrops[2] || 'Vegetables'} (2 Acres)`, stage: 'Active Fill · Day 85/130', pct: 65, health: profile.moistureBase < 30 ? 'Needs Drip' : 'Optimal' },
                ].map((c) => (
                  <div key={c.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#132217]">{c.name}</span>
                      <span className="font-mono text-[#15803D] tabular-nums">{c.stage} · {c.health}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E8EFE4] overflow-hidden">
                      <div className="h-full bg-[#15803D] rounded-full" style={{ width: `${c.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#EEF3EB]">
                <h3 className="text-sm font-bold text-[#132217] mb-3">
                  Nearby Mandi Snapshot ({parsed.state})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {regionalMandis.slice(0, 3).map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] text-xs">
                      <p className="font-semibold text-[#132217]">{m.crop}</p>
                      <p className="text-[#5A6B5F] truncate">{m.mandiName} · {m.distanceKm} km</p>
                      <p className="font-mono font-bold text-sm text-[#15803D] mt-1 tabular-nums">₹{m.modalPrice.toLocaleString('en-IN')}/q</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {/* Upcoming Tasks */}
              <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-3">
                <h2 className="font-display font-bold text-base text-[#132217]">Upcoming Farm Tasks</h2>
                <div className="space-y-2">
                  {tasks.map((t) => (
                    <label key={t.id} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FAFAF7] cursor-pointer text-xs">
                      <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} className="mt-0.5 accent-[#15803D]" />
                      <span className={t.done ? 'line-through text-[#7A8A7E]' : 'text-[#132217]'}>{t.text}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Bookings, Orders & Notifications */}
              <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-base text-[#132217]">Bookings &amp; Notifications</h2>
                  <Bell className="w-4 h-4 text-[#B45309]" />
                </div>
                <p className="text-xs text-[#5A6B5F]">
                  Session Bookings: <strong className="font-mono text-[#132217]">{bookings.length}</strong> · Marketplace Orders: <strong className="font-mono text-[#132217]">1 Demo</strong>
                </p>
                <div className="space-y-2">
                  {notifications.slice(0, 2).map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-[#F2F5F0] text-xs">
                      <p className="font-semibold text-[#132217]">{n.title}</p>
                      <p className="text-[#47544B]">{n.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SELLER DASHBOARD */}
      {activeRole === 'seller' && (
        <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#15803D]" />
              <h2 className="font-display font-bold text-xl text-[#132217]">Seller Inventory &amp; Order Desk (Demo)</h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#15803D]">Monthly Sales Sample: ₹2,48,900</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE4D7] text-[#5A6B5F]">
                  <th className="py-2.5">Product</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5 text-right">Price</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3EB]">
                {MARKETPLACE_PRODUCTS.slice(0, 5).map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 font-semibold text-[#132217]">{p.name}</td>
                    <td className="py-2.5 text-[#5A6B5F]">{p.category}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums">₹{p.price.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 text-right text-[#15803D] font-semibold">{p.stockStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. AGRICULTURE EXPERT DASHBOARD */}
      {activeRole === 'expert' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-2">
            <Stethoscope className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">Upcoming Video Consults</h2>
            <p className="font-mono font-bold text-2xl text-[#132217] tabular-nums">6 Today</p>
            <p className="text-xs text-[#5A6B5F]">Wheat rust, cotton whitefly &amp; drip fertigation cases</p>
          </div>
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-2">
            <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">Community Answers Verified</h2>
            <p className="font-mono font-bold text-2xl text-[#132217] tabular-nums">42 This Week</p>
            <p className="text-xs text-[#5A6B5F]">Average farmer rating: 4.9 / 5.0</p>
          </div>
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-2">
            <Wallet className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#132217]">Consultation Payout (Demo)</h2>
            <p className="font-mono font-bold text-2xl text-[#15803D] tabular-nums">₹18,450</p>
            <p className="text-xs text-[#5A6B5F]">Settled across 84 completed sessions</p>
          </div>
        </div>
      )}

      {/* 4. SERVICE PROVIDER DASHBOARD */}
      {activeRole === 'provider' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Plane className="w-5 h-5 text-[#15803D]" />
              <h2 className="font-display font-bold text-lg text-[#132217]">Drone &amp; Tractor Fleet Schedule</h2>
            </div>
            <p className="text-xs text-[#47544B]">Active Units: 2 Hexacopter Drones · 3 55HP Tractors</p>
            <p className="font-mono text-sm font-bold text-[#15803D] tabular-nums">46 Acres Booked This Week (Demo)</p>
          </div>
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Tractor className="w-5 h-5 text-[#B45309]" />
              <h2 className="font-display font-bold text-lg text-[#132217]">Live Session Dispatch Queue</h2>
            </div>
            <p className="text-xs text-[#5A6B5F]">
              {bookings.length} booking preview(s) recorded in current session.
            </p>
          </div>
        </div>
      )}

      {/* 5. ADMINISTRATOR DASHBOARD */}
      {activeRole === 'admin' && (
        <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-xl text-[#132217]">Platform Operations Console (Demo)</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
              <p className="text-[#5A6B5F]">Registered FPOs / Farmers</p>
              <p className="font-mono font-bold text-xl text-[#132217] mt-1 tabular-nums">12,480</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
              <p className="text-[#5A6B5F]">Verified Agri Sellers</p>
              <p className="font-mono font-bold text-xl text-[#132217] mt-1 tabular-nums">340</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
              <p className="text-[#5A6B5F]">Drone &amp; CHC Partners</p>
              <p className="font-mono font-bold text-xl text-[#132217] mt-1 tabular-nums">118</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4]">
              <p className="text-[#5A6B5F]">Active Schemes Indexed</p>
              <p className="font-mono font-bold text-xl text-[#15803D] mt-1 tabular-nums">24</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
