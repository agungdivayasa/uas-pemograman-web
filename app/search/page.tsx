"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import AccountCard from "@/components/AccountCard";
import {
  Search as SearchIcon,
  SlidersHorizontal,
  Trash2,
  Gamepad2,
  Coins,
} from "lucide-react";
import { Account, Category } from "@/lib/types";

// Separate the inner search component to work with useSearchParams in Next.js Suspense
function SearchContent() {
  const supabase = createClient();
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);

  // Search and Filter States
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);

  // Fallback Popular Categories (if DB empty)
  const fallbackCategories: Category[] = [
    {
      id: 1,
      name: "Mobile Legends",
      slug: "mobile-legends",
      description: null,
      icon_url: null,
      banner_url: null,
      is_popular: true,
      account_count: 0,
      created_at: "",
    },
    {
      id: 2,
      name: "PUBG Mobile",
      slug: "pubg-mobile",
      description: null,
      icon_url: null,
      banner_url: null,
      is_popular: true,
      account_count: 0,
      created_at: "",
    },
    {
      id: 3,
      name: "Genshin Impact",
      slug: "genshin-impact",
      description: null,
      icon_url: null,
      banner_url: null,
      is_popular: true,
      account_count: 0,
      created_at: "",
    },
    {
      id: 4,
      name: "Free Fire",
      slug: "free-fire",
      description: null,
      icon_url: null,
      banner_url: null,
      is_popular: true,
      account_count: 0,
      created_at: "",
    },
    {
      id: 5,
      name: "Valorant",
      slug: "valorant",
      description: null,
      icon_url: null,
      banner_url: null,
      is_popular: true,
      account_count: 0,
      created_at: "",
    },
    {
      id: 6,
      name: "Honkai Star Rail",
      slug: "honkai-star-rail",
      description: null,
      icon_url: null,
      banner_url: null,
      is_popular: true,
      account_count: 0,
      created_at: "",
    },
  ];

  // Fallback accounts if DB is empty
  const fallbackAccounts: Account[] = [
    {
      id: "demo-1",
      seller_id: "seller-1",
      category_id: 1,
      title: "MLBB Mythical Glory 120 Stars - Skin Collector & 10 Legend!",
      description:
        "Akun sultan MLBB level max, hero lengkap, skin collector Granger & Gusion, legend Gusion & Lesley, WR tinggi 68%. Aman dan legal.",
      price: 1450000,
      original_price: 1800000,
      rank: "Mythic Glory",
      level: 95,
      heroes_count: 120,
      skins_count: 350,
      server: "Indonesia",
      win_rate: 68.5,
      status: "available",
      is_featured: true,
      thumbnail_url:
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop",
      images: [],
      view_count: 1420,
      favorite_count: 89,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: {
        id: "seller-1",
        username: "RianSultanStore",
        full_name: "Rian Hidayat",
        avatar_url: null,
        bio: "Penjual akun game trusted sejak 2021",
        whatsapp: "628123456789",
        is_seller: true,
        total_sales: 142,
        rating_avg: 4.9,
        created_at: "",
        updated_at: "",
      },
      categories: {
        id: 1,
        name: "Mobile Legends",
        slug: "mobile-legends",
        icon_url: null,
        banner_url: null,
        description: null,
        is_popular: true,
        account_count: 0,
        created_at: "",
      },
    },
    {
      id: "demo-2",
      seller_id: "seller-2",
      category_id: 3,
      title: "Genshin Impact AR 60 - C6 Furina + C2 Nahida Full Sign!",
      description:
        "Akun sultan Asia AR 60. Furina C6 R1, Nahida C2 R1, Zhongli, Raiden Shogun, dan banyak lagi karakter tier-S.",
      price: 2800000,
      original_price: 3200000,
      rank: "AR 60",
      level: 60,
      heroes_count: 32,
      skins_count: 15,
      server: "Asia",
      win_rate: null,
      status: "available",
      is_featured: true,
      thumbnail_url:
        "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=600&auto=format&fit=crop",
      images: [],
      view_count: 852,
      favorite_count: 45,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: {
        id: "seller-2",
        username: "GachaMaster",
        full_name: "Budi Santoso",
        avatar_url: null,
        bio: "Genshin & HSR enthusiast",
        whatsapp: "628987654321",
        is_seller: true,
        total_sales: 88,
        rating_avg: 4.8,
        created_at: "",
        updated_at: "",
      },
      categories: {
        id: 3,
        name: "Genshin Impact",
        slug: "genshin-impact",
        icon_url: null,
        banner_url: null,
        description: null,
        is_popular: true,
        account_count: 0,
        created_at: "",
      },
    },
    {
      id: "demo-3",
      seller_id: "seller-3",
      category_id: 2,
      title: "PUBG Mobile Level 78 - M416 Glacier Max + Akm Glacier Lv.4!",
      description:
        "PUBGM sultan Glacier skin idaman semua orang! M416 Glacier Level Max (hit effect), AKM Glacier Level 4.",
      price: 1999000,
      original_price: null,
      rank: "Ace Master",
      level: 78,
      heroes_count: null,
      skins_count: 185,
      server: "Asia",
      win_rate: null,
      status: "available",
      is_featured: true,
      thumbnail_url:
        "https://images.unsplash.com/photo-1589241062272-c0a000072dfa?q=80&w=600&auto=format&fit=crop",
      images: [],
      view_count: 1105,
      favorite_count: 67,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: {
        id: "seller-3",
        username: "AkmStore",
        full_name: "Yanto Gaming",
        avatar_url: null,
        bio: "Spesialis PUBG & FPS Games",
        whatsapp: "628555444333",
        is_seller: true,
        total_sales: 50,
        rating_avg: 4.7,
        created_at: "",
        updated_at: "",
      },
      categories: {
        id: 2,
        name: "PUBG Mobile",
        slug: "pubg-mobile",
        icon_url: null,
        banner_url: null,
        description: null,
        is_popular: true,
        account_count: 0,
        created_at: "",
      },
    },
    {
      id: "demo-4",
      seller_id: "seller-4",
      category_id: 5,
      title: "Valorant Radiant Peak - Kuronami Vandal & Reaver Sheriff!",
      description:
        "Akun Valorant mantap, skin premium Kuronami Vandal, Reaver Vandal & Sheriff, Prime Phantom, RGX Blade.",
      price: 850000,
      original_price: 1100000,
      rank: "Ascendant 3",
      level: 142,
      heroes_count: 22,
      skins_count: 42,
      server: "AP / Asia",
      win_rate: null,
      status: "available",
      is_featured: true,
      thumbnail_url:
        "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop",
      images: [],
      view_count: 512,
      favorite_count: 23,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: {
        id: "seller-4",
        username: "ValoShopId",
        full_name: "Rendy",
        avatar_url: null,
        bio: "Jual beli akun valorant 100% amanah",
        whatsapp: "628999000111",
        is_seller: true,
        total_sales: 31,
        rating_avg: 4.9,
        created_at: "",
        updated_at: "",
      },
      categories: {
        id: 5,
        name: "Valorant",
        slug: "valorant",
        icon_url: null,
        banner_url: null,
        description: null,
        is_popular: true,
        account_count: 0,
        created_at: "",
      },
    },
    {
      id: "demo-5",
      seller_id: "seller-1",
      category_id: 1,
      title: "MLBB Epic Murah - Skin Layla Blue Specter & Saber Onimaru!",
      description:
        "Skin collector saber dan skin super langka Blue Specter Layla.",
      price: 250000,
      original_price: 450000,
      rank: "Epic II",
      level: 45,
      heroes_count: 60,
      skins_count: 85,
      server: "ID",
      win_rate: 55.4,
      status: "available",
      is_featured: false,
      thumbnail_url: null,
      images: [],
      view_count: 120,
      favorite_count: 5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: {
        id: "seller-1",
        username: "RianSultanStore",
        full_name: "Rian Hidayat",
        avatar_url: null,
        bio: "Penjual akun game trusted sejak 2021",
        whatsapp: "628123456789",
        is_seller: true,
        total_sales: 142,
        rating_avg: 4.9,
        created_at: "",
        updated_at: "",
      },
      categories: {
        id: 1,
        name: "Mobile Legends",
        slug: "mobile-legends",
        icon_url: null,
        banner_url: null,
        description: null,
        is_popular: true,
        account_count: 0,
        created_at: "",
      },
    },
  ];

  useEffect(() => {
    async function initSearch() {
      // 1. Fetch categories
      const { data: catData } = await supabase.from("categories").select("*");
      setCategories(
        catData && catData.length > 0 ? catData : fallbackCategories,
      );

      // 2. Fetch accounts
      const { data: accData } = await supabase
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
        .order("created_at", { ascending: false });

      const finalAccounts =
        accData && accData.length > 0 ? accData : fallbackAccounts;
      setAccounts(finalAccounts);
      setFilteredAccounts(finalAccounts);
      setLoading(false);
    }

    initSearch();
  }, []);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);

    let results = [...accounts];

    // Filter Keyword
    if (keyword.trim()) {
      const lowerKeyword = keyword.toLowerCase();
      results = results.filter(
        (acc) =>
          acc.title.toLowerCase().includes(lowerKeyword) ||
          (acc.description &&
            acc.description.toLowerCase().includes(lowerKeyword)),
      );
    }

    // Filter Category
    if (selectedCategory) {
      results = results.filter(
        (acc) => acc.category_id === Number(selectedCategory),
      );
    }

    // Filter Price Min
    if (minPrice) {
      results = results.filter((acc) => Number(acc.price) >= Number(minPrice));
    }

    // Filter Price Max
    if (maxPrice) {
      results = results.filter((acc) => Number(acc.price) <= Number(maxPrice));
    }

    setFilteredAccounts(results);
    setLoading(false);
  };

  const handleClearFilters = () => {
    setKeyword("");
    setSelectedCategory("");
    setMinPrice("");
    setMaxPrice("");
    setFilteredAccounts(accounts);
  };

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans transition-colors duration-300">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Banner Section */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white mb-3">
            Pencarian Akun Game Premium
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 text-sm max-w-xl">
            Gunakan filter lanjutan untuk menemukan akun game impian Anda dengan
            spesifikasi, server, dan harga yang pas.
          </p>
        </div>

        {/* Search & Filter layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters sidebar */}
          <div className="lg:col-span-1 bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 self-start backdrop-blur-md shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 mb-6">
              <span className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
                <SlidersHorizontal className="h-4.5 w-4.5 text-green-400" />
                Filter Pencarian
              </span>
              <button
                onClick={handleClearFilters}
                className="text-xs text-neutral-500 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 transition"
                title="Reset semua filter"
              >
                <Trash2 className="h-3 w-3" />
                Reset
              </button>
            </div>

            <form onSubmit={handleSearch} className="space-y-6">
              {/* Category Filter */}
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Gamepad2 className="h-3.5 w-3.5 text-green-400" />
                  Kategori Game
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none"
                >
                  <option value="">Semua Game</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Filter */}
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Coins className="h-3.5 w-3.5 text-green-400" />
                  Rentang Harga (Rp)
                </label>
                <div className="space-y-3">
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-neutral-500 text-sm">
                      Rp
                    </span>
                    <input
                      type="number"
                      placeholder="Harga Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-neutral-500 text-sm">
                      Rp
                    </span>
                    <input
                      type="number"
                      placeholder="Harga Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm flex items-center justify-center gap-1.5"
              >
                <SearchIcon className="h-4.5 w-4.5" />
                Cari Akun
              </button>
            </form>
          </div>

          {/* Results Grid */}
          <div className="lg:col-span-3">
            {/* Search Input Topbar */}
            <form onSubmit={handleSearch} className="mb-6 flex gap-3">
              <div className="relative flex-grow">
                <SearchIcon className="absolute left-4 top-3.5 h-5 w-5 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Ketik judul akun, spesifikasi, atau kata kunci..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-12 pr-4 py-3.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none backdrop-blur-md placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
                />
              </div>
              <button
                type="submit"
                className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-green-400 dark:hover:border-green-500/50 hover:bg-white dark:hover:bg-neutral-800 text-neutral-800 dark:text-white px-6 rounded-xl font-semibold transition text-sm flex items-center gap-1"
              >
                Cari
              </button>
            </form>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-neutral-500 dark:text-neutral-400 text-sm">
                  Sedang mencari akun game...
                </p>
              </div>
            ) : filteredAccounts.length > 0 ? (
              <div>
                <div className="mb-4 text-xs font-semibold text-neutral-500 dark:text-neutral-500 uppercase tracking-wider">
                  Ditemukan {filteredAccounts.length} akun
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAccounts.map((account) => (
                    <AccountCard key={account.id} account={account} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center border border-dashed border-neutral-300 dark:border-neutral-800 rounded-2xl py-20 px-4 text-center">
                <Gamepad2 className="h-12 w-12 text-neutral-400 dark:text-neutral-600 mb-4" />
                <h3 className="font-bold text-lg text-neutral-700 dark:text-neutral-300 mb-1">
                  Akun Tidak Ditemukan
                </h3>
                <p className="text-neutral-500 dark:text-neutral-500 text-sm max-w-sm">
                  Coba kurangi filter atau ganti kata kunci pencarian Anda.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="mt-6 px-4 py-2 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-green-600 dark:text-green-400 font-semibold rounded-xl text-xs border border-neutral-200 dark:border-neutral-800 transition"
                >
                  Reset Pencarian
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Search() {
  return (
    <Suspense
      fallback={
        <div className="bg-white dark:bg-black min-h-screen text-white flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
