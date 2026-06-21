-- ================================================================
-- GAMEVAULT - Marketplace Jual Beli Akun Game
-- Copy semua SQL ini, paste ke Supabase → SQL Editor → klik Run
-- ================================================================


-- ----------------------------------------------------------------
-- TABEL 1: PROFILES
-- ----------------------------------------------------------------
CREATE TABLE public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT        UNIQUE NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  bio         TEXT,
  whatsapp    TEXT,
  is_seller   BOOLEAN     DEFAULT FALSE,
  total_sales INTEGER     DEFAULT 0,
  rating_avg  NUMERIC(3,2) DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (TRUE);
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger: otomatis buat profil saat user baru daftar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, avatar_url, is_seller)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    COALESCE((NEW.raw_user_meta_data->>'is_seller')::boolean, FALSE)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ----------------------------------------------------------------
-- TABEL 2: CATEGORIES
-- ----------------------------------------------------------------
CREATE TABLE public.categories (
  id            SERIAL      PRIMARY KEY,
  name          TEXT        UNIQUE NOT NULL,
  slug          TEXT        UNIQUE NOT NULL,
  icon_url      TEXT,
  banner_url    TEXT,
  description   TEXT,
  is_popular    BOOLEAN     DEFAULT FALSE,
  account_count INTEGER     DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories_select" ON public.categories FOR SELECT USING (TRUE);

-- Seed data: kategori game populer
INSERT INTO public.categories (name, slug, is_popular, description) VALUES
  ('Mobile Legends',  'mobile-legends',   TRUE,  'Game MOBA paling populer di Asia Tenggara'),
  ('PUBG Mobile',     'pubg-mobile',      TRUE,  'Battle Royale mobile terpopuler di dunia'),
  ('Genshin Impact',  'genshin-impact',   TRUE,  'RPG open-world gacha dari HoYoverse'),
  ('Free Fire',       'free-fire',        TRUE,  'Battle Royale mobile cepat dan seru'),
  ('Valorant',        'valorant',         TRUE,  'Tactical FPS dari Riot Games'),
  ('League of Legends','league-of-legends',TRUE, 'MOBA PC terpopuler di dunia'),
  ('Honkai Star Rail','honkai-star-rail',  TRUE,  'RPG turn-based sci-fi dari HoYoverse'),
  ('Clash of Clans',  'clash-of-clans',   FALSE, 'Strategy game mobile klasik'),
  ('Clash Royale',    'clash-royale',     FALSE, 'Card battle strategy dari Supercell'),
  ('Brawl Stars',     'brawl-stars',      FALSE, 'Action game seru dari Supercell');


-- ----------------------------------------------------------------
-- TABEL 3: ACCOUNTS (Listing Akun Game yang Dijual)
-- ----------------------------------------------------------------
CREATE TABLE public.accounts (
  id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id       UUID          NOT NULL REFERENCES public.profiles(id)   ON DELETE CASCADE,
  category_id     INTEGER       NOT NULL REFERENCES public.categories(id),

  -- Info listing
  title           TEXT          NOT NULL,
  description     TEXT,
  price           DECIMAL(12,2) NOT NULL,
  original_price  DECIMAL(12,2),

  -- Detail akun game
  rank            TEXT,
  level           INTEGER,
  heroes_count    INTEGER,
  skins_count     INTEGER,
  server          TEXT          DEFAULT 'ID',
  win_rate        NUMERIC(5,2),

  -- Status & tampilan
  status          TEXT          DEFAULT 'available' CHECK (status IN ('available','pending','sold')),
  is_featured     BOOLEAN       DEFAULT FALSE,
  thumbnail_url   TEXT,
  images          TEXT[],

  -- Statistik
  view_count      INTEGER       DEFAULT 0,
  favorite_count  INTEGER       DEFAULT 0,

  created_at      TIMESTAMPTZ   DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   DEFAULT NOW()
);

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "accounts_select_available" ON public.accounts FOR SELECT USING (status = 'available');
CREATE POLICY "accounts_select_own"       ON public.accounts FOR SELECT USING (auth.uid() = seller_id);
CREATE POLICY "accounts_insert"           ON public.accounts FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "accounts_update"           ON public.accounts FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "accounts_delete"           ON public.accounts FOR DELETE USING (auth.uid() = seller_id);

-- Index untuk performa pencarian
CREATE INDEX idx_accounts_category  ON public.accounts(category_id);
CREATE INDEX idx_accounts_price     ON public.accounts(price);
CREATE INDEX idx_accounts_status    ON public.accounts(status);
CREATE INDEX idx_accounts_featured  ON public.accounts(is_featured);


-- ----------------------------------------------------------------
-- TABEL 4: REVIEWS (Ulasan dengan Bintang + Foto/Video)
-- ----------------------------------------------------------------
CREATE TABLE public.reviews (
  id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id            UUID        NOT NULL REFERENCES public.accounts(id)  ON DELETE CASCADE,
  reviewer_id           UUID        NOT NULL REFERENCES public.profiles(id)  ON DELETE CASCADE,
  seller_id             UUID        NOT NULL REFERENCES public.profiles(id),

  -- Konten ulasan
  rating                INTEGER     NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment               TEXT,

  -- Media (foto & video)
  media_urls            TEXT[],
  media_types           TEXT[],     -- 'image' atau 'video' untuk tiap item

  is_verified_purchase  BOOLEAN     DEFAULT FALSE,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reviews_select" ON public.reviews FOR SELECT USING (TRUE);
CREATE POLICY "reviews_insert" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "reviews_update" ON public.reviews FOR UPDATE USING (auth.uid() = reviewer_id);
CREATE POLICY "reviews_delete" ON public.reviews FOR DELETE USING (auth.uid() = reviewer_id);

-- Index
CREATE INDEX idx_reviews_account ON public.reviews(account_id);
CREATE INDEX idx_reviews_seller  ON public.reviews(seller_id);

-- Trigger: auto-update rating rata-rata seller setelah review masuk
CREATE OR REPLACE FUNCTION public.update_seller_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET rating_avg = (
    SELECT ROUND(AVG(rating)::NUMERIC, 2)
    FROM public.reviews
    WHERE seller_id = NEW.seller_id
  )
  WHERE id = NEW.seller_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_inserted
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE PROCEDURE public.update_seller_rating();


-- ----------------------------------------------------------------
-- TABEL 5: TRANSACTIONS (Riwayat Transaksi)
-- ----------------------------------------------------------------
CREATE TABLE public.transactions (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id        UUID          NOT NULL REFERENCES public.accounts(id),
  buyer_id          UUID          NOT NULL REFERENCES public.profiles(id),
  seller_id         UUID          NOT NULL REFERENCES public.profiles(id),

  amount            DECIMAL(12,2) NOT NULL,
  payment_method    TEXT,
  payment_proof_url TEXT,

  status            TEXT          DEFAULT 'pending'
                                  CHECK (status IN ('pending','paid','completed','cancelled','disputed')),
  notes             TEXT,

  created_at        TIMESTAMPTZ   DEFAULT NOW(),
  paid_at           TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transactions_select_buyer"  ON public.transactions FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "transactions_select_seller" ON public.transactions FOR SELECT USING (auth.uid() = seller_id);
CREATE POLICY "transactions_insert"        ON public.transactions FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "transactions_update"        ON public.transactions FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);


-- ----------------------------------------------------------------
-- TABEL 6: FAVORITES (Akun yang Di-bookmark)
-- ----------------------------------------------------------------
CREATE TABLE public.favorites (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES public.profiles(id)  ON DELETE CASCADE,
  account_id  UUID        NOT NULL REFERENCES public.accounts(id)  ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, account_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "favorites_select" ON public.favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "favorites_insert" ON public.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "favorites_delete" ON public.favorites FOR DELETE USING (auth.uid() = user_id);


-- ----------------------------------------------------------------
-- STORAGE BUCKETS (Upload Foto & Video)
-- ----------------------------------------------------------------

-- Bucket gambar akun game (maks 5 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'account-images', 'account-images', TRUE, 5242880,
  ARRAY['image/jpeg','image/png','image/webp','image/gif']
);

-- Bucket media review: foto + video (maks 50 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'review-media', 'review-media', TRUE, 52428800,
  ARRAY['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm']
);

-- Bucket foto profil (maks 2 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars', 'avatars', TRUE, 2097152,
  ARRAY['image/jpeg','image/png','image/webp']
);

-- Policy storage: siapapun bisa lihat
CREATE POLICY "storage_account_images_select" ON storage.objects FOR SELECT USING (bucket_id = 'account-images');
CREATE POLICY "storage_review_media_select"   ON storage.objects FOR SELECT USING (bucket_id = 'review-media');
CREATE POLICY "storage_avatars_select"        ON storage.objects FOR SELECT USING (bucket_id = 'avatars');

-- Policy storage: hanya user login yang bisa upload
CREATE POLICY "storage_account_images_insert" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'account-images' AND auth.role() = 'authenticated');
CREATE POLICY "storage_review_media_insert"   ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'review-media'   AND auth.role() = 'authenticated');
CREATE POLICY "storage_avatars_insert"        ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars'        AND auth.role() = 'authenticated');


-- ================================================================
-- OPSIONAL: BYPASS VERIFIKASI EMAIL (Auto-Confirm)
-- ================================================================
-- Secara default Supabase mewajibkan pengguna mengklik link di email.
-- Jika Anda menggunakan email palsu untuk testing, jalankan trigger ini
-- agar email otomatis terverifikasi dan langsung bisa login:

CREATE OR REPLACE FUNCTION public.auto_confirm_email()
RETURNS TRIGGER AS $$
BEGIN
  NEW.email_confirmed_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Hapus komentar (uncomment) baris di bawah ini lalu jalankan (Run) jika ingin mengaktifkannya:
-- CREATE TRIGGER on_auth_user_created_auto_confirm
--   BEFORE INSERT ON auth.users
--   FOR EACH ROW EXECUTE PROCEDURE public.auto_confirm_email();


-- ================================================================
-- SELESAI! Semua tabel, policy, trigger, dan storage sudah siap.
-- ================================================================
