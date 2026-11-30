import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { X, ArrowUpRight, MessageCircle, Check, Phone, ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { company, whatsapp, money } from './lib';
import type { Product } from './lib';
export function PageTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title} | Satyam Fabrication`;
  }, [title]);
  return null;
}
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!,
      previous = document.activeElement as HTMLElement | null;
    el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = old;
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'wide' : ''}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="modal-title"
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button className="icon-button" onClick={onClose} aria-label="Close dialog">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="error-box" role="alert">
      {message}
      {onRetry && (
        <button className="text-button" onClick={onRetry}>
          Try again <ArrowUpRight size={16} />
        </button>
      )}
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <span className="spinner" /> Loading panels…
    </div>
  );
}
export function Price({ product }: { product: Product }) {
  return (
    <span className="price">
      {money(product.price)}
      {product.price !== null && <small> / unit · final quote on request</small>}
    </span>
  );
}
export function ProductCard({
  product,
  onQuote,
}: {
  product: Product;
  onQuote: (p: Product) => void;
}) {
  return (
    <article className="product-card">
      <Link
        to={`/panels/${product.slug}`}
        className="product-image"
        aria-label={`View ${product.name}`}
      >
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-view">
          <ArrowUpRight size={20} />
        </span>
      </Link>
      <div className="product-info">
        <span className="eyebrow">{product.category}</span>
        <h3>
          <Link to={`/panels/${product.slug}`}>{product.name}</Link>
        </h3>
        <p>{product.summary}</p>
        <div className="product-bottom">
          <Price product={product} />
          <button
            onClick={() => onQuote(product)}
            className="quote-link"
            aria-label={`Get a quote for ${product.name}`}
          >
            Enquire <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}
export function WhatsAppBox() {
  const [open, setOpen] = useState(false),
    [message, setMessage] = useState('Hello, I’m looking for a panel for my project.');
  return (
    <div className="whatsapp-widget">
      {open && (
        <section className="chat-box" aria-label="WhatsApp contact">
          <div className="chat-header">
            <div className="chat-avatar">SF</div>
            <div>
              <strong>Satyam Fabrication</strong>
              <span>Speak with Ripu Singh</span>
            </div>
            <button
              className="icon-button"
              aria-label="Close WhatsApp contact"
              onClick={() => setOpen(false)}
            >
              <X size={19} />
            </button>
          </div>
          <div className="chat-body">
            <span className="chat-time">LET’S TALK ABOUT YOUR PROJECT</span>
            <p>
              Hi there! 👋
              <br />
              Looking for an electrical panel or custom enclosure? Share your requirement with us.
            </p>
            <label htmlFor="wa-message">Your message</label>
            <textarea
              id="wa-message"
              rows={3}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <a
              className="button whatsapp-button"
              href={whatsapp(message)}
              target="_blank"
              rel="noreferrer"
            >
              Continue on WhatsApp <ArrowUpRight size={18} />
            </a>
            <small>Opens WhatsApp. Send your message there to start the conversation.</small>
          </div>
        </section>
      )}
      <button
        className="chat-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Hide WhatsApp contact' : 'Chat with us on WhatsApp'}
        aria-expanded={open}
      >
        {open ? <X size={23} /> : <MessageCircle size={24} />}
        <span>Let’s talk</span>
      </button>
    </div>
  );
}
export function ContactActions() {
  return (
    <div className="button-row">
      <a className="button" href={whatsapp()} target="_blank" rel="noreferrer">
        <MessageCircle size={18} /> WhatsApp us <ArrowUpRight size={17} />
      </a>
      <a className="button secondary" href={`tel:+91${company.phone}`}>
        <Phone size={17} /> Call {company.phoneDisplay}
      </a>
    </div>
  );
}
export function Breadcrumb({ children }: { children: ReactNode }) {
  return (
    <div className="breadcrumb">
      <Link to="/">Home</Link>
      <ChevronRight size={13} />
      {children}
    </div>
  );
}
export function Tick({ children }: { children: ReactNode }) {
  return (
    <span className="tick-item">
      <Check size={16} />
      {children}
    </span>
  );
}
