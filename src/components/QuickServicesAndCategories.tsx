import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { BookingTab, LanguageCode, PageId, CategoryFeatureItem } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { QUICK_ACCESS_SERVICES, SERVICE_CATEGORIES } from '../data/platformData';
import { IconRenderer } from './IconRenderer';

interface QuickServicesProps {
  language: LanguageCode;
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
}

export const QuickAccessSection: React.FC<QuickServicesProps> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];

  return (
    <section className="bg-white border-b border-[#DCE4D7] py-10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">Direct Service Entry</p>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#132217]">
              {t.quickAccessTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="text-xs font-semibold text-[#15803D] hover:underline inline-flex items-center gap-1"
          >
            <span>Browse All 10 Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Horizontal scrollable on mobile, clean 4x4 / 8x2 grid on desktop */}
        <div className="flex md:grid md:grid-cols-4 lg:grid-cols-8 gap-3 overflow-x-auto no-scrollbar pb-2 md:pb-0">
          {QUICK_ACCESS_SERVICES.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => onNavigate(srv.targetPage, srv.bookingTab)}
              className="group min-w-[148px] md:min-w-0 p-3.5 rounded-2xl border border-[#E2EAE0] bg-[#FAFAF7] hover:bg-white hover:border-[#15803D] hover:-translate-y-0.5 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <span
                className={`w-10 h-10 rounded-xl ${srv.accentTint} flex items-center justify-center mb-3 transition-transform group-hover:scale-105`}
              >
                <IconRenderer name={srv.icon} className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-[#132217] leading-snug">{srv.title}</h3>
                <p className="text-[11px] text-[#5A6B5F] mt-1 leading-snug line-clamp-2">
                  {srv.shortDesc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

interface ExploreCategoriesProps {
  language: LanguageCode;
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
  showAllByDefault?: boolean;
}

export const ExploreCategoriesSection: React.FC<ExploreCategoriesProps> = ({
  language,
  onNavigate,
  showAllByDefault = false,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedCatId, setSelectedCatId] = useState<string>(showAllByDefault ? 'ALL' : 'cat-ai');
  const [detailFeature, setDetailFeature] = useState<CategoryFeatureItem | null>(null);

  const visibleCategories =
    selectedCatId === 'ALL'
      ? SERVICE_CATEGORIES
      : SERVICE_CATEGORIES.filter((c) => c.id === selectedCatId);

  return (
    <section className="bg-[#FAFAF7] py-14 border-b border-[#DCE4D7]">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">Complete Ecosystem Directory</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
              {t.exploreServicesTitle}
            </h2>
            <p className="text-sm text-[#47544B] mt-1">
              10 specialized agricultural divisions with dedicated interactive tools and booking workflows.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCatId(selectedCatId === 'ALL' ? 'cat-ai' : 'ALL')}
            className="px-4 py-2 rounded-xl border border-[#DCE4D7] bg-white hover:bg-[#F2F5F0] text-xs font-semibold text-[#132217] transition-colors"
          >
            {selectedCatId === 'ALL' ? 'Focus Single Category' : 'Expand All 10 Categories'}
          </button>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          <button
            type="button"
            onClick={() => setSelectedCatId('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedCatId === 'ALL'
                ? 'bg-[#15803D] text-white'
                : 'bg-white border border-[#DCE4D7] text-[#3D4E42] hover:bg-[#F2F5F0]'
            }`}
          >
            All Categories (10)
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCatId(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCatId === cat.id
                  ? 'bg-[#15803D] text-white'
                  : 'bg-white border border-[#DCE4D7] text-[#3D4E42] hover:bg-[#F2F5F0]'
              }`}
            >
              {cat.code}. {cat.title}
            </button>
          ))}
        </div>

        {/* Categories Content */}
        <div className="space-y-10">
          {visibleCategories.map((cat) => (
            <div key={cat.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#E2EAE0]">
                <div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[#132217]">
                    {cat.code}. {cat.title}
                  </h3>
                  <p className="text-xs text-[#5A6B5F]">{cat.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(cat.targetPage)}
                  className="text-xs font-semibold text-[#15803D] hover:underline inline-flex items-center gap-1"
                >
                  <span>Open {cat.title} Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cat.features.map((feat) => (
                  <div
                    key={feat.id}
                    className="group relative bg-white border border-[#DCE4D7] rounded-2xl p-5 flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md hover:border-[#15803D]/50 transition-all overflow-hidden"
                  >
                    {/* Subtle botanical corner motif */}
                    <svg
                      viewBox="0 0 80 80"
                      aria-hidden="true"
                      className="absolute -right-3 -top-3 w-20 h-20 text-[#EBF3E8] pointer-events-none"
                    >
                      <circle cx="52" cy="28" r="32" fill="currentColor" />
                    </svg>

                    <div className="relative space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="w-10 h-10 rounded-xl bg-[#F2F5F0] text-[#15803D] flex items-center justify-center">
                          <IconRenderer name={feat.icon} className="w-5 h-5" />
                        </span>
                        <span className="text-[11px] font-medium text-[#5A6B5F]">
                          {feat.highlightTag}
                        </span>
                      </div>

                      <h4 className="font-display font-bold text-base text-[#132217]">
                        {feat.title}
                      </h4>
                      <p className="text-xs text-[#47544B] leading-relaxed">
                        {feat.description}
                      </p>
                    </div>

                    <div className="relative pt-4 mt-4 border-t border-[#F0F4ED] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailFeature(feat)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#47544B] hover:text-[#132217]"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(feat.targetPage, feat.bookingTab)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EBF3E8] hover:bg-[#15803D] text-[#15803D] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Quick Details Modal */}
      {detailFeature && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCE4D7] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#EBF3E8] text-[#15803D] flex items-center justify-center">
                <IconRenderer name={detailFeature.icon} className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs text-[#5A6B5F]">{detailFeature.highlightTag}</p>
                <h3 className="font-display font-bold text-lg text-[#132217]">{detailFeature.title}</h3>
              </div>
            </div>
            <p className="text-sm text-[#3D4E42] leading-relaxed">{detailFeature.description}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDetailFeature(null)}
                className="px-4 py-2 rounded-lg border border-[#DCE4D7] text-xs font-semibold text-[#3D4E42]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailFeature.targetPage;
                  const tab = detailFeature.bookingTab;
                  setDetailFeature(null);
                  onNavigate(target, tab);
                }}
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
              >
                Launch Module →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export const ServicesDirectoryPage: React.FC<{
  language: LanguageCode;
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
}> = ({ language, onNavigate }) => (
  <div className="pb-16">
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 pt-6">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>
    </div>
    <ExploreCategoriesSection language={language} onNavigate={onNavigate} showAllByDefault />
  </div>
);
