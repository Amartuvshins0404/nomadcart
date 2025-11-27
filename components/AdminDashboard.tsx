
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MOCK_CUSTOMERS } from '../constants';
import { OrderStatus, FORMAT_CURRENCY, Product, Category, Customer, Order, LayoutConfig, AttributeDefinition, AttributeType } from '../types';
import { 
  Activity, Package, DollarSign, Users, Search, 
  Edit2, Save, X, LayoutDashboard, ShoppingBag, 
  Plus, Trash2, Filter, ChevronDown, CheckCircle, 
  MoreVertical, AlertCircle, ArrowUpDown, Image as ImageIcon,
  Tag, List, Phone, Mail, MoreHorizontal, ShoppingCart, Clock,
  Bold, Italic, List as ListIcon, Heading, Grid, ChevronRight, CornerDownRight, Layers,
  Minus, Type, Hash, CheckSquare, Sparkles, Flame, Copy
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { LayoutEditor } from './LayoutEditor';

// --- Reusable Custom Select Component ---
interface CustomSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ options, value, onChange, placeholder, icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-4 py-2 cursor-pointer hover:bg-gray-800 transition-colors focus:ring-1 focus:ring-brand-blue"
      >
        <div className="flex items-center gap-2">
          {icon && <span className="text-gray-400">{icon}</span>}
          <span>{value || placeholder}</span>
        </div>
        <ChevronDown size={14} className={`text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto animate-fade-in">
          {options.map((option) => (
            <div 
              key={option}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
              className={`px-4 py-2 text-sm cursor-pointer hover:bg-gray-700 ${value === option ? 'text-brand-blue font-bold bg-gray-700/50' : 'text-gray-300'}`}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Custom Rich Text Editor (Lightweight Tiptap Alternative) ---
interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
       if (!editorRef.current.innerText.trim() && value) {
          editorRef.current.innerHTML = value;
       }
    }
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCmd = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    if (editorRef.current) editorRef.current.focus();
    handleInput();
  };

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800">
      <div className="flex items-center gap-1 p-2 border-b border-gray-700 bg-gray-900/50">
        <button type="button" onClick={() => execCmd('bold')} className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-white" title="Тод">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => execCmd('italic')} className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-white" title="Налуу">
          <Italic size={16} />
        </button>
        <div className="w-px h-4 bg-gray-700 mx-1" />
        <button type="button" onClick={() => execCmd('formatBlock', '<h3>')} className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-white" title="Гарчиг">
          <Heading size={16} />
        </button>
        <button type="button" onClick={() => execCmd('insertUnorderedList')} className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-white" title="Жагсаалт">
          <ListIcon size={16} />
        </button>
      </div>
      <div 
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="p-4 min-h-[150px] text-sm text-gray-300 outline-none focus:bg-gray-800/80 prose prose-invert prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: value }}
      />
      <div className="px-4 py-1 text-[10px] text-gray-600 border-t border-gray-700/50">
        HTML Горим Идэвхтэй
      </div>
    </div>
  );
};

// --- Sub-Components ---
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    ACTIVE: 'bg-green-900/30 text-green-400 border-green-900',
    Active: 'bg-green-900/30 text-green-400 border-green-900',
    DRAFT: 'bg-gray-700 text-gray-400 border-gray-600',
    Inactive: 'bg-gray-700 text-gray-400 border-gray-600',
    ARCHIVED: 'bg-red-900/30 text-red-400 border-red-900',
    PENDING: 'bg-yellow-900/30 text-yellow-500 border-yellow-900',
    CONFIRMED: 'bg-blue-900/30 text-blue-500 border-blue-900',
    SHIPPED: 'bg-purple-900/30 text-purple-400 border-purple-900',
    DELIVERED: 'bg-green-900/30 text-green-400 border-green-900',
  };
  const style = styles[status] || styles.DRAFT;
  return (
    <span className={`px-2 py-1 rounded text-xs font-bold border ${style} uppercase tracking-wider`}>
      {status}
    </span>
  );
};

const StockIndicator: React.FC<{ stock: number }> = ({ stock }) => {
  let color = 'bg-green-500';
  if (stock === 0) color = 'bg-red-500';
  else if (stock < 10) color = 'bg-orange-500';

  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${Math.min(stock, 100)}%` }} />
      </div>
      <span className={`text-xs font-mono ${stock === 0 ? 'text-red-400' : 'text-gray-300'}`}>{stock} үлдсэн</span>
    </div>
  );
};

