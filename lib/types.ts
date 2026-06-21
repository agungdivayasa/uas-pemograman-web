// Types untuk seluruh aplikasi GameVault

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  whatsapp: string | null;
  is_seller: boolean;
  total_sales: number;
  rating_avg: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon_url: string | null;
  banner_url: string | null;
  description: string | null;
  is_popular: boolean;
  account_count: number;
  created_at: string;
}

export interface Account {
  id: string;
  seller_id: string;
  category_id: number;
  title: string;
  description: string | null;
  price: number;
  original_price: number | null;
  rank: string | null;
  level: number | null;
  heroes_count: number | null;
  skins_count: number | null;
  server: string;
  win_rate: number | null;
  status: "available" | "pending" | "sold";
  is_featured: boolean;
  thumbnail_url: string | null;
  images: string[] | null;
  view_count: number;
  favorite_count: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  profiles?: Profile;
  categories?: Category;
}

export interface Review {
  id: string;
  account_id: string;
  reviewer_id: string;
  seller_id: string;
  rating: number;
  comment: string | null;
  media_urls: string[] | null;
  media_types: string[] | null;
  is_verified_purchase: boolean;
  created_at: string;
  // Joined fields
  profiles?: Profile;
  accounts?: Account;
}

export interface Transaction {
  id: string;
  account_id: string;
  buyer_id: string;
  seller_id: string;
  amount: number;
  payment_method: string | null;
  payment_proof_url: string | null;
  status: "pending" | "paid" | "completed" | "cancelled" | "disputed";
  notes: string | null;
  created_at: string;
  paid_at: string | null;
  completed_at: string | null;
}

export interface Favorite {
  id: string;
  user_id: string;
  account_id: string;
  created_at: string;
}
