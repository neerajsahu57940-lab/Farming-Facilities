import React, { useState, useRef, useEffect } from 'react';
import {
  Accessibility,
  Bell,
  ChevronDown,
  Globe,
  Heart,
  Leaf,
  LogIn,
  Menu,
  ShoppingCart,
  User,
  Volume2,
  X,
  Home,
  LayoutGrid,
  CalendarCheck,
  UserCircle,
  Search,
  Mic,
} from 'lucide-react';
import {
  AccessibilitySettings,
  BookingTab,
  LanguageCode,
  NotificationItem,
  PageId,
  UserSession,
} from '../types';
import { INDIA_LANGUAGES, TRANSLATIONS } from '../data/translations';
import { SERVICE_CATEGORIES } from '../data/platformData';
import { IconRenderer } from './IconRenderer';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  a11y: AccessibilitySettings;
  onChangeA11y: (next: AccessibilitySettings) => void;
  onSpeakPageSummary: () => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  user: UserSession | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenVoiceAi: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  language,
  onChangeLanguage,
  a11y,
  onChangeA11y,
  onSpeakPageSummary,
  cartCount,
  wishlistCount,
  onOpenCart,
  notifications,
  onMarkAllRead,
  user,
  onOpenAuth,
  onLogout,
  onOpenVoiceAi,
}) => {
  const t = TRANSLATIONS[language];
  const currentLangObj = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];

  const [servicesOpen, setServicesOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [a11yOpen, setA11yOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const a11yRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setServicesOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
      if (a11yRef.current && !a11yRef.current.contains(e.target as Node)) setA11yOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (page: PageId, bookingTab?: BookingTab) => {
    onNavigate(page, bookingTab);
    setServicesOpen(false);
    setMobileMenuOpen(false);
    setProfileOpen(false);
  };

  const filteredLangs = INDIA_LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(langFilter.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(langFilter.toLowerCase()) ||
      l.regionHint.toLowerCase().includes(langFilter.toLowerCase())
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE4D7]">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-700 rounded-md"
          >
            <span className="w-8 h-8 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4.5 h-4.5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="font-display font-bold text-lg md:text-xl tracking-tight text-[#132217]">
              {t.brand}
            </span>
          </button>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-[#3D4E42]">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activePage === 'home' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'
              }`}
            >
              {t.navHome}
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setServicesOpen((prev) => !prev)}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activePage === 'services' || servicesOpen
                    ? 'border-[#15803D] text-[#132217] font-semibold'
                    : 'border-transparent hover:text-[#15803D]'
                }`}
              >
                <span>{t.navServices}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full mt-2 w-[680px] bg-white border border-[#DCE4D7] rounded-xl shadow-xl p-5 z-50">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E8EFE4]">
                    <div>
                      <p className="text-sm font-semibold text-[#132217]">All KrishiConnect Modules</p>
                      <p className="text-xs text-[#5A6B5F]">Pan-India farming workflows across all 36 States &amp; UTs</p>
                    </div>
                    <button type="button" onClick={() => handleNavClick('services')} className="text-xs font-semibold text-[#15803D] hover:underline whitespace-nowrap">
                      View Full Directory
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SERVICE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleNavClick(cat.targetPage)}
                        className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F2F5F0] text-left transition-colors"
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#EBF3E8] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                          <IconRenderer name={cat.features[0].icon} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#132217] truncate">{cat.title}</p>
                          <p className="text-[11px] text-[#5A6B5F] line-clamp-1">{cat.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-[#E8EFE4] flex items-center gap-4 text-xs text-[#47544B]">
                    <button type="button" onClick={() => handleNavClick('bookings', 'drone')} className="hover:text-[#15803D] font-medium">
                      Drone &amp; Equipment Booking
                    </button>
                    <button type="button" onClick={() => handleNavClick('about')} className="hover:text-[#15803D] font-medium">
                      {t.navAbout}
                    </button>
                    <button type="button" onClick={() => handleNavClick('contact')} className="hover:text-[#15803D] font-medium">
                      {t.navContact}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button type="button" onClick={() => handleNavClick('crop-soil')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'crop-soil' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navCropMgmt}</button>
            <button type="button" onClick={() => handleNavClick('ai-assistant')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'ai-assistant' || activePage === 'disease-detection' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navAiFarming}</button>
            <button type="button" onClick={() => handleNavClick('weather')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'weather' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navWeather}</button>
            <button type="button" onClick={() => handleNavClick('mandi')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'mandi' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navMandi}</button>
            <button type="button" onClick={() => handleNavClick('marketplace')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'marketplace' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navMarketplace}</button>
            <button type="button" onClick={() => handleNavClick('schemes')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'schemes' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navSchemes}</button>
            <button type="button" onClick={() => handleNavClick('bookings', 'expert')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'bookings' || activePage === 'community' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navExperts}</button>
            <button type="button" onClick={() => handleNavClick('dashboards')} className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${activePage === 'dashboards' ? 'border-[#15803D] text-[#132217] font-semibold' : 'border-transparent hover:text-[#15803D]'}`}>{t.navDashboards}</button>
          </nav>

          {/* Compact Desktop Nav for md..xl */}
          <nav className="hidden md:flex xl:hidden items-center gap-4 text-[13px] font-medium text-[#3D4E42]">
            <button type="button" onClick={() => handleNavClick('home')} className="whitespace-nowrap hover:text-[#15803D]">{t.navHome}</button>
            <button type="button" onClick={() => handleNavClick('services')} className="whitespace-nowrap hover:text-[#15803D]">{t.navServices}</button>
            <button type="button" onClick={() => handleNavClick('ai-assistant')} className="whitespace-nowrap hover:text-[#15803D]">{t.navAiFarming}</button>
            <button type="button" onClick={() => handleNavClick('mandi')} className="whitespace-nowrap hover:text-[#15803D]">{t.navMandi}</button>
            <button type="button" onClick={() => handleNavClick('marketplace')} className="whitespace-nowrap hover:text-[#15803D]">{t.navMarketplace}</button>
            <button type="button" onClick={() => handleNavClick('dashboards')} className="whitespace-nowrap hover:text-[#15803D]">{t.navDashboards}</button>
          </nav>

          {/* Right Controls: All 23 Indian Languages + Accessibility + Notifications + Cart + Login */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Searchable 23 Indian Languages Dropdown */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                aria-label="Select Indian Language"
                onClick={() => setLangOpen((p) => !p)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] bg-[#FAFAF7] hover:bg-[#F2F5F0] text-xs font-semibold text-[#132217] whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                <span className="max-w-[76px] truncate">{currentLangObj.nativeName}</span>
                <ChevronDown className="w-3 h-3 text-[#5A6B5F]" />
              </button>

              {langOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-[#DCE4D7] rounded-xl shadow-2xl p-3 z-50">
                  <p className="text-xs font-bold text-[#132217] mb-2">All 23 Indian Languages</p>
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] bg-[#FAFAF7] mb-2">
                    <Search className="w-3.5 h-3.5 text-[#5A6B5F]" />
                    <input
                      type="text"
                      value={langFilter}
                      onChange={(e) => setLangFilter(e.target.value)}
                      placeholder="Search Hindi, Tamil, Bengali..."
                      className="w-full text-xs bg-transparent outline-none"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#F0F4ED]">
                    {filteredLangs.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          onChangeLanguage(lang.code);
                          setLangOpen(false);
                        }}
                        className={`w-full px-2.5 py-2 text-left flex items-center justify-between gap-2 rounded-lg text-xs transition-colors ${
                          language === lang.code ? 'bg-[#EBF3E8] text-[#15803D] font-bold' : 'hover:bg-[#F7FAF5] text-[#132217]'
                        }`}
                      >
                        <div>
                          <p className="font-semibold">{lang.nativeName}</p>
                          <p className="text-[10px] text-[#5A6B5F]">{lang.name} · {lang.regionHint}</p>
                        </div>
                        <span className="font-mono text-[10px] uppercase text-[#5A6B5F]">{lang.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Accessibility Panel */}
            <div className="relative" ref={a11yRef}>
              <button
                type="button"
                aria-label="Accessibility Options"
                title="Text Size, High Contrast & Audio"
                onClick={() => setA11yOpen((p) => !p)}
                className={`p-2 rounded-lg border border-[#DCE4D7] transition-colors ${
                  a11y.highContrast || a11y.fontScale !== 'normal'
                    ? 'bg-[#EBF3E8] text-[#15803D]'
                    : 'hover:bg-[#F2F5F0] text-[#2F3F34]'
                }`}
              >
                <Accessibility className="w-4 h-4" aria-hidden="true" />
              </button>

              {a11yOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#DCE4D7] rounded-xl shadow-xl p-4 z-50 space-y-3">
                  <p className="text-xs font-bold text-[#132217]">Accessibility &amp; Readability</p>
                  <div>
                    <p className="text-[11px] text-[#5A6B5F] mb-1.5">Text Size</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => onChangeA11y({ ...a11y, fontScale: sz })}
                          className={`py-1.5 rounded-lg text-xs font-semibold border ${
                            a11y.fontScale === sz
                              ? 'bg-[#15803D] text-white border-[#15803D]'
                              : 'bg-[#FAFAF7] text-[#132217] border-[#DCE4D7]'
                          }`}
                        >
                          {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center justify-between text-xs font-medium text-[#132217] cursor-pointer pt-1">
                    <span>High Contrast Mode</span>
                    <input
                      type="checkbox"
                      checked={a11y.highContrast}
                      onChange={(e) => onChangeA11y({ ...a11y, highContrast: e.target.checked })}
                      className="accent-[#15803D]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onSpeakPageSummary();
                      setA11yOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#EBF3E8] text-[#15803D] text-xs font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Summary Aloud
                  </button>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-lg border border-[#DCE4D7] hover:bg-[#F2F5F0] text-[#2F3F34] transition-colors"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#B45309] text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-[#DCE4D7] rounded-xl shadow-xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E8EFE4]">
                    <span className="text-sm font-semibold text-[#132217]">Notifications</span>
                    <button type="button" onClick={onMarkAllRead} className="text-xs font-medium text-[#15803D] hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-[#EEF3EB] max-h-72 overflow-y-auto mt-1">
                    {notifications.map((n) => (
                      <div key={n.id} className={`py-2.5 ${n.read ? 'opacity-70' : ''}`}>
                        <div className="flex items-center justify-between text-[11px] text-[#5A6B5F]">
                          <span>{n.category}</span>
                          <span>{n.time}</span>
                        </div>
                        <p className="text-xs font-semibold text-[#132217] mt-0.5">{n.title}</p>
                        <p className="text-xs text-[#47544B] mt-0.5 leading-relaxed">{n.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Cart + Wishlist */}
            <button
              type="button"
              aria-label="Open Cart and Wishlist"
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#DCE4D7] hover:bg-[#F2F5F0] text-xs font-medium text-[#132217] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span className="hidden sm:inline tabular-nums">{cartCount}</span>
              {wishlistCount > 0 && (
                <span className="hidden md:inline-flex items-center gap-0.5 text-[11px] text-[#5A6B5F] tabular-nums">
                  · <Heart className="w-3 h-3 text-[#B45309]" aria-hidden="true" /> {wishlistCount}
                </span>
              )}
            </button>

            {/* Login / User Profile */}
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="max-w-[85px] truncate">{user.name.split(' ')[0]}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-[#DCE4D7] rounded-xl shadow-xl p-3 z-50">
                    <div className="pb-2.5 mb-2 border-b border-[#E8EFE4]">
                      <p className="text-sm font-semibold text-[#132217] truncate">{user.name}</p>
                      <p className="text-xs text-[#5A6B5F] capitalize truncate">{user.role} · {user.location}</p>
                    </div>
                    <button type="button" onClick={() => handleNavClick('dashboards')} className="w-full text-left px-2.5 py-2 text-xs font-medium text-[#132217] hover:bg-[#F2F5F0] rounded-lg">
                      Open Role Dashboard
                    </button>
                    <button type="button" onClick={() => handleNavClick('bookings', 'drone')} className="w-full text-left px-2.5 py-2 text-xs font-medium text-[#132217] hover:bg-[#F2F5F0] rounded-lg">
                      My Bookings &amp; Orders
                    </button>
                    <button type="button" onClick={() => { setProfileOpen(false); onOpenAuth(); }} className="w-full text-left px-2.5 py-2 text-xs font-medium text-[#132217] hover:bg-[#F2F5F0] rounded-lg">
                      Switch Role / Profile
                    </button>
                    <button type="button" onClick={() => { setProfileOpen(false); onLogout(); }} className="w-full text-left px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg mt-1">
                      Sign Out (Demo)
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.loginRegister}</span>
                <span className="sm:hidden">Login</span>
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              aria-label="Open Navigation Menu"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="md:hidden p-2 rounded-lg border border-[#DCE4D7] text-[#132217]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DCE4D7] bg-white px-4 py-4 max-h-[75vh] overflow-y-auto space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              {[
                { label: t.navHome, page: 'home' as PageId },
                { label: t.navServices, page: 'services' as PageId },
                { label: t.navAiFarming, page: 'ai-assistant' as PageId },
                { label: 'Disease Scan', page: 'disease-detection' as PageId },
                { label: t.navCropMgmt, page: 'crop-soil' as PageId },
                { label: t.navWeather, page: 'weather' as PageId },
                { label: t.navMandi, page: 'mandi' as PageId },
                { label: t.navMarketplace, page: 'marketplace' as PageId },
                { label: t.navSchemes, page: 'schemes' as PageId },
                { label: t.navExperts, page: 'community' as PageId },
                { label: 'Bookings Hub', page: 'bookings' as PageId },
                { label: 'Agri-Tech & IoT', page: 'tech' as PageId },
                { label: 'Dairy & Livestock', page: 'dairy' as PageId },
                { label: 'Finance Suite', page: 'finance' as PageId },
                { label: t.navDashboards, page: 'dashboards' as PageId },
                { label: t.navAbout, page: 'about' as PageId },
                { label: t.navContact, page: 'contact' as PageId },
              ].map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNavClick(item.page)}
                  className={`text-left px-3 py-2.5 rounded-lg ${
                    activePage === item.page ? 'bg-[#EBF3E8] text-[#15803D] font-semibold' : 'text-[#2F3F34] hover:bg-[#F2F5F0]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-[#DCE4D7] grid grid-cols-5"
      >
        <button type="button" onClick={() => handleNavClick('home')} className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${activePage === 'home' ? 'text-[#15803D]' : 'text-[#5A6B5F]'}`}>
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>{t.bottomHome}</span>
        </button>
        <button type="button" onClick={() => handleNavClick('services')} className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${activePage === 'services' ? 'text-[#15803D]' : 'text-[#5A6B5F]'}`}>
          <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          <span>{t.bottomServices}</span>
        </button>
        <button type="button" onClick={onOpenVoiceAi} className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[#15803D]">
          <Mic className="w-4 h-4" aria-hidden="true" />
          <span>Voice AI</span>
        </button>
        <button type="button" onClick={() => handleNavClick('bookings', 'drone')} className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${activePage === 'bookings' ? 'text-[#15803D]' : 'text-[#5A6B5F]'}`}>
          <CalendarCheck className="w-4 h-4" aria-hidden="true" />
          <span>{t.bottomBookings}</span>
        </button>
        <button type="button" onClick={() => (user ? handleNavClick('dashboards') : onOpenAuth())} className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${activePage === 'dashboards' ? 'text-[#15803D]' : 'text-[#5A6B5F]'}`}>
          <UserCircle className="w-4 h-4" aria-hidden="true" />
          <span>{t.bottomProfile}</span>
        </button>
      </nav>
    </>
  );
};
