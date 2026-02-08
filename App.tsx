
import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, Home, Send, Loader2, RefreshCw, 
  ChevronRight, Image as ImageIcon, CheckCircle2, 
  AlertCircle, Download, BookOpen, Trash2, Layers,
  ExternalLink, Sparkles, Palette, Info, HelpCircle,
  Clock, Shield, DollarSign, Hammer, Maximize2, X,
  Calculator, LayoutGrid, Construction, ArrowRight,
  Paintbrush, Sofa, Square, Box, Zap, Building2, Users, Eye, Plus,
  Sun, Moon, Settings, Globe, Link as LinkIcon, Briefcase, FileText,
  MoveHorizontal, Ruler, ArrowDown
} from 'lucide-react';
import { editHouseImage } from './services/geminiService';
import { ImageState, CatalogItem } from './types';

const TEXTS = {
  ru: {
    header: { house: 'Загородный дом', apartment: 'Квартира' },
    tabs: { editor: 'Редактор', catalog: 'Проекты', guide: 'База знаний', calc: 'Смета', gallery: 'Идеи' },
    start: { title: 'Выберите тип объекта', sub: 'для начала визуализации', house: 'Загородный дом', houseDesc: 'Редизайн фасада, кровли, окон', apartment: 'Квартира', aptDesc: 'Интерьер, стены, пол' },
    editor: { 
      source: 'Исходные материалы', 
      zone: 'Зона воздействия', 
      texture: 'Доступные текстуры', 
      palette: 'Цветовая гамма', 
      prompt: 'Промпт (уточнение)', 
      generate: 'Сгенерировать', 
      tryon: 'Примерить на фото',
      original: 'Исходное состояние',
      project: 'Проект AI',
      working: 'Архитектор работает',
      processing: 'Обработка слоев и текстур',
      empty: 'Выберите зону работ и материал, затем запустите рендер'
    },
    actions: { start: 'Начать проект', toCatalog: 'В каталог' }
  },
  en: {
    header: { house: 'Country House', apartment: 'Apartment' },
    tabs: { editor: 'Editor', catalog: 'Projects', guide: 'Knowledge Base', calc: 'Estimate', gallery: 'Ideas' },
    start: { title: 'Select Object Type', sub: 'to start visualization', house: 'Country House', houseDesc: 'Facade, roof, windows redesign', apartment: 'Apartment', aptDesc: 'Interior, walls, flooring' },
    editor: { 
      source: 'Source Materials', 
      zone: 'Target Zone', 
      texture: 'Available Textures', 
      palette: 'Color Palette', 
      prompt: 'Prompt (Refinement)', 
      generate: 'Generate', 
      tryon: 'Try on Photo',
      original: 'Original State',
      project: 'AI Project',
      working: 'Architect at Work',
      processing: 'Processing layers and textures',
      empty: 'Select zone and material, then start render'
    },
    actions: { start: 'Start Project', toCatalog: 'To Catalog' }
  }
};

const FACADE_PALETTE = [
  { name: 'Баунти', hex: '#fdfdfd' }, { name: 'Лэйс', hex: '#f9f7f0' }, { name: 'Макарун', hex: '#f8ece0' },
  { name: 'Скайлайн', hex: '#e8ece7' }, { name: 'Алерта', hex: '#f1f0ee' }, { name: 'Иридиум', hex: '#edeae8' },
  { name: 'Вижн', hex: '#e5e2de' }, { name: 'Шитаке', hex: '#efdfd1' }, { name: 'Судан', hex: '#e2dad6' },
  { name: 'Меркури', hex: '#dbd8d6' }, { name: 'Савана', hex: '#decbba' }, { name: 'Дюна', hex: '#d9c2ba' },
  { name: 'Дания', hex: '#c9bcba' }, { name: 'Санели', hex: '#bfb8b2' }, { name: 'Тоффи', hex: '#b9ada6' },
  { name: 'Берген', hex: '#ae9e98' }, { name: 'Шамуа', hex: '#d0b0b1' }, { name: 'Шафран', hex: '#c2adaa' },
  { name: 'Лемезит', hex: '#9b8c91' }, { name: 'Родиум', hex: '#ced1d4' }, { name: 'Литиум', hex: '#d0d3d1' },
  { name: 'Платинум', hex: '#c8cbd0' }, { name: 'Тин', hex: '#bcc0c3' }, { name: 'Пена', hex: '#c4ccd0' },
  { name: 'Вермут', hex: '#b7bab9' }, { name: 'Сторм', hex: '#abacad' }, { name: 'Гриджио', hex: '#9fa4a8' },
  { name: 'Крайола', hex: '#909496' }, { name: 'Гейнсборо', hex: '#7d8185' }, { name: 'Гранд', hex: '#ced1cc' },
  { name: 'Веймар', hex: '#b3bab6' }, { name: 'Фреско', hex: '#677873' }, { name: 'Цинар', hex: '#c8d2d2' },
  { name: 'Оазис', hex: '#b8c4c5' }, { name: 'Колорадо', hex: '#94a3a6' }, { name: 'Океан', hex: '#b2bfc9' },
  { name: 'Скала', hex: '#b4bcc5' }, { name: 'Лид', hex: '#585e65' }, { name: 'Нуар', hex: '#232424' }
];

const GALLERY_ITEMS = [
  {
    title: 'Современный шале',
    style: 'Chalet',
    prompt: 'Натуральный камень на первом этаже, темное дерево на втором, панорамное остекление',
    img: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Скандинавский минимализм',
    style: 'Scandi',
    prompt: 'Белая штукатурка, светлое дерево, графитовые окна',
    img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800'
  },
  {
    title: 'Индустриальный лофт',
    style: 'Loft',
    prompt: 'Старый красный кирпич, черные металлические рамы, бетонный цоколь',
    img: 'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&q=80&w=800'
  }
];

