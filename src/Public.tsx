import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  MapPin,
  Phone,
  Mail,
  SlidersHorizontal,
  Search,
  LayoutGrid,
  List,
  Ruler,
  Layers,
  ClipboardCheck,
  Wrench,
  ChevronRight,
  MoveUpRight,
  Box,
  ShieldCheck,
  MessageCircle,
  Download,
} from 'lucide-react';
import { api, categories, company, mapsUrl, money, whatsapp } from './lib';
import type { Product } from './lib';
import {
  Breadcrumb,
  ContactActions,
  ErrorBox,
  Loading,
  PageTitle,
  Price,
  ProductCard,
  Tick,
  WhatsAppBox,
} from './components';
import { QuoteForm, QuoteModal } from './QuoteForm';

export function PublicLayout() {
  const [menu, setMenu] = useState(false),
    [quote, setQuote] = useState(false);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="topbar">
        <div className="container">
          <span>
            <MapPin size={13} /> Odhav, Ahmedabad, Gujarat
          </span>
          <a href={`tel:+91${company.phone}`}>
            Let’s discuss your project{' '}
            <span>
              {company.phoneDisplay} <ArrowUpRight size={13} />
            </span>
          </a>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="Satyam Fabrication home">
            <img src="/images/satyam-logo.png" alt="Satyam Fabrication logo" />
            <span>
              SATYAM<strong>FABRICATION</strong>
            </span>
          </Link>
          <nav aria-label="Main navigation" className={menu ? 'open' : ''}>
            <NavLink to="/" end onClick={() => setMenu(false)}>
              Home
            </NavLink>
            <NavLink to="/panels" onClick={() => setMenu(false)}>
              Our panels
            </NavLink>
            <NavLink to="/about" onClick={() => setMenu(false)}>
              About us
            </NavLink>
            <NavLink to="/contact" onClick={() => setMenu(false)}>
              Contact
            </NavLink>
          </nav>
          <button className="button header-quote" onClick={() => setQuote(true)}>
            Get a quote <ArrowUpRight size={17} />
          </button>
          <button
            className="icon-button mobile-menu"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <span className="eyebrow light">YOUR NEXT PROJECT STARTS HERE</span>
              <h2>
                Have a requirement?
                <br />
                Let’s make it happen<span>.</span>
              </h2>
            </div>
            <Link className="button orange" to="/contact">
              Talk to our team <ArrowUpRight size={19} />
            </Link>
          </div>
          <div className="footer-grid">
            <div>
              <Link to="/" className="brand footer-brand">
                <img src="/images/satyam-logo.png" alt="" />
                <span>
                  SATYAM<strong>FABRICATION</strong>
                </span>
              </Link>
              <p>
                Electrical panel fabrication.
                <br />
                Built around your requirements.
                <br />
                Based in Ahmedabad.
              </p>
            </div>
            <div>
              <h3>Explore</h3>
              <Link to="/panels">Our panel range</Link>
              <Link to="/about">About Satyam</Link>
              <Link to="/contact">Request a quotation</Link>
              <Link to="/privacy">Privacy notice</Link>
            </div>
            <div>
              <h3>Let’s connect</h3>
              <a href={`tel:+91${company.phone}`}>{company.phoneDisplay}</a>
              <a href={`mailto:${company.email}`}>{company.email}</a>
              <a href={whatsapp()} target="_blank" rel="noreferrer">
                Chat on WhatsApp <ArrowUpRight size={13} />
              </a>
              <p>Contact person: {company.owner}</p>
            </div>
            <div>
              <h3>Find our workshop</h3>
              <p>{company.address}</p>
              <a className="footer-map" href={mapsUrl} target="_blank" rel="noreferrer">
                Open in Google Maps <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Satyam Fabrication. All rights reserved.</span>
            <span>
              Panel fabrication • Ahmedabad{' '}
              <Link to="/admin">
                Admin access <ArrowUpRight size={12} />
              </Link>
            </span>
          </div>
        </div>
      </footer>
      <WhatsAppBox />
      {quote && <QuoteModal onClose={() => setQuote(false)} />}
    </>
  );
}
function useProducts() {
  const [products, setProducts] = useState<Product[]>([]),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(true);
  function load() {
    setLoading(true);
    setError('');
    api<Product[]>('/api/products')
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);
  return { products, error, loading, load };
}
export function Home() {
  const { products, error, loading, load } = useProducts();
  const [quote, setQuote] = useState<Product | null | undefined>(undefined);
  return (
    <>
      <PageTitle title="Electrical panels & custom fabrication" />
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="status-dot" /> PRECISION IN EVERY PANEL
            </div>
            <h1>
              Built for power.
              <br />
              Made for{' '}
              <span>
                your
                <br className="desktop-break" /> purpose.
              </span>
            </h1>
            <p>
              Electrical panel fabrication that starts with your requirements. Explore our range of
              control panels, distribution panels and custom enclosures.
            </p>
            <div className="button-row">
              <Link to="/panels" className="button">
                Explore our panels <ArrowUpRight size={18} />
              </Link>
              <button className="button text" onClick={() => setQuote(null)}>
                Discuss a project <ArrowRight size={18} />
              </button>
            </div>
            <div className="hero-assurances">
              <Tick>Custom fabrication</Tick>
              <Tick>Direct owner support</Tick>
            </div>
          </div>
          <div className="hero-visual">
            <div className="technical-cross cross-one">+</div>
            <div className="technical-cross cross-two">+</div>
            <div className="hero-image-top">
              <span>THE PANEL COLLECTION</span>
              <span>SF / 01</span>
            </div>
            <img
              className="hero-panel"
              src="/images/pcc-control.jpg"
              alt="Floor-standing PCC electrical control panel with multiple compartments"
              fetchPriority="high"
            />
            <div className="hero-image-bottom">
              <div>
                <span>DESIGNED AROUND YOUR APPLICATION</span>
                <strong>Power. Control. Possibility.</strong>
              </div>
              <Link to="/panels" className="round-link" aria-label="Explore panel collection">
                <MoveUpRight size={24} />
              </Link>
            </div>
            <div className="floating-spec">
              <span className="small-icon">
                <Ruler size={21} />
              </span>
              <div>
                <strong>
                  Your drawing.
                  <br />
                  Our fabrication.
                </strong>
                <span>Let’s work out the details.</span>
              </div>
            </div>
          </div>
        </div>
        <div className="container hero-foot">
          <span>FABRICATED IN AHMEDABAD</span>
          <div className="line" />
          <span>BUILT AROUND YOUR REQUIREMENTS</span>
          <a href="#range" aria-label="Scroll to panel range">
            SCROLL TO EXPLORE <span>↓</span>
          </a>
        </div>
      </section>
      <div className="capability-strip">
        <div className="container">
          <span>
            <Box /> Custom enclosures
          </span>
          <span>
            <Layers /> Panel fabrication
          </span>
          <span>
            <Ruler /> Drawing-based requirements
          </span>
          <span>
            <Wrench /> Project-specific solutions
          </span>
        </div>
      </div>
      <section id="range" className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FIND THE RIGHT FIT</span>
            <h2>
              A panel for every purpose<span>.</span>
            </h2>
            <p>Start with a panel type. We’ll help you define the details.</p>
          </div>
          <Link to="/panels" className="text-button">
            View full collection <ArrowUpRight size={19} />
          </Link>
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={load} />
        ) : products.length ? (
          <div className="product-grid">
            {(products.some((p) => p.featured) ? products.filter((p) => p.featured) : products)
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} onQuote={setQuote} />
              ))}
          </div>
        ) : (
          <p className="empty-state">
            Our catalogue is being updated. Contact us to discuss your requirement.
          </p>
        )}
        <div className="range-note">
          <span>
            <SlidersHorizontal size={17} /> Can’t find the exact panel? Tell us what you have in
            mind.
          </span>
          <button className="text-button" onClick={() => setQuote(null)}>
            Request custom fabrication <ArrowUpRight size={17} />
          </button>
        </div>
      </section>
      <section className="about-band">
        <div className="container about-grid">
          <div className="about-art">
            <div className="art-label">
              <span>SATYAM / FABRICATION</span>
              <span>AHMEDABAD, GUJARAT</span>
            </div>
            <img
              src="/images/workshop-panel.jpg"
              loading="lazy"
              alt="A custom fabricated electrical panel shared by Satyam Fabrication"
            />
            <div className="art-caption">
              <span>
                FROM A REQUIREMENT
                <br />
                TO A FINISHED ENCLOSURE.
              </span>
              <ArrowUpRight size={31} />
            </div>
          </div>
          <div className="about-copy">
            <span className="eyebrow">A LOCAL PARTNER. A PRACTICAL APPROACH.</span>
            <h2>
              Good fabrication
              <br />
              starts with a<br />
              <em>conversation.</em>
            </h2>
            <p>
              At Satyam Fabrication, we focus on electrical panel fabrication shaped around your
              application, space and layout.
            </p>
            <p>
              Work directly with Ripu Singh to discuss your drawings, panel design and fabrication
              scope. From a compact enclosure to a multi-section cabinet, it starts with
              understanding what you need.
            </p>
            <div className="about-signature">
              <div className="owner-avatar">RS</div>
              <div>
                <strong>Ripu Singh</strong>
                <span>Owner, Satyam Fabrication</span>
              </div>
            </div>
            <Link to="/about" className="text-button">
              Meet your fabrication partner <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">SIMPLE FROM THE START</span>
            <h2>
              Your requirement. Our next step<span>.</span>
            </h2>
          </div>
          <p className="heading-aside">
            A clear conversation at every stage,
            <br />
            from your first sketch to the final scope.
          </p>
        </div>
        <div className="process-grid">
          {[
            {
              n: '01',
              icon: <MessageCircle />,
              title: 'Share your requirement',
              text: 'Tell us the panel type, application, approximate dimensions and quantity.',
            },
            {
              n: '02',
              icon: <Ruler />,
              title: 'Work through the details',
              text: 'Discuss drawings, material, finish, cut-outs and the fabrication scope.',
            },
            {
              n: '03',
              icon: <ClipboardCheck />,
              title: 'Receive your quotation',
              text: 'Review the agreed specifications, price and estimated timeline.',
            },
            {
              n: '04',
              icon: <Wrench />,
              title: 'Confirm & get started',
              text: 'Approve the scope directly with our team before fabrication begins.',
            },
          ].map((s) => (
            <article key={s.n}>
              <div className="process-top">
                <span>{s.n}</span>
                {s.icon}
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="contact-banner container">
        <div>
          <span className="eyebrow">LET’S TALK PANELS</span>
          <h2>
            A drawing, an idea,
            <br />
            or a specific requirement?
          </h2>
          <p>Send it over. We’ll take it from there.</p>
        </div>
        <div>
          <ContactActions />
          <span className="banner-person">Your contact: Ripu Singh • Odhav, Ahmedabad</span>
        </div>
      </section>
      {quote !== undefined && (
        <QuoteModal product={quote || undefined} onClose={() => setQuote(undefined)} />
      )}
    </>
  );
}
export function Catalogue() {
  const { products, loading, error, load } = useProducts();
  const [category, setCategory] = useState('All panels'),
    [search, setSearch] = useState(''),
    [view, setView] = useState('grid'),
    [sort, setSort] = useState('featured'),
    [quote, setQuote] = useState<Product | null | undefined>();
  const filtered = products
    .filter(
      (p) =>
        (category === 'All panels' || p.category === category) &&
        `${p.name} ${p.category} ${p.summary}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name)
        : sort === 'price'
          ? (a.price ?? Infinity) - (b.price ?? Infinity)
          : Number(b.featured) - Number(a.featured),
    );
  return (
    <>
      <PageTitle title="Our panel collection" />
      <section className="page-intro">
        <div className="container">
          <Breadcrumb>Our panels</Breadcrumb>
          <div className="intro-row">
            <div>
              <span className="eyebrow">BUILT AROUND YOUR APPLICATION</span>
              <h1>
                Find your next panel<span>.</span>
              </h1>
              <p>Explore the range. Choose a starting point. Make it your own.</p>
            </div>
            <span className="intro-icon">
              <Layers size={44} />
            </span>
          </div>
        </div>
      </section>
      <section className="section container catalogue-section">
        <div className="catalogue-tools">
          <div className="search-field">
            <Search size={19} />
            <input
              type="search"
              aria-label="Search panels"
              placeholder="Search panels, enclosures…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="tool-right">
            <label className="sort-label">
              Sort by{' '}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="name">Name: A–Z</option>
                <option value="price">Price: low to high</option>
              </select>
            </label>
            <div className="view-switch">
              <button
                onClick={() => setView('grid')}
                className={view === 'grid' ? 'active' : ''}
                aria-label="Grid view"
                aria-pressed={view === 'grid'}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setView('list')}
                className={view === 'list' ? 'active' : ''}
                aria-label="Simple list view"
                aria-pressed={view === 'list'}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>
        <div className="category-tabs" role="group" aria-label="Filter by category">
          {['All panels', ...categories].map((c) => (
            <button
              className={category === c ? 'active' : ''}
              onClick={() => setCategory(c)}
              key={c}
            >
              {c}
              <span>{products.filter((p) => c === 'All panels' || p.category === c).length}</span>
            </button>
          ))}
        </div>
        <div className="results-meta" aria-live="polite">
          <span>
            {filtered.length} {filtered.length === 1 ? 'panel' : 'panels'}
            {category !== 'All panels' ? ` in ${category.toLowerCase()}` : ' in our collection'}
          </span>
          <span>
            Custom requirements welcome <ArrowUpRight size={14} />
          </span>
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={load} />
        ) : filtered.length ? (
          <div className={`product-grid catalogue-grid ${view === 'list' ? 'list-view' : ''}`}>
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} onQuote={setQuote} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={35} />
            <h2>No panels found</h2>
            <p>Try a different search or share your requirement with us.</p>
            <button
              className="button secondary"
              onClick={() => {
                setCategory('All panels');
                setSearch('');
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        <div className="catalogue-custom">
          <div>
            <span className="eyebrow light">SOMETHING MORE SPECIFIC?</span>
            <h2>Your project doesn’t have to fit a catalogue.</h2>
            <p>Share a drawing or describe the enclosure you need.</p>
          </div>
          <button className="button orange" onClick={() => setQuote(null)}>
            Request a custom quote <ArrowUpRight size={18} />
          </button>
        </div>
        <p className="reference-note">
          Photos illustrate panel formats. Final construction, electrical scope, dimensions, ratings
          and delivery are agreed in your quotation.
        </p>
      </section>
      {quote !== undefined && (
        <QuoteModal product={quote || undefined} onClose={() => setQuote(undefined)} />
      )}
    </>
  );
}
export function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState<Product | null>(null),
    [error, setError] = useState(''),
    [quote, setQuote] = useState(false);
  useEffect(() => {
    setProduct(null);
    setError('');
    api<Product>(`/api/products/${slug}`)
      .then(setProduct)
      .catch((e) => setError(e.message));
  }, [slug]);
  if (error)
    return (
      <section className="section container">
        <ErrorBox message={error} />
        <Link to="/panels" className="button secondary">
          Back to panels
        </Link>
      </section>
    );
  if (!product) return <Loading />;
  return (
    <section className="container section detail-section">
      <PageTitle title={product.name} />
      <Breadcrumb>
        <Link to="/panels">Our panels</Link>
        <ChevronRight size={13} />
        {product.name}
      </Breadcrumb>
      <div className="detail-grid">
        <div className="detail-image">
          <span className="image-corner">SATYAM / PANEL COLLECTION</span>
          <img src={product.image} alt={product.name} />
          <span className="image-foot">REFERENCE FORMAT • FINAL SCOPE AS QUOTED</span>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="detail-summary">{product.summary}</p>
          <Price product={product} />
          <p>{product.description}</p>
          <div className="detail-specs">
            <h2>Project details</h2>
            {product.specifications.map((s, i) => (
              <div key={i}>
                <span>{s.label}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>
          <button className="button full" onClick={() => setQuote(true)}>
            Request a quotation <ArrowUpRight size={18} />
          </button>
          <a
            href={whatsapp(
              `Hello Satyam Fabrication, I am interested in the ${product.name}. Can we discuss my requirement?`,
            )}
            className="button secondary full"
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} /> Ask about this panel on WhatsApp
          </a>
          <p className="form-note">
            Price, materials, electrical ratings and lead time require confirmation. No payment is
            collected on this website.
          </p>
        </div>
      </div>
      <div className="detail-bottom">
        <ShieldCheck size={27} />
        <div>
          <h3>Let’s get the scope right.</h3>
          <p>
            Share your drawing, intended application, dimensions, mounting needs and quantity. We’ll
            confirm the fabrication and electrical assembly scope before you order.
          </p>
        </div>
        <a className="text-button" href={`tel:+91${company.phone}`}>
          Talk to Ripu Singh <ArrowUpRight size={18} />
        </a>
      </div>
      {quote && <QuoteModal product={product} onClose={() => setQuote(false)} />}
    </section>
  );
}
export function About() {
  return (
    <>
      <PageTitle title="About us" />
      <section className="page-intro">
        <div className="container">
          <Breadcrumb>About us</Breadcrumb>
          <span className="eyebrow">MEET YOUR FABRICATION PARTNER</span>
          <h1>
            Practical thinking.
            <br />
            <span>Purposeful fabrication.</span>
          </h1>
          <p>Electrical panel fabrication in Odhav, Ahmedabad.</p>
        </div>
      </section>
      <section className="section container about-page-grid">
        <div className="about-page-logo">
          <img src="/images/satyam-logo.png" alt="Satyam Fabrication" />
        </div>
        <div>
          <span className="eyebrow">SATYAM FABRICATION</span>
          <h2>
            A direct conversation.
            <br />A clearly defined panel.
          </h2>
          <p>
            Owned by Ripu Singh, Satyam Fabrication works with customers on electrical panel
            fabrication and enclosure requirements from our address in Odhav, Ahmedabad.
          </p>
          <p>
            Our catalogue is a starting point for a discussion. Tell us about your application or
            bring a drawing, and we can work through the dimensions, layout, material and finishing
            requirements with you.
          </p>
          <p>
            Every project starts by agreeing what is included. Electrical assembly, component
            supply, installation, testing and delivery are confirmed as part of your individual
            quotation.
          </p>
          <ContactActions />
        </div>
      </section>
      <section className="section container approach-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HOW WE WORK</span>
            <h2>Clear details. Better decisions.</h2>
          </div>
        </div>
        <div className="process-grid three">
          <article>
            <Ruler />
            <h3>Requirements first</h3>
            <p>Define the application, dimensions and cut-outs before fabrication starts.</p>
          </article>
          <article>
            <ClipboardCheck />
            <h3>Scope in writing</h3>
            <p>
              Confirm material, finish, inclusions, pricing and the estimated timeline in your
              quote.
            </p>
          </article>
          <article>
            <Phone />
            <h3>Direct communication</h3>
            <p>Speak with Ripu Singh about your project and any changes you need.</p>
          </article>
        </div>
      </section>
    </>
  );
}
export function Contact() {
  return (
    <>
      <PageTitle title="Contact & request a quote" />
      <section className="page-intro">
        <div className="container">
          <Breadcrumb>Contact</Breadcrumb>
          <span className="eyebrow">A GOOD PANEL STARTS HERE</span>
          <h1>
            Tell us what
            <br />
            you’re <span>working on.</span>
          </h1>
          <p>A specific panel or a custom requirement. Let’s discuss it.</p>
        </div>
      </section>
      <section className="section container contact-grid">
        <div className="contact-info">
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>
            Talk to the person
            <br />
            behind the work.
          </h2>
          <div className="contact-person">
            <div className="owner-avatar">RS</div>
            <div>
              <h3>Ripu Singh</h3>
              <span>Owner, Satyam Fabrication</span>
            </div>
          </div>
          <a className="contact-item" href={`tel:+91${company.phone}`}>
            <Phone />
            <div>
              <small>CALL US</small>
              <strong>{company.phoneDisplay}</strong>
            </div>
            <ArrowUpRight size={18} />
          </a>
          <a className="contact-item" href={`mailto:${company.email}`}>
            <Mail />
            <div>
              <small>EMAIL US</small>
              <strong>{company.email}</strong>
            </div>
            <ArrowUpRight size={18} />
          </a>
          <a className="contact-item" href={mapsUrl} target="_blank" rel="noreferrer">
            <MapPin />
            <div>
              <small>OUR WORKSHOP</small>
              <strong>{company.address}</strong>
            </div>
            <ArrowUpRight size={18} />
          </a>
          <a className="button secondary" href={whatsapp()} target="_blank" rel="noreferrer">
            <MessageCircle size={18} /> Send drawings on WhatsApp <ArrowUpRight size={17} />
          </a>
          <div className="contact-tip">
            <Ruler size={23} />
            <p>
              A drawing or reference image helps. Send it on WhatsApp and mention your enquiry
              reference if you have one.
            </p>
          </div>
        </div>
        <div className="contact-form-card">
          <h2>Request a quotation</h2>
          <QuoteForm inline />
        </div>
      </section>
    </>
  );
}
export function Privacy() {
  return (
    <section className="section container prose">
      <PageTitle title="Privacy notice" />
      <Breadcrumb>Privacy notice</Breadcrumb>
      <span className="eyebrow">YOUR INFORMATION</span>
      <h1>Privacy notice</h1>
      <p>
        When you submit an enquiry, Satyam Fabrication receives your name, phone number, optional
        email and company, and the requirement you enter. We use these details to respond to your
        request and discuss a quotation.
      </p>
      <h2>Storage and access</h2>
      <p>
        Enquiries are stored on the server hosting this website and are available to authorised
        administrators. Please avoid including sensitive personal information or confidential
        drawings in the enquiry form. Contact us directly to agree how to share project files.
      </p>
      <h2>Cookies and third-party links</h2>
      <p>
        The public catalogue does not use advertising or analytics cookies. The admin area uses an
        essential sign-in cookie. WhatsApp and Google Maps links open services operated by their
        respective providers, whose privacy policies apply when you use them.
      </p>
      <h2>Your choices</h2>
      <p>
        To ask about your enquiry, request a correction or request deletion of your contact details,
        email <a href={`mailto:${company.email}`}>{company.email}</a> or call{' '}
        <a href={`tel:+91${company.phone}`}>{company.phoneDisplay}</a>. Please mention your enquiry
        reference when available.
      </p>
      <h2>Business contact</h2>
      <p>
        {company.name}, contact: {company.owner}.<br />
        {company.address}
      </p>
    </section>
  );
}
export function NotFound() {
  return (
    <section className="section container empty-state">
      <PageTitle title="Page not found" />
      <span className="eyebrow">404 / PAGE NOT FOUND</span>
      <h1>
        Let’s get you
        <br />
        back on track.
      </h1>
      <p>This page isn’t available. Explore the panel collection or contact our team.</p>
      <Link to="/panels" className="button">
        Explore panels <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
