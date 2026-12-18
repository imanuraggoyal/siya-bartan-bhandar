import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Phone,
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
} from 'lucide-react';
import {
  SHOP_CONFIG,
  METALS,
  BEST_OFFERS,
  PRODUCTS,
  MARRIAGE_PACKAGES,
  GIFTING_IDEAS,
  waLink,
} from './data/catalog';
import SmartImage from './components/SmartImage';
import CartDrawer from './components/CartDrawer';
import './styles.css';

const FILTER_TABS = ['All', 'Steel', 'Aluminium', 'Brass', 'Copper', 'Marriage', 'Pooja', 'Gifting'];
const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [priceMode, setPriceMode] = useState('retail'); // 'retail' | 'bulk'
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const tabMatch = activeTab === 'All' || p.category === activeTab;
      const queryMatch = !q || `${p.name} ${p.category} ${p.spec} ${p.tag}`.toLowerCase().includes(q);
      return tabMatch && queryMatch;
    });
  }, [activeTab, query]);

  // Lightweight scroll-reveal observer for smooth home & section animations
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
      return [
        ...prev,
        {
          id: item.id,
          name: item.name || item.title,
          category: item.category || item.metal || 'Package',
          retailPrice: item.retailPrice ?? item.price,
          bulkPrice: item.bulkPrice ?? Math.round((item.price || item.retailPrice) * 0.85),
          bulkMin: item.bulkMin || 'Bulk pack',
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

  const totalBagCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      <div className="offer-marquee" aria-label="Festive and Wholesale Offers">
        <div className="marquee-track">
          <span>✦ BEST OFFERS LIVE: Up to 22% Off Marriage Utensil Sets</span>
          <span>✦ Steel · Aluminium · Brass · Copper — Retail & Bulk Mandi Rates</span>
          <span>✦ Flat ₹400 Off Copper Gift Boxes</span>
          <span>✦ Pooja Thalis & Return Gifts Ready to Order Online</span>
          <span>✦ BEST OFFERS LIVE: Up to 22% Off Marriage Utensil Sets</span>
          <span>✦ Steel · Aluminium · Brass · Copper — Retail & Bulk Mandi Rates</span>
        </div>
      </div>

      <header className="header">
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
          <a href="#samples" onClick={closeMenu}>Utensil Samples</a>
          <a href="#marriage-pooja" onClick={closeMenu}>Marriage & Pooja</a>
          <a href="#gifting" onClick={closeMenu}>Gifting</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
        </nav>

        <div className="header-actions">
          <button type="button" className="bag-btn" onClick={() => setCartOpen(true)} aria-label="Open order bag">
            <ShoppingBag size={16} />
            <span>Order Bag</span>
            {totalBagCount > 0 && <em className="bag-count">{totalBagCount}</em>}
          </button>
          <a
            className="header-cta"
            href={waLink('Hello Siya Bartan Bhandar, I would like to enquire about retail or bulk utensils.')}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp <ArrowUpRight size={15} />
          </a>
        </div>
      </header>

      <main>
        {/* HERO WITH ANIMATED SPOTLIGHT */}
        <section className="hero" id="home">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-copy anim-hero">
            <div className="eyebrow">
              <span></span> RETAIL & BULK · ORDER ONLINE
            </div>
            <h1>
              Crafted in <em>four metals,</em>
              <br />
              made for every home.
            </h1>
            <p>
              Shop <b>Steel, Aluminium, Brass & Copper</b> utensils online for your kitchen, wedding trousseau, pooja room, or wholesale business. Enjoy live festive combos and direct mandi rates.
            </p>

            <div className="metal-pills">
              {METALS.map((m) => (
                <button key={m.id} type="button" className="metal-pill" onClick={() => jumpToSamples(m.id)}>
                  <i style={{ background: m.accent }} />
                  {m.id}
                </button>
              ))}
              <button type="button" className="metal-pill accent-pill" onClick={() => jumpToSamples('Marriage')}>
                Marriage & Pooja
              </button>
            </div>

            <div className="hero-actions">
              <a className="btn btn-dark shimmer-btn" href="#offers">
                <Sparkles size={16} /> Explore Best Offers <ArrowRight size={16} />
              </a>
              <a className="text-link" href="#samples">
                Order Utensils Online <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="hero-note">
              <span className="note-icon">✳</span>
              <span>
                <b>Retail & Wholesale Under One Roof</b>
                <small>Single pieces, Shadi sets & bulk transport orders</small>
              </span>
            </div>
          </div>

          <div className="hero-visual anim-hero-delay">
            <SmartImage
              src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1500&q=90"
              alt="Siya Bartan Bhandar Steel, Brass, Copper and Aluminium Kitchenware"
              category="Brass"
            />
            <div className="image-stamp float-slow">
              <span>UP TO</span>
              <b>22% OFF</b>
              <small>SHADI & GIFT SETS</small>
            </div>
            <div className="floating-card float-gentle">
              <span>✦</span>
              <div>
                <b>Online Order + WhatsApp Confirm</b>
                <small>Retail doorstep & Bulk mandi dispatch</small>
              </div>
            </div>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="trust-strip reveal">
          <div>
            <PackageCheck />
            <span>
              <b>4 Pure Metals</b>
              <small>Steel, Aluminium, Brass & Copper</small>
            </span>
          </div>
          <div>
            <Truck />
            <span>
              <b>Retail & Bulk Online</b>
              <small>Tiered wholesale prices for events & stores</small>
            </span>
          </div>
          <div>
            <Flame />
            <span>
              <b>Marriage & Pooja Ready</b>
              <small>21, 51 & 101-piece Shadi & temple sets</small>
            </span>
          </div>
          <div>
            <ShieldCheck />
            <span>
              <b>Curated Gifting</b>
              <small>Velvet boxes & custom bulk hampers</small>
            </span>
          </div>
        </section>

        {/* BEST OFFERS CREATIVE SECTION */}
        <section className="section offers-section reveal" id="offers">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <span></span> SEASONAL & BULK SAVINGS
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
              const displayPrice = priceMode === 'bulk' ? p.bulkPrice : p.retailPrice;
              const isAdded = justAddedId === p.id;
              return (
                <article className="product-card" key={p.id}>
                  <div className="product-image">
                    <SmartImage src={p.image} alt={p.name} category={p.category} />
                    <span className="prod-tag">{p.tag}</span>
                    <span className="prod-cat">{p.category}</span>
                  </div>
                  <div className="product-body">
                    <h3>{p.name}</h3>
                    <p className="prod-spec">{p.spec}</p>
                    <div className="prod-price-row">
                      <div>
                        <strong>{formatINR(displayPrice)}</strong>
                        <small>
                          {priceMode === 'bulk' ? `Bulk (${p.bulkMin})` : `Bulk: ${formatINR(p.bulkPrice)} (${p.bulkMin})`}
                        </small>
                      </div>
                      <div className="prod-btns">
                        <button
                          type="button"
                          className={`add-pill ${isAdded ? 'added' : ''}`}
                          onClick={() => addToCart(p, priceMode)}
                        >
                          {isAdded ? <Check size={14} /> : <ShoppingBag size={14} />}
                          {isAdded ? 'Added' : 'Order'}
                        </button>
                        <a
                          className="round-arrow"
                          href={waLink(`Hello, I am interested in ${p.name} (${priceMode} rate). Please share availability.`)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`WhatsApp enquiry for ${p.name}`}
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

        {/* CONTACT */}
        <section className="contact section reveal" id="contact">
          <div className="contact-copy">
            <div className="eyebrow">
              <span></span> WE&apos;D LOVE TO HEAR FROM YOU
            </div>
            <h2>
              Visit our store or
              <br />
              <em>order online today.</em>
            </h2>
            <p>
              Questions about gauge, weight, wedding package customization, or wholesale transport? Reach out to our team directly.
            </p>
            <a
              className="btn btn-dark"
              href={waLink('Hello Siya Bartan Bhandar, I would like to enquire.')}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} /> Chat on WhatsApp
            </a>
          </div>
          <div className="contact-details">
            <div className="contact-row">
              <span className="contact-icon">
                <Phone />
              </span>
              <div>
                <small>CONTACT PERSONS</small>
                {SHOP_CONFIG.contacts.map((person) => (
                  <b key={person}>{person}</b>
                ))}
                <p>Add shop phone number in src/data/catalog.js for one-tap WhatsApp &amp; calls.</p>
              </div>
            </div>
            <div className="contact-row">
              <span className="contact-icon">
                <MapPin />
              </span>
              <div>
                <small>VISIT OUR STORE</small>
                <b>{SHOP_CONFIG.name}</b>
                <p>{SHOP_CONFIG.address}</p>
              </div>
            </div>
            <div className="contact-row">
              <span className="contact-icon">
                <PackageCheck />
              </span>
              <div>
                <small>DEALS IN</small>
                <b>Steel · Aluminium · Brass · Copper</b>
                <p>Retail, Bulk Wholesale, Marriage Sets, Pooja Items &amp; Gift Hampers</p>
              </div>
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
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Siya Bartan Bhandar. All rights reserved.</span>
          <span>Retail · Bulk Wholesale · Marriage &amp; Gifting · Online Orders</span>
        </div>
        <div className="trademark-note">Trademark note: ML (as provided; please confirm exact registration wording).</div>
      </footer>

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
      />
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