const ProductDrawer: React.FC<{ isOpen: boolean; onClose: () => void; product: Product | null; onSave: (p: Product) => void; categories: Category[] }> = ({ isOpen, onClose, product, onSave, categories }) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', sku: '', price: 0, category: '', stock: 0, status: 'DRAFT', description: '', image: '', gallery: [], specs: {}, isFeatured: false, isTrending: false
  });
  const [newGalleryImage, setNewGalleryImage] = useState('');
  
  useEffect(() => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({ name: '', sku: '', price: 0, category: categories[0]?.name || '', stock: 0, status: 'DRAFT', description: '', image: 'https://picsum.photos/400/500', gallery: [], specs: {}, isFeatured: false, isTrending: false });
    }
  }, [product, categories, isOpen]);

  const handleChange = (field: keyof Product, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddGalleryImage = () => {
      if(!newGalleryImage) return;
      setFormData(prev => ({...prev, gallery: [...(prev.gallery || []), newGalleryImage]}));
      setNewGalleryImage('');
  };

  const handleRemoveGalleryImage = (index: number) => {
      setFormData(prev => ({...prev, gallery: (prev.gallery || []).filter((_, i) => i !== index)}));
  };

  const handleSubmit = () => {
    onSave(formData as Product);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-gray-900 border-l border-gray-800 h-full overflow-y-auto p-6 animate-slide-left shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">{product ? 'Бараа засах' : 'Шинэ бараа'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400"><X size={20}/></button>
        </div>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Нэр</label>
               <input value={formData.name} onChange={e => handleChange('name', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">SKU</label>
               <input value={formData.sku} onChange={e => handleChange('sku', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
             </div>
          </div>
          
           <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Үнэ</label>
               <input type="number" value={formData.price} onChange={e => handleChange('price', Number(e.target.value))} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Үлдэгдэл</label>
               <input type="number" value={formData.stock} onChange={e => handleChange('stock', Number(e.target.value))} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ангилал</label>
               <select value={formData.category} onChange={e => handleChange('category', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white">
                 {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Төлөв</label>
               <select value={formData.status} onChange={e => handleChange('status', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white">
                 <option value="ACTIVE">Идэвхтэй</option>
                 <option value="DRAFT">Ноорог</option>
                 <option value="ARCHIVED">Архивласан</option>
               </select>
             </div>
          </div>

           {/* Highlights */}
           <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50">
             <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Онцлох тохиргоо</label>
             <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                   <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.isTrending ? 'bg-brand-orange border-brand-orange' : 'border-gray-600 bg-gray-800 group-hover:border-gray-500'}`}>
                      {formData.isTrending && <CheckCircle size={14} className="text-white" />}
                   </div>
                   <input type="checkbox" className="hidden" checked={formData.isTrending} onChange={e => handleChange('isTrending', e.target.checked)} />
                   <div className="flex items-center gap-1.5 text-sm text-gray-300">
                      <Flame size={14} className={formData.isTrending ? 'text-brand-orange' : 'text-gray-500'} /> Тренд
                   </div>
                </label>

                <label className="flex items-center gap-2 cursor-pointer group">
                   <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.isFeatured ? 'bg-yellow-500 border-yellow-500' : 'border-gray-600 bg-gray-800 group-hover:border-gray-500'}`}>
                      {formData.isFeatured && <CheckCircle size={14} className="text-white" />}
                   </div>
                   <input type="checkbox" className="hidden" checked={formData.isFeatured} onChange={e => handleChange('isFeatured', e.target.checked)} />
                   <div className="flex items-center gap-1.5 text-sm text-gray-300">
                      <Sparkles size={14} className={formData.isFeatured ? 'text-yellow-500' : 'text-gray-500'} /> Онцлох
                   </div>
                </label>
             </div>
           </div>
          
           <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Үндсэн Зураг (URL)</label>
              <input value={formData.image} onChange={e => handleChange('image', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
           </div>
           
           {/* Gallery Management */}
           <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50">
               <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Зургийн Цомог</label>
               <div className="grid grid-cols-4 gap-2 mb-3">
                   {formData.gallery?.map((img, idx) => (
                       <div key={idx} className="relative group aspect-square rounded bg-gray-700 overflow-hidden border border-gray-600">
                           <img src={img} alt="" className="w-full h-full object-cover" />
                           <button 
                             onClick={() => handleRemoveGalleryImage(idx)}
                             className="absolute top-1 right-1 bg-red-500/80 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                           >
                               <X size={12} />
                           </button>
                       </div>
                   ))}
               </div>
               <div className="flex gap-2">
                   <input 
                     value={newGalleryImage} 
                     onChange={e => setNewGalleryImage(e.target.value)} 
                     placeholder="https://..."
                     className="flex-1 bg-gray-900 border border-gray-700 rounded p-2 text-white text-sm" 
                   />
                   <button onClick={handleAddGalleryImage} className="px-3 py-2 bg-gray-700 text-white rounded text-sm hover:bg-gray-600 font-bold">Нэмэх</button>
               </div>
           </div>

          <div>
             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Тайлбар</label>
             <RichTextEditor value={formData.description || ''} onChange={(val) => handleChange('description', val)} />
          </div>

          <div className="pt-4 border-t border-gray-800 flex justify-end gap-3">
             <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white">Болих</button>
             <button onClick={handleSubmit} className="px-6 py-2 bg-brand-blue text-white rounded font-bold hover:bg-blue-600">Хадгалах</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const OrderDrawer: React.FC<{ isOpen: boolean; onClose: () => void; order: Order | null; onSave: (o: Order) => void }> = ({ isOpen, onClose, order, onSave }) => {
    const [formData, setFormData] = useState<Partial<Order>>({});
    useEffect(() => {
        if (order) setFormData(order);
        else setFormData({ customerName: '', total: 0, status: OrderStatus.PENDING, items: 1 });
    }, [order, isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] flex justify-end">
             <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
             <div className="relative w-full max-w-md bg-gray-900 border-l border-gray-800 h-full p-6 animate-slide-left shadow-2xl">
                 <h2 className="text-xl font-bold text-white mb-6">{order ? 'Захиалга засах' : 'Шинэ захиалга'}</h2>
                 <div className="space-y-4">
                     <div>
                         <label className="block text-xs text-gray-500 uppercase mb-1">Хэрэглэгч</label>
                         <input value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
                     </div>
                     <div>
                         <label className="block text-xs text-gray-500 uppercase mb-1">Нийт дүн</label>
                         <input type="number" value={formData.total} onChange={e => setFormData({...formData, total: Number(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white" />
                     </div>
                     <div>
                         <label className="block text-xs text-gray-500 uppercase mb-1">Төлөв</label>
                         <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as OrderStatus})} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white">
                             {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                     </div>
                     <button onClick={() => onSave(formData as Order)} className="w-full py-3 bg-brand-blue text-white rounded font-bold mt-4">Хадгалах</button>
                 </div>
             </div>
        </div>
    );
};

const CustomersTab: React.FC = () => (
    <div className="animate-fade-in pb-20">
        <div className="grid grid-cols-1 gap-4">
            {MOCK_CUSTOMERS.map(c => (
                <div key={c.id} className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <img src={c.avatar} className="w-10 h-10 rounded-full bg-gray-700" alt="" />
                        <div>
                            <div className="font-bold text-white">{c.name}</div>
                            <div className="text-xs text-gray-500">{c.email}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-white font-bold">{FORMAT_CURRENCY(c.totalSpent)}</div>
                        <div className="text-xs text-gray-500">{c.totalOrders} захиалга</div>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const OrdersTab: React.FC<{ orders: Order[], onDelete: (id: string) => void, onEdit: (o: Order) => void, onSearch: any, filterStatus: string, setFilterStatus: any }> = ({ orders, onDelete, onEdit, filterStatus, setFilterStatus }) => (
    <div className="animate-fade-in pb-20">
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['All', ...Object.values(OrderStatus)].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${filterStatus === s ? 'bg-brand-blue border-brand-blue text-white' : 'bg-gray-800 border-gray-700 text-gray-400'}`}>
                    {s === 'All' ? 'Бүгд' : s}
                </button>
            ))}
        </div>
        <div className="space-y-3">
            {orders.filter(o => filterStatus === 'All' || o.status === filterStatus).map(order => (
                <div key={order.id} className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-white">{order.id}</span>
                            <span className="text-xs text-gray-500">• {order.date}</span>
                        </div>
                        <div className="text-sm text-gray-300">{order.customerName}</div>
                    </div>
                    <div className="flex items-center gap-4">
                        <StatusBadge status={order.status} />
                        <div className="text-white font-bold">{FORMAT_CURRENCY(order.total)}</div>
                        <button onClick={() => onEdit(order)} className="p-2 bg-gray-700 rounded hover:text-white"><Edit2 size={14}/></button>
                        <button onClick={() => onDelete(order.id)} className="p-2 bg-gray-700 rounded hover:text-red-400"><Trash2 size={14}/></button>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// --- Categories Tab (Refactored for Nested & Typed Attributes) ---
const CategoriesTab: React.FC<{ 
  categories: Category[]; 
  setCategories: React.Dispatch<React.SetStateAction<Category[]>> 
}> = ({ categories, setCategories }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [localAttributes, setLocalAttributes] = useState<AttributeDefinition[]>([]);
  const [editParentId, setEditParentId] = useState<string>('');
  
  // New Attribute Form State
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrType, setNewAttrType] = useState<AttributeType>('TEXT');
  const [newAttrOptions, setNewAttrOptions] = useState(''); // Comma separated

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    // Deep copy to avoid mutating state directly during edit
    setLocalAttributes(JSON.parse(JSON.stringify(cat.attributes)));
    setEditParentId(cat.parentId || '');
    resetAttrForm();
  };

  const resetAttrForm = () => {
    setNewAttrName('');
    setNewAttrType('TEXT');
    setNewAttrOptions('');
  };

  const handleSave = () => {
    if (!editingId) return;
    setCategories(prev => prev.map(c => 
      c.id === editingId ? { ...c, name: editName, attributes: localAttributes, parentId: editParentId || null } : c
    ));
    setEditingId(null);
  };

  const handleAddAttribute = () => {
    if (!newAttrName.trim()) return;
    
    const definition: AttributeDefinition = {
      name: newAttrName.trim(),
      type: newAttrType,
      options: newAttrType === 'SELECT' ? newAttrOptions.split(',').map(s => s.trim()).filter(Boolean) : undefined
    };

    // Check duplicate name
    if (localAttributes.some(a => a.name === definition.name)) {
      alert("Attribute name already exists");
      return;
    }

    setLocalAttributes([...localAttributes, definition]);
    resetAttrForm();
  };

  const handleRemoveAttribute = (attrName: string) => {
    setLocalAttributes(localAttributes.filter(a => a.name !== attrName));
  };

  const handleAdd = () => {
    const newId = `cat_${Date.now()}`;
    const newCat: Category = { id: newId, name: 'Шинэ Ангилал', attributes: [], count: 0, parentId: null };
    setCategories([...categories, newCat]);
    startEdit(newCat);
  };

  const handleDelete = (id: string) => {
     if (window.confirm("Энэ ангиллыг устгах уу?")) {
       setCategories(prev => prev.filter(c => c.id !== id));
     }
  };

  // Helper to find parent attributes
  const getParentAttributes = (parentId: string | null | undefined): AttributeDefinition[] => {
      if (!parentId) return [];
      const parent = categories.find(c => c.id === parentId);
      if (!parent) return [];
      // Recursively get grandparent attributes
      return [...getParentAttributes(parent.parentId), ...parent.attributes];
  };

  const rootCategories = categories.filter(c => !c.parentId);
  
  const getIconForType = (type: AttributeType) => {
    switch(type) {
      case 'NUMBER': return <Hash size={12} />;
      case 'SELECT': return <CheckSquare size={12} />;
      default: return <Type size={12} />;
    }
  };

  const renderCategoryNode = (cat: Category, level: number = 0) => {
      const children = categories.filter(c => c.parentId === cat.id);
      const isEditing = editingId === cat.id;
      const parentAttrs = getParentAttributes(cat.parentId);

      return (
          <React.Fragment key={cat.id}>
            <div className={`bg-gray-800 p-4 rounded-xl border transition-all mb-4 ${isEditing ? 'border-brand-blue ring-1 ring-brand-blue shadow-lg' : 'border-gray-700 hover:border-gray-600'}`} style={{ marginLeft: `${level * 24}px` }}>
                {isEditing ? (
                  <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs uppercase font-bold text-gray-500 block mb-1">Ангиллын Нэр</label>
                            <input 
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
                              autoFocus
                            />
                          </div>
                          <div>
                             <label className="text-xs uppercase font-bold text-gray-500 block mb-1">Эцэг Ангилал</label>
                             <select 
                                value={editParentId}
                                onChange={(e) => setEditParentId(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-brand-blue appearance-none"
                             >
                                 <option value="">Байхгүй (Дээд түвшин)</option>
                                 {categories.filter(c => c.id !== cat.id).map(c => (
                                     <option key={c.id} value={c.id}>{c.name}</option>
                                 ))}
                             </select>
                          </div>
                      </div>
                      
                      {/* Interactive Attribute Editor */}
                      <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/50">
                        <label className="text-xs uppercase font-bold text-gray-400 block mb-3">Онцлог шинж (Attribute) тохируулах</label>
                        
                        {/* List Existing */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {/* Inherited (Read-only) */}
                            {parentAttrs.map((attr, i) => (
                                <span key={`p-${i}`} className="flex items-center gap-1 pl-2 pr-3 py-1.5 bg-gray-800 border border-gray-700 rounded-full text-xs text-gray-500 cursor-not-allowed select-none opacity-75">
                                  <CornerDownRight size={10} /> 
                                  {getIconForType(attr.type)}
                                  {attr.name}
                                </span>
                            ))}
                            
                            {/* Own Attributes (Removable) */}
                            {localAttributes.map((attr, i) => (
                                <span key={i} className="flex items-center gap-2 pl-3 pr-2 py-1.5 bg-brand-blue/10 border border-brand-blue/30 rounded-full text-xs text-brand-blue font-medium animate-fade-in group">
                                    {getIconForType(attr.type)}
                                    {attr.name}
                                    {attr.type === 'SELECT' && attr.options && <span className="text-[10px] text-gray-500">({attr.options.length})</span>}
                                    <button 
                                      onClick={() => handleRemoveAttribute(attr.name)}
                                      className="p-0.5 hover:bg-brand-blue/20 rounded-full text-brand-blue hover:text-white transition-colors"
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            ))}
                        </div>

                        {/* Add New Form */}
                        <div className="flex items-end gap-2 bg-gray-800 p-3 rounded border border-gray-700">
                           <div className="flex-1">
                              <label className="text-[10px] text-gray-500 block mb-1">Нэр</label>
                              <input 
                                value={newAttrName}
                                onChange={(e) => setNewAttrName(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-white text-sm"
                                placeholder="Жишээ: Хэмжээ"
                              />
                           </div>
                           <div className="w-32">
                              <label className="text-[10px] text-gray-500 block mb-1">Төрөл</label>
                              <select 
                                value={newAttrType}
                                onChange={(e) => setNewAttrType(e.target.value as AttributeType)}
                                className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-white text-sm"
                              >
                                <option value="TEXT">Текст</option>
                                <option value="NUMBER">Тоо</option>
                                <option value="SELECT">Сонголт</option>
                              </select>
                           </div>
                           {newAttrType === 'SELECT' && (
                             <div className="flex-1">
                                <label className="text-[10px] text-gray-500 block mb-1">Сонголтууд (таслалаар тусгаарлах)</label>
                                <input 
                                  value={newAttrOptions}
                                  onChange={(e) => setNewAttrOptions(e.target.value)}
                                  className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-white text-sm"
                                  placeholder="S, M, L..."
                                />
                             </div>
                           )}
                           <button 
                            onClick={handleAddAttribute}
                            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded border border-gray-600 h-[34px]"
                           >
                             <Plus size={16} />
                           </button>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button onClick={() => setEditingId(null)} className="px-3 py-1 text-sm text-gray-400 hover:text-white">Болих</button>
                        <button onClick={handleSave} className="px-4 py-1.5 bg-brand-blue text-white rounded text-sm font-bold">Хадгалах</button>
                      </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        {level > 0 && <CornerDownRight size={16} className="text-gray-600" />}
                        <div className="p-2 bg-gray-900 rounded-lg text-brand-blue">
                          <Tag size={16} />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-md flex items-center gap-2">
                              {cat.name}
                              {cat.parentId && <span className="text-[10px] bg-gray-700 px-1.5 py-0.5 rounded text-gray-400">Sub</span>}
                          </h3>
                        </div>
                      </div>
                      <div className="flex gap-1">
                          <button onClick={() => startEdit(cat)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded"><Edit2 size={16} /></button>
                          <button onClick={() => handleDelete(cat.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded"><Trash2 size={16}/></button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 ml-10">
                      {parentAttrs.length > 0 && parentAttrs.map((attr, i) => (
                          <span key={`p-${i}`} className="px-2 py-1 bg-gray-900/50 rounded text-xs text-gray-500 font-mono border border-gray-700/50 dashed border-b-2 flex items-center gap-1" title="Inherited">
                             <span className="opacity-50">{getIconForType(attr.type)}</span> {attr.name}
                          </span>
                      ))}
                      {cat.attributes.map((attr, i) => (
                        <span key={i} className="px-2 py-1 bg-gray-900 rounded text-xs text-gray-400 font-mono border border-gray-700 flex items-center gap-1">
                          <span className="opacity-50 text-brand-blue">{getIconForType(attr.type)}</span> {attr.name}
                        </span>
                      ))}
                    </div>
                  </>
                )}
            </div>
            {children.map(child => renderCategoryNode(child, level + 1))}
          </React.Fragment>
      );
  };

  return (
    <div className="animate-fade-in pb-20 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-200">Ангиллын Бүтэц</h3>
            <button 
                onClick={handleAdd}
                className="flex items-center gap-2 bg-brand-blue text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-600 transition-colors"
            >
                <Plus size={16} /> Ангилал Нэмэх
            </button>
        </div>

        <div>
            {rootCategories.map(cat => renderCategoryNode(cat))}
        </div>
        
        {rootCategories.length === 0 && (
             <div className="text-center py-10 text-gray-500">Ангилал байхгүй байна.</div>
        )}
    </div>
  );
};

// ... AdminDashboard Component (Main) ...
const data = [
  { name: 'Mon', sales: 400000 },
  { name: 'Tue', sales: 300000 },
  { name: 'Wed', sales: 200000 },
  { name: 'Thu', sales: 278000 },
  { name: 'Fri', sales: 189000 },
  { name: 'Sat', sales: 630000 },
  { name: 'Sun', sales: 540000 },
];

interface AdminDashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  layout: LayoutConfig;
  setLayout: React.Dispatch<React.SetStateAction<LayoutConfig>>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  products, setProducts, categories, setCategories, orders, setOrders, layout, setLayout
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PRODUCTS' | 'ORDERS' | 'CUSTOMERS' | 'CATEGORIES' | 'LAYOUT'>('OVERVIEW');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStock, setFilterStock] = useState('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [orderFilterStatus, setOrderFilterStatus] = useState('All');

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'All' || p.category === filterCategory;
      const matchesStock = filterStock === 'All' 
        ? true 
        : filterStock === 'Low' ? p.stock < 10 
        : filterStock === 'Out' ? p.stock === 0 : true;
      
      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchQuery, filterCategory, filterStock]);

  const handleEdit = (product: Product) => { setCurrentProduct(product); setIsDrawerOpen(true); };
  const handleAddNew = () => { setCurrentProduct(null); setIsDrawerOpen(true); };
  const handleSaveProduct = (updatedProduct: Product) => {
    if (currentProduct) {
      setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    } else {
      const newProduct = { ...updatedProduct, id: Math.random().toString(36).substr(2, 9) };
      setProducts([newProduct, ...products]);
    }
    setIsDrawerOpen(false);
  };
  const handleDelete = (id: string) => {
    if (window.confirm('Энэ барааг устгах уу?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };
  const handleAddNewOrder = () => { setCurrentOrder(null); setIsOrderDrawerOpen(true); };
  const handleEditOrder = (order: Order) => { setCurrentOrder(order); setIsOrderDrawerOpen(true); };
  const handleSaveOrder = (updatedOrder: Order) => {
    if (currentOrder) {
      setOrders(orders.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    } else {
      const newOrder = { ...updatedOrder, id: `ORD-${Math.floor(Math.random() * 10000)}`, date: 'Just now' };
      setOrders([newOrder, ...orders]);
    }
    setIsOrderDrawerOpen(false);
  };
  const handleDeleteOrder = (id: string) => { if (window.confirm('Захиалгыг устгах уу?')) setOrders(orders.filter(o => o.id !== id)); };

  const tabLabels = {
      OVERVIEW: 'Хяналт',
      PRODUCTS: 'Бараа',
      ORDERS: 'Захиалга',
      CUSTOMERS: 'Хэрэглэгч',
      CATEGORIES: 'Ангилал',
      LAYOUT: 'Бүтэц'
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-900 text-gray-100 font-sans relative">
      <aside className="hidden md:flex flex-col w-64 border-r border-gray-800 p-6 bg-gray-900 sticky top-16 h-[calc(100vh-4rem)]">
        <div className="flex items-center gap-2 mb-10 text-white">
           <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center font-bold">N</div>
           <span className="text-xl font-bold tracking-tight">NomadAdmin</span>
        </div>
        <nav className="space-y-2">
          {['OVERVIEW', 'PRODUCTS', 'ORDERS', 'CUSTOMERS', 'LAYOUT'].map((tab) => (
             <button 
               key={tab}
               onClick={() => setActiveTab(tab as any)}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === tab ? 'bg-gray-800 text-white shadow-sm border border-gray-700' : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'}`}
             >
               {tab === 'OVERVIEW' ? <LayoutDashboard size={18} /> : 
                tab === 'PRODUCTS' ? <Package size={18} /> : 
                tab === 'ORDERS' ? <ShoppingCart size={18} /> : 
                tab === 'CUSTOMERS' ? <Users size={18} /> : <Grid size={18} />}
               <span className="capitalize">{tabLabels[tab as keyof typeof tabLabels]}</span>
             </button>
          ))}
          <div className="pt-4 mt-4 border-t border-gray-800">
            <p className="px-4 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Тохиргоо</p>
            <button onClick={() => setActiveTab('CATEGORIES')} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === 'CATEGORIES' ? 'text-white bg-gray-800' : 'text-gray-400 hover:text-white'}`}>
              <List size={16} /> Ангилал
            </button>
          </div>
        </nav>
      </aside>

      <div className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
        {/* Header - Conditionally rendered, allowing LayoutEditor to have its own sticky header */}
        {activeTab !== 'LAYOUT' && (
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight capitalize">{tabLabels[activeTab]}</h1>
            </div>
            <div className="flex items-center gap-3">
              {activeTab === 'PRODUCTS' && (
                <button onClick={handleAddNew} className="flex items-center gap-2 bg-brand-blue text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-600 shadow-lg shadow-blue-900/20 transition-all active:scale-95"><Plus size={16} /> Бараа Нэмэх</button>
              )}
               {activeTab === 'ORDERS' && (
                <button onClick={handleAddNewOrder} className="flex items-center gap-2 bg-brand-blue text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-600 shadow-lg shadow-blue-900/20 transition-all active:scale-95"><Plus size={16} /> Захиалга Нэмэх</button>
              )}
            </div>
          </div>
        )}

        {/* Content Switcher */}
        {activeTab === 'OVERVIEW' && (
           <div className="animate-fade-in pb-20 max-w-6xl">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-gray-800 p-5 rounded-xl border border-gray-700"><p className="text-gray-400 text-sm">Орлого</p><p className="text-2xl font-bold text-white">{FORMAT_CURRENCY(2540000)}</p></div>
                <div className="bg-gray-800 p-5 rounded-xl border border-gray-700"><p className="text-gray-400 text-sm">Захиалга</p><p className="text-2xl font-bold text-white">14</p></div>
                <div className="bg-gray-800 p-5 rounded-xl border border-gray-700"><p className="text-gray-400 text-sm">Хэрэглэгч</p><p className="text-2xl font-bold text-white">1,204</p></div>
             </div>
             <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 h-80">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={data}><XAxis dataKey="name" stroke="#6B7280" /><Bar dataKey="sales" fill="#2563EB" /></BarChart>
                </ResponsiveContainer>
             </div>
           </div>
        )}
        
        {activeTab === 'PRODUCTS' && (
            <div className="animate-fade-in pb-20">
               <div className="mb-6 flex gap-4"><input placeholder="Бараа хайх..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg py-2 px-4 text-white w-full" /></div>
               <div className="grid grid-cols-1 gap-4">
                  {filteredProducts.map(p => (
                      <div key={p.id} className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-center">
                          <div className="flex items-center gap-4">
                              <img src={p.image} className="w-12 h-12 rounded bg-gray-700 object-cover" />
                              <div>
                                 <div className="font-bold text-white flex items-center gap-2">
                                    {p.name}
                                    {p.isFeatured && <Sparkles size={12} className="text-yellow-500" />}
                                    {p.isTrending && <Flame size={12} className="text-brand-orange" />}
                                 </div>
                                 <div className="text-xs text-gray-500">{p.sku}</div>
                              </div>
                          </div>
                          <div className="flex items-center gap-4">
                              <StatusBadge status={p.status} />
                              <StockIndicator stock={p.stock} />
                              <div className="text-white font-bold w-24 text-right">{FORMAT_CURRENCY(p.price)}</div>
                              <button onClick={() => handleEdit(p)} className="p-2 bg-gray-700 rounded hover:bg-brand-blue"><Edit2 size={14}/></button>
                              <button onClick={() => handleDelete(p.id)} className="p-2 bg-gray-700 rounded hover:bg-red-900 text-red-400 ml-2"><Trash2 size={14}/></button>
                          </div>
                      </div>
                  ))}
               </div>
            </div>
        )}

        {activeTab === 'ORDERS' && <OrdersTab orders={orders} onDelete={handleDeleteOrder} onEdit={handleEditOrder} onSearch={() => {}} filterStatus={orderFilterStatus} setFilterStatus={setOrderFilterStatus} />}
        {activeTab === 'CUSTOMERS' && <CustomersTab />}
        {activeTab === 'CATEGORIES' && <CategoriesTab categories={categories} setCategories={setCategories} />}
        {activeTab === 'LAYOUT' && <LayoutEditor products={products} layout={layout} onUpdateLayout={setLayout} />}
      </div>

      {/* Drawers */}
      <ProductDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} product={currentProduct} onSave={handleSaveProduct} categories={categories} />
      <OrderDrawer isOpen={isOrderDrawerOpen} onClose={() => setIsOrderDrawerOpen(false)} order={currentOrder} onSave={handleSaveOrder} />
      
      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-20 left-4 right-4 bg-gray-800 rounded-full p-2 flex justify-between px-4 border border-gray-700 shadow-xl z-50 overflow-x-auto">
           {['OVERVIEW','PRODUCTS','ORDERS','LAYOUT','CATEGORIES'].map(t => <button key={t} onClick={() => setActiveTab(t as any)} className={`p-2 ${activeTab === t ? 'text-brand-blue' : 'text-gray-400'}`}><LayoutDashboard size={20}/></button>)}
      </div>
    </div>
  );
};