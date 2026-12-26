import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  PackageCheck,
  Truck,
  ShieldCheck,
  Search,
  ShoppingBag,
  Sparkles,
  Gift,
  Flame,
  HeartHandshake,
  Check,
  Plus,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Copy,
  Send,
} from 'lucide-react';
import {
  SHOP_CONFIG,
  HERO_SLIDES,
  SHOWCASE_GALLERY,
  METALS,
  BEST_OFFERS,
  PRODUCTS,
  MARRIAGE_PACKAGES,
  GIFTING_IDEAS,
  waLink,
} from './data/catalog';
import SmartImage from './components/SmartImage';
import CartDrawer from './components/CartDrawer';
import PolicyModal from './components/PolicyModal';
import StockManagerModal from './components/StockManagerModal';
import {
  cleanPhoneDigits,
  validateAddress,
  validateEmailOptional,
  validateName,
  validatePhone10,
} from './utils/validation';
import './styles.css';

const FILTER_TABS = ['All', 'Steel', 'Aluminium', 'Brass', 'Copper', 'Marriage', 'Pooja', 'Gifting'];
const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [priceMode, setPriceMode] = useState('retail'); // 'retail' | 'bulk'
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('sbb_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [stockOverrides, setStockOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem('sbb_stock_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [policyTab, setPolicyTab] = useState('');
  const [stockModalOpen, setStockModalOpen] = useState(false);

  // Interactive Hero Slider & Scroll-Minimize state
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [sliderExpanded, setSliderExpanded] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [hoveredPreviewImg, setHoveredPreviewImg] = useState(null);
  const [scrollY, setScrollY] = useState(0);
  const [miniClosed, setMiniClosed] = useState(false);

  // Direct Email Query Form & Copy state
  const [copiedKey, setCopiedKey] = useState('');
  const [queryForm, setQueryForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    subject: '',
    message: '',
  });
  const [queryState, setQueryState] = useState({ status: 'idle', note: '' }); // 'idle' | 'sending' | 'sent' | 'fallback'
  const [queryError, setQueryError] = useState('');

  const activeSlide = HERO_SLIDES[slideIdx];
  const isMinimized = scrollY > 260;

  useEffect(() => {
    if (sliderPaused) return undefined;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4200);
    return () => clearInterval(id);
  }, [sliderPaused]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrollY(y);
      if (y <= 140) setMiniClosed(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sbb_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage error
    }
  }, [cart]);

  useEffect(() => {
    fetch('/api/stock')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.mode === 'kv' && data.overrides) {
          setStockOverrides(data.overrides);
        }
      })
      .catch(() => {});
  }, []);

  const saveStockOverrides = async (nextOverrides, pin) => {
    setStockOverrides(nextOverrides);
    try {
      localStorage.setItem('sbb_stock_overrides', JSON.stringify(nextOverrides));
    } catch {
      // ignore
    }
    try {
      const r = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, overrides: nextOverrides }),
      });
      const data = await r.json();
      if (data?.mode === 'kv' && data.saved) return 'kv';
    } catch {
      // local mode
    }
    return 'local';
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const ov = stockOverrides[p.id] || {};
      const isEnabled = ov.enabled ?? p.enabled;
      if (!isEnabled) return false;
      const tabMatch = activeTab === 'All' || p.category === activeTab;
      const queryMatch = !q || `${p.name} ${p.category} ${p.spec} ${p.tag}`.toLowerCase().includes(q);
      return tabMatch && queryMatch;
    });
  }, [activeTab, query, stockOverrides]);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [activeTab]);

  const closeMenu = () => setMenuOpen(false);

  const addToCart = (item, preferredTier = priceMode) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      const retail = item.retailPrice ?? item.price;
      return [
        ...prev,
        {
          id: item.id,
          name: item.name || item.title,
          category: item.category || item.metal || 'Package',
          retailPrice: retail,
          bulkPrice: item.bulkPrice ?? Math.round(retail * 0.85),
          bulkMin: item.bulkMin || 'Bulk pack',
          weightKg: item.weightKg || 1.2,
          tier: preferredTier === 'bulk' && item.bulkPrice ? 'bulk' : 'retail',
          qty: 1,
        },
      ];
    });
    setJustAddedId(item.id);
    setTimeout(() => setJustAddedId((curr) => (curr === item.id ? null : curr)), 1200);
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, qty } : item)));
  };

  const toggleTier = (id, tier) => {
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, tier } : item)));
  };

  const jumpToSamples = (tab) => {
    setActiveTab(tab);
    document.getElementById('samples')?.scrollIntoView({ behavior: 'smooth' });
  };

  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  const handleCopyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? '' : curr)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const buildMailtoHref = () => {
    const sub = encodeURIComponent(queryForm.subject || 'Utensil Enquiry — Siya Bartan Bhandar');
    const body = encodeURIComponent(
      `Name: ${queryForm.name}\nPhone: ${queryForm.phone}\nEmail: ${queryForm.email || 'N/A'}\nAddress: ${queryForm.address}\n\nQuery:\n${queryForm.message}`
    );
    return `mailto:${SHOP_CONFIG.email}?subject=${sub}&body=${body}`;
  };

  const handleQuerySubmit = async (e) => {
    e.preventDefault();
    const err =
      validateName(queryForm.name) ||
      validatePhone10(queryForm.phone, 'Phone number') ||
      validateAddress(queryForm.address) ||
      validateEmailOptional(queryForm.email) ||
      (queryForm.message.trim().length < 5 ? 'Please enter your query message (at least 5 characters).' : '');

    if (err) {
      setQueryError(err);
      return;
    }
    setQueryError('');

    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!accessKey) {
      setQueryState({ status: 'fallback', note: 'Use the Email App or WhatsApp button below to send directly.' });
      return;
    }
    const emailVal = queryForm.email.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    setQueryState({ status: 'sending', note: '' });
    try {
      const payload = {
        access_key: accessKey,
        from_name: SHOP_CONFIG.name,
        name: queryForm.name.trim(),
        phone: queryForm.phone.trim(),
        address: queryForm.address.trim(),
        subject: queryForm.subject.trim() || `New Website Query from ${queryForm.name.trim()}`,
        message: `Phone: ${queryForm.phone.trim()}\nAddress: ${queryForm.address.trim()}\nEmail: ${emailVal || 'N/A'}\n\n${queryForm.message.trim()}`,
        ...(isEmail ? { email: emailVal } : {}),
      };
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQueryState({
          status: 'sent',
          note: `Your query has been emailed to ${SHOP_CONFIG.email}. Our team will get back to you shortly.`,
        });
      } else {
        setQueryState({
          status: 'fallback',
          note: data.message || 'Use the instant Email App or WhatsApp button below to send directly.',
        });
      }
    } catch {
      setQueryState({ status: 'fallback', note: 'Direct network delivery unavailable here — open in Email App or send via WhatsApp below.' });
    }
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const shrinkRatio = Math.min(1, scrollY / 260);
  const heroScale = 1 - shrinkRatio * 0.14;

  return (
    <>
      <div className="offer-marquee" aria-label="Festive and Wholesale Offers">
        <div className="marquee-track">
          <span>✦ BEST OFFERS LIVE: Up to 22% Off Marriage Utensil Sets</span>
          <span>✦ Steel · Aluminium · Brass · Copper — Retail &amp; Bulk Mandi Rates</span>
          <span>✦ Call/WhatsApp: 9755766739 · 9893137067</span>
          <span>✦ Enquiry: {SHOP_CONFIG.email}</span>
          <span>✦ BEST OFFERS LIVE: Up to 22% Off Marriage Utensil Sets</span>
          <span>✦ Steel · Aluminium · Brass · Copper — Retail &amp; Bulk Mandi Rates</span>
        </div>
      </div>

      <header className={`header ${scrollY > 24 ? 'header--scrolled' : ''}`} style={{ '--nav-accent': activeSlide.colorHex }}>
        <a className="brand" href="#home" onClick={closeMenu}>
          <span className="brand-mark">
            S<span>✦</span>
          </span>
          <span className="brand-name">
            SIYA BARTAN BHANDAR
            <small>{SHOP_CONFIG.tagline}</small>
          </span>
        </a>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#offers" onClick={closeMenu}>Best Offers</a>
          <a href="#metals" onClick={closeMenu}>4 Metals</a>
          <a href="#samples" onClick={closeMenu}>Samples</a>
          <a href="#marriage-pooja" onClick={closeMenu}>Marriage &amp; Pooja</a>
          <a href="#gifting" onClick={closeMenu}>Gifting</a>
          <a href="#contact" onClick={closeMenu}>Query &amp; Contact</a>
        </nav>

        <div className="header-actions">
          <button type="button" className="bag-btn" onClick={() => setCartOpen(true)} aria-label="Open order bag">
            <ShoppingBag size={15} />
            <span>Bag</span>
            {totalBagCount > 0 && <em className="bag-count">{totalBagCount}</em>}
          </button>
          <a className="header-cta" href="#contact">
            Send Query <ArrowUpRight size={15} />
          </a>
        </div>
      </header>

      <main>
        {/* HERO WITH INTERACTIVE COLOUR THEME & AUTO-ZOOM UTENSIL SLIDER */}
        <section
          className="hero"
          id="home"
          style={{
            '--slide-accent': activeSlide.colorHex,
            '--slide-glow': activeSlide.glow,
          }}
        >
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-glow-right" aria-hidden="true" />

          <div className="hero-copy anim-hero">
            <div className="eyebrow">
              <span></span> RETAIL &amp; BULK · ORDER ONLINE
            </div>
            <h1>
              Crafted in <em style={{ color: activeSlide.colorHex }}>four metals,</em>
              <br />
              made for every home.
            </h1>
            <p>
              Shop <b>Steel, Aluminium, Brass &amp; Copper</b> utensils online for your kitchen, wedding trousseau, pooja room, or wholesale business. Enjoy live festive combos and direct mandi rates.
            </p>

            {/* Interactive colour & metal theme selector */}
            <div className="color-theme-bar" aria-label="Interactive metal colour showcase">
              <small>Live Metal Theme:</small>
              <div className="color-swatches">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`swatch-dot ${idx === slideIdx ? 'active' : ''}`}
                    style={{ background: s.colorHex }}
                    onClick={() => setSlideIdx(idx)}
                    title={`${s.metal}: ${s.title}`}
                    aria-label={`Select ${s.metal} slide`}
                  />
                ))}
              </div>
              <span className="active-metal-label" style={{ color: activeSlide.colorHex }}>
                {activeSlide.metal}
              </span>
            </div>

            <div className="metal-pills">
              {METALS.map((m) => (
                <button key={m.id} type="button" className="metal-pill" onClick={() => jumpToSamples(m.id)}>
                  <i style={{ background: m.accent }} />
                  {m.id}
                </button>
              ))}
              <button type="button" className="metal-pill accent-pill" onClick={() => jumpToSamples('Marriage')}>
                Marriage &amp; Pooja
              </button>
            </div>

            <div className="hero-actions">
              <a
                className="btn btn-dark shimmer-btn"
                style={{ background: activeSlide.accentBg }}
                href="#offers"
              >
                <Sparkles size={16} /> Explore Best Offers <ArrowRight size={16} />
              </a>
              <a className="text-link" href="#samples">
                Order Utensils Online <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="hero-note">
              <span className="note-icon">✳</span>
              <span>
                <b>Retail &amp; Wholesale Under One Roof</b>
                <small>Manoj: 9893137067 · Shubham: 9755766739</small>
              </span>
            </div>
          </div>

          {/* AUTO-ZOOMING INTERACTIVE SLIDER (expands all images on hover, minimizes on mouse leave or scroll) */}
          <div
            className={`hero-slider-wrap anim-hero-delay ${isMinimized ? 'is-scrolled-past' : ''} ${sliderExpanded ? 'is-hover-expanded' : ''}`}
            style={{ transform: `scale(${sliderExpanded ? 1.03 : heroScale})`, opacity: Math.max(0.25, 1 - shrinkRatio * 0.7) }}
            onMouseEnter={() => {
              setSliderPaused(true);
              setSliderExpanded(true);
            }}
            onMouseLeave={() => {
              setSliderPaused(false);
              setSliderExpanded(false);
            }}
          >
            <div className="hero-slider">
              <div key={activeSlide.id} className="slide-frame">
                <SmartImage
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  category={activeSlide.metal}
                  className="slide-zoom-img"
                />
                <div className="slide-overlay" style={{ background: `linear-gradient(to top, rgba(16,32,26,0.9) 5%, rgba(16,32,26,0.18) 55%, transparent)` }} />
              </div>

              <span className="slide-badge" style={{ background: activeSlide.colorHex }}>
                {activeSlide.tag}
              </span>

              <div className="slider-nav-btns">
                <button type="button" onClick={prevSlide} aria-label="Previous utensil">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={nextSlide} aria-label="Next utensil">
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="slide-caption">
                <div>
                  <small>{activeSlide.metal} Collection</small>
                  <h3>{activeSlide.title}</h3>
                  <div className="slide-prices">
                    <strong>{formatINR(activeSlide.price)}</strong>
                    <span>Bulk: {formatINR(activeSlide.bulkPrice)} ({activeSlide.bulkMin})</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="slide-order-btn"
                  style={{ background: activeSlide.colorHex }}
                  onClick={() => addToCart(activeSlide, priceMode)}
                >
                  {justAddedId === activeSlide.id ? <Check size={15} /> : <Plus size={15} />}
                  {justAddedId === activeSlide.id ? 'Added' : 'Order'}
                </button>
              </div>
            </div>

            {/* EXPANDABLE ALL-IMAGES GALLERY DRAWER ON MOUSE HOVER (minimizes on mouse leave) */}
            <div className={`hover-expand-gallery ${sliderExpanded ? 'open' : ''}`} aria-hidden={!sliderExpanded}>
              <div className="expand-gallery-head">
                <span>All Traditional Indian Utensils ({SHOWCASE_GALLERY.length})</span>
                <small>Hover any photo to preview · Move mouse out to minimize</small>
              </div>
              <div className="expand-gallery-grid">
                {SHOWCASE_GALLERY.map((g, gIdx) => (
                  <button
                    key={g.label}
                    type="button"
                    className={`expand-thumb-card ${HERO_SLIDES[slideIdx]?.image === g.image ? 'active' : ''}`}
                    onMouseEnter={() => {
                      const matchIdx = HERO_SLIDES.findIndex((s) => s.image === g.image);
                      if (matchIdx >= 0) setSlideIdx(matchIdx);
                    }}
                    onClick={() => jumpToSamples(g.metal)}
                    style={{ '--stagger': `${gIdx * 45}ms` }}
                  >
                    <SmartImage src={g.image} alt={g.label} category={g.metal} />
                    <span>{g.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="slider-thumbs">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`slider-thumb ${idx === slideIdx ? 'active' : ''}`}
                  style={idx === slideIdx ? { borderColor: s.colorHex } : undefined}
                  onClick={() => setSlideIdx(idx)}
                >
                  <span>{s.metal}</span>
                </button>
              ))}
            </div>

            <div className="image-stamp float-slow" style={{ borderColor: activeSlide.colorHex }}>
              <span>UP TO</span>
              <b>22% OFF</b>
              <small>SHADI &amp; GIFT SETS</small>
            </div>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="trust-strip reveal">
          <div>
            <PackageCheck />
            <span>
              <b>4 Pure Metals</b>
              <small>Steel, Aluminium, Brass &amp; Copper</small>
            </span>
          </div>
          <div>
            <Truck />
            <span>
              <b>Retail &amp; Bulk Online</b>
              <small>Tiered wholesale prices for events &amp; stores</small>
            </span>
          </div>
          <div>
            <Flame />
            <span>
              <b>Marriage &amp; Pooja Ready</b>
              <small>21, 51 &amp; 101-piece Shadi &amp; temple sets</small>
            </span>
          </div>
          <div>
            <ShieldCheck />
            <span>
              <b>Curated Gifting</b>
              <small>Velvet boxes &amp; custom bulk hampers</small>
            </span>
          </div>
        </section>

        {/* BEST OFFERS CREATIVE SECTION */}
        <section className="section offers-section reveal" id="offers">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <span></span> SEASONAL &amp; BULK SAVINGS
              </div>
              <h2>
                Today&apos;s <em>best offers</em> for home &amp; bulk.
              </h2>
            </div>
            <p>Handpicked festive combos, wedding packages, and wholesale bundles. Add directly to your online order bag.</p>
          </div>

          <div className="offers-grid">
            {BEST_OFFERS.map((offer, i) => {
              const isAdded = justAddedId === offer.id;
              return (
                <article className="offer-card" style={{ '--delay': `${i * 90}ms` }} key={offer.id}>
                  <div className="offer-shine" aria-hidden="true" />
                  <div className="offer-top">
                    <span className="offer-tag">{offer.tag}</span>
                    <span className="offer-metal">{offer.metal}</span>
                  </div>
                  <h3>{offer.title}</h3>
                  <p>{offer.subtitle}</p>
                  <div className="offer-bonus">
                    <Sparkles size={14} /> {offer.offerHighlight}
                  </div>
                  <div className="offer-pricing">
                    <div>
                      <small>Retail Offer</small>
                      <strong>{formatINR(offer.retailPrice)}</strong>
                      <s>{formatINR(offer.mrp)}</s>
                    </div>
                    <div className="bulk-quote">
                      <small>Bulk ({offer.bulkMin})</small>
                      <strong>{formatINR(offer.bulkPrice)}</strong>
                    </div>
                  </div>
                  <div className="offer-actions">
                    <button
                      type="button"
                      className={`btn ${isAdded ? 'btn-added' : 'btn-dark'}`}
                      onClick={() => addToCart(offer, priceMode)}
                    >
                      {isAdded ? <Check size={16} /> : <Plus size={16} />}
                      {isAdded ? 'Added to Bag' : 'Add Offer to Order'}
                    </button>
                    <a
                      className="round-arrow"
                      href={waLink(`Hello, I want to claim the offer: ${offer.title}`)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Enquire about ${offer.title}`}
                    >
                      <ArrowUpRight size={17} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4 CORE METALS */}
        <section className="section metals-section reveal" id="metals">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <span></span> WHAT WE DEAL IN
              </div>
              <h2>
                Four timeless <em>metals,</em> one shop.
              </h2>
            </div>
            <p>Click any metal to explore live sample utensils with both Retail and Bulk pricing.</p>
          </div>

          <div className="metals-grid">
            {METALS.map((m, i) => (
              <button type="button" className="metal-card" key={m.id} onClick={() => jumpToSamples(m.id)}>
                <div className="metal-swatch" style={{ background: m.gradient }}>
                  <span className="metal-index">0{i + 1}</span>
                  <span className="metal-badge">{m.badge}</span>
                </div>
                <div className="metal-body">
                  <div className="metal-title-row">
                    <h3>{m.name}</h3>
                    <span>{m.hindi}</span>
                  </div>
                  <p>{m.detail}</p>
                  <span className="metal-link">
                    View {m.id} samples <ArrowRight size={14} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* SAMPLES OF UTENSILS + ONLINE ORDERING */}
        <section className="section picks reveal" id="samples">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <span></span> UTENSIL SAMPLES · ORDER ONLINE
              </div>
              <h2>
                Explore samples, <em>order in minutes.</em>
              </h2>
            </div>

            <div className="catalog-controls">
              <div className="mode-toggle" role="group" aria-label="Pricing mode">
                <button
                  type="button"
                  className={priceMode === 'retail' ? 'active' : ''}
                  onClick={() => setPriceMode('retail')}
                >
                  Retail Price
                </button>
                <button
                  type="button"
                  className={priceMode === 'bulk' ? 'active' : ''}
                  onClick={() => setPriceMode('bulk')}
                >
                  Bulk / Wholesale
                </button>
              </div>
              <div className="searchbox">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search steel, brass, pooja..."
                  aria-label="Search utensils"
                />
              </div>
            </div>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Utensil categories">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={activeTab === tab ? 'filter-tab active' : 'filter-tab'}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {filteredProducts.map((p) => {
              const ov = stockOverrides[p.id] || {};
              const inStock = ov.inStock ?? p.inStock;
              const vIdx = selectedVariants[p.id] || 0;
              const activeVariant = p.variants?.[vIdx];
              const activeRetail = activeVariant?.retailPrice ?? p.retailPrice;
              const activeBulk = activeVariant?.bulkPrice ?? p.bulkPrice;
              const activeWeight = activeVariant?.weightKg ?? p.weightKg ?? 1.2;
              const displayPrice = priceMode === 'bulk' ? activeBulk : activeRetail;
              const orderItem = activeVariant
                ? {
                    ...p,
                    id: `${p.id}-${activeVariant.label}`,
                    name: `${p.name} (${activeVariant.label})`,
                    retailPrice: activeRetail,
                    bulkPrice: activeBulk,
                    weightKg: activeWeight,
                  }
                : p;
              const isAdded = justAddedId === orderItem.id;
              const isCardHovered = hoveredCardId === p.id;
              const shownImage = isCardHovered && hoveredPreviewImg ? hoveredPreviewImg : p.image;
              return (
                <article
                  className={`product-card ${isCardHovered ? 'is-expanded-card' : ''} ${!inStock ? 'is-oos' : ''}`}
                  key={p.id}
                  onMouseEnter={() => {
                    setHoveredCardId(p.id);
                    setHoveredPreviewImg(p.image);
                  }}
                  onMouseLeave={() => {
                    setHoveredCardId(null);
                    setHoveredPreviewImg(null);
                  }}
                >
                  <div className="product-image">
                    <SmartImage src={shownImage} alt={p.name} category={p.category} />
                    <span className="prod-tag">{inStock ? p.tag : 'OUT OF STOCK'}</span>
                    <span className={`prod-cat ${!inStock ? 'oos-badge' : ''}`}>
                      {inStock ? `${p.category} · ${activeWeight}kg` : 'Out of Stock'}
                    </span>
                    <div className={`card-gallery-drawer ${isCardHovered ? 'open' : ''}`}>
                      {SHOWCASE_GALLERY.map((g) => (
                        <button
                          key={g.label}
                          type="button"
                          className={`mini-gallery-pill ${shownImage === g.image ? 'active' : ''}`}
                          onMouseEnter={() => setHoveredPreviewImg(g.image)}
                          title={g.label}
                        >
                          <img src={g.image} alt={g.label} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="product-body">
                    <h3>{p.name}</h3>
                    <p className="prod-spec">{p.spec}</p>
                    {p.variants && (
                      <div className="variant-pills" role="group" aria-label={`Size options for ${p.name}`}>
                        {p.variants.map((v, idx) => (
                          <button
                            key={v.label}
                            type="button"
                            className={`variant-pill ${idx === vIdx ? 'active' : ''}`}
                            onClick={() => setSelectedVariants((prev) => ({ ...prev, [p.id]: idx }))}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="prod-price-row">
                      <div>
                        <strong>{formatINR(displayPrice)}</strong>
                        <small>
                          {priceMode === 'bulk' ? `Bulk (${p.bulkMin})` : `Bulk: ${formatINR(activeBulk)} (${p.bulkMin})`}
                        </small>
                      </div>
                      <div className="prod-btns">
                        <button
                          type="button"
                          disabled={!inStock}
                          className={`add-pill ${isAdded ? 'added' : ''}`}
                          onClick={() => addToCart(orderItem, priceMode)}
                        >
                          {isAdded ? <Check size={14} /> : <ShoppingBag size={14} />}
                          {!inStock ? 'Unavailable' : isAdded ? 'Added' : 'Order'}
                        </button>
                        <a
                          className="round-arrow"
                          href={waLink(`Hello, I am interested in ${orderItem.name} (${priceMode} rate). Please share availability.`)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`WhatsApp enquiry for ${orderItem.name}`}
                        >
                          <ArrowUpRight size={16} />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredProducts.length === 0 && (
            <p className="empty">No matching utensil sample found. Try clearing your search or selecting &ldquo;All&rdquo;.</p>
          )}
          <p className="catalog-note">
            Indicative online rates shown. Final weights, gauges &amp; custom bulk slabs confirmed on WhatsApp or call before dispatch.
          </p>
        </section>

        {/* MARRIAGE UTENSILS & POOJA SECTION */}
        <section className="marriage-section reveal" id="marriage-pooja">
          <div className="marriage-head">
            <div className="eyebrow">
              <span></span> SHADI, KANYADAN &amp; TEMPLE ESSENTIALS
            </div>
            <h2>
              Marriage utensil sets &amp; <em>sacred pooja items.</em>
            </h2>
            <p>
              Complete bride-side trousseau bartan packages in heavy-gauge steel, brass, and copper — packed in gift boxes, plus pure brass &amp; copper pooja samagri.
            </p>
          </div>

          <div className="marriage-grid">
            {MARRIAGE_PACKAGES.map((pkg) => {
              const isAdded = justAddedId === pkg.id;
              return (
                <article className={`marriage-card ${pkg.featured ? 'featured' : ''}`} key={pkg.id}>
                  {pkg.featured && <span className="featured-ribbon">MOST POPULAR SHADI SET</span>}
                  <h3>{pkg.name}</h3>
                  <p className="pkg-ideal">{pkg.idealFor}</p>
                  <div className="pkg-price">
                    <strong>{formatINR(pkg.price)}</strong>
                    <s>{formatINR(pkg.mrp)}</s>
                  </div>
                  <ul className="pkg-list">
                    {pkg.items.map((item) => (
                      <li key={item}>
                        <Check size={14} /> {item}
                      </li>
                    ))}
                  </ul>
                  <div className="pkg-actions">
                    <button
                      type="button"
                      className={`btn ${isAdded ? 'btn-added' : pkg.featured ? 'btn-light' : 'btn-dark'}`}
                      onClick={() => addToCart({ ...pkg, category: 'Marriage', bulkMin: '2+ Sets' }, 'retail')}
                    >
                      {isAdded ? 'Added to Bag ✓' : 'Order Marriage Set'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="pooja-banner">
            <div>
              <div className="eyebrow">
                <span></span> PURE BRASS &amp; COPPER POOJA COLLECTION
              </div>
              <h3>Aarti Thali, Akhand Diya, Kalash, Ghanti &amp; Panchpatra</h3>
              <p>
                Available in individual pieces and boxed festival kits for daily worship, Navratri, Diwali, and temple donations.
              </p>
            </div>
            <div className="pooja-actions">
              <button type="button" className="btn btn-dark" onClick={() => jumpToSamples('Pooja')}>
                Browse Pooja Samples <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => addToCart(BEST_OFFERS[2], 'retail')}
              >
                + Add 9-Pc Pooja Kit ({formatINR(BEST_OFFERS[2].retailPrice)})
              </button>
            </div>
          </div>
        </section>

        {/* GIFTING IDEAS */}
        <section className="section gifting-section reveal" id="gifting">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <span></span> THOUGHTFUL GIFTING IDEAS
              </div>
              <h2>
                Gifts that last <em>generations.</em>
              </h2>
            </div>
            <p>
              From 25 to 500+ wedding return gifts to Griha Pravesh blessings and corporate Diwali hampers — custom packed for every budget.
            </p>
          </div>

          <div className="gifting-grid">
            {GIFTING_IDEAS.map((g) => {
              const linkedItem =
                PRODUCTS.find((p) => p.id === g.sampleId) || BEST_OFFERS.find((o) => o.id === g.sampleId);
              return (
                <article className="gift-card" key={g.id}>
                  <div className="gift-icon">
                    <Gift size={20} />
                  </div>
                  <span className="gift-budget">{g.priceRange}</span>
                  <h3>{g.occasion}</h3>
                  <p>{g.idea}</p>
                  <small className="gift-bulk-note">
                    <HeartHandshake size={14} /> {g.minBulk}
                  </small>
                  <div className="gift-footer">
                    {linkedItem && (
                      <button
                        type="button"
                        className="text-link btn-as-link"
                        onClick={() => addToCart(linkedItem, 'retail')}
                      >
                        + Add Sample Hamper
                      </button>
                    )}
                    <a
                      className="text-link"
                      href={waLink(`Hello, I need gifting ideas for: ${g.occasion} (${g.priceRange}).`)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Get Quote <ArrowUpRight size={15} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* BULK WHOLESALE CTA */}
        <section className="bulk reveal" id="bulk">
          <div className="bulk-pattern">✳</div>
          <div className="eyebrow light">FOR RESELLERS, CATERERS, EVENTS &amp; INSTITUTIONS</div>
          <h2>
            Buying in <em>bulk</em> or for a wedding?
          </h2>
          <p>
            Supplying hotels, halwais, utensil retailers, temples, and wedding families across Steel, Aluminium, Brass &amp; Copper. Toggle Bulk mode above or share your list on WhatsApp.
          </p>
          <div className="bulk-cta-row">
            <a
              className="btn btn-light"
              href={waLink('Hello Siya Bartan Bhandar, I need wholesale/bulk pricing. Please share your rate list.')}
              target="_blank"
              rel="noreferrer"
            >
              Get Wholesale Rate List <ArrowUpRight size={17} />
            </a>
            <button type="button" className="btn btn-outline-light" onClick={() => setCartOpen(true)}>
              Review Online Order Bag ({totalBagCount})
            </button>
          </div>
          <small className="bulk-foot">Direct mandi rates · Custom marriage &amp; corporate packing · GST billing available</small>
        </section>

        {/* CONTACT DETAILS & DIRECT EMAIL QUERY FORM */}
        <section className="contact-hub section reveal" id="contact">
          <div className="contact-hub-head">
            <div className="eyebrow">
              <span></span> GET IN TOUCH · RETAIL, BULK &amp; GIFTING
            </div>
            <h2>
              Ask a question or <em>send a direct query.</em>
            </h2>
          </div>

          <div className="contact-hub-grid">
            {/* LEFT PANEL: Contact Details (inspired by reference card) */}
            <div className="dark-card contact-info-card">
              <h3>Contact Details</h3>

              <div className="info-tile">
                <div className="info-tile-left">
                  <span className="tile-icon">
                    <Mail size={17} />
                  </span>
                  <div>
                    <small>EMAIL ADDRESS</small>
                    <a href={`mailto:${SHOP_CONFIG.email}`}>{SHOP_CONFIG.email}</a>
                  </div>
                </div>
                <button
                  type="button"
                  className="copy-tile-btn"
                  onClick={() => handleCopyText('email', SHOP_CONFIG.email)}
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {copiedKey === 'email' ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              {SHOP_CONFIG.contacts.map((person) => (
                <div className="info-tile" key={person.phone}>
                  <div className="info-tile-left">
                    <span className="tile-icon">
                      <Phone size={17} />
                    </span>
                    <div>
                      <small>{person.name.toUpperCase()}</small>
                      <a href={`tel:${person.tel}`}>+91 {person.phone}</a>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="copy-tile-btn"
                    onClick={() => handleCopyText(person.phone, person.phone)}
                    aria-label={`Copy ${person.name} phone`}
                    title="Copy number"
                  >
                    {copiedKey === person.phone ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
              ))}

              <div className="info-tile">
                <div className="info-tile-left">
                  <span className="tile-icon">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <small>STORE &amp; SPECIALTY</small>
                    <span>{SHOP_CONFIG.name} · Steel, Aluminium, Brass &amp; Copper</span>
                  </div>
                </div>
              </div>

              <div className="connect-platforms">
                <small>CONNECT DIRECTLY</small>
                <div className="platform-pills">
                  <a
                    href={waLink('Hello Siya Bartan Bhandar, I have a query about your utensils.')}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={15} /> WhatsApp <ArrowUpRight size={13} />
                  </a>
                  <a href={`mailto:${SHOP_CONFIG.email}`}>
                    <Mail size={15} /> Gmail <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Send a Direct Message / Query Form */}
            <div className="dark-card query-form-card">
              <h3>Send a Direct Query</h3>

              {queryState.status === 'sent' || queryState.status === 'fallback' ? (
                <div className="query-feedback">
                  <div className="query-feedback-icon">
                    <Check size={24} />
                  </div>
                  <h4>
                    {queryState.status === 'sent' ? 'Query Submitted!' : 'Ready to Send Your Query'}
                  </h4>
                  <p>{queryState.note}</p>
                  <div className="query-feedback-actions">
                    <a className="gradient-submit-btn" href={buildMailtoHref()}>
                      <Mail size={16} /> Open in Email App
                    </a>
                    <a
                      className="platform-pill-btn"
                      href={waLink(
                        `*New Query — ${SHOP_CONFIG.name}*\nName: ${queryForm.name}\nContact: ${queryForm.email}\nSubject: ${queryForm.subject}\nMessage: ${queryForm.message}`
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle size={16} /> Also Send on WhatsApp
                    </a>
                    <button
                      type="button"
                      className="reset-query-btn"
                      onClick={() => {
                        setQueryForm({ name: '', phone: '', email: '', address: '', subject: '', message: '' });
                        setQueryState({ status: 'idle', note: '' });
                      }}
                    >
                      Send Another Query
                    </button>
                  </div>
                </div>
              ) : (
                <form className="direct-query-form" onSubmit={handleQuerySubmit}>
                  <div className="form-row-2">
                    <label>
                      <span>Your Name *</span>
                      <input
                        type="text"
                        required
                        minLength={2}
                        placeholder="Manoj / Customer Name"
                        value={queryForm.name}
                        onChange={(e) => {
                          setQueryError('');
                          setQueryForm({ ...queryForm, name: e.target.value });
                        }}
                      />
                    </label>
                    <label>
                      <span>10-Digit Phone Number *</span>
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        title="Enter a 10-digit mobile number"
                        placeholder="98XXXXXXXX"
                        value={queryForm.phone}
                        onChange={(e) => {
                          setQueryError('');
                          setQueryForm({ ...queryForm, phone: cleanPhoneDigits(e.target.value) });
                        }}
                      />
                    </label>
                  </div>

                  <div className="form-row-2">
                    <label>
                      <span>Full Address / City *</span>
                      <input
                        type="text"
                        required
                        minLength={8}
                        placeholder="Gwalior / Morena, MP"
                        value={queryForm.address}
                        onChange={(e) => {
                          setQueryError('');
                          setQueryForm({ ...queryForm, address: e.target.value });
                        }}
                      />
                    </label>
                    <label>
                      <span>Email (Optional)</span>
                      <input
                        type="email"
                        placeholder="name@example.com"
                        value={queryForm.email}
                        onChange={(e) => {
                          setQueryError('');
                          setQueryForm({ ...queryForm, email: e.target.value });
                        }}
                      />
                    </label>
                  </div>

                  <label>
                    <span>Subject</span>
                    <input
                      type="text"
                      placeholder="Bulk Rate / 51-Pc Marriage Set / Pooja & Gifting Enquiry"
                      value={queryForm.subject}
                      onChange={(e) => setQueryForm({ ...queryForm, subject: e.target.value })}
                    />
                  </label>

                  <label>
                    <span>Message *</span>
                    <textarea
                      rows={5}
                      required
                      minLength={5}
                      placeholder="Tell us what utensils (Steel, Aluminium, Brass, Copper), quantity (retail or bulk), or gifting set you need..."
                      value={queryForm.message}
                      onChange={(e) => {
                        setQueryError('');
                        setQueryForm({ ...queryForm, message: e.target.value });
                      }}
                    />
                  </label>

                  {queryError && <p className="form-error-msg">{queryError}</p>}

                  <button type="submit" className="gradient-submit-btn" disabled={queryState.status === 'sending'}>
                    <Send size={16} />
                    {queryState.status === 'sending' ? 'Sending Query...' : 'Send Query to Email'}
                  </button>
                  <small className="query-note">
                    Delivered to <b>{SHOP_CONFIG.email}</b> · Or call Shubham at 9755766739
                  </small>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">
            S<span>✦</span>
          </span>
          <span className="brand-name">
            SIYA BARTAN BHANDAR
            <small>{SHOP_CONFIG.tagline}</small>
          </span>
        </a>
        <p>Steel, Aluminium, Brass &amp; Copper essentials for everyday kitchens, sacred poojas &amp; grand celebrations.</p>
        <div className="footer-policy-links">
          <button type="button" onClick={() => setPolicyTab('returnRefund')}>Return &amp; Refund Policy</button>
          <button type="button" onClick={() => setPolicyTab('shipping')}>Shipping &amp; DTDC Charges</button>
          <button type="button" onClick={() => setPolicyTab('privacy')}>Privacy Policy</button>
          <button type="button" onClick={() => setPolicyTab('terms')}>Terms &amp; Conditions</button>
          <a href={SHOP_CONFIG.mapsUrl} target="_blank" rel="noreferrer">Store Directions (Morena)</a>
          <button type="button" className="owner-stock-link" onClick={() => setStockModalOpen(true)}>
            Owner Stock Panel
          </button>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Siya Bartan Bhandar. All Copyrights Reserved.</span>
          <span>
            Enquiry: <a href={`mailto:${SHOP_CONFIG.email}`}>{SHOP_CONFIG.email}</a> · Shop Contact:{' '}
            <a href="tel:+919755766739">9755766739</a>
          </span>
        </div>
        <div className="trademark-note">
          Designed &amp; Registered by <b>{SHOP_CONFIG.designedBy}</b> · All Copyrights Reserved · Contact:{' '}
          <a href="tel:+919179064410">9179064410</a>
        </div>
      </footer>

      {/* MINIMIZED FLOATING UTENSIL SLIDER WHEN SCROLLED DOWN */}
      {isMinimized && !miniClosed && (
        <aside className="mini-slider-dock" aria-label="Minimized utensil preview">
          <div className="mini-thumb-wrap">
            <SmartImage
              src={activeSlide.image}
              alt={activeSlide.title}
              category={activeSlide.metal}
              className="mini-zoom-img"
            />
          </div>
          <div className="mini-info">
            <small style={{ color: activeSlide.colorHex }}>{activeSlide.metal} · {formatINR(activeSlide.price)}</small>
            <strong>{activeSlide.title}</strong>
          </div>
          <div className="mini-controls">
            <button type="button" onClick={nextSlide} aria-label="Next utensil slide" title="Next">
              <ChevronRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Restore slider at top"
              title="Expand at Home"
            >
              <Maximize2 size={13} />
            </button>
            <button type="button" onClick={() => setMiniClosed(true)} aria-label="Minimize close" title="Close">
              <X size={13} />
            </button>
          </div>
        </aside>
      )}

      {totalBagCount > 0 && (
        <button type="button" className="floating-bag" onClick={() => setCartOpen(true)} aria-label="Open Order Bag">
          <ShoppingBag size={18} />
          <span>{totalBagCount} in Order Bag</span>
        </button>
      )}

      <a
        className="whatsapp-float"
        href={waLink('Hello Siya Bartan Bhandar, I would like to enquire.')}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp enquiry"
      >
        <MessageCircle />
      </a>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onToggleTier={toggleTier}
        onRemove={(id) => setCart((prev) => prev.filter((item) => item.id !== id))}
        onClear={() => setCart([])}
        onOpenPolicy={(key) => setPolicyTab(key)}
      />

      <PolicyModal
        activeKey={policyTab}
        onSelectTab={(key) => setPolicyTab(key)}
        onClose={() => setPolicyTab('')}
      />

      <StockManagerModal
        open={stockModalOpen}
        onClose={() => setStockModalOpen(false)}
        overrides={stockOverrides}
        onSaveOverrides={saveStockOverrides}
      />
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
