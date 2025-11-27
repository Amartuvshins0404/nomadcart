
import React, { useState, useEffect } from 'react';
import { Search, X, ChevronRight } from 'lucide-react';
import { Product, FORMAT_CURRENCY } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onProductSelect: (product: Product) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, products, onProductSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
    } else {
      const lowerQ = query.toLowerCase();
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(lowerQ) || 
        p.category.toLowerCase().includes(lowerQ)
      );
      setResults(filtered);
    }
  }, [query, products]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-white/95 backdrop-blur-xl animate-fade-in flex flex-col">
      <div className="px-4 pt-4 pb-2 flex items-center gap-4 border-b border-gray-100">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            autoFocus
            placeholder="Бараа хайх..." 
            className="w-full bg-gray-100 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-brand-blue/20 transition-all"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button 
          onClick={onClose}
          className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
        >
          <X className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {query === '' && (
          <div className="text-center mt-10">
            <p className="text-gray-400 text-sm">Хайх утгаа оруулна уу</p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {['Ноолуур', 'Гутал', 'Витамин', 'Xiaomi'].map(tag => (
                <button 
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600 hover:bg-gray-200"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {query !== '' && results.length === 0 && (
          <div className="text-center mt-10 text-gray-500">
            "{query}" илэрц олдсонгүй
          </div>
        )}

        <div className="space-y-4 mt-2">
          {results.map(product => (
            <div 
              key={product.id}
              onClick={() => {
                onProductSelect(product);
                onClose();
              }}
              className="flex items-center gap-4 p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 group-hover:text-brand-blue transition-colors">{product.name}</h4>
                <p className="text-sm text-gray-500">{product.category}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">{FORMAT_CURRENCY(product.price)}</p>
                <ChevronRight className="w-4 h-4 text-gray-300 ml-auto mt-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};