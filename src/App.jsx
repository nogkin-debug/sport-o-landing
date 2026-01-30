import React, { useState, useEffect, useRef } from 'react';
import { 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Wind, 
  Maximize, 
  Truck, 
  PenTool, 
  Hammer, 
  Phone, 
  Mail, 
  Menu, 
  X,
  Lightbulb,
  Grid3X3,
  Layers,
  MessageCircle,
  Send,
  Bot,
  Sparkles,
  Loader2,
  Box,
  Thermometer,
  Award,
  Rotate3d,
  Palette,
  Gift,
  ChevronLeft,
  ChevronRight,
  Cookie
} from 'lucide-react';

// --- API CONFIGURATION ---
const apiKey = ""; // API ключ будет подставлен автоматически в среде исполнения

// --- AI Service ---
const generateAIResponse = async (prompt, systemInstruction = "") => {
  if (!apiKey) {
    console.error("API Key is missing");
    return "Извините, сервис временно недоступен. Пожалуйста, свяжитесь с нами по телефону.";
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
        }),
      }
    );

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Не удалось получить ответ.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Произошла ошибка соединения. Попробуйте позже.";
  }
};

// --- КОНТЕКСТ ДЛЯ AI (ЗНАНИЯ О ПРОДУКТЕ) ---
const PRODUCT_CONTEXT = `
Ты — AI-консультант компании SPORT-O. Мы строим падел-корты под ключ в России.
Твоя цель: вежливо отвечать на вопросы, показывать экспертность и мотивировать оставить заявку.
Наши продукты:
1. STANDARD (от 1.95 млн ₽): Усиленная конструкция 100x100x3мм. Идеально для коммерции. Ветроустойчив.
2. PANORAMIC (Цена по запросу): Премиум. Без стоек сзади, стекло 12мм. Вау-эффект.
3. PORTABLE (Цена по запросу): Мобильный, не требует анкеров. Плита 4 тонны.
4. SINGLE (1x1): Для тренировок.
5. KIDS (Детский): Уменьшенный, безопасный.
6. SQUASH (Сквош): Профессиональный по стандартам WSF.

Технические факты:
- Стекло: Закаленное 10-12 мм (EN 12150-2).
- Трава: KDK или PE монофиламентная.
- Гарантия: 5 лет.
- Срок: 30 дней.
- Работаем с 2013 года.

Стиль общения: Дружелюбный, профессиональный, краткий. Используй эмодзи. Отвечай на русском языке.
Если спрашивают цены, которых нет в списке, предлагай оставить заявку для расчета.
`;

// --- УНИВЕРСАЛЬНЫЙ КОМПОНЕНТ ИКОНКИ-МЯЧА ---
const TennisBallIcon = ({ icon: Icon, size = "w-16 h-16", iconSize = 28, className = "", animate = true, color = "lime" }) => (
  <div className={`${size} ${animate ? 'group-hover:animate-bounce' : ''} ${className} flex-shrink-0 transition-transform`}>
    <div className={`relative w-full h-full rounded-full ${color === 'lime' ? 'bg-lime-400' : 'bg-white'} flex items-center justify-center shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.1),0_4px_8px_rgba(0,0,0,0.3)] overflow-hidden border border-white/10`}>
      {/* Швы мяча */}
      <div className="absolute top-0 left-0 w-full h-full border-2 border-white/40 rounded-full scale-[1.3] translate-x-[-45%] translate-y-[-10%] opacity-60 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-full h-full border-2 border-white/40 rounded-full scale-[1.3] translate-x-[45%] translate-y-[10%] opacity-60 pointer-events-none"></div>
      <Icon className="text-slate-900 relative z-10" size={iconSize} />
    </div>
  </div>
);

// --- 3D CONFIGURATOR UTILS ---
const loadScript = (src) => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
};

// --- КОМПОНЕНТ: ЛИНИИ КОРТА ---
const CourtLines = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Центральная вертикальная линия */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/10 -translate-x-1/2"></div>
      
      {/* Боковые линии */}
      <div className="absolute left-4 md:left-20 top-0 bottom-0 w-[1px] bg-white/10"></div>
      <div className="absolute right-4 md:right-20 top-0 bottom-0 w-[1px] bg-white/10"></div>

      {/* Горизонтальные линии */}
      <div className="absolute top-[25%] left-0 right-0 h-[1px] bg-white/10"></div>
      <div className="absolute top-[50%] left-0 right-0 h-[1px] bg-white/10"></div>
      <div className="absolute top-[75%] left-0 right-0 h-[1px] bg-white/10"></div>
      
      {/* Декоративные Т-образные засечки */}
      <div className="absolute top-[50%] left-1/2 w-48 h-[1px] bg-white/20 -translate-x-1/2"></div>
      <div className="absolute top-[50%] left-1/2 h-48 w-[1px] bg-white/20 -translate-x-1/2 -translate-y-1/2"></div>
    </div>
  );
};

// --- НОВЫЙ КОМПОНЕНТ: СЕТКА СТАДИОНА (ЭЛЕКТРОННОЕ ТАБЛО) ---
const StadiumGrid = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <div 
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: 'radial-gradient(#a3e635 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px'
        }}
      ></div>
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-900/40 to-slate-900/90"></div>
    </div>
  );
};

// --- КОМПОНЕНТ COOKIE CONSENT ---
const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) setIsVisible(true);
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] bg-slate-900/95 backdrop-blur-md border-t border-white/10 p-4 shadow-[0_-5px_30px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-full duration-500">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="hidden md:flex w-10 h-10 bg-white/5 rounded-full items-center justify-center text-lime-400">
            <Cookie size={20} />
          </div>
          <p className="text-gray-300 text-xs md:text-sm text-center md:text-left">
            Мы используем файлы cookie для улучшения работы сайта и анализа трафика. Продолжая пользоваться сайтом, вы соглашаетесь с нашей <a href="#" className="text-lime-400 underline hover:text-white transition-colors">политикой конфиденциальности</a>.
          </p>
        </div>
        <button onClick={handleAccept} className="bg-lime-400 text-black px-6 py-2.5 rounded-lg font-bold uppercase text-xs tracking-wider hover:bg-lime-300 transition-colors font-[Oswald] whitespace-nowrap w-full md:w-auto shadow-lg shadow-lime-400/20">
          Хорошо, принимаю
        </button>
      </div>
    </div>
  );
};

