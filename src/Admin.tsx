import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Plus,
  Search,
  LogOut,
  Layers,
  Inbox,
  Eye,
  Pencil,
  Trash2,
  Upload,
  X,
  Download,
  Phone,
  Mail,
  CheckCircle2,
  ArrowLeft,
  LayoutDashboard,
  Image as ImageIcon,
} from 'lucide-react';
import { api, categories, money } from './lib';
import type { Product, Session, Enquiry } from './lib';
import { ErrorBox, Loading, Modal, PageTitle } from './components';

const initialProduct: Product = {
  id: '',
  slug: '',
  name: '',
  category: categories[0],
  summary: '',
  description: '',
  image: '/images/pcc-control.jpg',
  price: null,
  featured: false,
  published: false,
  specifications: [],
};
const gallery = [
  'pcc-control.jpg',
  'motor-control.jpg',
  'ventilated-enclosure.jpg',
  'compact-control.jpg',
  'apfc-panel.jpg',
  'distribution-panel.jpg',
  'automation-panel.jpg',
  'pcc-panel.jpg',
  'workshop-panel.jpg',
  'main-switchboard.jpg',
];
function ProductEditor({
  product,
  session,
  onClose,
  onSave,
}: {
  product: Product;
  session: Session;
  onClose: () => void;
  onSave: () => Promise<void>;
}) {
  const [form, setForm] = useState<Product>({
      ...product,
      specifications: product.specifications.map((s) => ({ ...s })),
    }),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [error, setError] = useState('');
  const update = (key: keyof Product, value: unknown) => setForm((p) => ({ ...p, [key]: value }));
  async function upload(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be no larger than 5 MB.');
      return;
    }
    setUploading(true);
    setError('');
    const data = new FormData();
    data.append('image', file);
    try {
      const result = await api<{ image: string }>('/api/admin/uploads', {
        method: 'POST',
        body: data,
        headers: { 'X-CSRF-Token': session.csrf },
      });
      update('image', result.image);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(product.id ? `/api/admin/products/${product.id}` : '/api/admin/products', {
        method: product.id ? 'PUT' : 'POST',
        body: JSON.stringify(form),
        headers: { 'X-CSRF-Token': session.csrf },
      });
      await onSave();
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={product.id ? 'Edit panel' : 'Add a new panel'} onClose={onClose} wide>
      <form onSubmit={save} className="product-editor">
        <div className="editor-columns">
          <div className="editor-fields">
            <label>
              Panel name *
              <input
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="e.g. Custom Distribution Panel"
              />
            </label>
            <label>
              Category *
              <select value={form.category} onChange={(e) => update('category', e.target.value)}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Short summary *
              <textarea
                required
                rows={2}
                minLength={10}
                maxLength={240}
                value={form.summary}
                onChange={(e) => update('summary', e.target.value)}
                placeholder="A short description for the catalogue card"
              />
            </label>
            <label>
              Full description *
              <textarea
                required
                rows={5}
                minLength={10}
                maxLength={5000}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Applications, fabrication scope and any important details"
              />
            </label>
            <label>
              Price per unit (₹)
              <input
                type="number"
                min={0}
                max={1000000000}
                step="0.01"
                value={form.price ?? ''}
                onChange={(e) =>
                  update('price', e.target.value === '' ? null : Number(e.target.value))
                }
              />
              <small>Leave empty to display “Price on request”.</small>
            </label>
          </div>
          <div>
            <span className="field-label">Panel image *</span>
            <div className="editor-image">
              <img src={form.image} alt="Selected panel preview" />
            </div>
            <label className={`button secondary upload-button ${uploading ? 'disabled' : ''}`}>
              <Upload size={17} />
              {uploading ? 'Uploading…' : 'Upload a new photo'}
              <input
                aria-label="Upload panel image"
                disabled={uploading}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  void upload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
            <small className="muted">JPG, PNG or WebP · up to 5 MB / 25 megapixels</small>
            <p className="field-label gallery-label">Or choose a supplied image</p>
            <div className="image-gallery">
              {gallery.map((image) => (
                <button
                  type="button"
                  aria-label={`Choose ${image.replace(/-/g, ' ').replace('.jpg', '')}`}
                  key={image}
                  className={form.image === `/images/${image}` ? 'selected' : ''}
                  onClick={() => update('image', `/images/${image}`)}
                >
                  <img src={`/images/${image}`} alt="" />
                </button>
              ))}
            </div>
            <div className="publish-options">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => update('published', e.target.checked)}
                />
                <span>
                  <strong>Publish to website</strong>
                  <small>Visible to all visitors when saved.</small>
                </span>
              </label>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => update('featured', e.target.checked)}
                />
                <span>
                  <strong>Feature on homepage</strong>
                  <small>The first four published featured panels appear.</small>
                </span>
              </label>
            </div>
          </div>
        </div>
        <div className="spec-editor">
          <div className="section-heading small">
            <h3>Specifications</h3>
            <button
              disabled={form.specifications.length >= 15}
              type="button"
              className="text-button"
              onClick={() =>
                update('specifications', [...form.specifications, { label: '', value: '' }])
              }
            >
              <Plus size={16} /> Add specification
            </button>
          </div>
          {form.specifications.map((s, i) => (
            <div className="spec-row" key={i}>
              <input
                required
                aria-label={`Specification ${i + 1} label`}
                maxLength={60}
                placeholder="e.g. Material"
                value={s.label}
                onChange={(e) =>
                  update(
                    'specifications',
                    form.specifications.map((item, n) =>
                      n === i ? { ...item, label: e.target.value } : item,
                    ),
                  )
                }
              />
              <input
                required
                aria-label={`Specification ${i + 1} value`}
                maxLength={200}
                placeholder="e.g. As per approved drawing"
                value={s.value}
                onChange={(e) =>
                  update(
                    'specifications',
                    form.specifications.map((item, n) =>
                      n === i ? { ...item, value: e.target.value } : item,
                    ),
                  )
                }
              />
              <button
                className="icon-button"
                type="button"
                aria-label={`Remove specification ${i + 1}`}
                onClick={() =>
                  update(
                    'specifications',
                    form.specifications.filter((_, n) => n !== i),
                  )
                }
              >
                <X size={17} />
              </button>
            </div>
          ))}
        </div>
        {error && <ErrorBox message={error} />}
        <div className="editor-footer">
          <p>Confirm photo permissions and product details before publishing.</p>
          <div className="button-row">
            <button type="button" disabled={busy} className="button secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={busy || uploading} className="button">
              {busy ? 'Saving…' : 'Save panel'} <CheckCircle2 size={17} />
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null),
    [checking, setChecking] = useState(true),
    [error, setError] = useState(''),
    [loginBusy, setLoginBusy] = useState(false);
  const [email, setEmail] = useState(''),
    [password, setPassword] = useState('');
  const [tab, setTab] = useState('overview'),
    [products, setProducts] = useState<Product[]>([]),
    [enquiries, setEnquiries] = useState<Enquiry[]>([]),
    [loading, setLoading] = useState(false),
    [search, setSearch] = useState(''),
    [status, setStatus] = useState('all'),
    [editor, setEditor] = useState<Product | null>(null),
    [notice, setNotice] = useState(''),
    [mutation, setMutation] = useState(false);
  useEffect(() => {
    api<Session>('/api/auth/me')
      .then(setSession)
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);
  async function refresh() {
    setError('');
    setLoading(true);
    try {
      const [p, e] = await Promise.all([
        api<Product[]>('/api/admin/products'),
        api<Enquiry[]>('/api/admin/enquiries'),
      ]);
      setProducts(p);
      setEnquiries(e);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (session) void refresh();
  }, [session]);
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginBusy(true);
    setError('');
    try {
      setSession(
        await api<Session>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }),
      );
      setPassword('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoginBusy(false);
    }
  }
  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST', headers: { 'X-CSRF-Token': session!.csrf } });
    } catch {
    } finally {
      setSession(null);
      setProducts([]);
      setEnquiries([]);
      setError('');
      setEditor(null);
      setNotice('');
    }
  }
  function navigate(next: string) {
    setTab(next);
    setSearch('');
    setStatus('all');
    setNotice('');
  }
  async function mutate(url: string, method: string, body?: unknown) {
    setMutation(true);
    setError('');
    try {
      await api(url, {
        method,
        headers: { 'X-CSRF-Token': session!.csrf },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      await refresh();
      setNotice('Changes saved.');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setMutation(false);
    }
  }
  function exportCsv() {
    const rows = [
      [
        'Reference',
        'Received',
        'Status',
        'Name',
        'Phone',
        'Email',
        'Company',
        'Panel',
        'Quantity',
        'Requirement',
      ],
      ...enquiries.map((e) => [
        e.id,
        e.created_at,
        e.status,
        e.name,
        e.phone,
        e.email,
        e.company,
        e.productName,
        e.quantity,
        e.message,
      ]),
    ];
    const csv =
      '\uFEFF' +
      rows
        .map((r) =>
          r
            .map((v) => {
              const s = String(v ?? '');
              return `"${(/^[=+\-@\t\r\n]/.test(s.trimStart()) ? "'" : '') + s.replace(/"/g, '""')}"`;
            })
            .join(','),
        )
        .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `satyam-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (checking) return <Loading />;
  if (!session)
    return (
      <div className="admin-login">
        <PageTitle title="Admin sign in" />
        <div className="login-story">
          <Link to="/" className="brand">
            <img src="/images/satyam-logo.png" alt="" />
            <span>
              SATYAM<strong>FABRICATION</strong>
            </span>
          </Link>
          <div>
            <span className="eyebrow light">THE WORK BEHIND THE WEBSITE</span>
            <h1>
              Your panels.
              <br />
              Your catalogue.
              <br />
              <em>Your workspace.</em>
            </h1>
            <p>Keep the collection current and every customer requirement in view.</p>
          </div>
          <Link to="/" className="text-button">
            <ArrowLeft size={17} /> Back to public website
          </Link>
        </div>
        <div className="login-panel">
          <form onSubmit={login}>
            <span className="eyebrow">SATYAM / ADMIN</span>
            <h2>Welcome back.</h2>
            <p>Sign in to manage panels and customer enquiries.</p>
            <label>
              Admin email
              <input
                required
                autoComplete="username"
                type="email"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                required
                autoComplete="current-password"
                type="password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && <ErrorBox message={error} />}
            <button disabled={loginBusy} className="button full">
              {loginBusy ? 'Signing in…' : 'Sign in securely'}
              <ArrowUpRight size={18} />
            </button>
            <p className="form-note">
              Admin access is for authorised staff. Contact the website administrator if you need
              account access.
            </p>
            <Link className="text-button mobile-back" to="/">
              Back to public website <ArrowUpRight size={16} />
            </Link>
          </form>
        </div>
      </div>
    );
  const visibleProducts = products.filter(
    (p) =>
      `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase()) &&
      (status === 'all' || (status === 'published' ? p.published : !p.published)),
  );
  const visibleEnquiries = enquiries.filter(
    (e) =>
      `${e.name} ${e.id} ${e.phone} ${e.productName} ${e.company}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (status === 'all' || e.status === status),
  );
  return (
    <div className="admin-shell">
      <PageTitle title="Admin workspace" />
      <aside className="admin-sidebar">
        <Link to="/" className="brand">
          <img src="/images/satyam-logo.png" alt="" />
          <span>
            SATYAM<strong>FABRICATION</strong>
          </span>
        </Link>
        <span className="sidebar-label">WORKSPACE</span>
        <nav aria-label="Admin navigation">
          {[
            { id: 'overview', icon: <LayoutDashboard size={19} />, label: 'Overview' },
            { id: 'panels', icon: <Layers size={19} />, label: 'Panel catalogue' },
            { id: 'enquiries', icon: <Inbox size={19} />, label: 'Enquiries' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => navigate(t.id)}
              className={tab === t.id ? 'active' : ''}
            >
              {t.icon}
              {t.label}
              {t.id === 'enquiries' && (
                <span>{enquiries.filter((e) => e.status === 'new').length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/" target="_blank">
            View public website <ArrowUpRight size={17} />
          </Link>
          <span className="admin-email">{session.email}</span>
          <button onClick={logout}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>
            Satyam Fabrication <ChevronSlash /> Admin workspace
          </span>
          <Link to="/" target="_blank">
            View website <ArrowUpRight size={15} />
          </Link>
        </header>
        <div className="admin-content">
          <div className="admin-heading">
            <div>
              <span className="eyebrow">YOUR BUSINESS, IN VIEW</span>
              <h1>
                {tab === 'overview'
                  ? 'Workspace overview'
                  : tab === 'panels'
                    ? 'Panel catalogue'
                    : 'Customer enquiries'}
                <span>.</span>
              </h1>
              <p>
                {tab === 'overview'
                  ? 'Manage what visitors see and follow up on new requirements.'
                  : tab === 'panels'
                    ? 'Add new panels, update details and choose what goes live.'
                    : 'Review requirements and keep track of your follow-ups.'}
              </p>
            </div>
            {tab !== 'enquiries' ? (
              <button className="button" onClick={() => setEditor({ ...initialProduct })}>
                <Plus size={18} /> Add panel
              </button>
            ) : (
              <button className="button secondary" onClick={exportCsv} disabled={!enquiries.length}>
                <Download size={17} /> Export CSV
              </button>
            )}
          </div>
          {error && <ErrorBox message={error} onRetry={refresh} />}
          {notice && (
            <div className="notice" role="status">
              <CheckCircle2 size={17} />
              {notice}
              <button
                className="icon-button"
                aria-label="Dismiss notification"
                onClick={() => setNotice('')}
              >
                <X size={15} />
              </button>
            </div>
          )}
          {tab === 'overview' && (
            <>
              <div className="stats-grid">
                <button onClick={() => navigate('panels')}>
                  <span>
                    Total panels <Layers size={20} />
                  </span>
                  <strong>{products.length}</strong>
                  <small>
                    {products.filter((p) => p.published).length} published ·{' '}
                    {products.filter((p) => !p.published).length} draft
                  </small>
                </button>
                <button onClick={() => navigate('enquiries')}>
                  <span>
                    New enquiries <Inbox size={20} />
                  </span>
                  <strong>{enquiries.filter((e) => e.status === 'new').length}</strong>
                  <small>Ready for your first response</small>
                </button>
                <button onClick={() => navigate('enquiries')}>
                  <span>
                    Total enquiries <MessageIcon />
                  </span>
                  <strong>{enquiries.length}</strong>
                  <small>All customer requirements</small>
                </button>
              </div>
              <div className="dashboard-grid">
                <section className="admin-card">
                  <div className="admin-card-heading">
                    <h2>Recent enquiries</h2>
                    <button className="text-button" onClick={() => navigate('enquiries')}>
                      View all <ArrowUpRight size={16} />
                    </button>
                  </div>
                  {loading ? (
                    <Loading />
                  ) : enquiries.length ? (
                    enquiries.slice(0, 5).map((e) => (
                      <div className="recent-enquiry" key={e.id}>
                        <div className="owner-avatar">{e.name.slice(0, 1).toUpperCase()}</div>
                        <div>
                          <strong>{e.name}</strong>
                          <span>{e.productName}</span>
                        </div>
                        <span className={`badge ${e.status}`}>{e.status}</span>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state small-empty">
                      <Inbox size={32} />
                      <h3>Your first enquiry starts here.</h3>
                      <p>Quote requests from the public website will appear in this inbox.</p>
                      <Link to="/contact" className="text-button" target="_blank">
                        View enquiry form <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  )}
                </section>
                <section className="admin-card workspace-guide">
                  <span className="eyebrow">A QUICK START</span>
                  <h2>
                    Keep your catalogue
                    <br />
                    working for you.
                  </h2>
                  <p>
                    Use clear photos, accurate descriptions and project specifications. Publish a
                    panel when it is ready for customers.
                  </p>
                  <div>
                    <span>01</span> Add or update a panel
                  </div>
                  <div>
                    <span>02</span> Select “Publish to website”
                  </div>
                  <div>
                    <span>03</span> Save and view your website
                  </div>
                  <button className="button secondary" onClick={() => navigate('panels')}>
                    Manage catalogue <ArrowUpRight size={17} />
                  </button>
                </section>
              </div>
            </>
          )}
          {tab === 'panels' && (
            <section className="admin-card">
              <div className="admin-filters">
                <div className="search-field">
                  <Search size={18} />
                  <input
                    aria-label="Search admin panels"
                    type="search"
                    placeholder="Search panel name or category…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Filter publication status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All panels</option>
                  <option value="published">Published</option>
                  <option value="draft">Drafts</option>
                </select>
                <span>{visibleProducts.length} panels</span>
              </div>
              {loading ? (
                <Loading />
              ) : (
                <div className="table-scroll">
                  <table className="panels-table">
                    <thead>
                      <tr>
                        <th>Panel</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Visibility</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="table-product">
                              <img src={p.image} alt="" />
                              <div>
                                <strong>{p.name}</strong>
                                {p.featured && <small>Featured on homepage</small>}
                              </div>
                            </div>
                          </td>
                          <td>{p.category}</td>
                          <td>{money(p.price)}</td>
                          <td>
                            <span className={`badge ${p.published ? 'published' : 'draft'}`}>
                              {p.published ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="icon-button"
                                onClick={() => setEditor(p)}
                                aria-label={`Edit ${p.name}`}
                              >
                                <Pencil size={16} />
                              </button>
                              {p.published && (
                                <Link
                                  className="icon-button"
                                  to={`/panels/${p.slug}`}
                                  target="_blank"
                                  aria-label={`View ${p.name}`}
                                >
                                  <Eye size={17} />
                                </Link>
                              )}
                              <button
                                disabled={mutation}
                                className="icon-button danger"
                                aria-label={`Delete ${p.name}`}
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Delete “${p.name}”? This removes it from the catalogue. Existing enquiries are kept.`,
                                    )
                                  )
                                    void mutate(`/api/admin/products/${p.id}`, 'DELETE');
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!visibleProducts.length && (
                    <div className="empty-state">
                      <Layers size={30} />
                      <h3>No panels match this view.</h3>
                      <p>Clear your search or add a new panel.</p>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
          {tab === 'enquiries' && (
            <section>
              <div className="admin-filters enquiry-filters">
                <div className="search-field">
                  <Search size={18} />
                  <input
                    type="search"
                    aria-label="Search enquiries"
                    placeholder="Search name, reference, panel or phone…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Filter enquiry status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  {['new', 'contacted', 'quoted', 'closed'].map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                <span>{visibleEnquiries.length} enquiries</span>
              </div>
              {loading ? (
                <Loading />
              ) : visibleEnquiries.length ? (
                <div className="enquiry-list">
                  {visibleEnquiries.map((e) => (
                    <article key={e.id} className="admin-card enquiry-card">
                      <div className="enquiry-card-top">
                        <span className="eyebrow">{e.id}</span>
                        <span>
                          {new Date(e.created_at).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                        <select
                          disabled={mutation}
                          className={`badge ${e.status}`}
                          aria-label={`Status for ${e.id}`}
                          value={e.status}
                          onChange={(event) =>
                            void mutate(`/api/admin/enquiries/${e.id}`, 'PATCH', {
                              status: event.target.value,
                            })
                          }
                        >
                          {['new', 'contacted', 'quoted', 'closed'].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <h2>
                        {e.name}
                        <small>{e.company}</small>
                      </h2>
                      <div className="enquiry-contact">
                        <a href={`tel:${e.phone.replace(/[^+0-9]/g, '')}`}>
                          <Phone size={15} />
                          {e.phone}
                        </a>
                        {e.email && (
                          <a href={`mailto:${e.email}`}>
                            <Mail size={15} />
                            {e.email}
                          </a>
                        )}
                      </div>
                      <div className="enquiry-product">
                        <Layers size={16} />
                        <strong>{e.productName}</strong>
                        <span>Quantity: {e.quantity}</span>
                      </div>
                      <p className="enquiry-message">{e.message}</p>
                      <div className="enquiry-actions">
                        <a className="text-button" href={`tel:${e.phone.replace(/[^+0-9]/g, '')}`}>
                          Call customer <ArrowUpRight size={16} />
                        </a>
                        <button
                          className="text-button danger"
                          disabled={mutation}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Permanently delete enquiry ${e.id} and its contact information?`,
                              )
                            )
                              void mutate(`/api/admin/enquiries/${e.id}`, 'DELETE');
                          }}
                        >
                          <Trash2 size={15} /> Delete enquiry
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="admin-card empty-state">
                  <Inbox size={35} />
                  <h2>No enquiries in this view.</h2>
                  <p>New quote requests appear here after customers submit the website form.</p>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
      {editor && (
        <ProductEditor
          product={editor}
          session={session}
          onClose={() => setEditor(null)}
          onSave={async () => {
            await refresh();
            setNotice('Panel saved. Published changes are visible on the public website.');
          }}
        />
      )}
    </div>
  );
}
function ChevronSlash() {
  return <span className="slash">/</span>;
}
function MessageIcon() {
  return <Inbox size={20} />;
}
