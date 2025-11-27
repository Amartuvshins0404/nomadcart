
import React from 'react';
import { FilterCriteria, Category, AttributeDefinition } from '../types';
import { SlidersHorizontal, Check, Search } from 'lucide-react';

interface FilterSidebarProps {
  categories: Category[];
  currentFilters: FilterCriteria;
  onApply: (filters: FilterCriteria) => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({ categories, currentFilters, onApply }) => {
  
  // Helper to find all parent categories up to the root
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
      } else {
        break;
      }
    }
    return parents;
  };

  const getApplicableAttributes = (): AttributeDefinition[] => {
     if (currentFilters.category === 'All') return [];
     const hierarchy = getCategoryHierarchy(currentFilters.category);
     return hierarchy.flatMap(c => c.attributes);
  };

  const attributes = getApplicableAttributes();

  const handleAttributeChange = (attrName: string, value: string) => {
    const currentValues = currentFilters.attributes[attrName] || [];
    let newValues: string[];

    if (currentValues.includes(value)) {
      newValues = currentValues.filter(v => v !== value);
    } else {
      newValues = [...currentValues, value];
    }

    onApply({
      ...currentFilters,
      attributes: {
        ...currentFilters.attributes,
        [attrName]: newValues
      }
    });
  };

  const rootCategories = categories.filter(c => !c.parentId);

  const renderCategoryLink = (cat: Category, level: number = 0) => {
      const children = categories.filter(c => c.parentId === cat.id);
      const isSelected = currentFilters.category === cat.name;
      
      return (
        <div key={cat.id}>
          <button
            onClick={() => onApply({ ...currentFilters, category: cat.name, attributes: {} })} // Reset attrs on cat change
            className={`w-full text-left py-1.5 px-2 rounded-lg text-sm transition-colors ${isSelected ? 'bg-brand-blue/10 text-brand-blue font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
            style={{ paddingLeft: `${level * 12 + 8}px` }}
          >
            {cat.name}
          </button>
          {children.map(child => renderCategoryLink(child, level + 1))}
        </div>
      );
  };

  return (
    <div className="w-64 flex-shrink-0 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm self-start sticky top-24">
      <div className="flex items-center gap-2 mb-6 text-gray-900">
        <SlidersHorizontal size={20} />
        <h2 className="font-bold text-lg">Шүүлтүүр</h2>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Ангилал</h3>
        <button
            onClick={() => onApply({ ...currentFilters, category: 'All', attributes: {} })}
            className={`w-full text-left py-1.5 px-2 rounded-lg text-sm mb-1 transition-colors ${currentFilters.category === 'All' ? 'bg-brand-blue/10 text-brand-blue font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
        >
            Бүх Ангилал
        </button>
        <div className="max-h-60 overflow-y-auto no-scrollbar">
            {rootCategories.map(cat => renderCategoryLink(cat))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Дээд Үнэ</h3>
            <span className="text-xs font-bold text-brand-blue">
                {currentFilters.maxPrice >= 2000000 ? '2M+' : (currentFilters.maxPrice / 1000) + 'k'}
            </span>
        </div>
        <input 
            type="range" 
            min="0" 
            max="2000000" 
            step="50000"
            value={currentFilters.maxPrice}
            onChange={(e) => onApply({ ...currentFilters, maxPrice: Number(e.target.value) })}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
        />
      </div>

      {/* Dynamic Attributes */}
      {attributes.length > 0 && (
        <div className="space-y-6">
            <div className="h-px bg-gray-100 w-full" />
            {attributes.map(attr => (
                <div key={attr.name}>
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">{attr.name}</h3>
                    
                    {attr.type === 'SELECT' && attr.options && (
                        <div className="space-y-2">
                            {attr.options.map(option => {
                                const isChecked = (currentFilters.attributes[attr.name] || []).includes(option);
                                return (
                                    <label key={option} className="flex items-center gap-2 cursor-pointer group">
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isChecked ? 'bg-brand-blue border-brand-blue' : 'bg-white border-gray-300 group-hover:border-brand-blue'}`}>
                                            {isChecked && <Check size={10} className="text-white" strokeWidth={3} />}
                                        </div>
                                        <input 
                                            type="checkbox" 
                                            className="hidden"
                                            checked={isChecked}
                                            onChange={() => handleAttributeChange(attr.name, option)}
                                        />
                                        <span className={`text-sm ${isChecked ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>{option}</span>
                                    </label>
                                );
                            })}
                        </div>
                    )}

                    {attr.type === 'TEXT' && (
                        <p className="text-xs text-gray-400 italic">Текстэн шүүлтүүр энд харагдахгүй.</p>
                    )}
                </div>
            ))}
        </div>
      )}

      {/* Reset */}
      {(currentFilters.category !== 'All' || currentFilters.maxPrice < 5000000 || Object.keys(currentFilters.attributes).length > 0) && (
          <button 
            onClick={() => onApply({ category: 'All', sort: 'relevance', minPrice: 0, maxPrice: 5000000, attributes: {} })}
            className="w-full mt-6 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 transition-colors"
          >
            Шүүлтүүр Цэвэрлэх
          </button>
      )}

    </div>
  );
};