const GUIDE_TOPICS = [
  {
    id: 'prep',
    title: 'Подготовка к реновации',
    icon: <ClipboardList className="w-5 h-5" />,
    content: 'Перед началом работ проведите тепловизионное обследование дома. Это поможет выявить утечки тепла и выбрать правильную толщину утеплителя (обычно 50-100мм базальтовой ваты). Очистите фасад от старой краски и грибка.',
    tips: ['Проверка фундамента на трещины', 'Демонтаж водосточной системы', 'Грунтовка глубокого проникновения']
  },
  {
    id: 'materials',
    title: 'Выбор материалов',
    icon: <Layers className="w-5 h-5" />,
    content: 'Для деревянных домов лучше использовать вентилируемые фасады (сайдинг, фиброцемент). Для кирпичных и газобетонных стен подойдет "мокрый фасад" (штукатурка) или облицовочный кирпич.',
    tips: ['Паропроницаемость материалов', 'Срок службы (Клинкер > 50 лет)', 'Вес конструкции']
  },
  {
    id: 'trends',
    title: 'Тренды 2025',
    icon: <Sparkles className="w-5 h-5" />,
    content: 'В моде комбинация фактур: гладкая штукатурка + планкен, либо кирпич ручной формовки + фальцевая кровля. Популярны темные, натуральные оттенки: графит, мокко, терракота.',
    tips: ['Минимализм в деталях', 'Скрытый монтаж', 'Архитектурная подсветка']
  }
];

// Helper for icons in guide
function ClipboardList(props: any) { return <div {...props}><BookOpen {...props} /></div> }

type WorkCategory = 'facade' | 'roof' | 'glazing' | 'foundation' | 'interior';
type AppType = 'house' | 'apartment';

const WORK_CATEGORIES: { id: WorkCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'facade', label: 'Фасад', icon: <Layers className="w-5 h-5" /> },
  { id: 'roof', label: 'Кровля', icon: <Home className="w-5 h-5" /> },
  { id: 'glazing', label: 'Окна', icon: <Square className="w-5 h-5" /> },
  { id: 'foundation', label: 'Цоколь', icon: <Construction className="w-5 h-5" /> },
  { id: 'interior', label: 'Интерьер', icon: <Sofa className="w-5 h-5" /> },
];

const MATERIAL_DATABASE: Record<WorkCategory, { id: string; label: string; icon: string; price: number; desc: string; color: string; tech?: string[] }[]> = {
  facade: [
    { id: 'brick', label: 'Кирпич', icon: '🧱', price: 2500, color: '#fca5a5', desc: 'Классическая облицовка, долговечность 100 лет.', tech: ['Морозостойкость F100', 'Водопоглощение < 6%', 'Плотность 1400 кг/м³'] },
    { id: 'clinker', label: 'Клинкер', icon: '🧱', price: 3800, color: '#9a3412', desc: 'Премиальная плитка, минимальное водопоглощение.', tech: ['Высокая прочность M300', 'Кислотостойкость', 'Цветостойкость'] },
    { id: 'stone', label: 'Нат. камень', icon: '🪨', price: 5500, color: '#a8a29e', desc: 'Гранит или песчаник. Статусный вид.', tech: ['Природный материал', 'Уникальный рисунок', 'Вечность'] },
    { id: 'fiber_cement', label: 'Фиброцемент', icon: '🏗️', price: 2200, color: '#cbd5e1', desc: 'Современные панели с текстурой дерева/бетона.', tech: ['Пожаробезопасность НГ', 'Легкий монтаж', 'Экологичность'] },
    { id: 'silicone_stucco', label: 'Штукатурка', icon: '⬜', price: 1200, color: '#f1f5f9', desc: 'Силиконовая смесь, самоочищающийся эффект.', tech: ['Паропроницаемость', 'Эластичность', 'Широкая палитра'] },
  ],
  roof: [
    { id: 'metal_tile', label: 'Металлочерепица', icon: '🏠', price: 950, color: '#475569', desc: 'Легкий и практичный материал для любых крыш.', tech: ['Толщина стали 0.5 мм', 'Полимерное покрытие', 'Гарантия 25 лет'] },
    { id: 'soft_roof', label: 'Гибкая черепица', icon: '🛖', price: 1400, color: '#334155', desc: 'Бесшумная кровля для сложных форм.', tech: ['Многослойность', 'Звукоизоляция', 'Герметичность'] },
    { id: 'click_falz', label: 'Клик-фальц', icon: '📐', price: 1800, color: '#64748b', desc: 'Минималистичный дизайн, скрытый крепеж.', tech: ['Скрытая фиксация', 'Современный вид', 'Высокая надежность'] },
  ],
  glazing: [
    { id: 'pvc_windows', label: 'ПВХ окна', icon: '🪟', price: 15000, color: '#e0f2fe', desc: 'Пяти-камерный профиль, энергосбережение.', tech: ['Теплоизоляция', 'Многокамерность', 'Армирование'] },
    { id: 'alu_windows', label: 'Алюм. профиль', icon: '🏢', price: 28000, color: '#94a3b8', desc: 'Панорамные системы, максимальная жесткость.', tech: ['Максимальный свет', 'Тонкие рамы', 'Долговечность'] },
    { id: 'wood_windows', label: 'Дерево евро', icon: '🪵', price: 45000, color: '#d97706', desc: 'Экологичные рамы из клееного бруса.', tech: ['Натуральность', 'Дышащий материал', 'Теплота'] },
  ],
  foundation: [
    { id: 'foundation_stone', label: 'Цоколь камень', icon: '⛰️', price: 3200, color: '#57534e', desc: 'Защита основания натуральным камнем.', tech: ['Защита от влаги', 'Ударопрочность', 'Декор'] },
    { id: 'foundation_panel', label: 'Цоколь панели', icon: '🧱', price: 1200, color: '#78716c', desc: 'Имитация кладки из полимерных материалов.', tech: ['Доступность', 'Простой уход', 'Утепление'] },
  ],
  interior: [
    { id: 'interior_paint', label: 'Краска', icon: '🎨', price: 800, color: '#e2e8f0', desc: 'Моющаяся декоративная краска, матовый финиш.', tech: ['Эко-безопасность', 'Колеровка', 'Легкий уход'] },
    { id: 'interior_wallpaper', label: 'Обои', icon: '📜', price: 1500, color: '#f8fafc', desc: 'Флизелиновые обои под покраску или с принтом.', tech: ['Текстура', 'Уют', 'Быстрый ремонт'] },
    { id: 'interior_slats', label: 'Реики/МДФ', icon: '🪵', price: 4500, color: '#b45309', desc: 'Акцентные стены из шпонированных реек.', tech: ['Объем', 'Зонирование', 'Эко-стиль'] },
  ]
};

