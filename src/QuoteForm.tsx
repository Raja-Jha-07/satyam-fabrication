import { useState } from 'react';
import { CheckCircle2, ArrowUpRight, Send, Phone, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, company, whatsapp } from './lib';
import type { Product } from './lib';
import { ErrorBox, Modal } from './components';
export function QuoteForm({ product, inline = false }: { product?: Product; inline?: boolean }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    quantity: 1,
    message: '',
    consent: false,
    website: '',
  });
  const update = (key: string, value: string | boolean | number) =>
    setForm((f) => ({ ...f, [key]: value }));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api<{ id: string }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({ ...form, productId: product?.id }),
      });
      setSuccess(result.id);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (success)
    return (
      <div className="quote-success" role="status">
        <CheckCircle2 size={50} />
        <span className="eyebrow">REQUIREMENT RECEIVED</span>
        <h3>Thank you, {form.name.split(' ')[0]}.</h3>
        <p>
          Your enquiry <strong>{success}</strong> is saved. Our team can review it and contact you
          using the details you provided.
        </p>
        <p>Need to discuss a drawing or send a reference photo?</p>
        <a
          className="button"
          target="_blank"
          rel="noreferrer"
          href={whatsapp(
            `Hello, I submitted enquiry ${success} for ${product?.name || 'a custom panel'}. ${form.message}`,
          )}
        >
          <MessageCircle size={17} /> Continue on WhatsApp <ArrowUpRight size={17} />
        </a>
        <button
          className="text-button"
          onClick={() => {
            setSuccess('');
            setForm({ ...form, message: '', consent: false });
          }}
        >
          Send another enquiry
        </button>
      </div>
    );
  return (
    <form onSubmit={submit} className={`quote-form ${inline ? 'inline' : ''}`}>
      {product && (
        <div className="selected-panel">
          <img src={product.image} alt="" />
          <div>
            <small>ENQUIRING ABOUT</small>
            <strong>{product.name}</strong>
          </div>
        </div>
      )}
      <p className="form-intro">
        Tell us what you need. We’ll discuss the specifications and prepare a project quote.{' '}
        <span>Fields marked * are required.</span>
      </p>
      <div className="form-grid">
        <label>
          Your name *
          <input
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Full name"
          />
        </label>
        <label>
          Phone number *
          <input
            required
            type="tel"
            pattern="\+?[0-9\s()\-]{10,20}"
            maxLength={20}
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            placeholder="e.g. 98765 43210"
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            maxLength={254}
            autoComplete="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@company.com"
          />
        </label>
        <label>
          Company
          <input
            autoComplete="organization"
            maxLength={120}
            value={form.company}
            onChange={(e) => update('company', e.target.value)}
            placeholder="Your company (optional)"
          />
        </label>
      </div>
      <label className="quantity-field">
        Quantity *
        <input
          type="number"
          required
          min={1}
          max={10000}
          value={form.quantity}
          onChange={(e) => update('quantity', Number(e.target.value))}
        />
      </label>
      <label>
        Your requirement *
        <textarea
          rows={4}
          required
          minLength={10}
          maxLength={3000}
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
          placeholder="Panel type, approximate size, application, quantity or any drawing details…"
        />
      </label>
      <label className="honeypot" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => update('website', e.target.value)}
        />
      </label>
      <label className="check-label">
        <input
          type="checkbox"
          required
          checked={form.consent}
          onChange={(e) => update('consent', e.target.checked)}
        />
        <span>
          I agree to be contacted about this enquiry and have read the{' '}
          <Link to="/privacy" target="_blank">
            privacy notice
          </Link>
          . *
        </span>
      </label>
      {error && <ErrorBox message={error} />}
      <button disabled={busy} className="button full" type="submit">
        {busy ? 'Sending your enquiry…' : 'Send quote request'}
        <Send size={17} />
      </button>
      <p className="form-note">
        No payment is collected here. Final scope, price and delivery are confirmed directly with
        you.
      </p>
      <a className="form-call" href={`tel:+91${company.phone}`}>
        <Phone size={14} /> Prefer to call? {company.phoneDisplay}
      </a>
    </form>
  );
}
export function QuoteModal({ product, onClose }: { product?: Product; onClose: () => void }) {
  return (
    <Modal title="Let’s build your panel." onClose={onClose}>
      <QuoteForm product={product} />
    </Modal>
  );
}
