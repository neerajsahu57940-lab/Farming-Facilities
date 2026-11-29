import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  MapPin,
  Mic,
  Search,
  ArrowRight,
  Clock,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';
import { BookingTab, LanguageCode, PageId } from '../types';
import { INDIA_LANGUAGES, TRANSLATIONS } from '../data/translations';
import {
  EXPERTS_LIST,
  FAQ_ITEMS,
  GENERATED_IMAGES,
  GOVT_SCHEMES,
  MANDI_RECORDS,
  MARKETPLACE_PRODUCTS,
  QUICK_ACCESS_SERVICES,
  SERVICE_CATEGORIES,
} from '../data/platformData';
import { IconRenderer } from './IconRenderer';

interface SearchEntry {
  id: string;
  label: string;
  subtitle: string;
  category: 'Crops' | 'Products' | 'Services' | 'Schemes' | 'Mandis' | 'Experts' | 'Questions';
  targetPage: PageId;
  bookingTab?: BookingTab;
}

interface HeroSearchProps {
  language: LanguageCode;
  location: string;
  onOpenLocationPicker: () => void;
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
  onOpenVoiceAi?: (initialTopic?: string) => void;
}

export const HeroSearch: React.FC<HeroSearchProps> = ({
  language,
  location,
  onOpenLocationPicker,
  onNavigate,
  onOpenVoiceAi,
}) => {
  const t = TRANSLATIONS[language];
  const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];

  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Wheat Mandi Price',
    'Drone Spraying Booking',
    'PM-KISAN e-KYC',
  ]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchIndex = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [];

    QUICK_ACCESS_SERVICES.forEach((s) => {
      list.push({
        id: `srv-${s.id}`,
        label: s.title,
        subtitle: s.shortDesc,
        category: 'Services',
        targetPage: s.targetPage,
        bookingTab: s.bookingTab,
      });
    });

    SERVICE_CATEGORIES.forEach((cat) => {
      cat.features.forEach((f) => {
        list.push({
          id: `feat-${f.id}`,
          label: f.title,
          subtitle: `${cat.title} · ${f.description}`,
          category: 'Services',
          targetPage: f.targetPage,
          bookingTab: f.bookingTab,
        });
      });
    });

    MARKETPLACE_PRODUCTS.forEach((p) => {
      list.push({
        id: `prod-${p.id}`,
        label: p.name,
        subtitle: `${p.category} · ₹${p.price} · ${p.seller}`,
        category: 'Products',
        targetPage: 'marketplace',
      });
    });

    MANDI_RECORDS.forEach((m) => {
      list.push({
        id: `mandi-${m.id}`,
        label: `${m.crop} — ${m.mandiName}`,
        subtitle: `Modal ₹${m.modalPrice}/${m.unit} · ${m.state}`,
        category: 'Mandis',
        targetPage: 'mandi',
      });
      list.push({
        id: `crop-${m.id}`,
        label: `${m.crop} (${m.variety})`,
        subtitle: 'Crop Advisory, Mandi Rate & Calendar',
        category: 'Crops',
        targetPage: 'crop-soil',
      });
    });

    GOVT_SCHEMES.forEach((sc) => {
      list.push({
        id: `sch-${sc.id}`,
        label: sc.name,
        subtitle: sc.benefitSummary,
        category: 'Schemes',
        targetPage: 'schemes',
      });
    });

    EXPERTS_LIST.forEach((ex) => {
      list.push({
        id: `exp-${ex.id}`,
        label: ex.name,
        subtitle: `${ex.title} · ₹${ex.feeInr} consultation`,
        category: 'Experts',
        targetPage: 'bookings',
        bookingTab: 'expert',
      });
    });

    FAQ_ITEMS.forEach((fq, idx) => {
      list.push({
        id: `faq-${idx}`,
        label: fq.q,
        subtitle: fq.a,
        category: 'Questions',
        targetPage: 'community',
      });
    });

    return list;
  }, []);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return searchIndex
      .filter((item) => {
        const matchesCat = activeFilter === 'All' || item.category === activeFilter;
        if (!matchesCat) return false;
        if (!q) return true;
        return (
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [query, activeFilter, searchIndex]);

  const handleSelectEntry = (entry: SearchEntry) => {
    setRecentSearches((prev) => [entry.label, ...prev.filter((x) => x !== entry.label)].slice(0, 5));
    setShowSuggestions(false);
    onNavigate(entry.targetPage, entry.bookingTab);
  };

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredResults.length > 0) {
      handleSelectEntry(filteredResults[0]);
    } else {
      onNavigate('services');
    }
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceMessage('Voice recognition is unavailable in this browser. Type your query or open AI Assistant.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = langMeta.speechLocale;
      recognition.interimResults = false;
      setIsListening(true);
      setVoiceMessage(`Listening in ${langMeta.name}... speak crop, mandi, or service name.`);

      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript || '';
        if (spoken) {
          setQuery(spoken);
          setShowSuggestions(true);
          setVoiceMessage(null);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceMessage('Could not capture voice input. Please try typing or check microphone permissions.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceMessage('Microphone permission denied or unsupported.');
    }
  };

  const popularQueries = [
    { label: 'Wheat Mandi Rate', page: 'mandi' as PageId },
    { label: 'Leaf Disease Scan', page: 'disease-detection' as PageId },
    { label: 'Book Spray Drone', page: 'bookings' as PageId, tab: 'drone' as BookingTab },
    { label: 'PM-KISAN Eligibility', page: 'schemes' as PageId },
    { label: 'Nano Urea & Seeds', page: 'marketplace' as PageId },
  ];

  const shortcutLinks = [
    { label: 'AI Chat', icon: 'Bot', page: 'ai-assistant' as PageId },
    { label: '7-Day Weather', icon: 'CloudSun', page: 'weather' as PageId },
    { label: 'NPK Calculator', icon: 'FlaskConical', page: 'crop-soil' as PageId },
    { label: 'Rent Tractor', icon: 'Tractor', page: 'bookings' as PageId, tab: 'equipment' as BookingTab },
  ];

  return (
    <section className="relative bg-[#132217] text-white overflow-visible">
      <div className="absolute inset-0 overflow-hidden">
        {!heroImgFailed ? (
          <img
            src={GENERATED_IMAGES.heroFarm}
            alt="Lush Indian agricultural fields with precision spray drone at sunrise"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-55"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#132217] via-[#1B3A24] to-[#23492D]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1B11]/80 via-[#132217]/65 to-[#132217]/95" />
      </div>

      <div className="relative max-w-[1280px] mx-auto px-4 lg:px-8 pt-12 pb-14 md:pt-16 md:pb-20">
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-medium text-[#BBF7D0] tracking-wide mb-3">
            KrishiConnect India · All 28 States, 8 Union Territories &amp; 23 Languages
          </p>
          <h1
            className="font-display font-bold text-3xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            {t.heroHeading}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#E2EDE5] max-w-2xl leading-relaxed">
            {t.heroSubheading}
          </p>
        </div>

        {/* Main Global Search Card */}
        <div
          ref={searchContainerRef}
          className="mt-8 bg-white text-[#132217] rounded-2xl shadow-2xl border border-[#DCE4D7] p-4 sm:p-5"
        >
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-3 border-b border-[#EEF3EB]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A6B5F] shrink-0 mr-1" aria-hidden="true" />
            {['All', 'Services', 'Crops', 'Products', 'Mandis', 'Schemes', 'Experts', 'Questions'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeFilter === cat
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#F2F5F0] text-[#3D4E42] hover:bg-[#E5EBE1]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmitSearch} className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            {/* Pan-India Village / City / PIN Selector Trigger */}
            <button
              type="button"
              onClick={onOpenLocationPicker}
              className="lg:col-span-3 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7] hover:border-[#15803D] text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin className="w-4.5 h-4.5 text-[#15803D] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#5A6B5F]">{t.locationLabel}</span>
                  <span className="block text-sm font-semibold text-[#132217] truncate">
                    {location}
                  </span>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-[#5A6B5F] shrink-0" aria-hidden="true" />
            </button>

            {/* Search Input + Voice Search */}
            <div className="lg:col-span-7 relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#DCE4D7] bg-white focus-within:border-[#15803D] focus-within:ring-2 focus-within:ring-[#15803D]/15">
              <Search className="w-5 h-5 text-[#5A6B5F] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={t.searchPlaceholder}
                aria-label="Global farming search"
                className="w-full text-sm sm:text-base text-[#132217] placeholder:text-[#7A8A7E] bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                aria-label="Voice Search"
                title={`Voice Search (${langMeta.name})`}
                className={`p-2 rounded-lg transition-colors shrink-0 ${
                  isListening
                    ? 'bg-[#B45309] text-white'
                    : 'bg-[#F2F5F0] text-[#15803D] hover:bg-[#E2ECDE]'
                }`}
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
              </button>

              {showSuggestions && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#DCE4D7] rounded-xl shadow-2xl p-3 z-50 max-h-96 overflow-y-auto">
                  {!query.trim() && recentSearches.length > 0 && (
                    <div className="pb-2.5 mb-2.5 border-b border-[#EEF3EB]">
                      <p className="text-[11px] font-semibold text-[#5A6B5F] mb-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" /> Recent Searches
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {recentSearches.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setQuery(item)}
                            className="text-xs px-2.5 py-1 rounded-md bg-[#F2F5F0] hover:bg-[#E4ECE0] text-[#132217]"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] font-semibold text-[#5A6B5F] mb-1.5">
                    {query.trim() ? 'Matching Results' : 'Suggested Modules & Crops'}
                  </p>
                  {filteredResults.length === 0 ? (
                    <p className="text-xs text-[#5A6B5F] py-3">
                      No direct matches found. Try searching "Wheat", "Drone", "PM-KISAN", or press Search.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F0F4ED]">
                      {filteredResults.map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => handleSelectEntry(entry)}
                          className="w-full py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-[#F7FAF5] rounded-lg text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#132217] truncate">{entry.label}</p>
                            <p className="text-xs text-[#5A6B5F] truncate">{entry.subtitle}</p>
                          </div>
                          <span className="text-[11px] font-medium text-[#15803D] shrink-0">
                            {entry.category} →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="lg:col-span-2 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{t.searchButton}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {voiceMessage && (
            <p className="mt-2.5 text-xs text-[#B45309] font-medium">{voiceMessage}</p>
          )}

          <div className="mt-4 pt-3.5 border-t border-[#EEF3EB] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="font-semibold text-[#5A6B5F]">{t.popularSearchesLabel}</span>
              {popularQueries.map((pq) => (
                <button
                  key={pq.label}
                  type="button"
                  onClick={() => onNavigate(pq.page, pq.tab)}
                  className="text-[#15803D] hover:underline font-medium whitespace-nowrap"
                >
                  {pq.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#5A6B5F]">{t.quickShortcutsLabel}</span>
              {onOpenVoiceAi && (
                <button
                  type="button"
                  onClick={() => onOpenVoiceAi()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EBF3E8] hover:bg-[#DCEAD7] text-[#15803D] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Voice AI Explain</span>
                </button>
              )}
              {shortcutLinks.map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => onNavigate(sc.page, sc.tab)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F2F5F0] hover:bg-[#E4ECE0] text-[#132217] font-medium transition-colors whitespace-nowrap"
                >
                  <IconRenderer name={sc.icon} className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>{sc.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
