import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Heart,
  Search,
  ShoppingCart,
  Star,
  X,
  Sprout,
  Mic,
} from 'lucide-react';
import { MarketplaceCategory, MarketplaceProduct, PageId } from '../../types';
import { MARKETPLACE_PRODUCTS } from '../../data/platformData';
import { ProductVisualCard } from '../ProductVisualFallback';

const CATEGORIES: MarketplaceCategory[] = [
  'All',
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Insecticides',
  'Farming Equipment',
  'Tractors',
  'Irrigation Equipment',
  'Organic Products',
  'Animal Feed',
  'Gardening Products',
];

interface MarketplacePageProps {
  onNavigate: (page: PageId) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
  wishlist: MarketplaceProduct[];
  onToggleWishlist: (product: MarketplaceProduct) => void;
  onOpenVoiceAi?: (initialTopic?: string) => void;
}

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  onNavigate,
  onAddToCart,
  wishlist,
  onToggleWishlist,
  onOpenVoiceAi,
}) => {
  const [selectedCat, setSelectedCat] = useState<MarketplaceCategory>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [detailProduct, setDetailProduct] = useState<MarketplaceProduct | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = MARKETPLACE_PRODUCTS.filter((p) => {
      const catOk = selectedCat === 'All' || p.category === selectedCat;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [selectedCat, search, sortBy]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
            KrishiConnect Agriculture Marketplace
          </h1>
          <p className="text-xs text-[#5A6B5F] mt-1">
            Seeds, fertilizers, crop protection, tractors, irrigation kits, organic inputs &amp; livestock feed
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DCE4D7] bg-white">
            <Search className="w-4 h-4 text-[#5A6B5F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or sellers..."
              className="text-sm outline-none w-44 sm:w-56"
            />
          </div>
          <select
            aria-label="Sort Products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 rounded-xl border border-[#DCE4D7] bg-white text-xs font-semibold"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-[#E8EFE4]">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedCat === cat
                ? 'bg-[#15803D] text-white'
                : 'bg-[#F2F5F0] text-[#3D4E42] hover:bg-[#E4ECE0]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE4D7] rounded-2xl p-10 text-center space-y-3">
          <Sprout className="w-9 h-9 text-[#15803D] mx-auto" />
          <p className="text-base font-bold text-[#132217]">No matching agricultural products found</p>
          <p className="text-xs text-[#5A6B5F]">
            Try clearing your search term or switching back to All Categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('All');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((product) => {
            const isSaved = wishlist.some((w) => w.id === product.id);
            return (
              <div
                key={product.id}
                className="bg-white border border-[#DCE4D7] rounded-2xl overflow-hidden flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div>
                  <div
                    onClick={() => setDetailProduct(product)}
                    className="relative h-48 bg-[#F2F5F0] flex items-center justify-center overflow-hidden cursor-pointer"
                  >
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
                      aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                      onClick={() => onToggleWishlist(product)}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-lg bg-white/95 border border-[#DCE4D7] ${
                        isSaved ? 'text-red-600' : 'text-[#5A6B5F]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] font-medium text-[#5A6B5F]">
                      {product.category} · {product.stockStatus}
                    </p>
                    <button
                      type="button"
                      onClick={() => setDetailProduct(product)}
                      className="text-left font-semibold text-sm text-[#132217] hover:text-[#15803D] leading-snug line-clamp-2"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs text-[#5A6B5F] line-clamp-1">{product.shortSpec}</p>
                    <div className="flex items-center gap-1.5 text-xs text-[#3D4E42] pt-1">
                      <Star className="w-3.5 h-3.5 text-[#D97706] fill-current" />
                      <span className="font-semibold tabular-nums">{product.rating}</span>
                      <span className="text-[#5A6B5F] tabular-nums">({product.reviewsCount})</span>
                      <span className="text-[#5A6B5F] truncate">· {product.seller}</span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[#F0F4ED] flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-base text-[#132217] tabular-nums">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <span className="ml-1.5 text-xs text-[#7A8A7E] line-through tabular-nums">
                      ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToCart(product)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCE4D7] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#5A6B5F]">
                  {detailProduct.category} · {detailProduct.seller} ({detailProduct.sellerLocation})
                </p>
                <h2 className="font-display font-bold text-xl text-[#132217] mt-0.5">
                  {detailProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="p-1.5 rounded-lg hover:bg-[#F2F5F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-56 w-full rounded-xl overflow-hidden border border-[#DCE4D7] bg-[#F2F5F0]">
              <ProductVisualCard
                id={detailProduct.id}
                name={detailProduct.name}
                category={detailProduct.category}
                image={detailProduct.image}
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
              />
            </div>

            <p className="text-sm text-[#3D4E42] leading-relaxed">{detailProduct.description}</p>
            <p className="text-xs font-medium text-[#15803D]">{detailProduct.shortSpec}</p>
            <div className="pt-3 border-t border-[#E8EFE4] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono font-bold text-2xl text-[#132217] tabular-nums">
                  ₹{detailProduct.price.toLocaleString('en-IN')}
                </span>
                <span className="ml-2 text-xs text-[#5A6B5F]">per {detailProduct.unit}</span>
              </div>
              <div className="flex items-center gap-2">
                {onOpenVoiceAi && (
                  <button
                    type="button"
                    onClick={() => {
                      const prodName = detailProduct.name;
                      setDetailProduct(null);
                      onOpenVoiceAi(`Explain in detail how to use ${prodName}, exact dosage or setup, precautions, and best crop stage.`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#15803D] bg-[#EBF3E8] hover:bg-[#DCEAD7] text-[#15803D] text-xs font-semibold cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Ask AI Usage</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(detailProduct);
                    setDetailProduct(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold cursor-pointer"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
