export type Category = 'workwear' | 'branded' | 'promo' | 'safety';

export interface BulkPrice {
  qty: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  sub: string;
  cat: Category;
  price: number;
  orig_price?: number | null;
  emoji: string;
  image_url?: string | null;
  colors: string[];
  color_names: string[];
  sizes: string[];
  badge?: string | null;
  rating: number;
  review_count: number;
  description: string;
  features: string[];
  bulk_prices: BulkPrice[];
  brandable: boolean;
  active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Review {
  id: string;
  product_id?: string | null;
  reviewer_name: string;
  company?: string | null;
  text: string;
  rating: number;
  visible: boolean;
  created_at?: string;
}

export type InquiryStatus = 'new' | 'in_progress' | 'done';

export interface Inquiry {
  id: string;
  name: string;
  company?: string | null;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: InquiryStatus;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SiteContent {
  id: string;
  key: string;
  value: string;
  updated_at?: string;
}
