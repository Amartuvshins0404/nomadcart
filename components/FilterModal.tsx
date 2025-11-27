
import React, { useState, useEffect } from 'react';
import { X, SlidersHorizontal, Check, ChevronDown, ChevronRight, CheckSquare } from 'lucide-react';
import { Category, FilterCriteria, SortOption, FORMAT_CURRENCY, AttributeDefinition } from '../types';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFilters: FilterCriteria;
  onApply: (filters: FilterCriteria) => void;
  categories: Category[];
  resultsCount: number;
}

export const FilterModal: React.FC<FilterModalProps> = ({ 
  isOpen, 
  onClose, 
  currentFilters, 
  onApply,
  categories,
  resultsCount
}) => {
  const [tempFilters, setTempFilters] = useState<FilterCriteria>(currentFilters);

  useEffect(() => {
    if (isOpen) setTempFilters(currentFilters);
  }, [isOpen, currentFilters]);

  if (!isOpen) return null;

  const handleApply = () => {
    onApply(tempFilters);
    onClose();
  };

  const handleReset = () => {
    setTempFilters({
      category: 'All',
      sort: 'relevance',
      minPrice: 0,
      maxPrice: 5000000,
      attributes: {}
    });
  };

  // Hierarchy Helpers
  const getCategoryHierarchy = (catName: string): Category[] => {
    const current = categories.find(c => c.name === catName);
    if (!current) return [];
    
    const parents: Category[] = [current];
    let parentId = current.parentId;
    while (parentId) {
      const parent = categories.find(c => c.id === parentId);
      if (parent) {
        parents.unshift(parent);
        parentId = parent.parentId;
      } else { break; }
    }
    return parents;
  };

  const getApplicableAttributes = (): AttributeDefinition[] => {
     if (tempFilters.category === 'All') return [];
     const hierarchy = getCategoryHierarchy(tempFilters.category);
     return hierarchy.flatMap(c => c.attributes);
  };

  const attributes = getApplicableAttributes();

  const handleAttributeToggle = (attrName: string, value: string) => {
     const currentValues = tempFilters.attributes[attrName] || [];
     let newValues;
     if (currentValues.includes(value)) {
        newValues = currentValues.filter(v => v !== value);
     } else {
        newValues = [...currentValues, value];
     }
     setTempFilters({
         ...tempFilters,
         attributes: {
             ...tempFilters.attributes,
             [attrName]: newValues
         }
     });
  };

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'relevance', label: 'Санал болгох' },
    { value: 'newest', label: 'Шинэ' },
    { value: 'price_asc', label: 'Үнэ: Багаас Их' },
    { value: 'price_desc', label: 'Үнэ: Ихээс Бага' },
  ];
  
  const rootCategories = categories.filter(c => !c.parentId);

  const renderCategoryOption = (cat: Category, level: number = 0) => {
    const children = categories.filter(c => c.parentId === cat.id);
    return (
        <React.Fragment key={cat.id}>
            <button
                onClick={() => setTempFilters({ ...tempFilters, category: cat.name, attributes: {} })}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                    tempFilters.category === cat.name 
                    ? 'bg-brand-blue/10 text-brand-blue border-brand-blue' 
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
                style={{ marginLeft: level > 0 ? `${level * 16}px` : 0 }}
            >
                <div className="flex items-center gap-2">
                    {level > 0 && <span className="text-gray-400">└</span>}
                    <span>{cat.name}</span>
                </div>
                {tempFilters.category === cat.name && <Check size={16} />}
            </button>
            {children.map(child => renderCategoryOption(child, level + 1))}
        </React.Fragment>
    );
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 bg-white z-[61] rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-gray-900" />
            <h2 className="text-xl font-bold">Шүүлтүүр</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6 text-gray-500" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Sort */}
          <section>
             <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Эрэмбэлэх</h3>
             <div className="flex flex-wrap gap-2">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTempFilters({ ...tempFilters, sort: opt.value })}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all active:scale-95 ${
                      tempFilters.sort === opt.value
                        ? 'bg-brand-blue text-white border-brand-blue shadow-lg shadow-blue-500/20'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-white hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
             </div>
          </section>

          {/* Categories */}
          <section>
            <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Ангилал</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <button
                onClick={() => setTempFilters({ ...tempFilters, category: 'All', attributes: {} })}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                  tempFilters.category === 'All' ? 'bg-brand-blue/10 text-brand-blue border-brand-blue' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                <span>Бүх Ангилал</span>
                {tempFilters.category === 'All' && <Check size={16} />}
              </button>
              {rootCategories.map(cat => renderCategoryOption(cat))}
            </div>
          </section>
          
          {/* Dynamic Attributes */}
          {attributes.length > 0 && (
             <section className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                    <CheckSquare size={16} /> Онцлог
                </h3>
                <div className="space-y-6">
                    {attributes.map(attr => (
                        <div key={attr.name}>
                            <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">{attr.name}</h4>
                            
                            {attr.type === 'SELECT' && attr.options && (
                                <div className="flex flex-wrap gap-2">
                                    {attr.options.map(option => {
                                        const isSelected = (tempFilters.attributes[attr.name] || []).includes(option);
                                        return (
                                            <button
                                                key={option}
                                                onClick={() => handleAttributeToggle(attr.name, option)}
                                                className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                                                    isSelected ? 'bg-brand-blue text-white border-brand-blue font-bold' : 'bg-white text-gray-600 border-gray-200'
                                                }`}
                                            >
                                                {option}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                            
                            {attr.type !== 'SELECT' && <p className="text-xs text-gray-400 italic">Энэ төрлийн шүүлтүүр боломжгүй.</p>}
                        </div>
                    ))}
                </div>
             </section>
          )}

          {/* Price Range */}
          <section>
            <div className="flex justify-between items-center mb-4">
               <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Дээд Үнэ</h3>
               <span className="text-brand-blue font-bold text-sm">
                 {FORMAT_CURRENCY(tempFilters.maxPrice)}
               </span>
            </div>
            <input type="range" min="0" max="2000000" step="50000" value={tempFilters.maxPrice} onChange={(e) => setTempFilters({ ...tempFilters, maxPrice: Number(e.target.value) })} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue" />
          </section>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white/50 backdrop-blur-sm flex gap-4">
            <button onClick={handleReset} className="px-6 py-4 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-colors">Цэвэрлэх</button>
            <button onClick={handleApply} className="flex-1 bg-brand-blue text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-600 transition-all active:scale-95">Харах ({resultsCount})</button>
        </div>
      </div>
    </>
  );
};