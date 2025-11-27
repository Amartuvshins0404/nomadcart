
import React, { useState } from 'react';
import { User, Package, LogOut, Settings, LayoutDashboard, ChevronRight, Ruler, CheckCircle, ArrowLeft, Mail, Phone, Lock, Bell, Globe, MapPin, Shield, Heart, Search, Filter, X, Plus, Trash2, Edit2, Check } from 'lucide-react';
import { Order, OrderStatus, FORMAT_CURRENCY, Product, UserAddress } from '../types';

interface ProfileProps {
  user: { name: string; role: 'USER' | 'ADMIN'; phone: string };
  orders: Order[];
  wishlist: Product[];
  onNavigate: (view: any) => void;
  onLogout: () => void;
  onProductClick: (product: Product) => void;
}

// --- Modals ---

const ChangePasswordModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirm) {
      alert("Шинэ нууц үг тохирохгүй байна");
      return;
    }
    alert("Нууц үг амжилттай солигдлоо");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-md p-6 relative z-10 animate-slide-up shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Нууц үг солих</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} className="text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Одоогийн нууц үг</label>
            <input type="password" value={current} onChange={e => setCurrent(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="••••••••" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Шинэ нууц үг</label>
            <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="••••••••" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Баталгаажуулах</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full bg-brand-blue text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all mt-2">Хадгалах</button>
        </form>
      </div>
    </div>
  );
};

