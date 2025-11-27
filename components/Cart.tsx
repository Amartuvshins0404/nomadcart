
import React, { useMemo } from 'react';
import { Product, CartItem, FORMAT_CURRENCY } from '../types';
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck, ShoppingBag, Gift } from 'lucide-react';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export const Cart: React.FC<CartProps> = ({ 
  items, 
  onUpdateQuantity, 
  onRemoveItem, 
  onCheckout,
  onContinueShopping
}) => {
  
  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const FREE_SHIPPING_THRESHOLD = 500000;
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 5000;
  const total = subtotal + shippingCost;
  const progressToFree = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const amountToFree = FREE_SHIPPING_THRESHOLD - subtotal;

  if (items.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 animate-fade-in">
        <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mb-6 relative">
            <ShoppingBag className="w-16 h-16 text-gray-300" />
            <div className="absolute top-0 right-0 w-8 h-8 bg-brand-orange rounded-full animate-bounce" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Таны сагс хоосон байна</h2>
        <p className="text-gray-500 mb-8 text-center max-w-xs">Та сагсандаа бараа нэмээгүй байна.</p>
        <button 
          onClick={onContinueShopping}
          className="px-8 py-4 bg-brand-blue text-white rounded-2xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all active:scale-95 flex items-center gap-2"
        >
          Дэлгүүр хэсэх <ArrowRight size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="pb-32 animate-slide-up bg-[#F5F5F7] min-h-screen">
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Миний Сагс <span className="text-gray-400 text-lg">({items.length})</span></h1>
        </div>

        {/* Free Shipping Progress */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Truck size={16} className="text-brand-blue" />
                    {amountToFree > 0 ? `${FORMAT_CURRENCY(amountToFree)} нэмж аваад Үнэгүй Хүргүүлээрэй` : 'Танд Үнэгүй Хүргэлт үйлчилж байна! 🎉'}
                </span>
                <span className="text-xs font-bold text-gray-400">{Math.round(progressToFree)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-brand-blue transition-all duration-1000 ease-out rounded-full relative" 
                    style={{ width: `${progressToFree}%` }}
                >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </div>
            </div>
        </div>

        {/* Cart Items List */}
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="group bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 transition-all hover:shadow-md">
              {/* Image */}
              <div className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </div>

              {/* Details */}
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 line-clamp-1 pr-4">{item.name}</h3>
                    <button 
                        onClick={() => onRemoveItem(item.id)}
                        className="text-gray-300 hover:text-red-500 p-1 -mr-2 transition-colors"
                    >
                        <Trash2 size={18} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">{item.category} • {item.sku}</p>
                </div>

                <div className="flex items-end justify-between mt-2">
                  <p className="font-bold text-brand-blue text-lg">{FORMAT_CURRENCY(item.price)}</p>
                  
                  {/* Quantity Control */}
                  <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 h-9">
                    <button 
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="w-9 h-full flex items-center justify-center text-gray-500 hover:text-gray-900 active:bg-gray-200 rounded-l-lg transition-colors"
                    >
                        <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-gray-900">{item.quantity}</span>
                    <button 
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="w-9 h-full flex items-center justify-center text-gray-500 hover:text-gray-900 active:bg-gray-200 rounded-r-lg transition-colors"
                    >
                        <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-4 uppercase tracking-wider text-sm">Захиалгын мэдээлэл</h3>
            
            {/* Promo Code */}
            <div className="flex gap-2 mb-6">
                <div className="relative flex-1">
                    <Gift className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                        type="text" 
                        placeholder="Промо код" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-blue transition-colors"
                    />
                </div>
                <button className="px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-bold">Ашиглах</button>
            </div>

            <div className="space-y-3 pb-6 border-b border-gray-100 text-sm">
                <div className="flex justify-between text-gray-500">
                    <span>Дүн</span>
                    <span className="font-medium text-gray-900">{FORMAT_CURRENCY(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                    <span>Хүргэлт</span>
                    {shippingCost === 0 ? (
                        <span className="font-bold text-green-600">Үнэгүй</span>
                    ) : (
                        <span className="font-medium text-gray-900">{FORMAT_CURRENCY(shippingCost)}</span>
                    )}
                </div>
            </div>
            
            <div className="flex justify-between pt-4 items-center">
                <span className="font-bold text-gray-900 text-lg">Нийт</span>
                <span className="font-bold text-2xl text-brand-blue">{FORMAT_CURRENCY(total)}</span>
            </div>
        </div>

        {/* Trust Signals */}
        <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                <div className="bg-green-100 p-2 rounded-full text-green-600">
                    <ShieldCheck size={18} />
                </div>
                <div className="text-xs">
                    <p className="font-bold text-gray-900">Найдвартай төлбөр</p>
                    <p className="text-gray-500">QPay & Картаар</p>
                </div>
            </div>
            <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                    <Truck size={18} />
                </div>
                <div className="text-xs">
                    <p className="font-bold text-gray-900">Шуурхай Хүргэлт</p>
                    <p className="text-gray-500">УБ хотод 24-48 цагт</p>
                </div>
            </div>
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-xl border-t border-gray-100 z-40 md:max-w-7xl md:mx-auto">
        <div className="flex gap-4 max-w-4xl mx-auto">
            <div className="flex-1">
                <p className="text-xs text-gray-500 font-medium uppercase mb-0.5">Төлөх дүн</p>
                <p className="text-xl font-bold text-gray-900 leading-none">{FORMAT_CURRENCY(total)}</p>
            </div>
            <button 
                onClick={onCheckout}
                className="flex-1 bg-brand-blue text-white py-3.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
                Төлбөр төлөх <ArrowRight size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};