// --- КОМПОНЕНТ NAVBAR ---
const Navbar = ({ logoSrc }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-slate-900/90 backdrop-blur-md py-3 shadow-lg' : 'bg-transparent py-6'
    }`}>
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
           <img 
             src={logoSrc} 
             alt="SPORT-O Logo" 
             className="h-10 md:h-12 object-contain"
             onError={(e) => {
               e.target.onerror = null; 
               e.target.style.display = 'none'; 
               e.target.nextSibling.style.display = 'block';
             }}
           />
           <span className="text-2xl font-bold text-white tracking-tighter hidden font-[Oswald]">SPORT-O</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {['Каталог', 'Технологии', 'Наличие', 'Этапы'].map((item, idx) => (
            <button 
              key={idx}
              onClick={() => scrollToSection(['catalog', 'tech', 'stock', 'process'][idx])}
              className="text-white/80 hover:text-lime-400 transition-colors text-sm uppercase tracking-wider font-medium font-[Oswald]"
            >
              {item}
            </button>
          ))}
          <button 
            onClick={() => scrollToSection('contact')}
            className="px-6 py-2 border border-lime-400 text-lime-400 hover:bg-lime-400 hover:text-black transition-all duration-300 rounded-lg font-bold uppercase text-sm font-[Oswald]"
          >
            Связаться
          </button>
        </div>

        <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-slate-900 border-t border-white/10 p-4 flex flex-col gap-4 shadow-2xl">
           {['Каталог', 'Технологии', 'Наличие', 'Этапы'].map((item, idx) => (
            <button 
              key={idx}
              onClick={() => scrollToSection(['catalog', 'tech', 'stock', 'process'][idx])}
              className="text-left text-white hover:text-lime-400 py-2 font-[Oswald] uppercase"
            >
              {item}
            </button>
          ))}
          <button 
            onClick={() => scrollToSection('contact')}
            className="w-full py-3 bg-lime-400 text-black font-bold uppercase rounded font-[Oswald]"
          >
            Связаться
          </button>
        </div>
      )}
    </nav>
  );
};

// --- КОМПОНЕНТ HERO ---
const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0 bg-black">
        <div className="relative w-full h-full overflow-hidden">
          <iframe 
            src="https://player.vimeo.com/video/1159636958?background=1&autoplay=1&loop=1&byline=0&title=0&muted=1" 
            className="absolute top-1/2 left-1/2 w-[120vw] h-[120vh] min-w-full min-h-full -translate-x-1/2 -translate-y-1/2 object-cover pointer-events-none scale-110" 
            frameBorder="0" 
            allow="autoplay; fullscreen" 
            allowFullScreen
            title="Padel Court Video"
          ></iframe>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/50 to-transparent"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10 pt-20">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 font-[Oswald] uppercase tracking-wide flex flex-col gap-2">
            <span className="block animate-beat" style={{ animationDelay: '0.5s' }}>
              СТРОИТЕЛЬСТВО
            </span>
            <span className="block text-lime-400 animate-beat" style={{ animationDelay: '1.3s' }}>
              ПАДЕЛ-КОРТОВ
            </span>
            <span className="block animate-beat" style={{ animationDelay: '2.1s' }}>
              ПОД КЛЮЧ
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl leading-relaxed font-light animate-beat" style={{ animationDelay: '2.8s' }}>
            Профессиональные корты стандартов ITF за 30 дней. Европейские материалы,
            гарантия 5 лет, монтаж в любом регионе России.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-beat" style={{ animationDelay: '3.2s' }}>
            <button 
              onClick={() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })}
              className="bg-lime-400 text-black px-8 py-4 rounded-lg font-bold uppercase tracking-wide hover:bg-lime-300 hover:shadow-[0_0_20px_rgba(163,230,53,0.5)] transition-all duration-300 flex items-center justify-center gap-2 group font-[Oswald]"
            >
              Рассчитать стоимость
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-medium text-white/90 animate-beat" style={{ animationDelay: '3.5s' }}>
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/10 group hover:bg-white/10 transition-colors">
              <TennisBallIcon icon={CheckCircle2} size="w-8 h-8" iconSize={16} />
              <span>В наличии на складе</span>
            </div>
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/10 group hover:bg-white/10 transition-colors">
              <TennisBallIcon icon={CheckCircle2} size="w-8 h-8" iconSize={16} />
              <span>Собственные бригады</span>
            </div>
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/10 group hover:bg-white/10 transition-colors">
              <TennisBallIcon icon={CheckCircle2} size="w-8 h-8" iconSize={16} />
              <span>Работаем с 2013 года</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// --- КОМПОНЕНТ BENEFITS ---
const Benefits = () => {
  const benefits = [
    {
      title: "Работаем «Под ключ», без полумер",
      desc: "Берем на себя весь цикл: от проектирования с учетом зон безопасности до монтажа и нанесения разметки. Вам не нужно искать подрядчиков на бетон, стекло или свет — мы сдаем готовый к игре объект.",
      icon: Hammer
    },
    {
      title: "Стандарты ITF и Безопасность",
      desc: "Строим строго по нормативам Международной Федерации Тенниса (ITF). Используем закаленное стекло 10-12 мм (стандарт EN 12150-2:2004) и травмобезопасные конструкции.",
      icon: ShieldCheck
    },
    {
      title: "Корты в наличии на складе",
      desc: "Не нужно ждать производства месяцами. Держим запас популярных моделей (Standard, Panoramic) на складе. Отгрузка комплекта возможна в течение 24 часов после оплаты.",
      icon: Box
    },
    {
      title: "Адаптированы к климату России",
      desc: "Наши корты рассчитаны на суровую эксплуатацию. Металлокаркас (100x100x3 мм) с двойной порошковой покраской и оцинкованная сетка не ржавеют. Устойчивость к перепадам температур.",
      icon: Thermometer
    },
    {
      title: "Собственная логистика и монтаж",
      desc: "Штатные выездные бригады с опытом более 10 лет. Привозим своё оборудование, знаем специфику грунтов и монтажа в любых регионах. Решаем сложные задачи, от которых отказываются другие.",
      icon: Truck
    },
    {
      title: "Честная гарантия до 5 лет",
      desc: "Мы уверены в качестве своих материалов — от полиуретановой травы до LED-прожекторов. Предоставляем реальную гарантию на конструкцию и монтажные работы.",
      icon: Award
    }
  ];

  return (
    <section className="py-20 relative z-10">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 font-[Oswald] uppercase">
            ПОЧЕМУ ИНВЕСТОРЫ И <br className="md:hidden"/>
            <span className="text-lime-400">КЛУБЫ ВЫБИРАЮТ НАС?</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((item, idx) => (
            <div key={idx} className="bg-slate-900/50 backdrop-blur-sm border border-white/10 p-8 rounded-2xl hover:bg-slate-800/80 hover:border-lime-400/30 transition-all duration-300 group">
              <div className="mb-6">
                <TennisBallIcon icon={item.icon} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4 font-[Oswald] uppercase tracking-wide">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// --- КОМПОНЕНТ CATALOG CARD ---
const CatalogCard = ({ title, tag, tagColor, price, desc, features, onOpen }) => (
  <div className="group relative bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 hover:bg-slate-800/80 hover:border-lime-400/50 transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
    <div className="mb-4 flex justify-between items-start">
      <h3 className="text-2xl font-bold text-white font-[Oswald] tracking-wide">{title}</h3>
      {tag && (
        <span className={`text-xs font-bold px-2 py-1 rounded uppercase font-[Oswald] tracking-wider bg-[#a3e635] text-black`}>
          {tag}
        </span>
      )}
    </div>
    
    <p className="text-gray-300 text-sm mb-6 flex-grow">{desc}</p>
    
    <ul className="space-y-3 mb-8">
      {features.slice(0, 3).map((feature, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
          <div className="mt-1 min-w-[6px] h-[6px] rounded-full bg-lime-400" />
          {feature}
        </li>
      ))}
    </ul>

    <div className="mt-auto pt-6 border-t border-white/10">
      <div className="text-xl font-bold text-white mb-3 font-[Oswald]">{price}</div>
      <button 
        onClick={onOpen}
        className="w-full py-3 border border-white/30 text-white rounded-lg hover:bg-white hover:text-slate-900 transition-all font-semibold uppercase text-sm font-[Oswald] tracking-wider"
      >
        Подробнее
      </button>
    </div>
  </div>
);

