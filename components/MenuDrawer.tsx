
import React, { useState } from 'react';
import { X, User, ShoppingBag, Settings, HelpCircle, LogOut, ChevronRight, ChevronDown } from 'lucide-react';
import { ViewState, Category } from '../types';

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: ViewState) => void;
  categories: Category[];
  onSelectCategory: (cat: string) => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({ isOpen, onClose, onNavigate, categories, onSelectCategory }) => {
  const [expandedCats, setExpandedCats] = useState<string[]>([]);

  const toggleExpand = (catId: string) => {
    setExpandedCats(prev => 
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  };

  const rootCategories = categories.filter(c => !c.parentId);

  const renderCategory = (cat: Category, level: number = 0) => {
     const children = categories.filter(c => c.parentId === cat.id);
     const hasChildren = children.length > 0;
     const isExpanded = expandedCats.includes(cat.id);

     return (
       <div key={cat.id} className="w-full">
         <div className="flex items-center">
             <button
                onClick={() => { onSelectCategory(cat.name); onClose(); }}
                className="flex-1 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left font-medium text-gray-700 flex items-center justify-between"
                style={{ paddingLeft: `${(level * 16) + 12}px` }}
             >
                <span>{cat.name}</span>
             </button>
             {hasChildren && (
                 <button 
                    onClick={(e) => { e.stopPropagation(); toggleExpand(cat.id); }}
                    className="p-3 text-gray-400 hover:text-gray-600"
                 >
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                 </button>
             )}
         </div>
         
         {hasChildren && isExpanded && (
             <div className="animate-slide-up origin-top">
                 {children.map(child => renderCategory(child, level + 1))}
             </div>
         )}
       </div>
     );
  };

  return (
    <>
      <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose} />
      <div className={`fixed top-0 left-0 bottom-0 w-80 bg-white z-[61] shadow-2xl transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-serif font-bold text-gray-900">NomadCart</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
          </div>
          
          <div 
             onClick={() => { onNavigate('PROFILE'); onClose(); }}
             className="mb-8 p-4 bg-gray-50 rounded-2xl flex items-center gap-4 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-100"
          >
             <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600"><User size={24} /></div>
             <div>
                <p className="font-bold text-gray-900">Миний Профайл</p>
                <p className="text-xs text-gray-500">Захиалга & тохиргоо</p>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Цэс</p>
              <button onClick={() => { onNavigate('HOME'); onClose(); }} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left font-medium text-gray-700"><ShoppingBag size={20} /> Нүүр хуудас</button>
              <button onClick={() => { onNavigate('CART'); onClose(); }} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left font-medium text-gray-700"><ShoppingBag size={20} /> Миний Сагс</button>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ангилал</p>
              {rootCategories.map(cat => renderCategory(cat))}
            </div>
            
            <div className="pt-6 border-t border-gray-100">
               <button onClick={() => { onNavigate('AUTH'); onClose(); }} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-red-500 transition-colors text-left font-medium">
                  <LogOut size={20} /> Гарах
               </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};