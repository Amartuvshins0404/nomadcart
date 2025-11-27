
import React from 'react';
import { ShoppingBag, Search, Menu, User, Home, Layers } from 'lucide-react';
import { ViewState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  cartCount: number;
  onNavigate: (view: ViewState) => void;
  activeView: ViewState;
  onSearchClick: () => void;
  onMenuClick: () => void;
  onCategoryClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  cartCount, 
  onNavigate, 
  activeView, 
  onSearchClick,
  onMenuClick,
  onCategoryClick
}) => {
  const isAdmin = activeView === 'ADMIN';

  // Dynamic Styles based on view
  const headerClass = isAdmin 
    ? "bg-gray-900/95 border-gray-800 text-white shadow-md" 
    : "bg-white/70 border-white/20 text-gray-900 shadow-sm";
  
  const iconClass = isAdmin 
    ? "text-gray-300 hover:bg-gray-800" 
    : "text-gray-700 hover:bg-gray-100/50";

  const logoClass = isAdmin
    ? "text-white"
    : "text-gray-900";

  return (
    <div className={`min-h-screen pb-20 md:pb-0 ${isAdmin ? 'bg-gray-900' : 'bg-[#F5F5F7]'}`}>
      {/* Glassmorphism Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-md border-b h-16 flex items-center justify-between ${headerClass}`}>
        <div className="max-w-7xl w-full mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onMenuClick}
              className={`p-2 rounded-full active:scale-95 transition-transform ${iconClass}`}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 
              onClick={() => onNavigate('HOME')} 
              className={`text-xl font-bold tracking-tight cursor-pointer select-none ${logoClass}`}
            >
              NomadCart
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={onSearchClick}
              className={`p-2 rounded-full active:scale-95 transition-transform ${iconClass}`}
            >
              <Search className="w-6 h-6" />
            </button>
            <button 
              className={`p-2 rounded-full relative active:scale-95 transition-transform ${iconClass}`}
              onClick={() => onNavigate('CART')}
            >
              <ShoppingBag className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0 bg-brand-orange text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
            {/* Desktop User Icon -> Profile */}
            <button 
              className={`hidden md:block p-2 rounded-full active:scale-95 transition-transform ${iconClass}`}
              onClick={() => onNavigate('PROFILE')}
            >
              <User className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`pt-16 ${isAdmin ? 'w-full' : 'px-4 max-w-7xl mx-auto'}`}>
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 border-t h-16 flex items-center justify-around z-40 pb-safe ${isAdmin ? 'bg-gray-900 border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-400'}`}>
        <button 
          onClick={() => onNavigate('HOME')} 
          className={`flex flex-col items-center gap-1 w-16 ${activeView === 'HOME' ? 'text-brand-blue' : ''}`}
        >
          <Home size={24} strokeWidth={activeView === 'HOME' ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Нүүр</span>
        </button>
        <button 
          onClick={onCategoryClick}
          className="flex flex-col items-center gap-1 w-16 active:text-brand-blue transition-colors"
        >
          <Layers size={24} />
          <span className="text-[10px] font-medium">Ангилал</span>
        </button>
        <button 
          onClick={() => onNavigate('PROFILE')} 
          className={`flex flex-col items-center gap-1 w-16 ${activeView === 'PROFILE' ? 'text-brand-blue' : ''}`}
        >
           <User size={24} strokeWidth={activeView === 'PROFILE' ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Профайл</span>
        </button>
      </nav>
    </div>
  );
};