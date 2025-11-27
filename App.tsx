
import React, { useState, useMemo, useEffect } from 'react';
import { Layout } from './components/Layout';
import { BentoGrid } from './components/BentoGrid';
import { ProductDetail } from './components/ProductDetail';
import { Checkout } from './components/Checkout';
import { AdminDashboard } from './components/AdminDashboard';
import { SearchModal } from './components/SearchModal';
import { FilterModal } from './components/FilterModal';
import { MenuDrawer } from './components/MenuDrawer';
import { Toast } from './components/Toast';
import { Cart } from './components/Cart';
import { FilterSidebar } from './components/FilterSidebar';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';
import { Product, ViewState, Category, Order, FilterCriteria, CartItem, LayoutConfig } from './types';
import { MOCK_PRODUCTS, INITIAL_CATEGORIES, MOCK_ORDERS, INITIAL_LAYOUT } from './constants';
import { CheckCircle } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('AUTH'); // Start at Auth
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Wishlist State with Persistence
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('nomad_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Auth State
  const [userRole, setUserRole] = useState<'USER' | 'ADMIN' | null>(null);
  const [userName, setUserName] = useState('');

  // Shared Data State (Lifted for Sync)
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [layout, setLayout] = useState<LayoutConfig>(INITIAL_LAYOUT);

  // Modals & Drawers
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Filtering Logic
  const [filters, setFilters] = useState<FilterCriteria>({
    category: 'All',
    sort: 'relevance',
    minPrice: 0,
    maxPrice: 5000000,
    attributes: {}
  });

  // Persist Wishlist
  useEffect(() => {
    localStorage.setItem('nomad_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Auth Handler
  const handleLogin = (role: 'USER' | 'ADMIN', name: string) => {
    setUserRole(role);
    setUserName(name);
    setView('HOME');
  };

  const handleLogout = () => {
    setUserRole(null);
    setUserName('');
    setView('AUTH');
    setCart([]);
    // Optional: Clear wishlist on logout or keep it device-specific
    // setWishlist([]); 
  };

  // Helper to find all categories that are descendants of the selected category
  const getCategoriesToInclude = (rootCategoryName: string, allCategories: Category[]): string[] => {
    const root = allCategories.find(c => c.name === rootCategoryName);
    if (!root) return [rootCategoryName];

    let results = [root.name];
    const directChildren = allCategories.filter(c => c.parentId === root.id);
    
    directChildren.forEach(child => {
        results = [...results, ...getCategoriesToInclude(child.name, allCategories)];
    });
    
    return results;
  };

  // Derived Filtered Products
  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      // Category Filter (With Inheritance)
      if (filters.category !== 'All') {
          const validCategories = getCategoriesToInclude(filters.category, categories);
          if (!validCategories.includes(p.category)) return false;
      }
      
      // Price Filter
      if (p.price < filters.minPrice || p.price > filters.maxPrice) return false;
      
      // Attribute Filter (New)
      if (Object.keys(filters.attributes).length > 0) {
        const matchesAttributes = Object.entries(filters.attributes).every(([attrName, selectedValues]) => {
          // Cast selectedValues to string[] to fix TS 'unknown' error
          const values = selectedValues as string[];
          if (values.length === 0) return true;
          const productVal = p.specs[attrName];
          if (!productVal) return false; // Product doesn't have this spec
          // Simple string matching. In real app, might need more robust typing for Numbers.
          return values.includes(String(productVal));
        });
        if (!matchesAttributes) return false;
      }

      // Status Check (Only Active for Guests)
      if (view !== 'ADMIN' && p.status !== 'ACTIVE') return false;
      return true;
    });

    // Sorting
    switch (filters.sort) {
      case 'price_asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        result.sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
        break;
      default:
        break;
    }
    return result;
  }, [products, filters, view, categories]);
  
  // Notifications
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string }>({ visible: false, message: '' });

  // Navigation Handlers
  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setView('PRODUCT_DETAIL');
  };

  const handleAddToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setToast({ visible: true, message: `${product.name} сагсанд нэмэгдлээ!` });
  };

  const handleUpdateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const handleRemoveFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleBuyNow = (product: Product) => {
    setCart([{ ...product, quantity: 1 }]);
    setView('CHECKOUT');
  };

  const handleOrderComplete = () => {
    setView('HOME');
    setShowOrderSuccess(true);
    setCart([]);
    setTimeout(() => setShowOrderSuccess(false), 4000);
  };

  const handleCategorySelect = (catName: string) => {
    setFilters(prev => ({ ...prev, category: catName, attributes: {} }));
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.includes(product.id);
      if (exists) {
        setToast({ visible: true, message: 'Хадгалсанаас хаслаа' });
        return prev.filter(id => id !== product.id);
      } else {
        setToast({ visible: true, message: 'Хадгаллаа' });
        return [...prev, product.id];
      }
    });
  };

  // Safe Navigation Handler
  const safeNavigate = (newView: ViewState) => {
    if (newView === 'ADMIN' && userRole !== 'ADMIN') {
        alert("Хандах эрхгүй байна: Админ эрх шаардлагатай.");
        return;
    }
    setView(newView);
  };

  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  const renderContent = () => {
    switch (view) {
      case 'AUTH':
        return <Auth onLogin={handleLogin} />;
      case 'HOME':
        return (
          <div className="flex gap-8 items-start">
             {/* Desktop Sidebar (Only show if not admin and on desktop) */}
             <div className="hidden lg:block w-64 flex-shrink-0">
               <FilterSidebar 
                 categories={categories}
                 currentFilters={filters}
                 onApply={setFilters}
               />
             </div>
             
             {/* Main Grid */}
             <div className="flex-1 min-w-0">
                <BentoGrid 
                  products={filteredProducts} 
                  onProductClick={handleProductClick}
                  onFilterClick={() => setIsFilterOpen(true)}
                  activeCategory={filters.category}
                  onCategorySelect={handleCategorySelect}
                  categories={categories}
                  layout={layout}
                  wishlist={wishlist}
                  onToggleWishlist={handleToggleWishlist}
                />
             </div>
          </div>
        );
      case 'PRODUCT_DETAIL':
        return selectedProduct ? (
          <ProductDetail 
            product={selectedProduct} 
            onBack={() => setView('HOME')} 
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            isLiked={wishlist.includes(selectedProduct.id)}
            onToggleWishlist={() => handleToggleWishlist(selectedProduct)}
          />
        ) : null;
      case 'CART':
        return (
          <Cart 
            items={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onCheckout={() => setView('CHECKOUT')}
            onContinueShopping={() => setView('HOME')}
          />
        );
      case 'CHECKOUT':
        return (
          <Checkout 
            cart={cart} 
            onComplete={handleOrderComplete}
            onCancel={() => setView('HOME')} 
          />
        );
      case 'PROFILE':
        return (
          <Profile 
            user={{ name: userName, role: userRole || 'USER', phone: '8811-0000' }}
            orders={orders}
            wishlist={wishlistProducts}
            onNavigate={safeNavigate}
            onLogout={handleLogout}
            onProductClick={handleProductClick}
          />
        );
      case 'ADMIN':
        // Guard Component
        if (userRole !== 'ADMIN') return null;
        return (
          <AdminDashboard 
            products={products}
            setProducts={setProducts}
            categories={categories}
            setCategories={setCategories}
            orders={orders}
            setOrders={setOrders}
            layout={layout}
            setLayout={setLayout}
          />
        );
      default:
        return null;
    }
  };

  // Do not wrap Auth in Layout
  if (view === 'AUTH') {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <>
      <Layout 
        activeView={view} 
        onNavigate={safeNavigate} 
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
        onSearchClick={() => setIsSearchOpen(true)}
        onMenuClick={() => setIsMenuOpen(true)}
        onCategoryClick={() => setIsMenuOpen(true)}
      >
        {renderContent()}
      </Layout>

      {/* Modals */}
      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        products={products} 
        onProductSelect={handleProductClick}
      />

      <FilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        currentFilters={filters}
        onApply={setFilters}
        categories={categories}
        resultsCount={filteredProducts.length}
      />

      <MenuDrawer 
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNavigate={(v) => {
          if (v === 'AUTH') handleLogout();
          else safeNavigate(v);
        }}
        categories={categories}
        onSelectCategory={handleCategorySelect}
      />

      {/* Toasts & Overlays */}
      <Toast 
        message={toast.message} 
        isVisible={toast.visible} 
        onClose={() => setToast({ ...toast, visible: false })} 
      />

      {showOrderSuccess && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-slide-up shadow-2xl">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Захиалга баталгаажлаа!</h2>
            <p className="text-gray-500 mb-6">Захиалга #1234 амжилттай хийгдлээ. Бид тантай удахгүй холбогдох болно.</p>
            <button 
              onClick={() => setShowOrderSuccess(false)}
              className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition-colors"
            >
              Худалдан авалтаа үргэлжлүүлэх
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default App;