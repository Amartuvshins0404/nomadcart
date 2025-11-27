
import React from 'react';
import { Product, FORMAT_CURRENCY, Category, LayoutConfig } from '../types';
import { Filter, SlidersHorizontal, Sparkles, Flame, Heart } from 'lucide-react';

interface BentoGridProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  onFilterClick: () => void;
  activeCategory: string;
  onCategorySelect: (cat: string) => void;
  categories: Category[];
  layout: LayoutConfig;
  wishlist: string[];
  onToggleWishlist: (product: Product) => void;
}

// Maps for dynamic Tailwind classes to ensure PurgeCSS/JIT picks them up
const COL_SPAN_CLASSES: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
};

const ROW_SPAN_CLASSES: Record<number, string> = {
  1: 'md:row-span-1',
  2: 'md:row-span-2',
  3: 'md:row-span-3',
  4: 'md:row-span-4',
};

export const BentoGrid: React.FC<BentoGridProps> = ({ 
  products, 
  onProductClick, 
  onFilterClick,
  activeCategory,
  onCategorySelect,
  categories,
  layout,
  wishlist,
  onToggleWishlist
}) => {
  
  const isDefaultView = activeCategory === 'All';
  const categoryNames = categories.map(c => c.name);

  // Helper to find full product object from ID
  const getProduct = (id: string | null) => products.find(p => p.id === id);

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Sticky Filter Rail */}
      <div className="sticky top-16 z-30 bg-[#F5F5F7]/95 backdrop-blur-sm py-2 -mx-4 px-4 border-b border-gray-200/50">
        <div className="w-full overflow-x-auto no-scrollbar flex items-center gap-3">
          <button 
            onClick={onFilterClick}
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-full shadow-md active:scale-95 transition-transform"
          >
            <SlidersHorizontal size={16} />
            <span className="text-sm font-bold">Шүүлтүүр</span>
          </button>
          
          <div className="flex gap-3 min-w-max">
             <button 
              onClick={() => onCategorySelect('All')}
              className={`px-4 py-2 border rounded-full text-sm font-medium transition-colors ${activeCategory === 'All' ? 'bg-brand-blue text-white border-brand-blue shadow-sm' : 'bg-white text-gray-600 border-gray-200'}`}
             >
               Бүгд
             </button>
             {categoryNames.map((tag, i) => (
               <button 
                 key={i} 
                 onClick={() => onCategorySelect(tag)}
                 className={`px-4 py-2 border rounded-full text-sm font-medium transition-colors ${activeCategory === tag ? 'bg-brand-blue text-white border-brand-blue shadow-sm' : 'bg-white text-gray-600 border-gray-200'}`}
               >
                 {tag}
               </button>
             ))}
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center">
          <div className="bg-gray-200 p-4 rounded-full mb-4">
             <Filter className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Бараа олдсонгүй</h3>
          <p className="text-gray-500 mb-6 max-w-xs mx-auto">Шүүлтүүр эсвэл хайлтын утгаа өөрчилж үзнэ үү.</p>
          <button 
            onClick={() => onCategorySelect('All')}
            className="text-brand-blue font-bold hover:underline"
          >
            Шүүлтүүр цэвэрлэх
          </button>
        </div>
      ) : (
        <>
          {/* Dynamic Grid Layout (Only visible on Home/Default view) */}
          {isDefaultView ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[minmax(50px,auto)]">
              {layout.map((item) => {
                
                // Handle Title Slot
                if (item.type === 'TITLE') {
                    return (
                        <div 
                            key={item.id}
                            className={`flex items-end pb-2 pt-4 ${COL_SPAN_CLASSES[item.colSpan] || 'md:col-span-4'} ${ROW_SPAN_CLASSES[item.rowSpan] || 'md:row-span-1'}`}
                        >
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">{item.title}</h2>
                        </div>
                    );
                }

                const product = getProduct(item.productId);
                
                // CRITICAL: On desktop, we MUST render the slot even if empty to maintain the grid shape (invisible spacer).
                // On mobile, we hide empty slots to avoid awkward whitespace.
                if (!product) {
                  return (
                    <div 
                      key={item.id} 
                      className={`hidden md:block rounded-3xl ${COL_SPAN_CLASSES[item.colSpan]} ${ROW_SPAN_CLASSES[item.rowSpan]}`}
                      aria-hidden="true"
                    />
                  );
                }

                // Determine styling based on dimensions
                const isHero = item.colSpan >= 2 && item.rowSpan >= 2;
                const isLiked = wishlist.includes(product.id);
                
                // Theme Logic
                const isFeatured = product.isFeatured;
                const isTrending = product.isTrending && !isFeatured; // Featured takes precedence
                
                let containerClass = "bg-white border-gray-100";
                let textClass = "text-gray-900";
                let subTextClass = "text-gray-500";
                let priceClass = "text-brand-blue";
                
                if (isFeatured) {
                    containerClass = "bg-gray-900 border-gray-800 shadow-xl shadow-gray-900/20";
                    textClass = "text-white";
                    subTextClass = "text-gray-400";
                    priceClass = "text-white";
                } else if (isTrending) {
                    containerClass = "bg-orange-50/50 border-orange-100";
                    textClass = "text-gray-900";
                    subTextClass = "text-orange-600/80";
                    priceClass = "text-brand-orange";
                }

                return (
                  <div 
                    key={item.id}
                    className={`relative group overflow-hidden rounded-3xl cursor-pointer shadow-sm hover:shadow-md transition-all border 
                      ${containerClass}
                      ${COL_SPAN_CLASSES[item.colSpan] || 'md:col-span-1'} 
                      ${ROW_SPAN_CLASSES[item.rowSpan] || 'md:row-span-1'}
                    `}
                    style={{
                      minHeight: isHero ? '300px' : '160px'
                    }}
                    onClick={() => onProductClick(product)}
                  >
                    {isHero ? (
                      // Hero Style Card (Image Dominant)
                      <>
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute top-4 right-4 z-20">
                           <button 
                             onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
                             className="p-2 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-colors"
                           >
                             <Heart size={20} className={isLiked ? "fill-red-500 text-red-500" : "text-white"} />
                           </button>
                        </div>
                        <div className="absolute bottom-6 left-6 text-white p-2 max-w-[90%]">
                          {(product.isFeatured || isFeatured) && (
                              <span className="px-3 py-1 bg-brand-blue/90 backdrop-blur text-xs font-bold rounded-md mb-3 inline-flex items-center gap-1 shadow-sm uppercase tracking-wide">
                                  <Sparkles size={12} className="text-yellow-300" /> Онцлох
                              </span>
                          )}
                          <h2 className="text-2xl font-bold leading-tight mb-1 drop-shadow-md line-clamp-2">{product.name}</h2>
                          <p className="text-white/90 font-medium text-lg">{FORMAT_CURRENCY(product.price)}</p>
                        </div>
                      </>
                    ) : (
                      // Standard/Small Card Style - Updated for flexible height
                      <div className="flex flex-col h-full p-3 relative">
                        {/* Badges */}
                        <div className="flex gap-2 absolute top-3 left-3 z-10">
                           {isTrending && (
                              <div className="bg-brand-orange/90 backdrop-blur text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                                <Flame size={10} fill="currentColor" /> Тренд
                              </div>
                           )}
                           {isFeatured && (
                              <div className="bg-white/10 backdrop-blur border border-white/20 text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                                <Sparkles size={10} className="text-yellow-400" /> Онцлох
                              </div>
                           )}
                        </div>

                        {/* Heart */}
                        <div className="absolute top-2 right-2 z-10">
                           <button 
                             onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
                             className={`p-1.5 rounded-full transition-colors ${isFeatured ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100/80 hover:bg-gray-200'}`}
                           >
                             <Heart size={14} className={isLiked ? "fill-red-500 text-red-500" : (isFeatured ? "text-white" : "text-gray-400")} />
                           </button>
                        </div>
                        
                        {/* Image - Takes available space */}
                        <div className="flex-1 w-full rounded-2xl overflow-hidden relative mb-3 bg-gray-50 min-h-0">
                           <img src={product.image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="" />
                        </div>
                        
                        {/* Content - Compact at bottom */}
                        <div className="flex flex-col gap-1 min-h-[50px] justify-between">
                           <h4 className={`font-bold line-clamp-1 text-sm leading-tight ${textClass}`} title={product.name}>{product.name}</h4>
                           <div className="flex justify-between items-center">
                                <p className={`text-xs font-medium truncate max-w-[50%] ${subTextClass}`}>{product.category}</p>
                                <p className={`font-bold text-sm ${priceClass}`}>{FORMAT_CURRENCY(product.price)}</p>
                           </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
             /* Filtered List View */
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((product) => {
                const isLiked = wishlist.includes(product.id);
                return (
                  <div key={product.id} onClick={() => onProductClick(product)} className={`bg-white rounded-2xl p-3 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group border ${product.isFeatured ? 'border-gray-900 ring-1 ring-gray-900' : 'border-gray-100'}`}>
                    <div className="relative aspect-[4/5] mb-3 rounded-xl overflow-hidden bg-gray-100">
                        <img src={product.image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={product.name} />
                        {product.isFeatured && (
                          <span className="absolute top-2 right-2 bg-gray-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-1"><Sparkles size={8} /></span>
                        )}
                        {product.isNew && (
                          <span className="absolute top-2 left-2 bg-green-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm">ШИНЭ</span>
                        )}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
                            className="absolute bottom-2 right-2 bg-white/90 backdrop-blur p-2 rounded-full shadow-sm text-gray-900 hover:bg-gray-100 transition-colors"
                        >
                          <Heart size={16} className={isLiked ? "fill-red-500 text-red-500" : "text-gray-400"} />
                        </button>
                    </div>
                    <h4 className="font-medium text-sm text-gray-800 line-clamp-2 leading-tight min-h-[2.5rem]">{product.name}</h4>
                    <div className="flex items-center justify-between mt-2">
                      <p className="font-bold text-gray-900">{FORMAT_CURRENCY(product.price)}</p>
                      <div className="flex items-center text-[10px] text-gray-500">
                        <span className="text-yellow-400 mr-0.5">★</span> {product.rating}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};