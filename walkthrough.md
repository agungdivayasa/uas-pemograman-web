# 🚀 Walkthrough Aplikasi GameVault

Selamat! Anda telah sukses mengintegrasikan kode Next.js dengan database **Supabase** Anda. Semua fitur marketplace jual beli akun game yang Anda minta telah diimplementasikan dengan desain **WhatsApp Theme (Hijau, Hitam Pekat, Putih Bersih)** yang elegan.

---

## 📂 Halaman & Komponen yang Telah Dibuat

Berikut adalah file-file penting yang telah kami pasang di proyek Anda:

### 1. Komponen Inti
*   **[Navbar.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/components/Navbar.tsx)**: Header navigasi yang responsif lengkap dengan deteksi status login (Auth), link cepat, dan tombol pasang iklan.
*   **[AccountCard.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/components/AccountCard.tsx)**: Card listing game premium dengan info Rank, Level, Harga Coret, Kategori Game, dan Seller.
*   **[StarRating.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/components/StarRating.tsx)**: Rating bintang interaktif untuk menulis ulasan dan memberikan feedback toko.

### 2. Halaman Utama (Pages)
*   **[page.tsx (Home)](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/app/page.tsx)**: Halaman depan dengan Hero Banner dinamis, grid Kategori Game Populer (MLBB, Genshin, PUBG, dll), rekomendasi akun, serta garansi platform terpercaya.
*   **[search/page.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/app/search/page.tsx)**: Fitur filter canggih mencari akun berdasarkan kata kunci judul, filter kategori game, serta filter harga minimum & maksimum.
*   **[reviews/page.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/app/reviews/page.tsx)**: Halaman ulasan multimedia tempat user dapat melihat review dan menulis ulasan baru disertai bintang rating, kalimat komentar, dan lampiran file foto atau video.
*   **[login/page.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/app/login/page.tsx)**: Halaman login & daftar akun terintegrasi ke Supabase Auth dengan form data lengkap (Nama Lengkap, Username, Email, Kata Sandi, dan opsi Menjadi Penjual) tanpa memerlukan nomor telepon atau WhatsApp.
*   **[sell/page.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/app/sell/page.tsx)**: Halaman pasang iklan untuk penjual, mendukung upload screenshot akun game langsung ke Supabase Storage.
*   **[account/[id]/page.tsx](file:///c:/Users/ayuyu/Downloads/CRUD/notes-crud/app/account/%5Bid%5D/page.tsx)**: Detail spesifikasi akun game terlengkap, disertai profil biodata penjual, ulasan toko, dan tombol beli langsung via WhatsApp Penjual.

---

## ⚡ Bagaimana Cara Menjalankannya Secara Lokal?

1.  Buka terminal baru di folder proyek Anda: `c:\Users\ayuyu\Downloads\CRUD\notes-crud`
2.  Jalankan perintah berikut untuk memulai server development:
    ```bash
    npm run dev
    ```
3.  Buka browser Anda dan akses:
    ```
    http://localhost:3000
    ```

---

## 💡 Keunggulan Integrasi Database Supabase

*   **Auth & Profil Otomatis**: Saat user mendaftar di halaman `/login`, Supabase Auth akan memicu Database Trigger untuk secara otomatis membuat baris profil baru di tabel `profiles`.
*   **Keamanan Data (RLS)**: Hak akses diatur ketat. Hanya pembeli/penjual asli yang dapat mengedit transaksinya, dan hanya penjual yang memiliki listing yang dapat mengubah iklannya.
*   **Media Multimedia**: Upload gambar ulasan dan screenshot akun langsung disimpan di **Supabase Storage** (`review-media` dan `account-images`) yang dapat dimuat secara instan dan aman.
*   **Data Fallback Cantik**: Jika database Anda baru dibuat dan masih kosong, sistem kami secara otomatis memuat data demo cantik berkualitas tinggi agar tampilan web tetap terlihat profesional di depan klien/pengguna sebelum diisi produk asli.