const WORK_RATES = [
  { id: 'basic', label: 'Базовый монтаж', price: 1500, desc: 'Стандартная укладка/монтаж без утепления.', icon: '🔨' },
  { id: 'warm', label: 'С утеплением', price: 2800, desc: 'Монтаж с 1 слоем утеплителя и мембранами.', icon: '🌡️' },
  { id: 'premium', label: 'Премиум "под ключ"', price: 4500, desc: 'Двойное утепление, сложные узлы, декор.', icon: '✨' },
];

const ALL_MATERIALS = Object.values(MATERIAL_DATABASE).flat();

const App: React.FC = () => {
  const [appType, setAppType] = useState<AppType | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'catalog' | 'guide' | 'calc' | 'gallery'>('editor');
  const [activeWorkCat, setActiveWorkCat] = useState<WorkCategory>('facade');
  const [activeGuideCat, setActiveGuideCat] = useState<WorkCategory>('facade');
  
  // New States for Settings
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [lang, setLang] = useState<'ru'|'en'>('ru');
  const t = TEXTS[lang];

  const [state, setState] = useState<ImageState>({
    original: null,
    edited: null,
    loading: false,
    error: null,
  });

  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  
  const [prompt, setPrompt] = useState('Сделай облицовку кирпичом');
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [modalImage, setModalImage] = useState<string | null>(null);
  
  // Calculator state
  const [calcArea, setCalcArea] = useState<number>(150);
  const [calcMaterialId, setCalcMaterialId] = useState<string>('brick');
  const [calcWorkId, setCalcWorkId] = useState<string>('basic');
  const [calcTab, setCalcTab] = useState<'material' | 'service'>('material');
  
  // Advanced Calc dimensions
  const [dims, setDims] = useState({ w: 10, l: 10, h: 3, f: 1 });

  // Preview Project State
  const [previewProject, setPreviewProject] = useState<CatalogItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('brickmaster_catalog');
    if (saved) {
      try { setCatalog(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('brickmaster_catalog', JSON.stringify(catalog));
  }, [catalog]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalImage(null);
        setPreviewProject(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Recalculate area when dimensions change
  useEffect(() => {
    // Formula: Perimeter * Height * Floors
    // Note: This is a rough wall area estimation.
    const perimeter = (dims.l + dims.w) * 2;
    const wallArea = perimeter * dims.h * dims.f;
    setCalcArea(Math.max(10, Math.round(wallArea)));
  }, [dims]);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleAppTypeSelect = (type: AppType) => {
    setAppType(type);
    if (type === 'apartment') {
      setActiveWorkCat('interior');
      setActiveGuideCat('interior');
      setPrompt('Сделай современный дизайн интерьера');
    } else {
      setActiveWorkCat('facade');
      setActiveGuideCat('facade');
      setPrompt('Сделай облицовку кирпичом');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setState({ original: result, edited: null, loading: false, error: null });
        setUploadedImages(prev => [...prev, result]);
        setActiveTab('editor');
      };
      reader.readAsDataURL(file);
    }
  };

  const removeUploadedImage = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const newImages = [...uploadedImages];
    const removed = newImages.splice(index, 1)[0];
    setUploadedImages(newImages);
    if (state.original === removed) {
      setState(prev => ({ ...prev, original: newImages[0] || null }));
    }
  };

  const selectUploadedImage = (img: string) => {
    setState(prev => ({ ...prev, original: img, edited: null, error: null }));
  };

  const applyStylePreset = (presetPrompt: string) => {
    setPrompt(`Примени: ${presetPrompt}. Реалистичное освещение и текстуры.`);
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = async () => {
    if (!state.original || !prompt) return;
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const zoneInstructions: Record<WorkCategory, string> = {
        facade: "Focus exclusively on the exterior wall surfaces of the building.",
        roof: "Identify the roof structure and change its covering/material.",
        glazing: "Locate all windows and doors with glass, update their frames and glass properties.",
        foundation: "Focus on the lowest part (plinth/foundation) AND the pavement/blind area (otmostka) surrounding the building base. Apply material to both.",
        interior: "Treat this as an interior space. Apply textures to walls and floors inside the room."
      };

      const contextualPrompt = `Zone target: ${activeWorkCat.toUpperCase()}. ${zoneInstructions[activeWorkCat]} Action: ${prompt}`;
        
      const result = await editHouseImage(state.original, contextualPrompt);
      setState(prev => ({ ...prev, edited: result, loading: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, loading: false, error: err.message }));
    }
  };

  const selectPaletteColor = (colorName: string) => {
    setSelectedColor(colorName);
    const materialPart = selectedMaterial ? ALL_MATERIALS.find(m => m.id === selectedMaterial)?.label : 'поверхности';
    setPrompt(`Сделай дизайн: ${materialPart}, основной цвет "${colorName}". Сохрани текстуру.`);
  };

  const selectMaterial = (id: string) => {
    setSelectedMaterial(id);
    setCalcMaterialId(id);
    const material = ALL_MATERIALS.find(m => m.id === id);
    const colorPart = selectedColor ? `цвета "${selectedColor}"` : '';
    setPrompt(`Примени материал: ${material?.label} ${colorPart}. Реалистичные тени и отражения.`);
  };

  const saveToCatalog = () => {
    if (!state.original || !state.edited) return;
    const newItem: CatalogItem = {
      id: crypto.randomUUID(),
      original: state.original,
      edited: state.edited,
      prompt: prompt,
      timestamp: Date.now(),
    };
    setCatalog([newItem, ...catalog]);
    setActiveTab('catalog');
  };

  const loadProjectToEditor = (item: CatalogItem) => {
    setState({ original: item.original, edited: item.edited, loading: false, error: null });
    setActiveTab('editor');
    setPreviewProject(null); // Close modal
    if (!uploadedImages.includes(item.original)) {
      setUploadedImages(prev => [...prev, item.original]);
    }
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  };

  const currentCalcMaterial = ALL_MATERIALS.find(m => m.id === calcMaterialId);
  const currentCalcWork = WORK_RATES.find(w => w.id === calcWorkId);
  
  const materialCost = (currentCalcMaterial?.price || 0) * calcArea;
  const workCost = (currentCalcWork?.price || 0) * calcArea;
  const totalCost = materialCost + workCost;

  // Unified button style for header icons
  const headerBtnClass = "p-2 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700/50";

  // Start Screen Rendering
  if (!appType) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 animate-in fade-in transition-colors duration-300">
        <div className="absolute top-6 right-6 flex items-center space-x-3">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={headerBtnClass}>
               {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')} className={`${headerBtnClass} font-bold text-xs w-9 h-9 flex items-center justify-center`}>
               {lang.toUpperCase()}
            </button>
        </div>
        <div className="max-w-4xl w-full space-y-12">
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-indigo-600 rounded-3xl shadow-2xl shadow-indigo-200 dark:shadow-none">
                <Sparkles className="text-white w-10 h-10" />
              </div>
            </div>
            <h1 className="text-6xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">BrickMaster <span className="text-indigo-600">PRO</span></h1>
            <p className="text-slate-500 dark:text-slate-400 text-xl font-medium">{t.start.title} {t.start.sub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <button 
              onClick={() => { setAppType('house'); setActiveWorkCat('facade'); setActiveGuideCat('facade'); }}
              className="group bg-white dark:bg-slate-900 p-12 rounded-[4rem] border-2 border-transparent hover:border-indigo-600 hover:shadow-2xl transition-all flex flex-col items-center space-y-6 text-center"
            >
              <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl flex items-center justify-center group-hover:scale-110 group-hover:bg-indigo-600 transition-all duration-500">
                <Home className="w-12 h-12 text-indigo-600 dark:text-indigo-400 group-hover:text-white transition-colors" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{t.start.house}</h3>
                <p className="text-slate-400 text-sm font-medium">{t.start.houseDesc}</p>
              </div>
              <div className="pt-4 flex items-center text-indigo-600 dark:text-indigo-400 font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                {t.actions.start} <ArrowRight className="w-3 h-3 ml-2" />
              </div>
            </button>

            <button 
              onClick={() => { setAppType('apartment'); setActiveWorkCat('interior'); setActiveGuideCat('interior'); }}
              className="group bg-white dark:bg-slate-900 p-12 rounded-[4rem] border-2 border-transparent hover:border-indigo-600 hover:shadow-2xl transition-all flex flex-col items-center space-y-6 text-center"
            >
              <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl flex items-center justify-center group-hover:scale-110 group-hover:bg-indigo-600 transition-all duration-500">
                <Building2 className="w-12 h-12 text-indigo-600 dark:text-indigo-400 group-hover:text-white transition-colors" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{t.start.apartment}</h3>
                <p className="text-slate-400 text-sm font-medium">{t.start.aptDesc}</p>
              </div>
              <div className="pt-4 flex items-center text-indigo-600 dark:text-indigo-400 font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                 {t.actions.start} <ArrowRight className="w-3 h-3 ml-2" />
              </div>
            </button>
          </div>
          
          <div className="text-center pt-8 border-t border-slate-200 dark:border-slate-800">
             <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 dark:text-slate-600">Architectural AI Studio 2025</span>
          </div>
        </div>
      </div>
    );
  }

  const selectedMaterialData = ALL_MATERIALS.find(m => m.id === selectedMaterial);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-inter transition-colors duration-300">
      {/* Lightbox */}
      {modalImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in" onClick={() => setModalImage(null)}>
          <div className="relative w-full h-full flex items-center justify-center p-6">
            <img src={modalImage} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl animate-in zoom-in-95" alt="Expanded" />
            <button className="absolute top-6 right-6 p-4 text-white hover:scale-110 transition-transform"><X className="w-10 h-10" /></button>
          </div>
        </div>
      )}

      {/* Project Preview Modal */}
      {previewProject && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-xl animate-in fade-in" onClick={() => setPreviewProject(null)}>
           <div className="bg-white dark:bg-slate-950 w-full max-w-6xl rounded-[3rem] p-8 shadow-2xl relative overflow-hidden m-4 flex flex-col h-[90vh]" onClick={e => e.stopPropagation()}>
              <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600" />
              <button onClick={() => setPreviewProject(null)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-20">
                 <X className="w-6 h-6 text-slate-500" />
              </button>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                <div className="space-y-8">
                  <div className="text-center space-y-2 pt-4">
                     <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Project Timeline</h2>
                     <p className="text-slate-500 text-sm">Visualizing the transformation steps</p>
                  </div>

                  <div className="relative flex flex-col md:flex-row items-center gap-8 justify-center py-8">
                     {/* Step 1 */}
                     <div className="relative group w-full max-w-xl">
                        <div className="absolute -top-4 left-6 px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full z-10 shadow-lg">Step 1: Input</div>
                        <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden border-4 border-slate-100 dark:border-slate-800 bg-slate-100 shadow-xl">
                           <img src={previewProject.original} className="w-full h-full object-cover" alt="Original" />
                        </div>
                        <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                           <p className="text-xs text-slate-500 font-medium">Original source image provided for processing.</p>
                        </div>
                     </div>

                     <div className="hidden md:flex text-slate-300 dark:text-slate-600">
                        <ArrowRight className="w-8 h-8" />
                     </div>
                     <div className="flex md:hidden text-slate-300 dark:text-slate-600">
                        <ArrowDown className="w-8 h-8" />
                     </div>

                     {/* Step 2 */}
                     <div className="relative group w-full max-w-xl">
                        <div className="absolute -top-4 right-6 px-4 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full z-10 shadow-lg shadow-indigo-500/30">Step 2: Result</div>
                        <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden border-4 border-indigo-100 dark:border-indigo-900/50 bg-slate-100 shadow-2xl shadow-indigo-100 dark:shadow-none">
                           <img src={previewProject.edited} className="w-full h-full object-cover" alt="Edited" />
                        </div>
                        <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800/50">
                           <div className="flex items-start space-x-2">
                              <Sparkles className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                              <p className="text-xs text-slate-600 dark:text-slate-300 font-bold italic">"{previewProject.prompt}"</p>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center mt-auto">
                 <div className="text-xs font-medium text-slate-400">
                    ID: {previewProject.id.slice(0,8)} • {new Date(previewProject.timestamp).toLocaleDateString()}
                 </div>
                 <div className="flex space-x-4">
                    <button onClick={() => downloadImage(previewProject.edited, 'project-render.png')} className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-xs uppercase tracking-wider">Download</button>
                    <button onClick={() => loadProjectToEditor(previewProject)} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none flex items-center text-xs uppercase tracking-wider">
                       Open in Editor <ArrowRight className="ml-2 w-4 h-4" />
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-sm transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setAppType(null)}>
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg">
              {appType === 'house' ? <Home className="text-white w-5 h-5" /> : <Building2 className="text-white w-5 h-5" />}
            </div>
            <div className="flex flex-col">
              <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-none">BrickMaster <span className="text-indigo-600 dark:text-indigo-400 text-[10px] align-top">PRO</span></h1>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{appType === 'house' ? t.header.house : t.header.apartment}</span>
            </div>
          </div>
          
          <nav className="hidden md:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {[
              { id: 'editor', label: t.tabs.editor },
              { id: 'catalog', label: `${t.tabs.catalog} (${catalog.length})` },
              { id: 'guide', label: t.tabs.guide },
              { id: 'calc', label: t.tabs.calc },
              { id: 'gallery', label: t.tabs.gallery },
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)} 
                className={`px-4 py-1.5 text-[11px] font-black uppercase tracking-wider rounded-lg transition-all ${activeTab === tab.id ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-indigo-400'}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-2">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={headerBtnClass}>
               {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
             <button className={headerBtnClass}>
               <Settings className="w-5 h-5" />
            </button>
             <button onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')} className={`${headerBtnClass} font-bold text-xs w-9 h-9 flex items-center justify-center`}>
               {lang.toUpperCase()}
            </button>
            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-700 mx-2" />
            <button onClick={() => fileInputRef.current?.click()} className={headerBtnClass}>
              <Upload className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {activeTab === 'editor' && (
          <div className="space-y-6">
            {!state.original ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-10 animate-in fade-in slide-in-from-bottom-4">
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4">Architectural AI</div>
                  <h2 className="text-6xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none max-w-2xl">{t.start.title}</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-xl max-w-lg mx-auto leading-relaxed">{t.start.sub}</p>
                </div>
                <div onClick={() => fileInputRef.current?.click()} className="w-full max-w-2xl aspect-video bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3.5rem] flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-all shadow-2xl shadow-indigo-100 dark:shadow-none group">
                  <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                    <Upload className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="font-black text-slate-800 dark:text-white text-2xl uppercase tracking-widest">Upload Photo</p>
                  <p className="text-slate-400 text-sm mt-3 font-medium">Exterior or Interior</p>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Editor Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 sticky top-24 transition-colors">
                    
                    {/* Source Gallery */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">{t.editor.source}</h3>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                        {uploadedImages.map((img, i) => (
                          <div key={i} className="relative group/item shrink-0">
                            <button 
                              onClick={() => selectUploadedImage(img)}
                              className={`w-14 h-14 rounded-2xl overflow-hidden border-2 transition-all ${state.original === img ? 'border-indigo-600 ring-2 ring-indigo-200 dark:ring-indigo-900 ring-offset-2 dark:ring-offset-slate-900' : 'border-slate-100 dark:border-slate-700 opacity-60 hover:opacity-100'}`}
                            >
                              <img src={img} className="w-full h-full object-cover" alt={`Source ${i}`} />
                            </button>
                            <button 
                                onClick={(e) => removeUploadedImage(e, i)}
                                className="absolute -top-2 -right-2 z-20 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover/item:opacity-100 transition-all hover:scale-110 shadow-sm ring-2 ring-white dark:ring-slate-900"
                            >
                                <X size={10} strokeWidth={3} />
                            </button>
                          </div>
                        ))}
                        <button onClick={() => fileInputRef.current?.click()} className="w-14 h-14 shrink-0 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:border-indigo-500 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all">
                          <Plus className="w-6 h-6" />
                        </button>
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    </div>

                    {/* Category Selector (Cubes) */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">{t.editor.zone}</h3>
                         <Zap className="w-3 h-3 text-amber-400" />
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {WORK_CATEGORIES.map(cat => (
                          <button
                            key={cat.id}
                            onClick={() => { 
                              if (state.edited) {
                                const newOriginal = state.edited;
                                setState(prev => ({ ...prev, original: newOriginal, edited: null }));
                                setUploadedImages(prev => [newOriginal, ...prev]);
                              }
                              setActiveWorkCat(cat.id); 
                              setSelectedMaterial(null); 
                            }}
                            className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border-2 transition-all ${activeWorkCat === cat.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl -translate-y-1' : 'bg-slate-50 dark:bg-slate-800 border-transparent text-slate-400 hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-white dark:hover:bg-slate-700'}`}
                          >
                            <div className="mb-1.5">{cat.icon}</div>
                            <span className="text-[7px] font-black uppercase tracking-wider truncate w-full text-center">{cat.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Material Options */}
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] flex items-center">
                        <Box className="w-3 h-3 mr-2" /> {t.editor.texture}
                      </h3>
                      <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1 custom-scrollbar">
                        {MATERIAL_DATABASE[activeWorkCat].map(m => (
                          <button 
                            key={m.id} 
                            onClick={() => selectMaterial(m.id)}
                            style={{ backgroundColor: m.color }}
                            className={`flex flex-col p-4 rounded-2xl border-2 text-left transition-all relative overflow-hidden group ${selectedMaterial === m.id ? 'border-indigo-600 shadow-md ring-2 ring-indigo-300 dark:ring-indigo-700' : 'border-transparent opacity-80 hover:opacity-100 hover:border-white/50'}`}
                          >
                            {/* Overlay for text readability on colored backgrounds */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            
                            <div className="relative z-10 text-white">
                                <span className="text-2xl mb-2 block filter drop-shadow-md">{m.icon}</span> 
                                <span className="text-[10px] font-black uppercase leading-none truncate mb-1 block drop-shadow-sm">{m.label}</span>
                                <span className="text-[8px] opacity-90 font-bold uppercase block">{m.price} ₽/м²</span>
                            </div>

                            {selectedMaterial === m.id && (
                              <div className="absolute top-2 right-2 z-10 bg-white rounded-full p-0.5">
                                <CheckCircle2 className="w-3 h-3 text-indigo-600" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Palette */}
                    <div>
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 flex items-center">
                        <Palette className="w-3 h-3 mr-2" /> {t.editor.palette}
                      </h3>
                      <div className="grid grid-cols-6 gap-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
                        {FACADE_PALETTE.map(c => (
                          <button 
                            key={c.name}
                            onClick={() => selectPaletteColor(c.name)}
                            className={`w-full aspect-square rounded-lg border-2 transition-all ${selectedColor === c.name ? 'border-indigo-600 scale-110 shadow-lg' : 'border-slate-100 dark:border-slate-700 hover:scale-105'}`}
                            style={{ backgroundColor: c.hex }}
                            title={c.name}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Selection Summary / Info */}
                    {selectedMaterialData && (
                      <div className="mt-4 p-5 bg-indigo-50 dark:bg-indigo-900/20 rounded-[2rem] border border-indigo-100 dark:border-indigo-900 space-y-4 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center space-x-4">
                          <span className="text-4xl">{selectedMaterialData.icon}</span>
                          <div>
                            <h4 className="text-[11px] font-black text-slate-900 dark:text-white uppercase">{selectedMaterialData.label}</h4>
                            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium leading-tight">{selectedMaterialData.desc}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-400 uppercase">{t.editor.prompt}</label>
                        {selectedMaterial && <span className="text-[9px] font-black text-indigo-500 uppercase">Auto</span>}
                      </div>
                      <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full h-24 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-300"
                        placeholder="Customize..."
                      />
                      <button 
                          onClick={() => handleEdit()}
                          disabled={state.loading}
                          className={`w-full py-4 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-xl transition-all flex items-center justify-center space-x-2 ${selectedMaterialData ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200'}`}
                        >
                          {state.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (selectedMaterialData ? <Eye className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />)}
                          <span>{selectedMaterialData ? t.editor.tryon : t.editor.generate}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Viewport */}
                <div className="lg:col-span-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 group">
                      <div className="flex items-center justify-between px-2">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.editor.original}</h4>
                         <button onClick={() => setModalImage(state.original)} className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-indigo-600 rounded-xl transition-all opacity-0 group-hover:opacity-100"><Maximize2 className="w-4 h-4" /></button>
                      </div>
                      <div className="aspect-[4/3] rounded-[2rem] overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 cursor-zoom-in" onClick={() => setModalImage(state.original)}>
                        <img src={state.original} className="w-full h-full object-cover" alt="Original" />
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 relative overflow-hidden group">
                      <div className="flex items-center justify-between px-2">
                         <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{t.editor.project}</h4>
                         {state.edited && <button onClick={() => setModalImage(state.edited)} className="p-2 bg-indigo-50 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-xl transition-all opacity-0 group-hover:opacity-100"><Maximize2 className="w-4 h-4" /></button>}
                      </div>
                      <div className="aspect-[4/3] rounded-[2rem] overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 relative">
                        {state.loading ? (
                          <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center space-y-6">
                            <div className="relative">
                              <div className="w-20 h-20 border-[6px] border-indigo-100 dark:border-indigo-900 border-t-indigo-600 rounded-full animate-spin" />
                              <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-600 animate-pulse" />
                            </div>
                            <div className="text-center">
                              <p className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-[0.3em] mb-1">{t.editor.working}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t.editor.processing}</p>
                            </div>
                          </div>
                        ) : state.error ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-50 dark:bg-slate-900/80 backdrop-blur-sm">
                               <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4 ring-4 ring-red-50 dark:ring-red-900/10">
                                  <AlertCircle className="w-8 h-8 text-red-500" />
                               </div>
                               <h3 className="text-slate-900 dark:text-white font-bold mb-2">Generation Failed</h3>
                               <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 max-w-xs leading-relaxed">{state.error}</p>
                               <button 
                                 onClick={() => setState(s => ({...s, error: null}))} 
                                 className="px-6 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
                               >
                                 Dismiss
                               </button>
                            </div>
                        ) : state.edited ? (
                          <img 
                            src={state.edited} 
                            className="w-full h-full object-cover animate-in fade-in zoom-in-95 duration-1000 cursor-zoom-in" 
                            alt="Edited" 
                            onClick={() => setModalImage(state.edited)}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-200 dark:text-slate-700 p-12 text-center">
                            <LayoutGrid className="w-16 h-16 mb-6 opacity-10" />
                            <p className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-600 max-w-xs">{t.editor.empty}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {state.edited && !state.loading && (
                    <div className="bg-indigo-600 p-10 rounded-[4rem] flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-indigo-200 dark:shadow-none animate-in slide-in-from-bottom-8">
                      <div className="flex items-center space-x-8">
                        <div className="w-20 h-20 bg-white/10 backdrop-blur-lg rounded-[2rem] flex items-center justify-center text-white border border-white/20">
                          <CheckCircle2 className="w-10 h-10" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-white leading-none uppercase tracking-tighter">Ready</h3>
                          <p className="text-indigo-100 text-sm mt-3 opacity-80 font-medium">High fidelity render complete.</p>
                        </div>
                      </div>
                      <div className="flex space-x-3 mt-8 md:mt-0 w-full md:w-auto">
                        <button onClick={saveToCatalog} className="flex-1 md:flex-none px-10 py-5 bg-white text-indigo-600 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-indigo-50 transition-all shadow-xl">{t.actions.toCatalog}</button>
                        <button onClick={() => downloadImage(state.edited!, 'brickmaster-design.png')} className="px-6 py-5 bg-indigo-500 text-white font-black rounded-2xl hover:bg-indigo-400 transition-all shadow-xl"><Download className="w-6 h-6" /></button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ... Calc, Guide, Gallery, Catalog Tabs ... */}
        {activeTab === 'calc' && (
          <div className="animate-in fade-in space-y-12 py-10">
             <div className="max-w-3xl mx-auto text-center space-y-4">
                <div className="inline-flex items-center px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">Calculator</div>
                <h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Estimation</h2>
             </div>

             <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-10 relative">
                  
                  {/* Tabs Toggle with Merge Icon */}
                  <div className="flex items-center justify-between mb-8 relative p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                     <button onClick={() => setCalcTab('material')} className={`flex-1 text-center py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all z-10 ${calcTab === 'material' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}>Material</button>
                     
                     <div className="mx-2 z-10">
                        <button onClick={() => setCalcTab(calcTab === 'material' ? 'service' : 'material')} className="p-2 bg-white dark:bg-slate-900 rounded-full text-indigo-500 hover:text-indigo-600 hover:scale-110 transition-all shadow-sm cursor-pointer border border-slate-200 dark:border-slate-700">
                           <LinkIcon className="w-4 h-4" />
                        </button>
                     </div>

                     <button onClick={() => setCalcTab('service')} className={`flex-1 text-center py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all z-10 ${calcTab === 'service' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}>Service</button>
                  </div>

                  <div className="space-y-6 min-h-[300px]">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      {calcTab === 'material' ? <Construction className="w-4 h-4 mr-2" /> : <Hammer className="w-4 h-4 mr-2" />}
                      {calcTab === 'material' ? 'Select Material' : 'Select Service'}
                    </label>
                    
                    <div className="grid grid-cols-1 gap-4 animate-in fade-in slide-in-from-bottom-2">
                      {calcTab === 'material' ? (
                        ALL_MATERIALS.map(m => (
                        <button 
                         key={m.id}
                         onClick={() => setCalcMaterialId(m.id)}
                         className={`p-6 rounded-[2rem] border-2 text-left transition-all flex items-center justify-between ${calcMaterialId === m.id ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20 shadow-md scale-[1.02]' : 'border-slate-100 dark:border-slate-700 hover:border-indigo-200'}`}
                        >
                           <div className="flex items-center space-x-5">
                              <span className="text-4xl">{m.icon}</span>
                              <div>
                                <div className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{m.label}</div>
                                <div className="text-[11px] text-slate-400 font-medium max-w-[200px] line-clamp-1">{m.desc}</div>
                              </div>
                           </div>
                           <div className="text-right">
                              <div className="text-indigo-600 dark:text-indigo-400 font-black text-sm">{m.price} ₽</div>
                              <div className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">per m²</div>
                           </div>
                        </button>
                      ))
                      ) : (
                        WORK_RATES.map(w => (
                          <button 
                           key={w.id}
                           onClick={() => setCalcWorkId(w.id)}
                           className={`p-6 rounded-[2rem] border-2 text-left transition-all flex items-center justify-between ${calcWorkId === w.id ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20 shadow-md scale-[1.02]' : 'border-slate-100 dark:border-slate-700 hover:border-indigo-200'}`}
                          >
                             <div className="flex items-center space-x-5">
                                <span className="text-4xl">{w.icon}</span>
                                <div>
                                  <div className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{w.label}</div>
                                  <div className="text-[11px] text-slate-400 font-medium max-w-[200px] line-clamp-1">{w.desc}</div>
                                </div>
                             </div>
                             <div className="text-right">
                                <div className="text-indigo-600 dark:text-indigo-400 font-black text-sm">{w.price} ₽</div>
                                <div className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">per m²</div>
                             </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between items-center mb-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Dimensions Calculator</label>
                       <span className="text-[10px] font-bold text-indigo-500 uppercase">Auto-Area</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase ml-2">Width (m)</span>
                            <input type="number" value={dims.w} onChange={e => setDims({...dims, w: +e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center font-bold text-slate-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase ml-2">Length (m)</span>
                            <input type="number" value={dims.l} onChange={e => setDims({...dims, l: +e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center font-bold text-slate-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase ml-2">Height (m)</span>
                            <input type="number" value={dims.h} onChange={e => setDims({...dims, h: +e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center font-bold text-slate-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase ml-2">Floors</span>
                            <input type="number" value={dims.f} onChange={e => setDims({...dims, f: +e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center font-bold text-slate-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Calculated Wall Area: <span className="text-indigo-600 dark:text-indigo-400 ml-2 text-lg">{calcArea} м²</span></label>
                    </div>
                    <input 
                      type="range" min="10" max="1000" step="10"
                      value={calcArea}
                      onChange={(e) => setCalcArea(Number(e.target.value))}
                      className="w-full accent-indigo-600 h-2.5 rounded-full"
                    />
                  </div>
                </div>

                <div className="bg-indigo-900 text-white p-12 rounded-[4.5rem] shadow-[0_40px_100px_-20px_rgba(79,70,229,0.3)] flex flex-col relative overflow-hidden group">
                   <div className="absolute top-10 right-10 p-12 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-1000" />
                   <Calculator className="absolute bottom-20 right-10 w-48 h-48 text-white/5 rotate-12" />
                   
                   <div className="relative z-10 flex flex-col h-full">
                      <div className="inline-flex self-start px-5 py-2 bg-indigo-500/50 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-[0.25em] mb-12">Estimation</div>
                      
                      <div className="space-y-6 flex-1">
                         <div className="space-y-2">
                            <div className="flex justify-between text-indigo-300 text-sm font-medium">
                               <span>Materials ({currentCalcMaterial?.label})</span>
                               <span>{materialCost.toLocaleString()} ₽</span>
                            </div>
                            <div className="h-1 w-full bg-indigo-800 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-400 w-full opacity-50"></div>
                            </div>
                         </div>
                         
                         <div className="space-y-2">
                            <div className="flex justify-between text-indigo-300 text-sm font-medium">
                               <span>Service ({currentCalcWork?.label})</span>
                               <span>{workCost.toLocaleString()} ₽</span>
                            </div>
                            <div className="h-1 w-full bg-indigo-800 rounded-full overflow-hidden">
                               <div className="h-full bg-indigo-400 w-full opacity-30"></div>
                            </div>
                         </div>

                         <div className="pt-6 border-t border-indigo-800/50 flex justify-between items-center">
                            <span className="text-indigo-300 text-xs font-black uppercase tracking-widest">Area Multiplier</span>
                            <span className="text-white font-bold">x {calcArea} m²</span>
                         </div>
                      </div>

                      <div className="mt-12 pt-8 border-t border-indigo-700">
                         <h4 className="text-indigo-300 text-xs font-black uppercase tracking-widest mb-2">Grand Total</h4>
                         <div className="text-[4.5rem] font-black tracking-tighter leading-none">{totalCost.toLocaleString()} ₽</div>
                         <p className="text-indigo-400 text-xs mt-4 opacity-70">Preliminary estimate based on average market rates.</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* GUIDE TAB - Knowledge Base */}
        {activeTab === 'guide' && (
           <div className="animate-in fade-in py-10 space-y-12">
             <div className="max-w-3xl mx-auto text-center space-y-4">
                <div className="inline-flex items-center px-4 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">Expert Guide</div>
                <h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Knowledge Base</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg">Essential tips for your renovation journey.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {GUIDE_TOPICS.map(topic => (
                 <details key={topic.id} className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 hover:border-indigo-500 hover:shadow-xl transition-all group overflow-hidden open:ring-2 open:ring-indigo-100 dark:open:ring-indigo-900 cursor-pointer">
                    <summary className="p-8 list-none flex flex-col items-center text-center outline-none">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-indigo-600 transition-all duration-500">
                           <div className="text-slate-900 dark:text-white group-hover:text-white transition-colors">{topic.icon}</div>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">{topic.title}</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Click to expand</p>
                    </summary>
                    <div className="px-8 pb-8 animate-in slide-in-from-top-4 fade-in">
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 border-t border-slate-100 dark:border-slate-800 pt-6">{topic.content}</p>
                        <div className="space-y-3">
                           {topic.tips.map((tip, i) => (
                             <div key={i} className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{tip}</span>
                             </div>
                           ))}
                        </div>
                    </div>
                 </details>
               ))}
             </div>
           </div>
        )}

        {activeTab === 'gallery' && (
          <div className="animate-in fade-in py-10 space-y-12">
             <div className="text-center space-y-4">
                <h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Inspiration Gallery</h2>
             </div>
             
             {/* Horizontal Scroll Gallery */}
             <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-12 px-4 custom-scrollbar">
                {GALLERY_ITEMS.map((item, i) => (
                  <div key={i} className="snap-center shrink-0 w-[85vw] md:w-[400px] bg-white dark:bg-slate-900 rounded-[3.5rem] overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all group">
                     <div className="aspect-square relative overflow-hidden cursor-pointer" onClick={() => setModalImage(item.img)}>
                        <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2000ms]" alt={item.title} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-10">
                           <button onClick={(e) => { e.stopPropagation(); applyStylePreset(item.prompt); }} className="w-full py-5 bg-white text-slate-900 font-black text-xs uppercase tracking-[0.2em] rounded-2xl shadow-2xl hover:bg-indigo-50 transition-colors">Apply Preset</button>
                        </div>
                     </div>
                     <div className="p-10 space-y-3">
                        <div className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-2">{item.style}</div>
                        <h4 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none">{item.title}</h4>
                     </div>
                  </div>
                ))}
             </div>
             
             <div className="flex justify-center text-slate-300 dark:text-slate-600 animate-pulse">
                <MoveHorizontal className="w-6 h-6" />
             </div>
          </div>
        )}

        {activeTab === 'catalog' && (
           <div className="animate-in fade-in py-10 space-y-12">
             <div className="flex items-center justify-between">
               <div>
                 <h2 className="text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Projects</h2>
               </div>
             </div>

             {catalog.length === 0 ? (
               <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[4rem] py-48 flex flex-col items-center justify-center text-center">
                 <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-8">
                    <BookOpen className="w-10 h-10 text-slate-200 dark:text-slate-600" />
                 </div>
                 <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Empty Archive</h3>
                 <button onClick={() => setActiveTab('editor')} className="mt-8 px-12 py-5 bg-indigo-600 text-white font-black text-xs uppercase tracking-[0.25em] rounded-2xl shadow-2xl shadow-indigo-100 dark:shadow-none hover:-translate-y-1 transition-all">Go to Editor</button>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                 {catalog.map(item => (
                   <div key={item.id} onClick={() => setPreviewProject(item)} className="bg-white dark:bg-slate-900 rounded-[3.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 group cursor-pointer">
                     <div className="grid grid-cols-2 h-64 relative">
                       <div className="relative">
                          <img src={item.original} className="w-full h-full object-cover transition-opacity" alt="Before" />
                          <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-[8px] font-black text-white uppercase tracking-widest">Before</div>
                       </div>
                       <div className="relative">
                          <img src={item.edited} className="w-full h-full object-cover" alt="After" />
                          <div className="absolute top-4 right-4 px-3 py-1 bg-indigo-600 rounded-full text-[8px] font-black text-white uppercase tracking-widest shadow-lg">After</div>
                       </div>
                     </div>
                     <div className="p-10 space-y-8">
                        <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed italic line-clamp-2">"{item.prompt}"</p>
                        </div>
                        <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Created</span>
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{new Date(item.timestamp).toLocaleDateString()}</span>
                          </div>
                          <div className="flex space-x-2">
                             <button onClick={(e) => { e.stopPropagation(); setCatalog(catalog.filter(c => c.id !== item.id)); }} className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl transition-all"><Trash2 className="w-5 h-5" /></button>
                             <button className="p-3 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl hover:scale-110 transition-transform"><ExternalLink className="w-5 h-5" /></button>
                          </div>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
             )}
           </div>
        )}
      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
           <div className="flex justify-center space-x-2 items-center text-slate-300 dark:text-slate-600 mb-2">
             <Home className="w-4 h-4" />
             <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-700" />
             <Layers className="w-4 h-4" />
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 dark:text-slate-500 block">BrickMaster PRO 2025 • AI Architecture</span>
        </div>
      </footer>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes zoom-in { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-in { animation-fill-mode: both; animation-duration: 600ms; }
        .fade-in { animation-name: fade-in; }
        .slide-in-from-bottom-4 { animation-name: slide-up; }
        .slide-in-from-bottom-8 { animation-name: slide-up; animation-duration: 800ms; }
        .zoom-in-95 { animation-name: zoom-in; animation-duration: 300ms; }
      `}</style>
    </div>
  );
};

export default App;
