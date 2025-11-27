
import React, { useState, useEffect } from 'react';
import { Product, FORMAT_CURRENCY } from '../types';
import { ArrowLeft, Star, ShieldCheck, Truck, Sparkles, Share2, Heart } from 'lucide-react';
import { generateProductPitch } from '../services/geminiService';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  isLiked: boolean;
  onToggleWishlist: () => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ 
  product, 
  onBack, 
  onAddToCart, 
  onBuyNow,
  isLiked,
  onToggleWishlist
}) => {
  const [aiPitch, setAiPitch] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [activeImage, setActiveImage] = useState(product.image);

  // Combine main image + gallery
  const galleryImages = [product.image, ...(product.gallery || [])];

  useEffect(() => {
    // Scroll to top
    window.scrollTo(0, 0);
    setActiveImage(product.image);
  }, [product]);

  const handleAiAsk = async () => {
    setLoadingAi(true);
    const pitch = await generateProductPitch(product);
    setAiPitch(pitch);
    setLoadingAi(false);
  };

  return (
    <div className="pb-32 bg-white min-h-screen relative animate-slide-up">
      {/* Header (Absolute) */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20">
        <button onClick={onBack} className="bg-white/80 backdrop-blur-md p-2 rounded-full shadow-sm hover:bg-white transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-800" />
        </button>
        <div className="flex gap-2">
            <button 
                onClick={onToggleWishlist}
                className="bg-white/80 backdrop-blur-md p-2 rounded-full shadow-sm hover:bg-white transition-colors"
            >
                <Heart className={`w-6 h-6 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-800'}`} />
            </button>
             <button className="bg-white/80 backdrop-blur-md p-2 rounded-full shadow-sm hover:bg-white transition-colors">
                <Share2 className="w-6 h-6 text-gray-800" />
            </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="h-[55vh] w-full bg-gray-100 overflow-hidden relative">
        <img src={activeImage} alt={product.name} className="w-full h-full object-cover transition-all duration-300" />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Content Container */}
      <div className="px-5 py-8 -mt-10 bg-white rounded-t-[2.5rem] relative z-10 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8" />
        
        {/* Gallery Thumbnails (if more than 1 image) */}
        {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar mb-6 pb-2">
                {galleryImages.map((img, idx) => (
                    <button 
                        key={idx} 
                        onClick={() => setActiveImage(img)}
                        className={`relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImage === img ? 'border-brand-blue ring-2 ring-brand-blue/20' : 'border-gray-100 opacity-70 hover:opacity-100'}`}
                    >
                        <img src={img} className="w-full h-full object-cover" alt="" />
                    </button>
                ))}
            </div>
        )}

        {/* Title & Price */}
        <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-2">{product.name}</h1>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold text-brand-blue">{FORMAT_CURRENCY(product.price)}</span>
                    {product.originalPrice && (
                        <span className="text-lg text-gray-400 line-through">{FORMAT_CURRENCY(product.originalPrice)}</span>
                    )}
                </div>
                <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-bold text-gray-900 text-sm">{product.rating}</span>
                </div>
            </div>
        </div>

        {/* AI Section */}
        <div className="mb-8 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl opacity-50" />
          <div className="relative p-5 rounded-2xl border border-indigo-100/50">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="bg-white p-1.5 rounded-lg shadow-sm text-indigo-600">
                        <Sparkles className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-indigo-900 text-sm">NomadCart AI Зөвлөх</h3>
                </div>
                {!aiPitch && (
                     <button 
                        onClick={handleAiAsk}
                        disabled={loadingAi}
                        className="text-xs font-bold bg-white text-indigo-600 px-3 py-1.5 rounded-full shadow-sm hover:shadow-md transition-all"
                     >
                        {loadingAi ? 'Бодож байна...' : 'Зөвлөгөө авах'}
                     </button>
                )}
            </div>
            
            {aiPitch ? (
                <p className="text-sm text-indigo-900 leading-relaxed italic animate-fade-in">
                "{aiPitch}"
                </p>
            ) : (
                <p className="text-sm text-indigo-400">Танд энэ бүтээгдэхүүн хэрхэн зохих талаар зөвлөгөө аваарай.</p>
            )}
          </div>
        </div>

        {/* Quick Specs (Grid) */}
        {Object.keys(product.specs).length > 0 && (
            <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Үзүүлэлт</h3>
                <div className="grid grid-cols-2 gap-3">
                {Object.entries(product.specs).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <span className="text-xs text-gray-500 uppercase block mb-1">{key}</span>
                        <span className="text-sm font-bold text-gray-900">{value}</span>
                    </div>
                ))}
                </div>
            </div>
        )}

        {/* Rich Text Description */}
        <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Дэлгэрэнгүй</h3>
            <div 
                className="prose prose-sm prose-blue text-gray-600 max-w-none"
                dangerouslySetInnerHTML={{ __html: product.description }} 
            />
        </div>

        {/* Trust Signals */}
        <div className="border-t border-gray-100 pt-6">
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Хүргэлт & Баталгаа</h3>
            <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-full text-green-600"><ShieldCheck size={18} /></div>
                    <div>
                        <p className="text-sm font-bold text-gray-900">Оригинал Баталгаа</p>
                        <p className="text-xs text-gray-500">NomadCart-аас баталгаажсан</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Truck size={18} /></div>
                    <div>
                        <p className="text-sm font-bold text-gray-900">Шуурхай Хүргэлт</p>
                        <p className="text-xs text-gray-500">УБ хот дотор 24-48 цагт</p>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-xl border-t border-gray-100 flex items-center gap-3 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)] z-40 md:max-w-7xl md:mx-auto">
        <button 
          onClick={onToggleWishlist}
          className={`p-4 rounded-2xl border-2 font-bold transition-colors ${isLiked ? 'border-red-100 bg-red-50 text-red-500' : 'border-gray-100 text-gray-900 hover:bg-gray-50 hover:border-gray-200'}`}
        >
          <Heart className={`w-6 h-6 ${isLiked ? 'fill-red-500' : ''}`} />
        </button>
        <button 
          onClick={() => onAddToCart(product)}
          className="p-4 rounded-2xl border-2 border-gray-100 text-gray-900 font-bold hover:bg-gray-50 hover:border-gray-200 transition-colors"
        >
          <div className="w-6 h-6 flex items-center justify-center text-xl">+</div>
        </button>
        <button 
          onClick={() => onBuyNow(product)}
          className="flex-1 bg-brand-blue text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all active:scale-95 transform flex flex-col items-center justify-center leading-tight"
        >
          <span className="text-sm uppercase tracking-wide">Шууд Авах</span>
          <span className="text-xs opacity-90">{FORMAT_CURRENCY(product.price)}</span>
        </button>
      </div>
    </div>
  );
};