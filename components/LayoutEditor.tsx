
import React, { useState, useEffect } from 'react';
import { Product, LayoutConfig, FORMAT_CURRENCY } from '../types';
import { GripVertical, X, LayoutTemplate, Plus, Minus, Trash2, Type, Save, RotateCcw, Move } from 'lucide-react';

interface LayoutEditorProps {
  products: Product[];
  layout: LayoutConfig;
  onUpdateLayout: (newLayout: LayoutConfig) => void;
}

export const LayoutEditor: React.FC<LayoutEditorProps> = ({ products, layout, onUpdateLayout }) => {
  // Local state for "Draft" mode
  const [localLayout, setLocalLayout] = useState<LayoutConfig>(layout);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync local layout if external layout changes (e.g. first load)
  useEffect(() => {
    if (!hasUnsavedChanges) {
      setLocalLayout(layout);
    }
  }, [layout, hasUnsavedChanges]);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate network delay for effect
    setTimeout(() => {
        onUpdateLayout(localLayout);
        setHasUnsavedChanges(false);
        setIsSaving(false);
    }, 600);
  };

  const handleDiscard = () => {
    if (window.confirm("Бүх өөрчлөлтийг цуцлах уу?")) {
        setLocalLayout(layout);
        setHasUnsavedChanges(false);
    }
  };

  const updateLocal = (newLayout: LayoutConfig) => {
      setLocalLayout(newLayout);
      setHasUnsavedChanges(true);
  };
  
  // -- Drag & Drop Logic for PRODUCTS (Sidebar -> Slot) --
  const handleProductDragStart = (e: React.DragEvent, productId: string) => {
    // Set multiple data types for maximum compatibility
    e.dataTransfer.setData('application/nomad-drag', 'PRODUCT_ADD');
    e.dataTransfer.setData('text/plain', productId); // Fallback/Standard
    e.dataTransfer.effectAllowed = 'copy';
  };

  // -- Drag & Drop Logic for SLOTS (Reorder) --
  const handleSlotDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('application/nomad-drag', 'SLOT_REORDER');
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    // Visual feedback
    if (e.currentTarget instanceof HTMLElement) {
       e.currentTarget.style.opacity = '0.5';
    }
  };

  const handleSlotDragEnd = (e: React.DragEvent) => {
    if (e.currentTarget instanceof HTMLElement) {
       e.currentTarget.style.opacity = '1';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    // Always allow drop to prevent blocking
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number, slotId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const dragType = e.dataTransfer.getData('application/nomad-drag');
    const dragData = e.dataTransfer.getData('text/plain');

    if (dragType === 'SLOT_REORDER') {
        // --- Reorder Logic ---
        const sourceIndex = parseInt(dragData, 10);
        if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

        const newLayout = [...localLayout];
        const [movedItem] = newLayout.splice(sourceIndex, 1);
        newLayout.splice(targetIndex, 0, movedItem);
        
        updateLocal(newLayout);

    } else if (dragType === 'PRODUCT_ADD') {
        // --- Add Product Logic ---
        const productId = dragData;
        const product = products.find(p => p.id === productId);
        if (!product) return;

        // Force the slot to become a PRODUCT type, even if it was a TITLE or empty
        const newLayout = localLayout.map(item => 
          item.id === slotId ? { ...item, type: 'PRODUCT' as const, productId, title: undefined } : item
        );
        updateLocal(newLayout);
    }
  };

  const handleClearSlot = (e: React.MouseEvent, slotId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const newLayout = localLayout.map(item => 
      item.id === slotId ? { ...item, productId: null } : item
    );
    updateLocal(newLayout);
  };

  const handleDeleteSlot = (e: React.MouseEvent, slotId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const newLayout = localLayout.filter(item => item.id !== slotId);
    updateLocal(newLayout);
  };

  const handleAddSlot = (type: 'PRODUCT' | 'TITLE') => {
    const newSlot = {
      id: `slot_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: type,
      productId: null,
      title: type === 'TITLE' ? 'Шинэ Гарчиг' : undefined,
      colSpan: type === 'TITLE' ? 4 : 1, // Default to full width for titles
      rowSpan: 1
    };
    updateLocal([...localLayout, newSlot]);
  };

  const updateDimensions = (slotId: string, field: 'colSpan' | 'rowSpan', delta: number) => {
    const newLayout = localLayout.map(item => {
      if (item.id === slotId) {
        const newVal = item[field] + delta;
        // Limits: Col 1-4, Row 1-4
        if (newVal < 1 || newVal > 4) return item;
        return { ...item, [field]: newVal };
      }
      return item;
    });
    updateLocal(newLayout);
  };

  const handleTitleChange = (slotId: string, newTitle: string) => {
    const newLayout = localLayout.map(item => 
      item.id === slotId ? { ...item, title: newTitle } : item
    );
    updateLocal(newLayout);
  };

  return (
    <div className="relative animate-fade-in pb-20">
      
      {/* Sticky Controls Header - Negative margin to counteract parent padding and sit flush at top */}
      <div className="sticky top-0 z-30 bg-gray-900/95 backdrop-blur-md border-b border-gray-700 py-4 mb-6 -mx-4 px-4 md:-mx-8 md:px-8 -mt-4 md:-mt-8 pt-4 md:pt-8 shadow-lg">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-7xl mx-auto">
           <div>
             <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Нүүр хуудасны бүтэц засварлагч
                {hasUnsavedChanges && <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded-full border border-yellow-500/30">Хадгалаагүй</span>}
             </h2>
             <p className="text-sm text-gray-400">Байршлыг чирж өөрчлөх. Барааг чирж оруулах.</p>
           </div>
           
           <div className="flex items-center gap-3">
             {hasUnsavedChanges && (
                 <button 
                    onClick={handleDiscard}
                    className="flex items-center gap-2 text-gray-400 hover:text-white px-3 py-2 text-sm font-medium transition-colors"
                 >
                    <RotateCcw size={16} /> Болих
                 </button>
             )}
             
             <div className="h-6 w-px bg-gray-700 mx-1 hidden md:block" />

             <button 
              onClick={() => handleAddSlot('TITLE')}
              className="flex items-center gap-2 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm font-bold hover:bg-gray-700 border border-gray-600 transition-colors"
             >
               <Type size={16} /> Гарчиг +
             </button>
             <button 
              onClick={() => handleAddSlot('PRODUCT')}
              className="flex items-center gap-2 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm font-bold hover:bg-gray-700 border border-gray-600 transition-colors"
             >
               <Plus size={16} /> Бараа +
             </button>
             
             <button 
              onClick={handleSave}
              disabled={!hasUnsavedChanges || isSaving}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-lg active:scale-95 ${
                  hasUnsavedChanges 
                  ? 'bg-brand-blue text-white hover:bg-blue-600 shadow-blue-900/20' 
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
              }`}
             >
               {isSaving ? <span className="animate-spin border-2 border-white/20 border-t-white rounded-full w-4 h-4" /> : <Save size={16} />}
               Хадгалах
             </button>
           </div>
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto items-start">
        
        {/* Grid Area */}
        <div className="flex-1 w-full bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-700 p-4 min-h-[500px]">
            <div className="grid grid-cols-4 gap-4 auto-rows-[minmax(160px,auto)]">
              {localLayout.map((item, index) => {
                const product = products.find(p => p.id === item.productId);
                const isTitle = item.type === 'TITLE';
                
                return (
                  <div 
                    key={item.id}
                    draggable
                    onDragStart={(e) => handleSlotDragStart(e, index)}
                    onDragEnd={handleSlotDragEnd}
                    onDrop={(e) => handleDrop(e, index, item.id)}
                    onDragOver={handleDragOver}
                    className={`relative group rounded-3xl border-2 transition-all cursor-move
                      ${isTitle ? 'border-indigo-500/50 bg-indigo-900/20' : 
                        product ? 'border-brand-blue bg-gray-800' : 'border-gray-600 bg-gray-800/30 hover:border-gray-500'
                      }`}
                    style={{ gridColumn: `span ${item.colSpan}`, gridRow: `span ${item.rowSpan}`, minHeight: isTitle ? 'auto' : '160px' }}
                  >
                    {/* Drag Handle Indicator */}
                    <div className="absolute top-2 left-2 z-20 p-1.5 bg-black/40 rounded-lg text-white/50 group-hover:text-white pointer-events-none transition-colors">
                        <Move size={14} />
                    </div>

                    {/* Content */}
                    {isTitle ? (
                       <div className="p-4 flex items-center h-full pl-10">
                          <input 
                            type="text" 
                            value={item.title || ''}
                            onChange={(e) => handleTitleChange(item.id, e.target.value)}
                            // Prevent drag when selecting text
                            onDragStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-transparent text-2xl font-bold text-white outline-none border-b border-transparent focus:border-indigo-500 placeholder-gray-500"
                            placeholder="Гарчиг оруулах"
                          />
                       </div>
                    ) : product ? (
                      <div className="absolute inset-0 p-2 overflow-hidden pointer-events-none">
                         <img src={product.image} alt="" className="w-full h-full object-cover rounded-2xl opacity-60 group-hover:opacity-40 transition-opacity" />
                         <div className="absolute inset-0 flex items-center justify-center">
                           <span className="bg-black/70 text-white text-xs px-2 py-1 rounded truncate max-w-[90%]">{product.name}</span>
                         </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 pointer-events-none">
                         <LayoutTemplate size={24} className="mb-2 opacity-30" />
                         <p className="text-[10px] font-bold uppercase tracking-wider opacity-50">Хоосон</p>
                      </div>
                    )}

                    {/* Controls Overlay */}
                    <div className="absolute top-2 right-2 flex flex-col gap-1 z-20">
                       <button 
                         type="button"
                         onMouseDown={(e) => e.stopPropagation()}
                         onClick={(e) => handleDeleteSlot(e, item.id)} 
                         className="p-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded-lg shadow-md transition-colors cursor-pointer" 
                         title="Устгах"
                       >
                         <Trash2 size={14} />
                       </button>
                       {product && (
                         <button 
                           type="button"
                           onMouseDown={(e) => e.stopPropagation()}
                           onClick={(e) => handleClearSlot(e, item.id)} 
                           className="p-1.5 bg-gray-600/80 hover:bg-gray-600 text-white rounded-lg shadow-md transition-colors cursor-pointer" 
                           title="Цэвэрлэх"
                         >
                           <X size={14} />
                         </button>
                       )}
                    </div>

                    {/* Resize Controls */}
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity z-20">
                        {/* Width Controls */}
                        <div className="flex bg-black/80 rounded-lg overflow-hidden border border-gray-700 shadow-md">
                           <button onMouseDown={(e) => e.stopPropagation()} onClick={() => updateDimensions(item.id, 'colSpan', -1)} className="p-1 hover:bg-gray-700 text-white border-r border-gray-700"><Minus size={12} /></button>
                           <span className="px-1.5 py-0.5 text-[10px] text-gray-300 font-mono flex items-center">W:{item.colSpan}</span>
                           <button onMouseDown={(e) => e.stopPropagation()} onClick={() => updateDimensions(item.id, 'colSpan', 1)} className="p-1 hover:bg-gray-700 text-white border-l border-gray-700"><Plus size={12} /></button>
                        </div>
                         {/* Height Controls */}
                        <div className="flex bg-black/80 rounded-lg overflow-hidden border border-gray-700 shadow-md">
                           <button onMouseDown={(e) => e.stopPropagation()} onClick={() => updateDimensions(item.id, 'rowSpan', -1)} className="p-1 hover:bg-gray-700 text-white border-r border-gray-700"><Minus size={12} /></button>
                           <span className="px-1.5 py-0.5 text-[10px] text-gray-300 font-mono flex items-center">H:{item.rowSpan}</span>
                           <button onMouseDown={(e) => e.stopPropagation()} onClick={() => updateDimensions(item.id, 'rowSpan', 1)} className="p-1 hover:bg-gray-700 text-white border-l border-gray-700"><Plus size={12} /></button>
                        </div>
                    </div>
                  </div>
                );
              })}
            </div>
         </div>

        {/* Sticky Inventory Sidebar - positioned to stick below the header */}
        <div className="w-full lg:w-80 flex-shrink-0 lg:sticky lg:top-24 self-start">
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 flex flex-col max-h-[calc(100vh-8rem)] shadow-lg">
                <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Агуулах</h3>
                    <p className="text-xs text-gray-500">Байршуулахын тулд чирнэ үү.</p>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {products.map(product => (
                    <div 
                    key={product.id}
                    draggable
                    onDragStart={(e) => handleProductDragStart(e, product.id)}
                    className="bg-gray-900 p-3 rounded-lg border border-gray-700 flex items-center gap-3 cursor-grab active:cursor-grabbing hover:border-brand-blue hover:shadow-md transition-all group"
                    >
                    <GripVertical size={16} className="text-gray-600 group-hover:text-gray-400" />
                    <div className="w-10 h-10 bg-gray-800 rounded border border-gray-700 overflow-hidden flex-shrink-0">
                        <img src={product.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate">{product.name}</p>
                        <p className="text-[10px] text-gray-500 font-mono">{FORMAT_CURRENCY(product.price)}</p>
                    </div>
                    </div>
                ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};