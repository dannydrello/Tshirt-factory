import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShirtCanvas } from './ShirtCanvas';
import { ShirtMockup, ShirtMockupHandle } from './ShirtMockup';
import { COLORS, SAMPLE_CLIPARTS } from '../../data/mockData';
import {
  ColorOption,
  CustomDesign,
  DesignElement,
  PrintMethod,
  ShirtView,
  SizeQuantityBreakdown,
} from '../../types';
import { calculateDesignPricing, formatNaira, generateId } from '../../lib/utils';
import { rasterizeDesignElements } from '../../lib/designRaster';
import {
  Type,
  Image as ImageIcon,
  Upload,
  Layers,
  Palette,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  RotateCw,
  Sliders,
  Save,
  Download,
  ShoppingBag,
  Check,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Maximize2,
  Camera,
  PenSquare,
} from 'lucide-react';

export const TShirtDesigner: React.FC = () => {
  const { addToCart, saveDesign, setCurrentPage, activeDesignForCustomizer, showToast } = useApp();

  // Step 1: Category
  const [category, setCategory] = useState<'Adult' | 'Children'>(
    activeDesignForCustomizer?.category || 'Adult'
  );

  // Step 2: Material
  const [material, setMaterial] = useState<'Cotton' | 'Polyester' | 'Dry Fit' | 'Premium Cotton'>(
    activeDesignForCustomizer?.material || 'Premium Cotton'
  );

  // Step 3: Style
  const [style, setStyle] = useState<'Round Neck' | 'Polo' | 'Long Sleeve' | 'V-Neck' | 'Crop Top' | 'Tank Top'>(
    activeDesignForCustomizer?.style || 'Round Neck'
  );

  // Step 4: Color
  const [selectedColor, setSelectedColor] = useState<ColorOption>(
    activeDesignForCustomizer?.color || COLORS[0]
  );

  // Step 5 & 6: Sizes & Quantities Breakdown
  // Nothing pre-selected — the live price panel should stay at ₦0 until the customer
  // actually chooses quantities, not suggest a 30-piece bulk order nobody asked for.
  const defaultQuantities: SizeQuantityBreakdown = category === 'Adult'
    ? { S: 0, M: 0, L: 0, XL: 0 }
    : { '4-5 Yrs': 0, '6-7 Yrs': 0, '8-9 Yrs': 0 };

  const [quantities, setQuantities] = useState<SizeQuantityBreakdown>(
    activeDesignForCustomizer?.quantities || defaultQuantities
  );

  // Views & Design Elements
  const [activeView, setActiveView] = useState<ShirtView>('front');
  const [viewsDesign, setViewsDesign] = useState<Record<ShirtView, { elements: DesignElement[] }>>({
    front: activeDesignForCustomizer?.views?.front || { elements: [] },
    back: activeDesignForCustomizer?.views?.back || { elements: [] },
    leftSleeve: activeDesignForCustomizer?.views?.leftSleeve || { elements: [] },
    rightSleeve: activeDesignForCustomizer?.views?.rightSleeve || { elements: [] },
  });

  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Text Tool Controls
  const [textInput, setTextInput] = useState('');
  const [fontFamily, setFontFamily] = useState('Impact');
  const [fontSize, setFontSize] = useState(24);
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);

  // Printing Details
  const [printMethod, setPrintMethod] = useState<PrintMethod>('DTF');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Tab navigation for left controls
  const [activeControlTab, setActiveControlTab] = useState<'apparel' | 'text' | 'art' | 'upload' | 'layers'>(
    'apparel'
  );

  const currentElements = viewsDesign[activeView].elements;
  const selectedElement = currentElements.find((e) => e.id === selectedElementId);

  // Photo-realistic preview: view mode toggle + the rasterized composite that feeds it.
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview'>('edit');
  const [mockupDataUrl, setMockupDataUrl] = useState<string | null>(null);
  const mockupRef = useRef<ShirtMockupHandle>(null);

  useEffect(() => {
    let cancelled = false;
    rasterizeDesignElements(currentElements).then((url) => {
      if (!cancelled) setMockupDataUrl(url);
    });
    return () => { cancelled = true; };
  }, [currentElements]);

  // Total Quantity Calculation
  const totalQuantity: number = (Object.values(quantities) as number[]).reduce((sum: number, q: number) => sum + (Number(q) || 0), 0);

  // Count views with elements — 0 if nothing has been designed yet, so no print cost
  // is charged before the customer has actually placed anything on the shirt.
  const activeViewsCount: number = (Object.values(viewsDesign) as Array<{ elements: DesignElement[] }>).filter((v) => v.elements.length > 0).length;

  // Live Price Calculation
  const priceInfo = calculateDesignPricing({
    material,
    style,
    printMethod,
    activeViewsCount,
    totalQuantity,
  });

  // Quantity change handler
  const handleQuantityChange = (sizeKey: string, val: number) => {
    setQuantities((prev) => ({
      ...prev,
      [sizeKey]: Math.max(0, val),
    }));
  };

  // Add Element to Current View
  const addElementToView = (element: Omit<DesignElement, 'id' | 'zIndex' | 'layerName'>) => {
    const id = generateId('el');
    const zIndex = currentElements.length + 1;
    const layerName = element.type === 'text' ? `Text: ${element.content.substring(0, 10)}` : `Art Layer ${zIndex}`;

    const newElement: DesignElement = {
      ...element,
      id,
      zIndex,
      layerName,
    };

    setViewsDesign((prev) => ({
      ...prev,
      [activeView]: {
        elements: [...prev[activeView].elements, newElement],
      },
    }));
    setSelectedElementId(id);
  };

  const handleAddText = () => {
    if (!textInput.trim()) return;
    addElementToView({
      type: 'text',
      content: textInput,
      x: 30,
      y: 30,
      width: 180,
      height: 60,
      rotation: 0,
      opacity: 1,
      fontFamily,
      fontSize,
      color: textColor,
      fontWeight: isBold ? 'bold' : 'normal',
      fontStyle: isItalic ? 'italic' : 'normal',
    });
    setTextInput('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          addElementToView({
            type: 'image',
            content: evt.target.result as string,
            x: 25,
            y: 25,
            width: 140,
            height: 140,
            rotation: 0,
            opacity: 1,
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const updateElement = (id: string, updates: Partial<DesignElement>) => {
    setViewsDesign((prev) => ({
      ...prev,
      [activeView]: {
        elements: prev[activeView].elements.map((el) => (el.id === id ? { ...el, ...updates } : el)),
      },
    }));
  };

  const deleteElement = (id: string) => {
    setViewsDesign((prev) => ({
      ...prev,
      [activeView]: {
        elements: prev[activeView].elements.filter((el) => el.id !== id),
      },
    }));
    if (selectedElementId === id) setSelectedElementId(null);
  };

  const duplicateElement = (id: string) => {
    const target = currentElements.find((e) => e.id === id);
    if (!target) return;
    addElementToView({
      ...target,
      x: Math.min(80, target.x + 5),
      y: Math.min(80, target.y + 5),
    });
  };

  // Position Preset helper
  const applyPositionPreset = (preset: 'top' | 'middle' | 'bottom' | 'leftChest' | 'rightChest' | 'fullFront') => {
    if (!selectedElementId) return;
    let updates: Partial<DesignElement> = {};
    if (preset === 'top') updates = { x: 30, y: 15 };
    if (preset === 'middle') updates = { x: 30, y: 35 };
    if (preset === 'bottom') updates = { x: 30, y: 55 };
    if (preset === 'leftChest') updates = { x: 50, y: 20, width: 80, height: 80 };
    if (preset === 'rightChest') updates = { x: 20, y: 20, width: 80, height: 80 };
    if (preset === 'fullFront') updates = { x: 20, y: 15, width: 220, height: 220 };
    updateElement(selectedElementId, updates);
  };

  const handleSaveDraft = () => {
    const design: CustomDesign = {
      id: activeDesignForCustomizer?.id || `design_${Date.now()}`,
      title: `Custom ${style} - ${selectedColor.name}`,
      category,
      material,
      style,
      color: selectedColor,
      views: viewsDesign,
      activeView,
      quantities,
      printMethod,
      printPositions: ['front', 'back'],
      specialInstructions,
      totalQuantity,
      unitPrice: priceInfo.discountedUnitPrice,
      totalPrice: priceInfo.totalPrice,
      createdAt: new Date().toISOString(),
      previewUrl: mockupRef.current?.exportImage() ?? undefined,
    };
    saveDesign(design);
  };

  const handleAddToCartCustom = () => {
    if (totalQuantity <= 0) {
      showToast('Please specify a quantity before adding to cart', 'error');
      return;
    }

    const design: CustomDesign = {
      id: `design_${Date.now()}`,
      title: `Custom ${style} (${material})`,
      category,
      material,
      style,
      color: selectedColor,
      views: viewsDesign,
      activeView,
      quantities,
      printMethod,
      printPositions: ['front'],
      specialInstructions,
      totalQuantity,
      unitPrice: priceInfo.discountedUnitPrice,
      totalPrice: priceInfo.totalPrice,
      createdAt: new Date().toISOString(),
      previewUrl: mockupRef.current?.exportImage() ?? undefined,
    };

    addToCart({
      customDesign: design,
      selectedColor,
      quantities,
      quantity: totalQuantity,
      unitPrice: priceInfo.discountedUnitPrice,
      totalPrice: priceInfo.totalPrice,
      isCustom: true,
    });
  };

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-6 border-b border-zinc-900">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Studio Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <h1 className="text-2xl font-black text-white">Online T-Shirt Customizer Studio</h1>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Design custom apparel with live vector preview, layer management, and instant wholesale pricing.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <button
              onClick={handleSaveDraft}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Save className="w-4 h-4 text-yellow-400" />
              <span>Save Draft</span>
            </button>

            <button
              onClick={handleAddToCartCustom}
              className="bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black px-6 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add Custom Order To Cart</span>
            </button>
          </div>
        </div>

        {/* 3-Column Studio Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* LEFT COLUMN: Steps & Tools Tabs */}
          <div className="xl:col-span-4 bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl p-3 sm:p-5 space-y-6">
            {/* Control Navigation Tabs */}
            <div className="grid grid-cols-5 gap-1 bg-zinc-950 p-1 sm:p-1.5 rounded-2xl border border-zinc-800 text-[9px] sm:text-[11px] font-bold overflow-hidden">
              <button
                onClick={() => setActiveControlTab('apparel')}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  activeControlTab === 'apparel' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Apparel</span>
              </button>
              <button
                onClick={() => setActiveControlTab('text')}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  activeControlTab === 'text' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Text</span>
              </button>
              <button
                onClick={() => setActiveControlTab('art')}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  activeControlTab === 'art' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Clipart</span>
              </button>
              <button
                onClick={() => setActiveControlTab('upload')}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  activeControlTab === 'upload' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>
              <button
                onClick={() => setActiveControlTab('layers')}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  activeControlTab === 'layers' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Layers ({currentElements.length})</span>
              </button>
            </div>

            {/* TAB 1: Apparel Configuration Steps 1-6 */}
            {activeControlTab === 'apparel' && (
              <div className="space-y-5 animate-in fade-in">
                {/* Step 1: Category */}
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Step 1: Category
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl text-xs font-bold">
                    <button
                      onClick={() => setCategory('Adult')}
                      className={`py-2 rounded-lg transition-all ${
                        category === 'Adult' ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400'
                      }`}
                    >
                      Adult Apparel
                    </button>
                    <button
                      onClick={() => setCategory('Children')}
                      className={`py-2 rounded-lg transition-all ${
                        category === 'Children' ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400'
                      }`}
                    >
                      Children Apparel
                    </button>
                  </div>
                </div>

                {/* Step 2: Material */}
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Step 2: Fabric Material
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    {(['Premium Cotton', 'Cotton', 'Dry Fit', 'Polyester'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMaterial(m)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          material === m
                            ? 'bg-yellow-400 text-zinc-950 border-yellow-400'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <p>{m}</p>
                        <p className="text-[10px] opacity-80 font-normal">
                          {m === 'Premium Cotton' ? '220 GSM Combed' : 'Standard 180 GSM'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: Style */}
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Step 3: Apparel Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-bold">
                    {(['Round Neck', 'Polo', 'Long Sleeve', 'V-Neck', 'Crop Top', 'Tank Top'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setStyle(s)}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          style === s
                            ? 'bg-yellow-400 text-zinc-950 border-yellow-400'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        {s === 'Round Neck' ? 'Short Sleeve' : s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 4: Shirt Color */}
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Step 4: Color — <span className="text-white">{selectedColor.name}</span>
                  </label>
                  <div className="flex items-center gap-2.5 flex-wrap bg-zinc-950 p-3 rounded-2xl border border-zinc-800">
                    {COLORS.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => setSelectedColor(col)}
                        className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                          selectedColor.id === col.id ? 'border-yellow-400 scale-110 shadow-lg' : 'border-zinc-700'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      >
                        {selectedColor.id === col.id && (
                          <Check className={`w-4 h-4 ${col.hex === '#FFFFFF' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Steps 5 & 6: Quantity Breakdown By Size */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      Steps 5 & 6: Size Quantities
                    </label>
                    <span className="text-xs font-bold text-yellow-400">
                      Total: {totalQuantity} pcs
                    </span>
                  </div>

                  <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3 space-y-2">
                    {Object.keys(quantities).map((szKey) => (
                      <div key={szKey} className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white w-20">{szKey}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(szKey, (quantities[szKey] || 0) - 1)}
                            className="w-7 h-7 bg-zinc-900 text-white rounded-lg font-bold flex items-center justify-center hover:bg-zinc-800"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={quantities[szKey] || 0}
                            onChange={(e) => handleQuantityChange(szKey, Number(e.target.value))}
                            className="w-14 bg-zinc-900 border border-zinc-700 rounded-lg py-1 text-center font-bold text-yellow-400"
                          />
                          <button
                            onClick={() => handleQuantityChange(szKey, (quantities[szKey] || 0) + 1)}
                            className="w-7 h-7 bg-zinc-900 text-white rounded-lg font-bold flex items-center justify-center hover:bg-zinc-800"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Text Customization Studio */}
            {activeControlTab === 'text' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-bold text-sm text-white">Add Custom Text</h3>
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Enter text (e.g. LAGOS HUSTLE)..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-400"
                />

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1 font-semibold">Font Family</label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2 text-white"
                    >
                      <option value="Impact">Impact (Bold Heavy)</option>
                      <option value="Playfair Display">Playfair (Serif)</option>
                      <option value="Montserrat">Montserrat (Clean)</option>
                      <option value="Permanent Marker">Marker Style</option>
                      <option value="Courier New">Monospace Code</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-400 mb-1 font-semibold">Font Size</label>
                    <input
                      type="number"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2 text-white font-bold text-center"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Text Color</label>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-full h-9 bg-zinc-950 border border-zinc-700 rounded-xl p-1 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center gap-1 pt-4">
                    <button
                      onClick={() => setIsBold(!isBold)}
                      className={`px-3 py-2 rounded-xl font-black text-xs border ${
                        isBold ? 'bg-yellow-400 text-zinc-950 border-yellow-400' : 'bg-zinc-950 border-zinc-800'
                      }`}
                    >
                      B
                    </button>
                    <button
                      onClick={() => setIsItalic(!isItalic)}
                      className={`px-3 py-2 rounded-xl italic font-bold text-xs border ${
                        isItalic ? 'bg-yellow-400 text-zinc-950 border-yellow-400' : 'bg-zinc-950 border-zinc-800'
                      }`}
                    >
                      I
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddText}
                  className="w-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black py-3 rounded-xl text-xs transition-all cursor-pointer"
                >
                  + Add Text To {activeView.toUpperCase()}
                </button>
              </div>
            )}

            {/* TAB 3: Sample Art/Cliparts */}
            {activeControlTab === 'art' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-bold text-sm text-white">Sample Vector Graphics</h3>
                <div className="grid grid-cols-3 gap-3">
                  {SAMPLE_CLIPARTS.map((art) => (
                    <button
                      key={art.id}
                      onClick={() =>
                        addElementToView({
                          type: 'clipart',
                          content: art.url,
                          x: 30,
                          y: 30,
                          width: 100,
                          height: 100,
                          rotation: 0,
                          opacity: 1,
                        })
                      }
                      className="p-3 bg-zinc-950 border border-zinc-800 hover:border-yellow-400 rounded-2xl flex flex-col items-center justify-center gap-2 group transition-all"
                    >
                      <img src={art.url} alt={art.name} className="w-10 h-10 object-contain group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] text-zinc-400 font-bold truncate">{art.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: Upload Custom Image/PDF */}
            {activeControlTab === 'upload' && (
              <div className="space-y-4 animate-in fade-in text-center">
                <h3 className="font-bold text-sm text-white">Upload Your Artwork</h3>
                <p className="text-xs text-zinc-400">
                  Supports PNG, JPG, or SVG logo graphics. Transparent backgrounds recommended.
                </p>

                <label className="border-2 border-dashed border-zinc-700 hover:border-yellow-400 bg-zinc-950 p-8 rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all">
                  <Upload className="w-8 h-8 text-yellow-400" />
                  <span className="text-xs font-bold text-white">Click to browse or drag image here</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            )}

            {/* TAB 5: Layer Management */}
            {activeControlTab === 'layers' && (
              <div className="space-y-3 animate-in fade-in">
                <h3 className="font-bold text-sm text-white">Active Layers on {activeView.toUpperCase()}</h3>
                {currentElements.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic py-4 text-center">No elements added to this view yet.</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {currentElements.map((el) => {
                      const isSelected = selectedElementId === el.id;
                      return (
                        <div
                          key={el.id}
                          onClick={() => setSelectedElementId(el.id)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition-all ${
                            isSelected ? 'bg-yellow-400/20 border-yellow-400 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                          }`}
                        >
                          <span className="font-bold truncate max-w-[120px]">{el.layerName}</span>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateElement(el.id, { isHidden: !el.isHidden });
                              }}
                              className="p-1 hover:text-yellow-400"
                            >
                              {el.isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateElement(el.id, { isLocked: !el.isLocked });
                              }}
                              className="p-1 hover:text-yellow-400"
                            >
                              {el.isLocked ? <Lock className="w-3.5 h-3.5 text-yellow-400" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                duplicateElement(el.id);
                              }}
                              className="p-1 hover:text-yellow-400"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteElement(el.id);
                              }}
                              className="p-1 hover:text-red-400 text-zinc-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CENTER COLUMN: Live Interactive Vector Canvas View */}
          <div className="xl:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl p-3 sm:p-6 space-y-4 shadow-2xl xl:sticky xl:top-32">
            {/* View Switcher Controls */}
            <div className="grid grid-cols-4 gap-1 bg-zinc-950 p-1 sm:p-1.5 rounded-2xl border border-zinc-800 text-[10px] sm:text-xs font-bold">
              {(['front', 'back', 'leftSleeve', 'rightSleeve'] as ShirtView[]).map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    setActiveView(v);
                    setSelectedElementId(null);
                  }}
                  className={`py-2 px-1 sm:px-3 rounded-xl transition-all truncate ${
                    activeView === v ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {v === 'front' && 'Front'}
                  {v === 'back' && 'Back'}
                  {v === 'leftSleeve' && 'L-Sleeve'}
                  {v === 'rightSleeve' && 'R-Sleeve'}
                </button>
              ))}
            </div>

            {/* Edit / Photo Preview Toggle */}
            <div className="grid grid-cols-2 gap-1 bg-zinc-950 p-1 rounded-2xl border border-zinc-800 text-[11px] font-bold">
              <button
                onClick={() => setPreviewMode('edit')}
                className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  previewMode === 'edit' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <PenSquare className="w-3.5 h-3.5" />
                <span>Flat Editor</span>
              </button>
              <button
                onClick={() => setPreviewMode('preview')}
                className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  previewMode === 'preview' ? 'bg-yellow-400 text-zinc-950 font-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Photo Preview</span>
              </button>
            </div>

            {/* Canvas Component */}
            {previewMode === 'edit' ? (
              <ShirtCanvas
                color={selectedColor}
                view={activeView}
                elements={currentElements}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                onUpdateElement={updateElement}
                onDeleteElement={deleteElement}
                styleName={style}
              />
            ) : (
              <ShirtMockup
                ref={mockupRef}
                designDataUrl={mockupDataUrl}
                colorId={selectedColor.id}
                fallbackHex={selectedColor.hex}
                view={activeView}
                elements={currentElements}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                onUpdateElement={updateElement}
                onDeleteElement={deleteElement}
              />
            )}

            {/* Selected Element Quick Action Toolbar */}
            {selectedElement && (
              <div className="bg-zinc-950 border border-yellow-400/40 p-2.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs animate-in fade-in">
                <span className="font-bold text-yellow-400 truncate max-w-[150px]">
                  Selected: {selectedElement.layerName}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => duplicateElement(selectedElement.id)}
                    className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 border border-zinc-800 transition-all text-[11px]"
                  >
                    <Copy className="w-3 h-3 text-yellow-400" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={() => deleteElement(selectedElement.id)}
                    className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 border border-red-500/30 transition-all text-[11px]"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )}

            {/* Position Presets Bar */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">
                Quick Placement Presets
              </span>
              <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
                <button
                  onClick={() => applyPositionPreset('leftChest')}
                  className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 py-1.5 rounded-lg text-zinc-300"
                >
                  Left Chest
                </button>
                <button
                  onClick={() => applyPositionPreset('rightChest')}
                  className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 py-1.5 rounded-lg text-zinc-300"
                >
                  Right Chest
                </button>
                <button
                  onClick={() => applyPositionPreset('fullFront')}
                  className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 py-1.5 rounded-lg text-yellow-400"
                >
                  Full Print
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Printing Technique & Live Price Calculator */}
          <div className="xl:col-span-3 bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl p-3 sm:p-5 space-y-6">
            <h3 className="font-extrabold text-base text-white border-b border-zinc-800 pb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-yellow-400" />
              <span>Print Method & Summary</span>
            </h3>

            {/* Print Method Selection */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Printing Technique
              </label>
              <div className="space-y-2 text-xs">
                {(['DTF', 'Screen Printing', 'Heat Transfer', 'Embroidery'] as PrintMethod[]).map((pm) => (
                  <button
                    key={pm}
                    onClick={() => setPrintMethod(pm)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                      printMethod === pm
                        ? 'bg-yellow-400 text-zinc-950 font-bold border-yellow-400'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span>{pm}</span>
                    <span className="text-[10px] opacity-80">
                      {pm === 'DTF' ? 'Full Color HD' : pm === 'Embroidery' ? '3D Thread' : 'Batch Print'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">
                Special Print Instructions
              </label>
              <textarea
                rows={3}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please position front chest logo exactly 3 inches below collar..."
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-yellow-400"
              />
            </div>

            {/* Live Pricing Breakdown */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                Live Cost Breakdown
              </span>

              <div className="space-y-1.5 text-xs text-zinc-300">
                <div className="flex justify-between">
                  <span>Base Shirt ({material}):</span>
                  <span>{formatNaira(priceInfo.baseShirtPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Print Cost ({activeViewsCount} side):</span>
                  <span>{formatNaira(priceInfo.totalPrintCost)}</span>
                </div>
                <div className="flex justify-between text-yellow-400 font-bold">
                  <span>Discount Tier:</span>
                  <span>{priceInfo.discountLabel}</span>
                </div>
                <div className="border-t border-zinc-800 pt-2 flex justify-between font-black text-white text-sm">
                  <span>Unit Price:</span>
                  <span>{formatNaira(priceInfo.discountedUnitPrice)} / pc</span>
                </div>
              </div>

              <div className="bg-yellow-400 text-zinc-950 p-3 rounded-xl text-center mt-3">
                <p className="text-[10px] uppercase font-bold">Grand Total ({totalQuantity} pcs)</p>
                <p className="text-2xl font-black">{formatNaira(priceInfo.totalPrice)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