// --- КОМПОНЕНТ PRODUCT MODAL ---
const ProductModal = ({ product, isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      ></div>
      
      <div className="relative bg-slate-900 border border-lime-400 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col md:flex-row shadow-[0_0_50px_rgba(163,230,53,0.15)] animate-in fade-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-white hover:text-lime-400 z-20 bg-black/50 p-2 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
        
        <div className="w-full md:w-1/2 min-h-[300px] md:min-h-full relative">
           <img 
             src={product.image || "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070&auto=format&fit=crop"} 
             alt={product.title} 
             className="absolute inset-0 w-full h-full object-cover"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-slate-900/10"></div>
        </div>

        <div className="w-full md:w-1/2 p-8 flex flex-col">
          <div className="mb-6">
            <h3 className="text-3xl font-bold text-white mb-2 font-[Oswald] uppercase">{product.title}</h3>
            <div className="text-lime-400 text-xl font-bold font-[Oswald]">{product.price}</div>
          </div>
          
          <div className="space-y-8 flex-grow">
            <div>
              <h4 className="text-white font-bold mb-3 font-[Oswald] uppercase tracking-wide border-b border-white/10 pb-2">Описание</h4>
              <p className="text-gray-300 text-sm leading-relaxed">
                {product.longDesc || product.desc}
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold mb-3 font-[Oswald] uppercase tracking-wide border-b border-white/10 pb-2">Характеристики</h4>
              <ul className="grid gap-3">
                {product.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                    <CheckCircle2 className="text-lime-400 min-w-[16px] mt-0.5" size={16} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <button 
              onClick={() => {
                onClose();
                document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-4 bg-lime-400 text-black font-bold uppercase rounded-lg hover:bg-lime-300 transition-colors font-[Oswald] tracking-wider shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:shadow-[0_0_30px_rgba(163,230,53,0.5)]"
            >
              Заказать расчет
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- КОМПОНЕНТ CATALOG ---
const Catalog = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const models = [
    {
      title: "STANDARD",
      tag: "Хит продаж",
      tagColor: "lime",
      price: "от 1 950 000 ₽",
      desc: "Идеальное решение для коммерческих клубов и фитнес-центров.",
      longDesc: "Наша самая популярная модель Standard — это баланс цены и надежности. Разработана специально для интенсивной коммерческой эксплуатации в клубах и спортивных центрах. Усиленный каркас выдерживает высокие ветровые нагрузки, а качественное покрытие обеспечивает правильный отскок мяча.",
      image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Усиленная конструкция (профиль 100х100х3мм)",
        "Устойчивость к ветровым нагрузкам (до 24 м/с)",
        "Оптимальное соотношение цена/качество",
        "Закаленное стекло 12 мм",
        "Оцинкованная сетка с двойным прокрасом"
      ]
    },
    {
      title: "PANORAMIC",
      tag: "Премиум",
      tagColor: "blue",
      price: "По запросу",
      desc: "Для турнирных площадок и VIP-зон с максимальным обзором.",
      longDesc: "Модель Panoramic создает невероятный визуальный эффект благодаря отсутствию стоек на заднем стекле. Зрители получают 100% обзор игры, что делает этот корт идеальным для проведения турниров, трансляций и установки в премиальных локациях.",
      image: "https://images.unsplash.com/photo-1626248596043-42e77e23ca6a?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Полный обзор без стоек на задней линии",
        "Утолщенное закаленное стекло 12 мм для жесткости",
        "Вау-эффект для зрителей и трансляций",
        "Идеально для центральных кортов клуба",
        "Премиальное освещение в комплекте"
      ]
    },
    {
      title: "PORTABLE",
      tag: "Мобильный",
      tagColor: "blue",
      price: "По запросу",
      desc: "Для временных ивентов и арендованных помещений.",
      longDesc: "Уникальная разработка для тех, кто не может сверлить пол или планирует переезды. Корт стоит на собственной стальной плите весом 4 тонны, которая обеспечивает абсолютную устойчивость без анкерного крепления. Идеально для выставок, фестивалей или арендованных ангаров.",
      image: "https://images.unsplash.com/photo-1530143311094-34d807799e8f?q=80&w=2069&auto=format&fit=crop",
      features: [
        "Не требует анкеров и бурения пола",
        "Стальное основание (вес плиты 4 тонны)",
        "Быстрый монтаж и демонтаж (2-3 дня)",
        "Сохраняет напольное покрытие площадки",
        "Возможность установки на любой ровной поверхности"
      ]
    },
    {
      title: "SINGLE",
      tag: null,
      tagColor: null,
      price: "По запросу",
      desc: "Формат 1x1 для индивидуальных тренировок.",
      longDesc: "Single — это корт уменьшенного размера, предназначенный для игры 1 на 1. Отличное решение для отработки техники, детских тренировок или установки в узких помещениях, где не помещается полноразмерный корт. Эффективное использование площади вашего клуба.",
      image: "https://images.unsplash.com/photo-1628151015968-3a4429e9ef04?q=80&w=2072&auto=format&fit=crop",
      features: [
        "Компактный размер для узких помещений",
        "Экономия площади клуба",
        "Отлично подходит для отработки техники",
        "Популярный формат для кардио-тренировок",
        "Те же стандарты качества, что и у больших кортов"
      ]
    },
    {
      title: "KIDS",
      tag: "Для школ",
      tagColor: "blue",
      price: "По запросу",
      desc: "Уменьшенный корт, адаптированный под физиологию юных игроков.",
      longDesc: "Корт Kids разработан специально для обучения детей. Уменьшенные габариты площадки и адаптированная высота сетки позволяют юным спортсменам быстрее осваивать технику, получать удовольствие от игры и избегать чрезмерных нагрузок. Безопасность — наш главный приоритет.",
      image: "https://images.unsplash.com/photo-1599474924187-334a405be631?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Адаптированные размеры под детскую эргономику",
        "Травмобезопасные материалы и покрытия",
        "Специальная яркая разметка для обучения",
        "Идеально для школ и детских секций",
        "Возможность установки защиты на столбы"
      ]
    },
    {
      title: "SQUASH",
      tag: null,
      tagColor: null,
      price: "По запросу",
      desc: "Профессиональный корт для сквоша по стандартам WSF.",
      longDesc: "Классический корт для сквоша, выполненный в строгом соответствии с международными стандартами WSF. Мы используем специальные ударопрочные панели или штукатурку для стен, профессиональный спортивный паркет с амортизацией и безопасное стекло для задней стенки.",
      image: "https://images.unsplash.com/photo-1504805572947-34fad45aed93?q=80&w=2070&auto=format&fit=crop",
      features: [
        "Полное соответствие стандартам WSF",
        "Спортивный паркет с системой амортизации",
        "Ударопрочное стекло задней стенки",
        "Идеально ровные игровые стены",
        "Профессиональная звукоизоляция (опционально)"
      ]
    }
  ];

  return (
    <section id="catalog" className="py-20 relative z-10">
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-lime-400/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 font-[Oswald] uppercase">МОДЕЛЬНЫЙ РЯД</h2>
          <p className="text-gray-400">Выберите идеальный корт для вашего бизнеса</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((model, idx) => (
            <CatalogCard 
              key={idx} 
              {...model} 
              onOpen={() => setSelectedProduct(model)}
            />
          ))}
        </div>
      </div>

      <ProductModal 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
    </section>
  );
};

