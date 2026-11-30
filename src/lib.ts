export const company = {
  name: 'Satyam Fabrication',
  owner: 'Ripu Singh',
  email: 'cadcamtoturial88@gmail.com',
  phone: '9824807690',
  phoneDisplay: '+91 98248 07690',
  whatsapp: '919824807690',
  address:
    'B4, Ramdev Nagar Society, B/S Amar Panjab Hotel, Near Hathila Hanuman Mandir, Odhav, Ahmedabad 382415',
};
export const categories = [
  'Power distribution',
  'Control panels',
  'Enclosures',
  'Power factor correction',
];
export const whatsapp = (
  message = 'Hello Satyam Fabrication, I would like to discuss a panel fabrication requirement.',
) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}`;
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.address)}`;
export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  image: string;
  summary: string;
  description: string;
  price: number | null;
  published: boolean;
  featured: boolean;
  specifications: { label: string; value: string }[];
};
export type Enquiry = {
  id: string;
  created_at: string;
  status: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  productName: string;
  quantity: number;
  message: string;
};
export type Session = { email: string; csrf: string };
export const money = (price: number | null) =>
  price === null ? 'Price on request' : `₹${new Intl.NumberFormat('en-IN').format(price)}`;
export async function api<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers: {
        ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...options?.headers,
      },
    });
  } catch {
    throw new Error('Unable to connect. Check your connection and try again.');
  }
  const data = await response
    .json()
    .catch(() => ({ error: 'Unable to load this page. Please try again.' }));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
