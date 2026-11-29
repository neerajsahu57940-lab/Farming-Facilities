import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, UserCheck } from 'lucide-react';
import { UserRole, UserSession } from '../types';
import { INDIAN_LOCATIONS } from '../data/platformData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession | null;
  onLogin: (session: UserSession) => void;
}

const ROLE_PRESETS: Array<{ role: UserRole; label: string; sampleName: string; desc: string }> = [
  { role: 'farmer', label: 'Farmer', sampleName: 'Rajeshwar Patel', desc: 'Crops, Mandi, Schemes, Bookings & Profit Tracker' },
  { role: 'seller', label: 'Agri Seller', sampleName: 'Krishi Seva Kendra', desc: 'Catalog inventory, orders & buyer dispatch' },
  { role: 'expert', label: 'Agri Expert', sampleName: 'Dr. Arvind Deshmukh', desc: 'Consultations, field Q&A & advisories' },
  { role: 'provider', label: 'Service Provider', sampleName: 'VayuKrishi Drones', desc: 'Drone pilots, tractor fleet & slot bookings' },
  { role: 'admin', label: 'Administrator', sampleName: 'Platform Operations', desc: 'Ecosystem metrics, approvals & catalog audit' },
];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, currentUser, onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState(currentUser?.name || 'Rajeshwar Patel');
  const [phone, setPhone] = useState(currentUser?.phone || '+91 98260 44120');
  const [email, setEmail] = useState(currentUser?.email || 'rajeshwar.farm@example.in');
  const [location, setLocation] = useState(currentUser?.location || INDIAN_LOCATIONS[0]);
  const [role, setRole] = useState<UserRole>(currentUser?.role || 'farmer');
  const [farmSize, setFarmSize] = useState(String(currentUser?.farmSizeAcres || 8.5));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(currentUser?.name || 'Rajeshwar Patel');
    setPhone(currentUser?.phone || '+91 98260 44120');
    setEmail(currentUser?.email || 'rajeshwar.farm@example.in');
    setLocation(currentUser?.location || INDIAN_LOCATIONS[0]);
    setRole(currentUser?.role || 'farmer');
    setFarmSize(String(currentUser?.farmSizeAcres || 8.5));
    setError('');
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    setError('');
    const parsedFarmSize = Number(farmSize);
    onLogin({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      location: location.trim() || INDIAN_LOCATIONS[0],
      role,
      farmSizeAcres: Number.isFinite(parsedFarmSize) && parsedFarmSize > 0 ? parsedFarmSize : 5,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#DCE4D7] rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8EFE4] flex items-center justify-between bg-[#F7FAF5]">
          <div>
            <h2 className="font-display font-bold text-lg text-[#132217]">
              {mode === 'login' ? 'Sign In to KrishiConnect' : 'Create Farmer / Partner Account'}
            </h2>
            <p className="text-xs text-[#5A6B5F]">
              Frontend Demo Session · Select a role to preview tailored dashboards
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-[#E5EBE1] text-[#3D4E42]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex gap-2 p-1 bg-[#F2F5F0] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'login' ? 'bg-white text-[#132217] shadow-xs' : 'text-[#5A6B5F]'
              }`}
            >
              Demo Login
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'register' ? 'bg-white text-[#132217] shadow-xs' : 'text-[#5A6B5F]'
              }`}
            >
              New Registration
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2F3F34] mb-1.5">
              Select Workspace Role
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ROLE_PRESETS.map((rp) => (
                <button
                  key={rp.role}
                  type="button"
                  onClick={() => {
                    setRole(rp.role);
                    if (mode === 'login') setName(rp.sampleName);
                  }}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    role === rp.role
                      ? 'border-[#15803D] bg-[#EBF3E8] text-[#132217]'
                      : 'border-[#DCE4D7] hover:bg-[#FAFAF7] text-[#3D4E42]'
                  }`}
                >
                  <p className="text-xs font-semibold">{rp.label}</p>
                  <p className="text-[10px] text-[#5A6B5F] line-clamp-1 mt-0.5">{rp.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3D4E42] mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm outline-none focus:border-[#15803D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3D4E42] mb-1">Mobile Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3D4E42] mb-1">Village / City / District</label>
              <input
                type="text"
                list="india-locations-list"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter Village, Tehsil, City, or PIN"
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm outline-none focus:border-[#15803D] bg-white"
              />
              <datalist id="india-locations-list">
                {INDIAN_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3D4E42] mb-1">
                {role === 'farmer' ? 'Farm Area (Acres)' : 'Primary Email'}
              </label>
              {role === 'farmer' ? (
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm outline-none focus:border-[#15803D]"
                />
              ) : (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm outline-none focus:border-[#15803D]"
                />
              )}
            </div>
          </div>

          {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[11px] text-[#5A6B5F]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
              Session stored locally for demo preview
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>{mode === 'login' ? 'Continue' : 'Create Demo Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
