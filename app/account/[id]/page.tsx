"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Account, Review } from "@/lib/types";
import {
  Trophy,
  ShieldCheck,
  Sparkles,
  User,
  Calendar,
  MapPin,
  Eye,
  ArrowLeft,
  MessageSquare,
  ShoppingCart,
  ShoppingBag,
  LogIn,
} from "lucide-react";
import StarRating from "@/components/StarRating";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

interface PageProps {
  params: Promise<{ id: string }>;
}

// CartItem type stored in localStorage
interface CartItem {
  id: string;
  title: string;
  price: number;
  original_price?: number | null;
  thumbnail_url?: string | null;
  category_name?: string;
  server?: string | null;
  seller_name?: string;
}

export default function AccountDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const accountId = resolvedParams.id;
  const supabase = createClient();
  const router = useRouter();

  const [account, setAccount] = useState<Account | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInCart, setIsInCart] = useState(false);

  // Fallback Popular Accounts details (matching Home and Search recommendations)
  const fallbackAccounts: Record<string, Account> = {
    "demo-1": {
      id: "demo-1",
      seller_id: "seller-1",
      category_id: 1,
      title: "MLBB Mythical Glory 120 Stars - Skin Collector & 10 Legend!",
      description:
        "Akun sultan MLBB level max, hero lengkap, skin collector Granger & Gusion, legend Gusion & Lesley, WR tinggi 68%. Aman dan legal. Akun raw tangan pertama, tidak pernah ada catatan pelanggaran atau cheat. Siap langsung dimainkan untuk push rank ke tingkat tertinggi.",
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
        bio: "Penjual akun game mobile tepercaya & fast response sejak 2021. Spesialis akun sultan MLBB & PUBG Mobile berkualitas tinggi dengan jaminan anti hackback.",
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
    "demo-2": {
      id: "demo-2",
      seller_id: "seller-2",
      category_id: 3,
      title: "Genshin Impact AR 60 - C6 Furina + C2 Nahida Full Sign!",
      description:
        "Akun sultan Asia AR 60. Furina C6 R1, Nahida C2 R1, Zhongli, Raiden Shogun, dan banyak lagi karakter tier-S. Artifact wangi, resin melimpah. Semua map sudah 100% exploration, sangat cocok untuk kolektor game RPG premium.",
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
        bio: "Genshin & HSR enthusiast. Menyediakan akun turn-key siap pakai dengan gacha premium bintang 5 paling wangi.",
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
    "demo-3": {
      id: "demo-3",
      seller_id: "seller-3",
      category_id: 2,
      title: "PUBG Mobile Level 78 - M416 Glacier Max + Akm Glacier Lv.4!",
      description:
        "PUBGM sultan Glacier skin idaman semua orang! M416 Glacier Level Max (hit effect), AKM Glacier Level 4 (kill message), set baju mythic kece. Akun aman jaya log social media tunggal link email ready.",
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
        bio: "Spesialis PUBG & FPS Games. Menjamin pasokan akun shooter kompetitif berkinerja tinggi untuk kesenangan bermain game optimal.",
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
    "demo-4": {
      id: "demo-4",
      seller_id: "seller-4",
      category_id: 5,
      title: "Valorant Radiant Peak - Kuronami Vandal & Reaver Sheriff!",
      description:
        "Akun Valorant mantap, skin premium Kuronami Vandal, Reaver Vandal & Sheriff, Prime Phantom, RGX Blade. Akun super wangi siap kompetitif. Level tinggi, MMR wangi siap dimainkan solo queue.",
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
        bio: "Jual beli akun valorant 100% amanah. Garansi klaim penuh apabila terdapat masalah login di kemudian hari.",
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
  };

  // Fallback Reviews
  const fallbackReviews: Review[] = [
    {
      id: "rev-1",
      account_id: "demo-1",
      reviewer_id: "user-1",
      seller_id: "seller-1",
      rating: 5,
      comment:
        "Proses cepat dan amanah! Semua spesifikasi skin collector yang dipasang 100% valid dan terbukti premium. Terima kasih atas transaksinya!",
      media_urls: [],
      media_types: [],
      is_verified_purchase: true,
      created_at: new Date().toISOString(),
      profiles: {
        id: "user-1",
        username: "dandi_gamer",
        full_name: "Dandi Pratama",
        avatar_url: null,
        bio: null,
        whatsapp: null,
        is_seller: false,
        total_sales: 0,
        rating_avg: 0,
        created_at: "",
        updated_at: "",
      },
    },
  ];

  useEffect(() => {
    async function getAccountDetail() {
      // Try to fetch from DB
      const { data: dbAccount } = await supabase
        .from("accounts")
        .select(
          `
          *,
          profiles (
            id,
            username,
            full_name,
            avatar_url,
            bio,
            whatsapp,
            rating_avg,
            total_sales
          ),
          categories (
            id,
            name,
            slug
          )
        `,
        )
        .eq("id", accountId)
        .single();

      if (dbAccount) {
        setAccount(dbAccount);

        // Fetch reviews for this seller
        const { data: dbReviews } = await supabase
          .from("reviews")
          .select(
            `
            *,
            profiles (
              id,
              username,
              full_name,
              avatar_url
            )
          `,
          )
          .eq("seller_id", dbAccount.seller_id)
          .order("created_at", { ascending: false });

        setReviews(dbReviews || []);
      } else {
        // Fallback to in-memory demo account
        const fallbackAcc = fallbackAccounts[accountId];
        if (fallbackAcc) {
          setAccount(fallbackAcc);
          setReviews(fallbackReviews);
        } else {
          // If not found, redirect
          toast.error("Akun game tidak ditemukan!");
          router.push("/search");
        }
      }
      setLoading(false);
    }

    getAccountDetail();

    // Check if already in cart
    try {
      const cartItems: CartItem[] = JSON.parse(
        localStorage.getItem("cart") || "[]",
      );
      setIsInCart(cartItems.some((item) => item.id === accountId));
    } catch (e) {
      setIsInCart(false);
    }
  }, [accountId]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white flex items-center justify-center transition-colors duration-300">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!account) return null;

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getFallbackBanner = (slug: string) => {
    switch (slug) {
      case "mobile-legends":
        return "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop";
      case "pubg-mobile":
        return "https://images.unsplash.com/photo-1589241062272-c0a000072dfa?q=80&w=600&auto=format&fit=crop";
      case "genshin-impact":
        return "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=600&auto=format&fit=crop";
      default:
        return "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop";
    }
  };

  const mainImage =
    account.thumbnail_url ||
    getFallbackBanner(account.categories?.slug || "general");

  // --- Cek Login sebelum beli/cart ---
  const requireLogin = async (): Promise<boolean> => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      toast.error(
        "Silakan login terlebih dahulu untuk melanjutkan transaksi!",
        { icon: "🔐" },
      );
      setTimeout(() => router.push(`/login`), 1200);
      return false;
    }
    return true;
  };

  // --- Tambah ke Keranjang ---
  const handleAddToCart = async () => {
    const loggedIn = await requireLogin();
    if (!loggedIn) return;

    try {
      const cartItems: CartItem[] = JSON.parse(
        localStorage.getItem("cart") || "[]",
      );
      const alreadyInCart = cartItems.some((item) => item.id === account.id);

      if (alreadyInCart) {
        toast("Akun ini sudah ada di keranjang belanja kamu!", { icon: "🛒" });
        return;
      }

      const newItem: CartItem = {
        id: account.id,
        title: account.title,
        price: Number(account.price),
        original_price: account.original_price
          ? Number(account.original_price)
          : null,
        thumbnail_url: account.thumbnail_url || mainImage,
        category_name: account.categories?.name,
        server: account.server,
        seller_name: account.profiles?.full_name || account.profiles?.username,
      };

      cartItems.push(newItem);
      localStorage.setItem("cart", JSON.stringify(cartItems));
      window.dispatchEvent(new Event("cart-updated"));
      setIsInCart(true);
      toast.success("Berhasil ditambahkan ke keranjang! 🛒");
    } catch (e) {
      toast.error("Gagal menambahkan ke keranjang!");
    }
  };

  // --- Beli Sekarang (Add to cart then go to cart) ---
  const handleBuyNow = async () => {
    const loggedIn = await requireLogin();
    if (!loggedIn) return;

    try {
      const cartItems: CartItem[] = JSON.parse(
        localStorage.getItem("cart") || "[]",
      );
      const alreadyInCart = cartItems.some((item) => item.id === account.id);

      if (!alreadyInCart) {
        const newItem: CartItem = {
          id: account.id,
          title: account.title,
          price: Number(account.price),
          original_price: account.original_price
            ? Number(account.original_price)
            : null,
          thumbnail_url: account.thumbnail_url || mainImage,
          category_name: account.categories?.name,
          server: account.server,
          seller_name:
            account.profiles?.full_name || account.profiles?.username,
        };
        cartItems.push(newItem);
        localStorage.setItem("cart", JSON.stringify(cartItems));
        window.dispatchEvent(new Event("cart-updated"));
      }

      router.push("/cart");
    } catch (e) {
      toast.error("Terjadi kesalahan, silakan coba lagi!");
    }
  };

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans transition-colors duration-300">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Back Link */}
        <Link
          href="/search"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400 hover:text-green-600 dark:hover:text-green-400 mb-8 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Pencarian
        </Link>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Account details (left/middle) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Title Card */}
            <div className="bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                {account.categories && (
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-950/60 border border-green-200 dark:border-green-500/20 rounded-md">
                    {account.categories.name}
                  </span>
                )}
                {account.server && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 bg-neutral-100 dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-md">
                    <MapPin className="h-3 w-3 text-neutral-400" />
                    {account.server}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 dark:text-white leading-tight mb-4">
                {account.title}
              </h1>

              {/* View stats */}
              <div className="flex items-center gap-4 text-xs text-neutral-500">
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4" /> {account.view_count || 120}{" "}
                  Dilihat
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> Diiklankan{" "}
                  {new Date(account.created_at).toLocaleDateString("id-ID")}
                </span>
              </div>
            </div>

            {/* Thumbnail Display */}
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-200 dark:border-neutral-850 shadow-2xl relative">
              <img
                src={mainImage}
                alt={account.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Specs Grid */}
            <div className="bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md shadow-sm">
              <h3 className="font-extrabold text-lg text-neutral-800 dark:text-neutral-200 mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800/80">
                Spesifikasi Akun Game
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {account.rank && (
                  <div className="bg-white dark:bg-black p-4 rounded-xl border border-neutral-200 dark:border-neutral-850 text-center flex flex-col items-center">
                    <Trophy className="h-5 w-5 text-amber-500 mb-2" />
                    <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-0.5">
                      Rank
                    </span>
                    <span className="text-sm font-black text-neutral-800 dark:text-neutral-200">
                      {account.rank}
                    </span>
                  </div>
                )}
                <div className="bg-white dark:bg-black p-4 rounded-xl border border-neutral-200 dark:border-neutral-850 text-center flex flex-col items-center">
                  <ShieldCheck className="h-5 w-5 text-emerald-500 mb-2" />
                  <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-0.5">
                    Level
                  </span>
                  <span className="text-sm font-black text-neutral-800 dark:text-neutral-200">
                    {account.level || "Max"}
                  </span>
                </div>
                {account.heroes_count !== null && (
                  <div className="bg-white dark:bg-black p-4 rounded-xl border border-neutral-200 dark:border-neutral-850 text-center flex flex-col items-center">
                    <Sparkles className="h-5 w-5 text-green-500 mb-2" />
                    <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-0.5">
                      Total Hero
                    </span>
                    <span className="text-sm font-black text-neutral-800 dark:text-neutral-200">
                      {account.heroes_count}
                    </span>
                  </div>
                )}
                {account.skins_count !== null && (
                  <div className="bg-white dark:bg-black p-4 rounded-xl border border-neutral-200 dark:border-neutral-850 text-center flex flex-col items-center">
                    <Sparkles className="h-5 w-5 text-emerald-500 mb-2" />
                    <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-0.5">
                      Total Skin
                    </span>
                    <span className="text-sm font-black text-neutral-800 dark:text-neutral-200">
                      {account.skins_count}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Description Card */}
            <div className="bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md shadow-sm">
              <h3 className="font-extrabold text-lg text-neutral-800 dark:text-neutral-200 mb-4 pb-2 border-b border-neutral-200 dark:border-neutral-800/80">
                Deskripsi Lengkap Penjual
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed whitespace-pre-wrap">
                {account.description ||
                  "Tidak ada deskripsi tambahan untuk produk ini."}
              </p>
            </div>
          </div>

          {/* Sidebar checkout/seller details (right) */}
          <div className="lg:col-span-1 space-y-6">
            {/* Price buy card */}
            <div className="bg-gradient-to-tr from-white to-green-50 dark:from-neutral-900 dark:to-emerald-950/40 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md sticky top-28 shadow-xl shadow-green-950/5">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 font-semibold block mb-1">
                Harga Akun
              </span>
              <div className="flex items-baseline gap-2 mb-5">
                <span className="text-3xl font-black text-green-600 dark:text-green-400 leading-none">
                  {formatPrice(Number(account.price))}
                </span>
                {account.original_price && (
                  <span className="text-sm text-neutral-400 line-through leading-none">
                    {formatPrice(Number(account.original_price))}
                  </span>
                )}
              </div>

              {/* Secure transactional badge */}
              <div className="bg-white dark:bg-black/60 border border-neutral-200 dark:border-neutral-850 p-3.5 rounded-xl mb-5 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-neutral-700 dark:text-neutral-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                  Transaksi 100% Bergaransi
                </div>
                <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed text-[11px]">
                  Hubungi admin untuk proses pembelian. Admin kami akan
                  memverifikasi akun dan membantu proses serah terima.
                </p>
              </div>

              {/* Buy Now CTA */}
              <button
                onClick={handleBuyNow}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3.5 rounded-xl text-sm transition duration-300 text-center shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 mb-3"
              >
                <ShoppingBag className="h-4 w-4" /> Beli Sekarang
              </button>

              {/* Add to cart secondary */}
              <button
                onClick={handleAddToCart}
                disabled={isInCart}
                className={`w-full font-bold py-3 rounded-xl text-sm transition duration-300 text-center flex items-center justify-center gap-2 border ${
                  isInCart
                    ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 cursor-not-allowed"
                    : "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-green-400 dark:hover:border-green-500 hover:text-green-650 dark:hover:text-green-400 hover:scale-[1.01] active:scale-95"
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                {isInCart ? "✓ Sudah di Keranjang" : "Tambah ke Keranjang"}
              </button>

              {/* Login reminder for guests */}
              <p className="text-center text-[10px] text-neutral-400 mt-3 flex items-center justify-center gap-1">
                <LogIn className="h-3 w-3" />
                Login diperlukan untuk melakukan transaksi
              </p>
            </div>

            {/* Seller profile bio card */}
            {account.profiles && (
              <div className="bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md shadow-sm">
                <h4 className="font-extrabold text-sm text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-4">
                  Profil Penjual
                </h4>

                <div className="flex items-center space-x-3.5 mb-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-950 border border-green-200 dark:border-green-500/20 flex items-center justify-center font-black text-green-600 dark:text-green-300 overflow-hidden">
                    {account.profiles.avatar_url ? (
                      <img
                        src={account.profiles.avatar_url}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-green-600 dark:text-green-400" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-neutral-800 dark:text-neutral-100 leading-tight">
                      {account.profiles.full_name || account.profiles.username}
                    </h4>
                    <span className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider">
                      Penjual Terverifikasi
                    </span>
                  </div>
                </div>

                {/* Rating average & sales */}
                <div className="grid grid-cols-2 gap-3 mb-4 bg-white dark:bg-black/60 p-3 rounded-xl border border-neutral-200 dark:border-neutral-850/80 text-center">
                  <div>
                    <span className="block text-xs text-neutral-500 mb-0.5">
                      Rating Toko
                    </span>
                    <span className="font-black text-neutral-800 dark:text-neutral-200 text-sm flex items-center justify-center gap-1">
                      ⭐ {account.profiles.rating_avg || "4.9"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-neutral-500 mb-0.5">
                      Total Penjualan
                    </span>
                    <span className="font-black text-neutral-800 dark:text-neutral-200 text-sm">
                      {account.profiles.total_sales || "12"} Transaksi
                    </span>
                  </div>
                </div>

                {/* Seller BIO */}
                {account.profiles.bio && (
                  <div className="mt-3 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed border-t border-neutral-200 dark:border-neutral-800/80 pt-3">
                    <span className="font-bold text-neutral-600 dark:text-neutral-300 block mb-1">
                      Biodata Toko:
                    </span>
                    <p className="italic">"{account.profiles.bio}"</p>
                  </div>
                )}
              </div>
            )}

            {/* Seller Reviews Card */}
            {reviews.length > 0 && (
              <div className="bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md shadow-sm">
                <h4 className="font-extrabold text-sm text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4" /> Ulasan Toko (
                  {reviews.length})
                </h4>

                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="border-b border-neutral-100 dark:border-neutral-850 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                          {rev.profiles?.username || "Gamer"}
                        </span>
                        <StarRating rating={rev.rating} size={11} />
                      </div>
                      <p className="text-neutral-500 dark:text-neutral-400 text-[11px] leading-relaxed line-clamp-2">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
