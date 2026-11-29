/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  AccessibilitySettings,
  BookingRecord,
  BookingTab,
  CartItem,
  CommunityPost,
  LanguageCode,
  MarketplaceProduct,
  NotificationItem,
  PageId,
  UserSession,
} from './types';
import {
  INDIAN_LOCATIONS,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_NOTIFICATIONS,
  MANDI_RECORDS,
  MARKETPLACE_PRODUCTS,
} from './data/platformData';
import {
  getRegionalMandiRecords,
  getRegionalWeather7Day,
  getStateAgroProfile,
} from './data/regionalAgronomy';
import { INDIA_LANGUAGES, TRANSLATIONS } from './data/translations';
import { Navbar } from './components/Navbar';
import { HeroSearch } from './components/HeroSearch';
import {
  ExploreCategoriesSection,
  QuickAccessSection,
  ServicesDirectoryPage,
} from './components/QuickServicesAndCategories';
import { HomeSections } from './components/HomeSections';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { IndiaLocationModal } from './components/IndiaLocationModal';
import { AiAssistantPage } from './components/pages/AiAssistantPage';
import { DiseaseDetectionPage } from './components/pages/DiseaseDetectionPage';
import { MandiPage, WeatherPage } from './components/pages/WeatherMandiPages';
import { MarketplacePage } from './components/pages/MarketplacePage';
import { CropSoilPage, FinancePage } from './components/pages/CropSoilFinancePages';
import {
  AboutPage,
  CommunityPage,
  ContactPage,
  SchemesPage,
} from './components/pages/SchemesCommunityPages';
import { BookingsPage } from './components/pages/BookingsPage';
import { DairyPage, TechPage } from './components/pages/TechDairyPages';
import { DashboardsPage } from './components/pages/DashboardsPage';
import { VoiceAiAssistant } from './components/VoiceAiAssistant';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [bookingTab, setBookingTab] = useState<BookingTab>('drone');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [location, setLocation] = useState<string>(INDIAN_LOCATIONS[0]);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [a11y, setA11y] = useState<AccessibilitySettings>({
    fontScale: 'normal',
    highContrast: false,
  });

  const [user, setUser] = useState<UserSession | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [voiceAiOpen, setVoiceAiOpen] = useState(false);
  const [voicePrompt, setVoicePrompt] = useState<string | null>(null);

  const openVoiceAi = (initialTopic?: string) => {
    setVoicePrompt(initialTopic ?? null);
    setVoiceAiOpen(true);
  };

  const [cart, setCart] = useState<CartItem[]>([
    { product: MARKETPLACE_PRODUCTS[0], quantity: 1 },
  ]);
  const [wishlist, setWishlist] = useState<MarketplaceProduct[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [bookings, setBookings] = useState<BookingRecord[]>([
    {
      id: 'KC-DRN-4021',
      type: 'drone',
      title: 'Drone: Nano Urea Foliar Spray',
      provider: 'VayuKrishi Drone Pilots',
      location: INDIAN_LOCATIONS[0],
      date: '2026-12-02',
      slot: '06:30 AM – 09:00 AM',
      areaOrDuration: '4 Acres',
      estimatedTotal: 1920,
      status: 'Demo Preview Confirmed',
      createdAt: 'Session Sample',
    },
  ]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const handleSelectLocation = (newLoc: string) => {
    setLocation(newLoc);
    const { parsed, profile } = getStateAgroProfile(newLoc);
    const forecast = getRegionalWeather7Day(newLoc);
    const mandis = getRegionalMandiRecords(newLoc, MANDI_RECORDS);
    const topMandi = mandis[0];
    const peakRain = [...forecast].sort((a, b) => b.rainProbPct - a.rainProbPct)[0];

    setNotifications((prev) => {
      const customBookings = prev.filter((n) => n.category === 'Booking');
      const regionalNotifs: NotificationItem[] = [
        {
          id: `n-weather-${Date.now()}`,
          title: `Weather Alert · ${parsed.place} (Demo)`,
          detail: `${forecast[0].tempMax}°C today; ${peakRain.day} shows ${peakRain.rainProbPct}% rain chance. ${profile.defaultCrop} spray check active.`,
          time: 'Updated now',
          category: 'Weather',
          read: false,
        },
        {
          id: `n-mandi-${Date.now()}`,
          title: `Nearby Mandi · ${parsed.state} (Demo)`,
          detail: topMandi
            ? `${topMandi.crop} modal rate at ${topMandi.mandiName}: ₹${topMandi.modalPrice.toLocaleString('en-IN')}/${topMandi.unit} (${topMandi.distanceKm} km).`
            : `Updated sample APMC benchmarks for ${parsed.state}.`,
          time: 'Updated now',
          category: 'Mandi',
          read: false,
        },
        {
          id: `n-scheme-${Date.now()}`,
          title: `${parsed.state} DBT Highlight`,
          detail: `${profile.stateSchemeName} (${profile.stateSchemePortal}).`,
          time: 'Active',
          category: 'Scheme',
          read: true,
        },
      ];
      return [...customBookings, ...regionalNotifs];
    });
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  // Apply Pan-India Accessibility classes on root element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('a11y-large', 'a11y-xlarge', 'a11y-high-contrast');
    if (a11y.fontScale === 'large') root.classList.add('a11y-large');
    if (a11y.fontScale === 'xlarge') root.classList.add('a11y-xlarge');
    if (a11y.highContrast) root.classList.add('a11y-high-contrast');
  }, [a11y]);

  const handleSpeakPageSummary = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Voice read-aloud is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];
    const t = TRANSLATIONS[language];
    const summary = `${t.brand}. ${t.heroHeading}. ${t.heroSubheading}. Location: ${location}.`;
    const utter = new SpeechSynthesisUtterance(summary);
    utter.lang = langMeta.speechLocale;
    window.speechSynthesis.speak(utter);
    showToast(`Reading summary in ${langMeta.nativeName}`);
  };

  const navigate = (page: PageId, tab?: BookingTab) => {
    if (tab) setBookingTab(tab);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: MarketplaceProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added "${product.name}" to cart`);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleToggleWishlist = (product: MarketplaceProduct) => {
    setWishlist((prev) => {
      const exists = prev.some((w) => w.id === product.id);
      if (exists) {
        showToast('Removed from wishlist');
        return prev.filter((w) => w.id !== product.id);
      }
      showToast('Saved to wishlist');
      return [...prev, product];
    });
  };

  const handleAddBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Demo Booking Preview (${record.id})`,
        detail: `${record.title} scheduled for ${record.date} (${record.slot}).`,
        time: 'Just now',
        category: 'Booking',
        read: false,
      },
      ...prev,
    ]);
    showToast(`Demo booking ${record.id} created`);
  };

  const handleAddCommunityPost = (title: string, crop: string, body: string) => {
    const newPost: CommunityPost = {
      id: `cp-${Date.now()}`,
      author: user?.name || 'Guest Farmer',
      location,
      crop,
      title,
      body,
      repliesCount: 0,
      upvotes: 1,
      timeAgo: 'Just now',
      expertVerified: false,
    };
    setCommunityPosts((prev) => [newPost, ...prev]);
    showToast('Question posted to Farmer Community (Demo)');
  };

  const handleUpvotePost = (id: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p))
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#132217]">
      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        language={language}
        onChangeLanguage={(lang) => {
          setLanguage(lang);
          const meta = INDIA_LANGUAGES.find((l) => l.code === lang);
          showToast(`Language switched to ${meta ? `${meta.nativeName} (${meta.name})` : lang.toUpperCase()}`);
        }}
        a11y={a11y}
        onChangeA11y={setA11y}
        onSpeakPageSummary={handleSpeakPageSummary}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={() => {
          setUser(null);
          showToast('Signed out of demo session');
        }}
        onOpenVoiceAi={() => openVoiceAi()}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            <HeroSearch
              language={language}
              location={location}
              onOpenLocationPicker={() => setLocationPickerOpen(true)}
              onNavigate={navigate}
              onOpenVoiceAi={openVoiceAi}
            />
            <QuickAccessSection language={language} onNavigate={navigate} />
            <ExploreCategoriesSection language={language} onNavigate={navigate} />
            <HomeSections
              location={location}
              onNavigate={navigate}
              onAddToCart={handleAddToCart}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onOpenVoiceAi={openVoiceAi}
            />
          </>
        )}

        {activePage === 'services' && (
          <ServicesDirectoryPage language={language} onNavigate={navigate} />
        )}

        {activePage === 'ai-assistant' && (
          <AiAssistantPage language={language} location={location} onNavigate={navigate} />
        )}

        {activePage === 'disease-detection' && (
          <DiseaseDetectionPage language={language} onNavigate={navigate} />
        )}

        {activePage === 'weather' && (
          <WeatherPage
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            onNavigate={navigate}
            onOpenVoiceAi={openVoiceAi}
          />
        )}

        {activePage === 'mandi' && (
          <MandiPage
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'marketplace' && (
          <MarketplacePage
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onOpenVoiceAi={openVoiceAi}
          />
        )}

        {activePage === 'crop-soil' && (
          <CropSoilPage
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'schemes' && (
          <SchemesPage
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'finance' && <FinancePage onNavigate={navigate} />}

        {activePage === 'bookings' && (
          <BookingsPage
            initialTab={bookingTab}
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            bookings={bookings}
            onAddBooking={handleAddBooking}
            onNavigate={navigate}
          />
        )}

        {activePage === 'community' && (
          <CommunityPage
            onNavigate={navigate}
            posts={communityPosts}
            onAddPost={handleAddCommunityPost}
            onUpvote={handleUpvotePost}
          />
        )}

        {activePage === 'tech' && (
          <TechPage
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'dairy' && <DairyPage onNavigate={navigate} />}

        {activePage === 'dashboards' && (
          <DashboardsPage
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            user={user}
            bookings={bookings}
            notifications={notifications}
            onNavigate={navigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {activePage === 'about' && <AboutPage onNavigate={navigate} />}

        {activePage === 'contact' && <ContactPage onNavigate={navigate} />}
      </main>

      <IndiaLocationModal
        isOpen={locationPickerOpen}
        currentLocation={location}
        onSelectLocation={(loc) => {
          handleSelectLocation(loc);
          showToast(`Location updated to ${loc}`);
        }}
        onClose={() => setLocationPickerOpen(false)}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        currentUser={user}
        onLogin={(session) => {
          setUser(session);
          handleSelectLocation(session.location);
          showToast(`Signed in as ${session.name} (${session.role})`);
        }}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        wishlist={wishlist}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onAddFromWishlist={(prod) => {
          handleAddToCart(prod);
          setWishlist((prev) => prev.filter((w) => w.id !== prod.id));
        }}
        onToggleWishlist={handleToggleWishlist}
        onClearCart={() => setCart([])}
      />

      <VoiceAiAssistant
        isOpen={voiceAiOpen}
        onOpen={() => openVoiceAi()}
        onClose={() => setVoiceAiOpen(false)}
        language={language}
        location={location}
        initialPrompt={voicePrompt}
        onConsumeInitialPrompt={() => setVoicePrompt(null)}
        onNavigate={navigate}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-18 md:bottom-20 right-4 z-50 px-4 py-2.5 rounded-xl bg-[#132217] text-white text-xs font-semibold shadow-lg border border-white/10"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