// --- 3D CONFIGURATOR COMPONENT ---
const PadelConfigurator = () => {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({
    grassColor: 0x3b82f6,
    frameColor: 0x111111,
  });

  const grassOptions = [
    { name: 'WPT Blue', color: 0x3b82f6, hex: '#3b82f6' },
    { name: 'Green', color: 0x16a34a, hex: '#16a34a' },
    { name: 'Clay Red', color: 0xc2410c, hex: '#c2410c' },
  ];

  const frameOptions = [
    { name: 'Black', color: 0x111111, hex: '#111111' },
    { name: 'Anthracite', color: 0x374151, hex: '#374151' },
    { name: 'White', color: 0xffffff, hex: '#ffffff' },
  ];

  const floorMeshRef = useRef(null);
  const frameMeshesRef = useRef([]);

  useEffect(() => {
      if (floorMeshRef.current) {
          floorMeshRef.current.material.color.setHex(config.grassColor);
      }
      if (frameMeshesRef.current.length > 0) {
          frameMeshesRef.current.forEach(mesh => {
              if (mesh.material.name === "frame") {
                  mesh.material.color.setHex(config.frameColor);
              }
          });
      }
  }, [config]);

  useEffect(() => {
    let animationId;
    let renderer;
    let scene;
    
    const cleanup = () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (mountRef.current && renderer && renderer.domElement) {
        if (mountRef.current.contains(renderer.domElement)) {
            mountRef.current.removeChild(renderer.domElement);
        }
      }
    };

    const init = async () => {
      try {
        if (!window.THREE) {
            await loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
        }
        if (!window.THREE.OrbitControls) {
            await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js');
        }
        
        setLoading(false);
        const THREE = window.THREE;

        // Check specifically for canvas instead of just children, to account for loader overlay
        if (mountRef.current.querySelector('canvas')) return;

        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0f172a);
        
        const width = mountRef.current.clientWidth;
        const height = mountRef.current.clientHeight;
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(18, 15, 18);
        camera.lookAt(0, 0, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.maxPolarAngle = Math.PI / 2 - 0.02;
        controls.minDistance = 10;
        controls.maxDistance = 40;

        const ambLight = new THREE.AmbientLight(0xffffff, 0.7);
        scene.add(ambLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(10, 20, 10);
        scene.add(dirLight);

        const courtGroup = new THREE.Group();
        scene.add(courtGroup);

        // Floor
        const floorGeo = new THREE.PlaneGeometry(10, 20);
        const floorMat = new THREE.MeshStandardMaterial({ color: config.grassColor, roughness: 0.8 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        courtGroup.add(floor);
        floorMeshRef.current = floor;

        // Frame
        const frameMat = new THREE.MeshStandardMaterial({ color: config.frameColor, roughness: 0.4 });
        frameMat.name = "frame";

        const addFramePart = (geo, x, y, z, rotY=0) => {
            const mesh = new THREE.Mesh(geo, frameMat);
            mesh.position.set(x, y, z);
            mesh.rotation.y = rotY;
            courtGroup.add(mesh);
            frameMeshesRef.current.push(mesh);
        };

        const postGeo = new THREE.BoxGeometry(0.1, 3, 0.1);
        for(let i=0; i<=5; i++) {
            addFramePart(postGeo, -5 + i*2, 1.5, 10);
            addFramePart(postGeo, -5 + i*2, 1.5, -10);
        }
        for(let i=0; i<=10; i++) {
            const h = (i < 2 || i > 8) ? 3 : 2;
            const geo = new THREE.BoxGeometry(0.1, h, 0.1);
            addFramePart(geo, 5, h/2, -10 + i*2);
            addFramePart(geo, -5, h/2, -10 + i*2);
        }

        // Glass
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0xaaddff, transmission: 0.5, opacity: 0.3, transparent: true, roughness: 0, metalness: 0
        });
        const addGlass = (w, h, x, y, z, rotY=0) => {
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), glassMat);
            mesh.position.set(x, y, z);
            mesh.rotation.y = rotY;
            courtGroup.add(mesh);
        };
        addGlass(10, 3, 0, 1.5, 10);
        addGlass(10, 3, 0, 1.5, -10);
        addGlass(4, 3, 5, 1.5, 8, Math.PI/2);
        addGlass(4, 3, -5, 1.5, 8, Math.PI/2);
        addGlass(4, 3, 5, 1.5, -8, Math.PI/2); 
        addGlass(4, 3, -5, 1.5, -8, Math.PI/2);

        // Lines
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const addLine = (w, h, x, z) => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineMat);
            m.rotation.x = -Math.PI/2;
            m.position.set(x, 0.01, z);
            courtGroup.add(m);
        };
        addLine(10, 0.05, 0, 10); addLine(10, 0.05, 0, -10);
        addLine(0.05, 20, 5, 0); addLine(0.05, 20, -5, 0);
        addLine(10, 0.05, 0, 0);
        addLine(10, 0.05, 0, 7); addLine(10, 0.05, 0, -7);
        addLine(0.05, 14, 0, 0);

        // Net
        const netM = new THREE.Mesh(new THREE.BoxGeometry(10, 0.9, 0.02), new THREE.MeshBasicMaterial({color:0xcccccc, transparent:true, opacity:0.5}));
        netM.position.set(0, 0.45, 0);
        courtGroup.add(netM);

        const animate = () => {
            animationId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            if(!mountRef.current) return;
            const w = mountRef.current.clientWidth;
            const h = mountRef.current.clientHeight;
            renderer.setSize(w, h);
            camera.aspect = w/h;
            camera.updateProjectionMatrix();
        };
        window.addEventListener('resize', handleResize);

      } catch(e) { console.error(e); }
    };
    
    init();
    
    return cleanup;
  }, []);

  return (
    <section className="py-20 bg-slate-900 relative z-10 border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 font-[Oswald] uppercase">3D КОНФИГУРАТОР</h2>
          <p className="text-gray-400">Соберите свой идеальный корт: выберите цвета покрытия и каркаса</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 h-[600px] bg-slate-800/50 rounded-2xl border border-white/10 overflow-hidden">
          <div className="flex-grow relative h-[400px] lg:h-full bg-gradient-to-b from-slate-900 to-slate-800" ref={mountRef}>
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center text-lime-400">
                <Loader2 className="animate-spin mr-2" /> Загрузка 3D-движка...
              </div>
            )}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs text-white/50 bg-black/30 px-3 py-1 rounded-full pointer-events-none">
              <Rotate3d size={14} />
              <span>Крутите модель мышкой</span>
            </div>
          </div>

          <div className="w-full lg:w-80 p-6 bg-slate-900/80 backdrop-blur-md border-l border-white/10 flex flex-col gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4 text-white font-[Oswald] tracking-wide">
                <Grid3X3 size={18} className="text-lime-400" />
                <span>ЦВЕТ ПОКРЫТИЯ</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {grassOptions.map((opt) => (
                  <button
                    key={opt.name}
                    onClick={() => setConfig({...config, grassColor: opt.color})}
                    className={`group relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${config.grassColor === opt.color ? 'scale-110 ring-2 ring-lime-400 ring-offset-2 ring-offset-slate-900' : 'hover:scale-105 opacity-80 hover:opacity-100'}`}
                    title={opt.name}
                  >
                    <div 
                      className="absolute inset-0 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.2),0_4px_8px_rgba(0,0,0,0.3)] overflow-hidden border border-white/10"
                      style={{ backgroundColor: opt.hex }}
                    >
                      <div className="absolute top-0 left-0 w-full h-full border-2 border-white/30 rounded-full scale-[1.3] translate-x-[-45%] translate-y-[-10%] opacity-60 pointer-events-none"></div>
                      <div className="absolute bottom-0 right-0 w-full h-full border-2 border-white/30 rounded-full scale-[1.3] translate-x-[45%] translate-y-[10%] opacity-60 pointer-events-none"></div>
                    </div>
                    {config.grassColor === opt.color && (
                      <CheckCircle2 className="relative z-10 text-white drop-shadow-md" size={24} />
                    )}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">{grassOptions.find(o => o.color === config.grassColor)?.name}</p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-4 text-white font-[Oswald] tracking-wide">
                <Palette size={18} className="text-lime-400" />
                <span>ЦВЕТ КАРКАСА</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {frameOptions.map((opt) => (
                  <button
                    key={opt.name}
                    onClick={() => setConfig({...config, frameColor: opt.color})}
                    className={`group relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${config.frameColor === opt.color ? 'scale-110 ring-2 ring-lime-400 ring-offset-2 ring-offset-slate-900' : 'hover:scale-105 opacity-80 hover:opacity-100'}`}
                    title={opt.name}
                  >
                    <div 
                      className="absolute inset-0 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.2),0_4px_8px_rgba(0,0,0,0.3)] overflow-hidden border border-white/10"
                      style={{ backgroundColor: opt.hex }}
                    >
                      <div className="absolute top-0 left-0 w-full h-full border-2 border-white/30 rounded-full scale-[1.3] translate-x-[-45%] translate-y-[-10%] opacity-60 pointer-events-none"></div>
                      <div className="absolute bottom-0 right-0 w-full h-full border-2 border-white/30 rounded-full scale-[1.3] translate-x-[45%] translate-y-[10%] opacity-60 pointer-events-none"></div>
                    </div>
                    {config.frameColor === opt.color && (
                      <CheckCircle2 className={opt.name === 'White' ? 'text-black' : 'text-white'} size={24} />
                    )}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">{frameOptions.find(o => o.color === config.frameColor)?.name}</p>
            </div>

            <div className="mt-auto pt-6 border-t border-white/10">
              <div className="bg-white/5 p-4 rounded-lg mb-4">
                <div className="flex justify-between text-sm text-gray-300 mb-1">
                  <span>Модель:</span>
                  <span className="text-white font-bold">Custom</span>
                </div>
                <div className="flex justify-between text-sm text-gray-300">
                  <span>Срок:</span>
                  <span className="text-white font-bold">30 дней</span>
                </div>
              </div>
              <button 
                onClick={() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })}
                className="w-full py-3 bg-lime-400 text-black font-bold uppercase rounded-lg hover:bg-lime-300 transition-colors font-[Oswald] tracking-wider"
              >
                Рассчитать этот вариант
              </button>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

// --- КОМПОНЕНТ TECH SPEC ITEM ---
const TechSpecItem = ({ icon: Icon, title, desc }) => (
  <div className="flex gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors group">
    <TennisBallIcon icon={Icon} size="w-12 h-12" iconSize={24} />
    <div>
      <h4 className="text-lg font-bold text-white mb-2 font-[Oswald] uppercase tracking-wide">{title}</h4>
      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </div>
  </div>
);

// --- КОМПОНЕНТ TECH SPECS ---
const LegoCourtAnimation = () => {
  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-[1000px]">
      <div className="relative w-60 h-40 transform-style-3d rotate-x-[60deg] rotate-z-[-30deg] transition-transform duration-700 group-hover:rotate-x-[50deg] group-hover:rotate-z-[-20deg]">
        
        {/* 1. Floor (Base) */}
        <div className="absolute inset-0 bg-slate-800 border-4 border-slate-700 shadow-xl transition-all duration-500 ease-out opacity-0 translate-y-20 group-hover:opacity-100 group-hover:translate-y-0 delay-75">
           {/* Turf */}
           <div className="absolute inset-1 bg-blue-600/80 opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-300 flex items-center justify-center">
              <div className="w-full h-[1px] bg-white/30"></div>
              <div className="h-full w-[1px] bg-white/30 absolute"></div>
           </div>
        </div>

        {/* 2. Posts (Verticals) - Drop from top */}
        {[
          'top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0', // Corners
          'top-0 left-1/3', 'top-0 right-1/3', 'bottom-0 left-1/3', 'bottom-0 right-1/3' // Mids
        ].map((pos, i) => (
          <div key={i} className={`absolute ${pos} w-1 h-12 bg-slate-200 shadow-lg transform -translate-y-40 opacity-0 group-hover:translate-y-[-100%] group-hover:opacity-100 transition-all duration-500 ease-bounce`} style={{transitionDelay: `${150 + i * 50}ms`}}></div>
        ))}

        {/* 3. Glass Panels - Slide up from floor */}
        <div className="absolute bottom-full left-0 w-full h-8 bg-cyan-400/20 border-t border-white/20 backdrop-blur-md transform scale-y-0 origin-bottom group-hover:scale-y-100 transition-all duration-500 delay-500"></div>
        <div className="absolute top-full left-0 w-full h-8 bg-cyan-400/20 border-b border-white/20 backdrop-blur-md transform scale-y-0 origin-top group-hover:scale-y-100 transition-all duration-500 delay-500"></div>
        <div className="absolute top-0 right-full w-8 h-full bg-cyan-400/20 border-l border-white/20 backdrop-blur-md transform scale-x-0 origin-right group-hover:scale-x-100 transition-all duration-500 delay-500"></div>
        
        {/* 4. Mesh (Side Walls) - Slide down from top */}
        <div className="absolute bottom-full left-0 w-full h-4 mb-8 bg-gray-400/20 border border-white/10 transform -translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-700"></div>
        <div className="absolute top-full left-0 w-full h-4 mt-8 bg-gray-400/20 border border-white/10 transform translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-700"></div>

        {/* 5. Lights - Pop up */}
        <div className="absolute -left-1 top-1/2 w-1 h-20 bg-gray-800 transform scale-y-0 origin-bottom group-hover:scale-y-100 transition-all duration-500 delay-1000">
           <div className="absolute top-0 left-0 w-3 h-1 bg-white shadow-[0_0_10px_white] opacity-0 group-hover:opacity-100 transition-opacity delay-1200"></div>
        </div>
        <div className="absolute -right-1 top-1/2 w-1 h-20 bg-gray-800 transform scale-y-0 origin-bottom group-hover:scale-y-100 transition-all duration-500 delay-1000">
           <div className="absolute top-0 right-0 w-3 h-1 bg-white shadow-[0_0_10px_white] opacity-0 group-hover:opacity-100 transition-opacity delay-1200"></div>
        </div>

      </div>
      
      {/* Center Frame Overlay - Disappears on Hover */}
      <div className="absolute inset-0 flex items-center justify-center z-20 transition-opacity duration-500 group-hover:opacity-0 pointer-events-none">
          <div className="text-center p-8 border border-white/10 bg-black/20 backdrop-blur-sm rounded-xl">
              <Maximize size={64} className="text-lime-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2 font-[Oswald] uppercase">3D Схема</h3>
              <p className="text-gray-400 text-sm">Интерактивная сборка</p>
          </div>
      </div>
      
      <div className="absolute bottom-10 text-center opacity-100 group-hover:opacity-0 transition-opacity duration-300">
         <p className="text-lime-400 text-sm font-[Oswald] uppercase tracking-widest animate-pulse">Наведите для сборки</p>
      </div>
    </div>
  );
};

const TechSpecs = () => {
  return (
    <section id="tech" className="py-20 bg-black relative z-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 font-[Oswald] uppercase">
              ИНЖЕНЕРНЫЙ <span className="text-lime-400">ПОДХОД</span>
            </h2>
            <p className="text-gray-400 mb-10 text-lg">
              Мы не экономим на безопасности. Каждый элемент корта прошел сертификацию и проверку на прочность.
            </p>
            
            <div className="space-y-4">
               <TechSpecItem 
                 icon={Layers} 
                 title="Каркас" 
                 desc="Стальные столбы 100×100 мм с двойной порошковой покраской. Защита от коррозии на 10+ лет."
               />
               <TechSpecItem 
                 icon={ShieldCheck} 
                 title="Стекло" 
                 desc="Закаленное (Tempered Glass) 10-12 мм по стандарту EN 12150-2:2004. Выдерживает прямые удары телом."
               />
               <TechSpecItem 
                 icon={Grid3X3} 
                 title="Покрытие" 
                 desc="Искусственная трава (KDK или PE) с полиуретановой основой. Цвета: Синий (WPT), Зеленый, Кирпичный."
               />
               <TechSpecItem 
                 icon={Wind} 
                 title="Сетка" 
                 desc="Рамная конструкция, оцинкованная проволока 4 мм. Не провисает и не рвется."
               />
               <TechSpecItem 
                 icon={Lightbulb} 
                 title="Свет" 
                 desc="Специальные LED-прожекторы (8 шт.). Без бликов и слепых зон для игроков."
               />
            </div>
          </div>
          
          <div className="relative h-full min-h-[400px] bg-slate-900 rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center group">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 via-black to-black opacity-80"></div>
             
             {/* Animation Component */}
             <LegoCourtAnimation />

             <div className="absolute top-1/2 left-0 w-full h-[1px] bg-lime-400/20 pointer-events-none"></div>
             <div className="absolute left-1/2 top-0 h-full w-[1px] bg-lime-400/20 pointer-events-none"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

// --- КОМПОНЕНТ SPECIAL OFFER ---
const SpecialOffer = () => {
  const [currentOffer, setCurrentOffer] = useState(0);
  const offers = [
    {
      id: 1,
      title: "PANORAMIC",
      gift: "МАШИНА ДЛЯ МЯЧЕЙ",
      desc: "Закажи панорамный корт сейчас и получи профессиональную пушку для тренировок в подарок!",
      specs: { model: "Panoramic Pro", config: "Full Glass / 12mm", bonus: "Ball Machine X1" },
      image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070&auto=format&fit=crop"
    },
    {
      id: 2,
      title: "STANDARD",
      gift: "ЭЛЕКТРОННОЕ ТАБЛО",
      desc: "При заказе стандартного корта — профессиональное спортивное табло бесплатно.",
      specs: { model: "Standard Blue", config: "Mesh / 10mm", bonus: "LED Scoreboard" },
      image: "https://images.unsplash.com/photo-1626248596043-42e77e23ca6a?q=80&w=2070&auto=format&fit=crop"
    },
    {
      id: 3,
      title: "PORTABLE",
      gift: "НАБОР РАКЕТОК И МЯЧЕЙ",
      desc: "Мобильный корт для ивентов? Дарим полный комплект экипировки для старта!",
      specs: { model: "Portable Flex", config: "No Anchors", bonus: "Pro Kit (4 Rackets + Balls)" },
      image: "https://images.unsplash.com/photo-1530143311094-34d807799e8f?q=80&w=2069&auto=format&fit=crop"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentOffer((prev) => (prev + 1) % offers.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const offer = offers[currentOffer];

  return (
    <section id="stock" className="py-20 relative z-10">
      <div className="container mx-auto px-4">
        <div className="bg-slate-800/80 backdrop-blur-sm border border-lime-400 rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-[0_0_50px_rgba(132,204,22,0.1)] transition-all duration-500">
          <div className="absolute top-6 right-6 md:top-10 md:right-10 z-20">
            <span className="bg-lime-400 text-black px-4 py-2 rounded-lg font-bold uppercase text-sm tracking-wider shadow-lg font-[Oswald] animate-pulse">
              Limited Time
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10 items-center">
            <div className="animate-in fade-in slide-in-from-left-4 duration-500" key={offer.id}>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-[Oswald] uppercase">
                {offer.title} + <span className="text-lime-400">{offer.gift}</span>
              </h2>
              <p className="text-gray-300 mb-8 text-lg font-light">
                {offer.desc}
              </p>
              
              <div className="flex flex-col gap-4 mb-8">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-400">Модель</span>
                  <span className="text-white font-medium">{offer.specs.model}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-400">Конфигурация</span>
                  <span className="text-white font-medium text-right">{offer.specs.config}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-400">Бонус</span>
                  <span className="text-lime-400 font-bold font-[Oswald] flex items-center gap-2">
                    <Gift size={16} /> {offer.specs.bonus}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <button 
                  onClick={() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })}
                  className="bg-lime-400 text-black px-8 py-4 rounded-lg font-bold uppercase hover:bg-lime-300 transition-colors font-[Oswald] tracking-wider flex-grow sm:flex-grow-0"
                >
                  Забрать подарок
                </button>
              </div>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-700" key={`img-${offer.id}`}>
               <div className="relative w-full aspect-video bg-blue-900/30 rounded-xl border border-white/10 flex items-center justify-center overflow-hidden group">
                 <div className="absolute inset-0 bg-cover bg-center opacity-60 transition-transform duration-700 group-hover:scale-105" style={{backgroundImage: `url(${offer.image})`}}></div>
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                 
                 <div className="relative z-10 bg-black/60 backdrop-blur-sm p-4 rounded-lg border border-lime-400/30 flex flex-col items-center">
                   <Gift className="text-lime-400 mb-2" size={32} />
                   <p className="text-white font-bold text-center font-[Oswald] tracking-widest text-xl">ВАШ ПОДАРОК</p>
                 </div>
               </div>
            </div>
          </div>

          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
            {offers.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentOffer(idx)}
                className={`w-3 h-3 rounded-full transition-all ${currentOffer === idx ? 'bg-lime-400 w-8' : 'bg-white/20 hover:bg-white/40'}`}
              />
            ))}
          </div>
          
          <button onClick={() => setCurrentOffer((prev) => (prev - 1 + offers.length) % offers.length)} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/30 rounded-full text-white/50 hover:text-white hover:bg-black/50 transition-all z-20 hidden md:block">
            <ChevronLeft size={24} />
          </button>
          <button onClick={() => setCurrentOffer((prev) => (prev + 1) % offers.length)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/30 rounded-full text-white/50 hover:text-white hover:bg-black/50 transition-all z-20 hidden md:block">
            <ChevronRight size={24} />
          </button>

        </div>
      </div>
    </section>
  );
};

// --- КОМПОНЕНТ PROCESS STEP ---
const ProcessStep = ({ number, title, desc, icon: Icon }) => (
  <div className="flex flex-col items-center text-center relative z-10 group">
    <TennisBallIcon icon={Icon} size="w-16 h-16" iconSize={28} className="mb-6" />
    <div className="text-4xl font-bold text-white/5 absolute -top-4 -right-4 select-none font-[Oswald]">{number}</div>
    <h3 className="text-xl font-bold text-white mb-3 font-[Oswald] uppercase">{title}</h3>
    <p className="text-gray-400 text-sm max-w-xs">{desc}</p>
  </div>
);

// --- КОМПОНЕНТ PROCESS ---
const Process = () => {
  return (
    <section id="process" className="py-20 relative overflow-hidden z-10">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-5xl font-bold text-center text-white mb-16 font-[Oswald] uppercase">
          КАК МЫ <span className="text-lime-400">РАБОТАЕМ</span>
        </h2>
        
        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="hidden lg:block absolute top-8 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-lime-400/30 to-transparent"></div>

          <ProcessStep 
            number="01" 
            title="Проектирование" 
            desc="Расстановка кортов с учетом зон безопасности и норм ITF." 
            icon={PenTool}
          />
          <ProcessStep 
            number="02" 
            title="Производство" 
            desc="Изготовление и собственная логистика до вашего объекта." 
            icon={Truck}
          />
          <ProcessStep 
            number="03" 
            title="Монтаж" 
            desc="Установка «под ключ» (стекло, трава, свет) своими бригадами." 
            icon={Hammer}
          />
          <ProcessStep 
            number="04" 
            title="Сервис" 
            desc="Гарантийное обслуживание до 5 лет после запуска." 
            icon={Zap}
          />
        </div>
      </div>
    </section>
  );
};

// --- КОМПОНЕНТ CHAT WIDGET ---
const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Здравствуйте! Я AI-помощник Sport-O. Интересуют технические характеристики или помощь с выбором корта? 🎾' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage = { id: Date.now(), sender: 'user', text: inputText };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    const botResponseText = await generateAIResponse(inputText, PRODUCT_CONTEXT);

    const botMessage = { id: Date.now() + 1, sender: 'bot', text: botResponseText };
    setMessages(prev => [...prev, botMessage]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300">
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-lime-400 flex items-center justify-center">
                <Bot size={18} className="text-black" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Sport-O Assistant ✨</h3>
                <p className="text-xs text-lime-400">Онлайн</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="h-80 overflow-y-auto p-4 space-y-4 bg-black/20">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user' 
                    ? 'bg-lime-400 text-black rounded-tr-none' 
                    : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none flex gap-2 items-center">
                  <div className="w-2 h-2 bg-lime-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-lime-400 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-lime-400 rounded-full animate-bounce delay-200" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-white/10 bg-slate-900">
            <div className="relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Спросите о кортах..."
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-lime-400/50 transition-colors placeholder:text-gray-600"
              />
              <button 
                onClick={handleSend}
                disabled={!inputText.trim() || isLoading}
                className="absolute right-2 top-2 p-1.5 bg-lime-400 rounded-lg text-black hover:bg-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full shadow-[0_0_20px_rgba(163,230,53,0.3)] transition-all duration-300 hover:scale-105 group"
      >
        <TennisBallIcon icon={isOpen ? X : MessageCircle} size="w-14 h-14" iconSize={28} animate={false} className="group-hover:animate-bounce" />
      </button>
    </div>
  );
};

// --- КОМПОНЕНТ FOOTER ---
const Footer = ({ logoSrc }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', city: '', courts: '1', agreed: false });
  const [status, setStatus] = useState('');
  
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.agreed) {
        alert("Пожалуйста, подтвердите согласие на обработку персональных данных");
        return;
    }
    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
      setFormData({ name: '', phone: '', city: '', courts: '1', agreed: false });
    }, 1500);
  };

  const handleAiAnalysis = async () => {
    if (!formData.city) {
      alert("Пожалуйста, введите город для анализа.");
      return;
    }
    setIsAiAnalyzing(true);
    setAiAnalysis(null);

    const prompt = `
      Оцени кратко (2-3 предложения) бизнес-потенциал открытия падел-клуба в городе ${formData.city} на ${formData.courts} кортов.
      Будь позитивен. Упомяни рост популярности падела. Используй цифры или эмодзи.
    `;
    
    const analysis = await generateAIResponse(prompt);
    setAiAnalysis(analysis);
    setIsAiAnalyzing(false);
  };

  return (
    <footer id="contact" className="bg-gradient-to-b from-slate-900 to-black pt-20 pb-10 border-t border-white/5 relative">
      <div className="container mx-auto px-4">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-[Oswald] uppercase">
              ГОТОВЫ ОТКРЫТЬ <br />
              <span className="text-lime-400">СВОЙ КЛУБ?</span>
            </h2>
            <p className="text-gray-400 mb-10 text-lg">
              Получите подробную смету, 3D-макет вашего будущего клуба и консультацию эксперта.
            </p>

            <div className="space-y-6">
              <div className="flex items-center gap-4 group">
                <TennisBallIcon icon={Phone} size="w-12 h-12" iconSize={20} />
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Телефон</p>
                  <p className="text-white text-lg font-medium">+7 (999) 123-45-67</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 group">
                <TennisBallIcon icon={Mail} size="w-12 h-12" iconSize={20} />
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Email</p>
                  <p className="text-white text-lg font-medium">info@sport-o.ru</p>
                </div>
              </div>
            </div>
            
            <div className="mt-12 flex gap-4">
               <button className="px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-bold font-[Oswald] tracking-wider">TELEGRAM</button>
               <button className="px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-bold font-[Oswald] tracking-wider">WHATSAPP</button>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-2xl relative overflow-hidden">
            <h3 className="text-xl font-bold text-white mb-6 font-[Oswald] uppercase tracking-wide">Получить коммерческое предложение</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-xs uppercase mb-1">Ваше имя</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-lime-400 transition-colors"
                  placeholder="Иван Иванов"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-xs uppercase mb-1">Телефон</label>
                <input 
                  type="tel" 
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-lime-400 transition-colors"
                  placeholder="+7 (___) ___-__-__"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs uppercase mb-1">Город</label>
                  <input 
                    type="text" 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-lime-400 transition-colors"
                    placeholder="Москва"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase mb-1">Кол-во кортов</label>
                  <select 
                    value={formData.courts}
                    onChange={(e) => setFormData({...formData, courts: e.target.value})}
                    className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-lime-400 transition-colors appearance-none"
                  >
                    <option value="1">1 корт</option>
                    <option value="2-3">2-3 корта</option>
                    <option value="4+">4+ кортов</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleAiAnalysis}
                  disabled={isAiAnalyzing || !formData.city}
                  className="w-full py-2 border border-white/20 rounded-lg text-sm text-gray-300 hover:bg-white/5 hover:text-white hover:border-lime-400/50 transition-all flex items-center justify-center gap-2 group"
                >
                  {isAiAnalyzing ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} className="text-purple-400 group-hover:text-lime-400" />}
                  {isAiAnalyzing ? 'Анализирую регион...' : '✨ Оценить потенциал бизнеса с AI'}
                </button>
              </div>

              {aiAnalysis && (
                <div className="mt-2 p-3 bg-purple-900/20 border border-purple-500/30 rounded-lg text-sm text-gray-200 animate-in fade-in duration-500">
                  <p className="flex gap-2">
                    <Sparkles size={16} className="text-purple-400 min-w-[16px] mt-0.5" />
                    {aiAnalysis}
                  </p>
                </div>
              )}

              <div className="flex items-start gap-2 my-4">
                  <input 
                    type="checkbox" 
                    id="privacy-policy" 
                    checked={formData.agreed}
                    onChange={(e) => setFormData({...formData, agreed: e.target.checked})}
                    className="mt-1 w-4 h-4 rounded border-gray-600 bg-slate-800 text-lime-400 focus:ring-lime-400"
                  />
                  <label htmlFor="privacy-policy" className="text-xs text-gray-400 leading-tight">
                    Я согласен с <a href="#" className="text-lime-400 hover:underline">политикой конфиденциальности</a> и даю согласие на обработку персональных данных.
                  </label>
              </div>

              <button 
                type="submit"
                disabled={status === 'loading' || status === 'success' || !formData.agreed}
                className={`w-full py-4 mt-2 rounded-lg font-bold uppercase tracking-wide transition-all duration-300 ${
                  status === 'success' 
                    ? 'bg-green-500 text-white' 
                    : !formData.agreed 
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-lime-400 text-black hover:bg-lime-300'
                } font-[Oswald]`}
              >
                {status === 'loading' ? 'Отправка...' : status === 'success' ? 'Заявка отправлена!' : 'Получить расчет'}
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
           <img src={logoSrc} alt="Sport-O" className="h-6 opacity-50 grayscale hover:grayscale-0 transition-all" />
           <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500">
              <a href="#" className="hover:text-lime-400 transition-colors">Политика конфиденциальности</a>
              <a href="#" className="hover:text-lime-400 transition-colors">Оферта</a>
           </div>
           <div className="flex flex-col items-center md:items-end gap-1">
              <p className="text-gray-600 text-sm">© 2026 Sport-O. Все права защищены.</p>
              <a href="https://джипег.рф/" target="_blank" rel="noopener noreferrer" className="text-gray-600 text-xs hover:text-lime-400 transition-colors">
                Сайт создан: Дизайн-студия "Джипег"
              </a>
           </div>
        </div>
      </div>
    </footer>
  );
};

