import Navbar from "@/components/Navbar";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AccountCard from "@/components/AccountCard";
import {
  Gamepad2,
  Users,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { Account, Category } from "@/lib/types";

// Force dynamic fetch to get latest listings
export const revalidate = 0;

export default async function Home() {
  const supabase = await createClient();

  // Fetch categories from DB
  const { data: dbCategories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_popular", true)
    .limit(6);

  // Fetch recent accounts
  const { data: dbAccounts } = await supabase
    .from("accounts")
    .select(
      `
      *,
      profiles (
        id,
        username,
        full_name,
        avatar_url,
        rating_avg
      ),
      categories (
        id,
        name,
        slug
      )
    `,
    )
    .eq("status", "available")
    .order("created_at", { ascending: false })
    .limit(4);

  // Fallback Popular Categories if DB is empty during setup
  const fallbackCategories: Partial<Category>[] = [
    {
      id: 1,
      name: "Mobile Legends",
      slug: "mobile-legends",
      description: "MOBA Mobile terpopuler",
      is_popular: true,
    },
    {
      id: 2,
      name: "PUBG Mobile",
      slug: "pubg-mobile",
      description: "Battle Royale terfavorit",
      is_popular: true,
    },
    {
      id: 3,
      name: "Genshin Impact",
      slug: "genshin-impact",
      description: "RPG Open-world menakjubkan",
      is_popular: true,
    },
    {
      id: 4,
      name: "Free Fire",
      slug: "free-fire",
      description: "Battle royale super lincah",
      is_popular: true,
    },
    {
      id: 5,
      name: "Valorant",
      slug: "valorant",
      description: "Tactical FPS PC terbaik",
      is_popular: true,
    },
    {
      id: 6,
      name: "Honkai Star Rail",
      slug: "honkai-star-rail",
      description: "RPG Turn-based terkeren",
      is_popular: true,
    },
  ];

  const categoriesToShow =
    dbCategories && dbCategories.length > 0 ? dbCategories : fallbackCategories;

  const accountsToShow = dbAccounts && dbAccounts.length > 0 ? dbAccounts : [];

  return (
    <div className="bg-white dark:bg-black text-neutral-900 dark:text-white min-h-screen font-sans selection:bg-green-600 selection:text-white transition-colors duration-300">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 md:pt-28 md:pb-36 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.25),rgba(255,255,255,0))]">
        <div className="absolute top-0 left-1/2 -tranneutral-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-1/4 left-10 w-72 h-72 bg-green-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-900/40 border border-green-500/30 rounded-full text-xs font-semibold text-green-300 mb-6 animate-pulse">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Marketplace Akun Game Terpercaya & Bergaransi
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none mb-6">
            Jual Beli Akun Game <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-green-400 via-emerald-200 to-cyan-400 bg-clip-text text-transparent">
              Aman, Cepat, dan Murah
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-neutral-400 mb-10">
            Temukan puluhan ribu akun game legendaris, ML, PUBG, Genshin, FF,
            hingga Valorant dari para penjual terverifikasi dengan ulasan
            tepercaya.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/search"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 font-bold text-white rounded-xl shadow-lg shadow-green-600/30 hover:scale-[1.03] active:scale-95 transition-all text-base flex items-center justify-center gap-2"
            >
              <Gamepad2 className="h-5 w-5" />
              Mulai Cari Akun
            </Link>
            <Link
              href="/reviews"
              className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 hover:border-green-400 dark:hover:border-green-500/50 hover:bg-white dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-green-700 dark:hover:text-white font-bold rounded-xl hover:scale-[1.03] active:scale-95 transition-all text-base flex items-center justify-center gap-2"
            >
              Lihat Ulasan Kami
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="mt-16 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto border border-neutral-200 dark:border-neutral-800/80 bg-white dark:bg-neutral-900/30 backdrop-blur-md p-6 rounded-2xl shadow-sm">
            <div>
              <span className="block text-3xl font-black text-white">50k+</span>
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Akun Terjual
              </span>
            </div>
            <div>
              <span className="block text-3xl font-black text-green-400">
                12k+
              </span>
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Penjual Aktif
              </span>
            </div>
            <div>
              <span className="block text-3xl font-black text-emerald-400">
                99.9%
              </span>
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Transaksi Sukses
              </span>
            </div>
            <div>
              <span className="block text-3xl font-black text-cyan-400">
                24/7
              </span>
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Garansi Keamanan
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Game Categories */}
      <section className="py-20 bg-white dark:bg-black border-t border-neutral-200 dark:border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-green-400 font-extrabold text-sm uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <TrendingUp className="h-4 w-4" /> Game Populer
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
                Cari Berdasarkan Kategori Game
              </h2>
            </div>
            <Link
              href="/search"
              className="text-neutral-400 hover:text-white text-sm font-semibold flex items-center gap-1 transition"
            >
              Lihat Semua Game <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categoriesToShow.map((category) => (
              <Link
                key={category.id}
                href={`/search?category=${category.id}`}
                className="group relative bg-white dark:bg-neutral-900/30 hover:bg-gradient-to-b hover:from-green-50 dark:hover:from-green-900/30 hover:to-emerald-50 dark:hover:to-emerald-950/40 border border-neutral-200 dark:border-neutral-800 hover:border-green-300 dark:hover:border-green-500/40 p-6 rounded-2xl text-center transition-all duration-300 shadow-sm dark:shadow-lg shadow-neutral-200/50 dark:shadow-black/60 hover:-tranneutral-y-1 overflow-hidden"
              >
                <div className="absolute -right-6 -bottom-6 opacity-5 group-hover:opacity-10 transition duration-300">
                  <Gamepad2 className="h-24 w-24 text-white" />
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-900/40 border border-green-500/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition duration-300 shadow-md">
                  <Gamepad2 className="h-6 w-6 text-green-400" />
                </div>
                <h3 className="font-bold text-sm text-neutral-700 dark:text-neutral-200 group-hover:text-neutral-900 dark:group-hover:text-white mb-1">
                  {category.name}
                </h3>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-500 group-hover:text-neutral-600 dark:group-hover:text-neutral-400">
                  {category.description || "Lihat semua akun"}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Accounts Listings */}
      <section className="py-20 bg-white dark:bg-black border-t border-neutral-200 dark:border-neutral-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-green-400 font-extrabold text-sm uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Sparkles className="h-4 w-4 text-amber-400" /> Rekomendasi
                Terhangat
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
                Akun Game Unggulan Minggu Ini
              </h2>
            </div>
            <Link
              href="/search"
              className="text-green-400 hover:text-green-300 text-sm font-semibold flex items-center gap-1 transition mt-4 md:mt-0"
            >
              Cari Akun Lainnya <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Grid Listings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {accountsToShow.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Guarantee Section */}
      <section className="py-24 bg-gradient-to-t from-neutral-50 dark:from-black to-white dark:to-neutral-900/60 border-t border-neutral-200 dark:border-neutral-900 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-green-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800/80 rounded-3xl p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 backdrop-blur-md shadow-sm">
            <div className="max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-black text-neutral-900 dark:text-white mb-6">
                Mengapa Memilih Jual Beli di{" "}
                <span className="text-green-400">GameVault</span>?
              </h2>

              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-neutral-100">
                      100% Garansi Anti-Hackback
                    </h4>
                    <p className="text-sm text-neutral-400">
                      Seluruh transaksi dilindungi garansi. Dana baru akan
                      diteruskan ke penjual jika akun aman.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-neutral-100">
                      Penjual Terverifikasi Ketat
                    </h4>
                    <p className="text-sm text-neutral-400">
                      Semua penjual melewati proses verifikasi data KTP,
                      WhatsApp, dan reputasi toko.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-neutral-100">
                      Layanan Pelanggan Responsif
                    </h4>
                    <p className="text-sm text-neutral-400">
                      Layanan pengaduan dan bantuan transfer kepemilikan akun
                      aktif 24 jam penuh.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-auto grid grid-cols-1 sm:grid-cols-2 gap-6 shrink-0">
              <div className="bg-white dark:bg-black p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <Users className="h-8 w-8 text-green-600 dark:text-green-400 mb-4" />
                <h4 className="font-bold text-neutral-800 dark:text-neutral-100 text-lg mb-1">
                  Gabung Komunitas
                </h4>
                <p className="text-xs text-neutral-500">
                  Diskusikan game dan dapatkan tips keamanan bertransaksi.
                </p>
              </div>
              <div className="bg-white dark:bg-black p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <ShieldAlert className="h-8 w-8 text-cyan-600 dark:text-cyan-400 mb-4" />
                <h4 className="font-bold text-neutral-800 dark:text-neutral-100 text-lg mb-1">
                  Laporkan Penipuan
                </h4>
                <p className="text-xs text-neutral-500">
                  Tim kami siap mengambil tindakan tegas terhadap pelanggar
                  aturan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-black border-t border-neutral-200 dark:border-neutral-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:flex md:items-center md:justify-between">
          <div className="flex justify-center space-x-6 md:order-2 mb-6 md:mb-0">
            <Link
              href="/search"
              className="text-neutral-500 dark:text-neutral-400 hover:text-green-600 dark:hover:text-white transition text-sm"
            >
              Cari Akun
            </Link>
            <Link
              href="/reviews"
              className="text-neutral-500 dark:text-neutral-400 hover:text-green-600 dark:hover:text-white transition text-sm"
            >
              Ulasan
            </Link>
            <Link
              href="/login"
              className="text-neutral-500 dark:text-neutral-400 hover:text-green-600 dark:hover:text-white transition text-sm"
            >
              Akun Saya
            </Link>
          </div>
          <div className="md:order-1">
            <p className="text-center text-xs text-neutral-500">
              &copy; {new Date().getFullYear()} GameVault Marketplace. All
              rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