const LanguageModal: React.FC<{ isOpen: boolean; onClose: () => void; current: string; onSelect: (l: string) => void }> = ({ isOpen, onClose, current, onSelect }) => {
  if (!isOpen) return null;
  const languages = ['English', 'Mongolian (Монгол)', 'Russian (Русский)'];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 relative z-10 animate-slide-up shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Хэл сонгох</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} className="text-gray-500" /></button>
        </div>
        <div className="space-y-2">
          {languages.map(lang => (
            <button
              key={lang}
              onClick={() => { onSelect(lang); onClose(); }}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${current === lang ? 'bg-brand-blue/5 border-brand-blue text-brand-blue font-bold' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50'}`}
            >
              <span>{lang}</span>
              {current === lang && <Check size={18} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const AddressModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  addresses: UserAddress[]; 
  setAddresses: React.Dispatch<React.SetStateAction<UserAddress[]>> 
}> = ({ isOpen, onClose, addresses, setAddresses }) => {
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<UserAddress>({ id: '', label: '', address: '', district: '', phone: '' });

  if (!isOpen) return null;

  const handleEdit = (addr: UserAddress) => {
    setFormData(addr);
    setEditingId(addr.id);
    setView('FORM');
  };

  const handleAddNew = () => {
    setFormData({ id: '', label: '', address: '', district: '', phone: '' });
    setEditingId(null);
    setView('FORM');
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Энэ хаягийг устгах уу?")) {
      setAddresses(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setAddresses(prev => prev.map(a => a.id === editingId ? { ...formData, id: editingId } : a));
    } else {
      const newAddr = { ...formData, id: Date.now().toString() };
      setAddresses([...addresses, newAddr]);
    }
    setView('LIST');
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-md p-6 relative z-10 animate-slide-up shadow-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            {view === 'FORM' && (
              <button onClick={() => setView('LIST')} className="mr-2 p-1 hover:bg-gray-100 rounded-full"><ArrowLeft size={18} className="text-gray-500"/></button>
            )}
            <h3 className="text-lg font-bold text-gray-900">{view === 'LIST' ? 'Хадгалсан Хаяг' : (editingId ? 'Хаяг засах' : 'Шинэ Хаяг')}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} className="text-gray-500" /></button>
        </div>

        {view === 'LIST' ? (
          <div className="space-y-4">
            {addresses.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">Хадгалсан хаяг алга.</div>
            ) : (
              addresses.map(addr => (
                <div key={addr.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex justify-between items-start group hover:border-brand-blue/30 transition-colors">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin size={14} className="text-brand-blue" />
                      <span className="font-bold text-gray-900 text-sm">{addr.label}</span>
                    </div>
                    <p className="text-xs text-gray-500">{addr.district}, {addr.address}</p>
                    <p className="text-xs text-gray-400 mt-1">{addr.phone}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(addr)} className="p-2 text-gray-400 hover:text-brand-blue hover:bg-white rounded-lg transition-colors"><Edit2 size={16}/></button>
                    <button onClick={() => handleDelete(addr.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-white rounded-lg transition-colors"><Trash2 size={16}/></button>
                  </div>
                </div>
              ))
            )}
            <button 
              onClick={handleAddNew}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 font-bold text-sm hover:border-brand-blue hover:text-brand-blue transition-colors mt-4"
            >
              <Plus size={18} /> Шинэ хаяг нэмэх
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Нэр (Жишээ: Гэр)</label>
              <input value={formData.label} onChange={e => setFormData({...formData, label: e.target.value})} required className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="Гэр, Ажил..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Дүүрэг / Хороо</label>
              <input value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} required className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="Сүхбаатар дүүрэг, 1-р хороо" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Дэлгэрэнгүй хаяг</label>
              <input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="Байр 45, Тоот 12" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Утас</label>
              <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" placeholder="8811-0000" />
            </div>
            <button type="submit" className="w-full bg-brand-blue text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all mt-4">Хаяг Хадгалах</button>
          </form>
        )}
      </div>
    </div>
  );
};

// Helper for status colors
const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'text-yellow-600 bg-yellow-50 border-yellow-100';
      case OrderStatus.CONFIRMED: return 'text-blue-600 bg-blue-50 border-blue-100';
      case OrderStatus.SHIPPED: return 'text-purple-600 bg-purple-50 border-purple-100';
      case OrderStatus.DELIVERED: return 'text-green-600 bg-green-50 border-green-100';
      default: return 'text-gray-600 bg-gray-50';
    }
};

const MyOrders: React.FC<{ onBack: () => void; orders: Order[] }> = ({ onBack, orders }) => {
    const [filter, setFilter] = useState('All');

    const filteredOrders = orders.filter(o => filter === 'All' || o.status === filter);

    return (
        <div className="bg-[#F5F5F7] min-h-screen animate-slide-left pb-32">
            {/* Header */}
            <div className="bg-white sticky top-0 z-20 border-b border-gray-100 px-4 py-3 flex items-center gap-3 shadow-sm">
                <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft size={20} className="text-gray-700" />
                </button>
                <div className="flex-1">
                    <h1 className="text-lg font-bold text-gray-900">Миний Захиалгууд</h1>
                    <p className="text-xs text-gray-500">Нийт {orders.length} захиалга</p>
                </div>
            </div>

            <div className="max-w-xl mx-auto p-4 space-y-4">
                {/* Search & Filter */}
                <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar py-1">
                    {['All', ...Object.values(OrderStatus)].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
                                filter === status 
                                ? 'bg-gray-900 text-white border-gray-900' 
                                : 'bg-white text-gray-600 border-gray-200'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                {filteredOrders.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <Package size={32} />
                        </div>
                        <h3 className="text-gray-900 font-bold">Захиалга олдсонгүй</h3>
                        <p className="text-gray-500 text-sm">Шүүлтүүрийн утгыг өөрчилж үзнэ үү.</p>
                    </div>
                ) : (
                    filteredOrders.map(order => (
                        <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                                        <Package size={20} className="text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{order.id}</p>
                                        <p className="text-xs text-gray-500">{order.date}</p>
                                    </div>
                                </div>
                                <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase border ${getStatusColor(order.status)}`}>
                                    {order.status}
                                </span>
                            </div>
                            
                            <div className="bg-gray-50 rounded-xl p-3 mb-3 flex justify-between items-center">
                                <span className="text-xs text-gray-500">{order.items} бараа</span>
                                <span className="text-sm font-bold text-gray-900">{FORMAT_CURRENCY(order.total)}</span>
                            </div>

                            <div className="flex gap-2">
                                <button className="flex-1 py-2 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                                    Захиалга хянах
                                </button>
                                <button className="flex-1 py-2 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-black transition-colors">
                                    Дэлгэрэнгүй
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const AccountSettings: React.FC<{ onBack: () => void; user: any }> = ({ onBack, user }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        email: 'user@nomadcart.mn',
        phone: user.phone,
        language: 'Mongolian (Монгол)',
        notifications: true
    });
    
    // Modal States
    const [activeModal, setActiveModal] = useState<'PASSWORD' | 'LANGUAGE' | 'ADDRESS' | null>(null);
    const [addresses, setAddresses] = useState<UserAddress[]>([
      { id: '1', label: 'Гэр', district: 'Сүхбаатар', address: '45-р байр, 12 тоот', phone: '8811-0000' }
    ]);

    return (
        <div className="bg-[#F5F5F7] min-h-screen animate-slide-left pb-32">
            {/* Settings Header */}
            <div className="bg-white sticky top-0 z-20 border-b border-gray-100 px-4 py-3 flex items-center gap-3 shadow-sm">
                <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft size={20} className="text-gray-700" />
                </button>
                <h1 className="text-lg font-bold text-gray-900">Тохиргоо</h1>
            </div>

            <div className="max-w-xl mx-auto p-4 space-y-6">
                
                {/* Personal Info */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <User size={14} /> Хувийн мэдээлэл
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Бүтэн Нэр</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                                <input 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Утасны дугаар</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                                <input 
                                    value={formData.phone}
                                    readOnly
                                    className="w-full bg-gray-100 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-500 cursor-not-allowed"
                                />
                                <span className="absolute right-3 top-3 text-[10px] text-gray-400 font-bold bg-gray-200 px-1.5 py-0.5 rounded">БАТАЛГААЖСАН</span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Имэйл Хаяг</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                                <input 
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                     <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Shield size={14} /> Аюулгүй байдал
                    </h3>
                    <button 
                        onClick={() => setActiveModal('PASSWORD')}
                        className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white p-2 rounded-lg border border-gray-200 text-gray-500">
                                <Lock size={18} />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-bold text-gray-900">Нууц үг солих</p>
                                <p className="text-xs text-gray-500">Сүүлд 3 сарын өмнө шинэчилсэн</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-500" />
                    </button>
                </div>

                {/* Preferences */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Settings size={14} /> Апп Тохиргоо
                    </h3>
                    
                    <div className="space-y-1">
                        <label className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-50 p-2 rounded-lg text-brand-blue">
                                    <Bell size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Мэдэгдэл</p>
                                    <p className="text-xs text-gray-500">Захиалга болон хямдрал</p>
                                </div>
                            </div>
                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${formData.notifications ? 'bg-brand-blue' : 'bg-gray-200'}`} onClick={() => setFormData({...formData, notifications: !formData.notifications})}>
                                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${formData.notifications ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                        </label>

                        <div 
                            onClick={() => setActiveModal('LANGUAGE')}
                            className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="bg-purple-50 p-2 rounded-lg text-purple-600">
                                    <Globe size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Хэл</p>
                                    <p className="text-xs text-gray-500">Апп-ын хэл солих</p>
                                </div>
                            </div>
                            <span className="text-sm font-bold text-gray-600 flex items-center gap-1">
                                {formData.language} <ChevronRight size={14} />
                            </span>
                        </div>
                        
                         <div 
                            onClick={() => setActiveModal('ADDRESS')}
                            className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors"
                         >
                            <div className="flex items-center gap-3">
                                <div className="bg-green-50 p-2 rounded-lg text-green-600">
                                    <MapPin size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Хадгалсан Хаяг</p>
                                    <p className="text-xs text-gray-500">{addresses.length} байршил</p>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-gray-300" />
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button 
                        onClick={onBack}
                        className="w-full bg-brand-blue text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all active:scale-95"
                    >
                        Хадгалах
                    </button>
                </div>
            </div>

            {/* Render Modals */}
            <ChangePasswordModal isOpen={activeModal === 'PASSWORD'} onClose={() => setActiveModal(null)} />
            <LanguageModal 
                isOpen={activeModal === 'LANGUAGE'} 
                onClose={() => setActiveModal(null)} 
                current={formData.language} 
                onSelect={(l) => setFormData({...formData, language: l})} 
            />
            <AddressModal 
                isOpen={activeModal === 'ADDRESS'} 
                onClose={() => setActiveModal(null)}
                addresses={addresses}
                setAddresses={setAddresses}
            />
        </div>
    );
};

export const Profile: React.FC<ProfileProps> = ({ user, orders, wishlist, onNavigate, onLogout, onProductClick }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SETTINGS' | 'ALL_ORDERS'>('OVERVIEW');
  const [sizes, setSizes] = useState({ shirt: 'M', shoe: '42' });
  const recentOrders = orders.slice(0, 3);

  // Switch to Settings View
  if (activeTab === 'SETTINGS') {
      return <AccountSettings onBack={() => setActiveTab('OVERVIEW')} user={user} />;
  }

  // Switch to All Orders View
  if (activeTab === 'ALL_ORDERS') {
      return <MyOrders onBack={() => setActiveTab('OVERVIEW')} orders={orders} />;
  }

  // Default Overview
  return (
    <div className="pb-32 bg-[#F5F5F7] min-h-screen animate-fade-in">
      {/* Header */}
      <div className="bg-white pb-6 pt-4 rounded-b-[2.5rem] shadow-sm mb-6">
        <div className="max-w-4xl mx-auto px-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Миний Профайл</h1>
            <div className="flex items-center gap-5">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 shadow-inner">
                    <User size={40} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                    <p className="text-gray-500 font-mono mb-2">{user.phone || '8811-0000'}</p>
                    <div className="flex gap-2">
                        <span className="px-2 py-0.5 bg-brand-blue/10 text-brand-blue text-[10px] font-bold uppercase rounded-full tracking-wider">
                            {user.role}
                        </span>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 space-y-6">
        
        {/* Admin Access */}
        {user.role === 'ADMIN' && (
            <div className="bg-gray-900 rounded-2xl p-6 text-white shadow-xl shadow-gray-900/20 relative overflow-hidden group">
                <div className="absolute right-0 top-0 w-32 h-32 bg-brand-blue/20 rounded-full blur-3xl group-hover:bg-brand-blue/30 transition-colors" />
                <div className="relative z-10">
                    <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
                        <LayoutDashboard size={20} className="text-brand-blue" /> Админ Самбар
                    </h3>
                    <p className="text-gray-400 text-sm mb-4">Бараа, захиалга болон дэлгүүрийн бүтэц удирдах.</p>
                    <button 
                        onClick={() => onNavigate('ADMIN')}
                        className="bg-white text-gray-900 px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-brand-blue hover:text-white transition-all active:scale-95"
                    >
                        Самбар руу орох
                    </button>
                </div>
            </div>
        )}

        {/* Wishlist Section */}
        {wishlist.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Heart size={16} className="text-red-500" fill="currentColor" /> Хадгалсан
            </h3>
            <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
               {wishlist.map(product => (
                 <div 
                   key={product.id}
                   onClick={() => onProductClick(product)}
                   className="flex-shrink-0 w-32 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 cursor-pointer hover:shadow-md transition-all"
                 >
                    <div className="h-32 w-full">
                       <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
                    </div>
                    <div className="p-2">
                       <p className="text-xs font-bold text-gray-900 truncate">{product.name}</p>
                       <p className="text-xs text-brand-blue font-bold">{FORMAT_CURRENCY(product.price)}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* My Sizes */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Ruler size={16} /> Миний Хэмжээ
            </h3>
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="text-xs text-gray-500 block mb-2">Цамц / Дээгүүр</label>
                    <div className="flex flex-wrap gap-2">
                        {['S', 'M', 'L', 'XL'].map(s => (
                            <button 
                                key={s} 
                                onClick={() => setSizes({...sizes, shirt: s})}
                                className={`w-10 h-10 rounded-lg text-sm font-bold border transition-colors ${sizes.shirt === s ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex-1">
                    <label className="text-xs text-gray-500 block mb-2">Гутал</label>
                    <div className="flex flex-wrap gap-2">
                         {['40', '41', '42', '43'].map(s => (
                            <button 
                                key={s} 
                                onClick={() => setSizes({...sizes, shoe: s})}
                                className={`w-10 h-10 rounded-lg text-sm font-bold border transition-colors ${sizes.shoe === s ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-4 bg-gray-50 p-2 rounded-lg">
                <span className="font-bold text-gray-600">Зөвлөгөө:</span> Бид танд таарах хэмжээг санал болгох болно.
            </p>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Package size={16} /> Сүүлийн Захиалгууд
            </h3>
            <div className="space-y-4">
                {recentOrders.map(order => (
                    <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                                <Package size={20} className="text-gray-400" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-900">{order.id}</p>
                                <p className="text-xs text-gray-500">{order.date} • {order.items} бараа</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">{FORMAT_CURRENCY(order.total)}</p>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
            <button 
                onClick={() => setActiveTab('ALL_ORDERS')}
                className="w-full mt-4 text-sm font-bold text-gray-500 hover:text-gray-900 py-2 transition-colors"
            >
                Бүх захиалгыг харах
            </button>
        </div>

        {/* Menu Actions */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <button 
                onClick={() => setActiveTab('SETTINGS')}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 text-left"
            >
                <div className="flex items-center gap-3">
                    <Settings size={20} className="text-gray-400" />
                    <span className="font-medium text-gray-700">Тохиргоо</span>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
            </button>
            <button onClick={onLogout} className="w-full flex items-center justify-between p-4 hover:bg-red-50 group transition-colors text-left">
                <div className="flex items-center gap-3">
                    <LogOut size={20} className="text-red-400 group-hover:text-red-500" />
                    <span className="font-medium text-red-500 group-hover:text-red-600">Гарах</span>
                </div>
            </button>
        </div>

        <div className="text-center text-xs text-gray-400 py-6">
            Хувилбар 1.0.0 • NomadCart Inc.
        </div>
      </div>
    </div>
  );
};