const App = () => {
  const heroImage = "https://static.tildacdn.com/tild6538-3062-4337-a236-393163316331/____1.jpg";
  const logoImage = "https://static.tildacdn.com/tild3930-3862-4836-a637-653964353762/Subtract.svg";

  return (
    <div className="font-sans antialiased bg-slate-900 text-white selection:bg-lime-400 selection:text-black relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;700&family=Roboto:wght@300;400;500;700&display=swap');
        
        body {
          font-family: 'Roboto', sans-serif;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #0f172a; 
        }
        ::-webkit-scrollbar-thumb {
          background: #334155; 
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #84cc16; 
        }

        /* Custom Keyframes for Beat Animation */
        @keyframes beat-fade {
          0% { opacity: 0; transform: scale(0.95) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        
        .animate-beat {
          opacity: 0;
          animation: beat-fade 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
      
      <CourtLines />
      <StadiumGrid />

      <Navbar logoSrc={logoImage} />
      <Hero />
      <Benefits />
      <Catalog />
      
      {/* 3D Configurator Added Here */}
      <PadelConfigurator />
      
      <TechSpecs />
      <SpecialOffer />
      <Process />
      <Footer logoSrc={logoImage} />
      <ChatWidget />
      <CookieConsent />
    </div>
  );
};

export default App;