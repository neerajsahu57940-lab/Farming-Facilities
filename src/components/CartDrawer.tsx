import React, { useState } from 'react';
import { Heart, Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2 } from 'lucide-react';
import { CartItem, MarketplaceProduct } from '../types';
import { ProductVisualCard } from './ProductVisualFallback';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  wishlist: MarketplaceProduct[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onAddFromWishlist: (product: MarketplaceProduct) => void;
  onToggleWishlist: (product: MarketplaceProduct) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  wishlist,
  onUpdateQty,
  onRemoveItem,
  onAddFromWishlist,
  onToggleWishlist,
  onClearCart,
}) => {
  const [activeTab, setActiveTab] = useState<'cart' | 'wishlist'>('cart');
  const [orderPreview, setOrderPreview] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [deliveryVillage, setDeliveryVillage] = useState('');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const delivery = subtotal > 2000 || subtotal === 0 ? 0 : 120;
  const total = subtotal + delivery;

  const handleDemoCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !deliveryVillage.trim()) return;
    const refId = `KC-ORD-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderPreview(refId);
    onClearCart();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-[#DCE4D7] shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E8EFE4] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg text-[#132217]">Agri Cart &amp; Saved</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderPreview(null);
              onClose();
            }}
            aria-label="Close Cart Drawer"
            className="p-1.5 rounded-lg hover:bg-[#F2F5F0] text-[#3D4E42]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex gap-2 border-b border-[#E8EFE4] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'cart' ? 'bg-[#15803D] text-white' : 'bg-[#F2F5F0] text-[#3D4E42]'
            }`}
          >
            Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wishlist')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'wishlist' ? 'bg-[#15803D] text-white' : 'bg-[#F2F5F0] text-[#3D4E42]'
            }`}
          >
            Wishlist ({wishlist.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {orderPreview ? (
            <div className="p-5 rounded-xl bg-[#F2F5F0] border border-[#DCE4D7] text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" aria-hidden="true" />
              <p className="font-display font-bold text-base text-[#132217]">
                Demo Order Summary Created
              </p>
              <p className="text-xs font-mono text-[#15803D] font-semibold">{orderPreview}</p>
              <p className="text-xs text-[#47544B] leading-relaxed">
                This is a frontend demo order preview. No real payment was charged and no physical shipment was dispatched.
              </p>
              <button
                type="button"
                onClick={() => setOrderPreview(null)}
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
              >
                Continue Browsing
              </button>
            </div>
          ) : activeTab === 'cart' ? (
            cart.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <p className="text-sm font-semibold text-[#132217]">Your cart is empty</p>
                <p className="text-xs text-[#5A6B5F]">
                  Add certified seeds, fertilizers, or tools from the Marketplace.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-3 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7] flex items-start justify-between gap-3"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#DCE4D7] bg-white shrink-0">
                      <ProductVisualCard
                        id={product.id}
                        name={product.name}
                        category={product.category}
                        image={product.image}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-[#5A6B5F]">
                        {product.category} · {product.unit}
                      </p>
                      <p className="text-sm font-semibold text-[#132217] leading-snug mt-0.5">
                        {product.name}
                      </p>
                      <p className="text-xs font-mono font-semibold text-[#15803D] mt-1 tabular-nums">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#5A6B5F] hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center border border-[#DCE4D7] rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-[#F2F5F0]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-[#F2F5F0]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : wishlist.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Heart className="w-8 h-8 text-[#B45309]/40 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#132217]">No saved items yet</p>
              <p className="text-xs text-[#5A6B5F]">Save seeds or equipment for your upcoming season.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {wishlist.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7] flex items-center justify-between gap-3"
                >
                  <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#DCE4D7] bg-white shrink-0">
                    <ProductVisualCard
                      id={prod.id}
                      name={prod.name}
                      category={prod.category}
                      image={prod.image}
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#132217] truncate">{prod.name}</p>
                    <p className="text-xs font-mono text-[#15803D] mt-0.5 tabular-nums">
                      ₹{prod.price.toLocaleString('en-IN')} / {prod.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAddFromWishlist(prod)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(prod)}
                      aria-label="Remove from wishlist"
                      className="p-1.5 text-[#5A6B5F] hover:text-red-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Checkout Preview */}
        {activeTab === 'cart' && cart.length > 0 && !orderPreview && (
          <form onSubmit={handleDemoCheckout} className="p-5 border-t border-[#E8EFE4] bg-[#FAFAF7] space-y-3">
            <div className="space-y-1 text-xs text-[#47544B]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Village / FPO Delivery</span>
                <span className="font-mono tabular-nums">{delivery === 0 ? 'Free' : `₹${delivery}`}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#132217] pt-1.5 border-t border-[#DCE4D7]">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Receiver Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="px-2.5 py-2 rounded-lg border border-[#DCE4D7] bg-white text-xs outline-none focus:border-[#15803D]"
              />
              <input
                type="text"
                required
                placeholder="Village / Tehsil"
                value={deliveryVillage}
                onChange={(e) => setDeliveryVillage(e.target.value)}
                className="px-2.5 py-2 rounded-lg border border-[#DCE4D7] bg-white text-xs outline-none focus:border-[#15803D]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Generate Demo Order Summary
            </button>
            <p className="text-[11px] text-center text-[#5A6B5F]">
              Demo Preview Only · No real payment processed
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
