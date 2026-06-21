"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter as useNextRouter } from "next/navigation";
import {
  Gamepad2,
  Coins,
  ShieldAlert,
  Sparkles,
  Plus,
  Image as ImageIcon,
  CheckCircle,
} from "lucide-react";
import { Category } from "@/lib/types";
import toast, { Toaster } from "react-hot-toast";

export default function SellPage() {
  const supabase = createClient();
  const router = useNextRouter();

  const [user, setUser] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [rank, setRank] = useState("");
  const [level, setLevel] = useState("");
  const [heroesCount, setHeroesCount] = useState("");
  const [skinsCount, setSkinsCount] = useState("");
  const [server, setServer] = useState("ID");
  const [winRate, setWinRate] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  // Fallback Categories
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

  useEffect(() => {
    async function checkAuthAndInit() {
      // 1. Check user session
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Silakan login terlebih dahulu untuk menjual akun!");
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("is_seller")
        .eq("id", session.user.id)
        .single();

      if (!profile?.is_seller) {
        toast.error(
          "Anda harus menjadi penjual untuk dapat mengakses halaman ini!",
        );
        router.push("/");
        return;
      }

      setUser(session.user);

      // 2. Fetch categories for selector
      const { data: catData } = await supabase.from("categories").select("*");
      setCategories(
        catData && catData.length > 0 ? catData : fallbackCategories,
      );
      setLoading(false);
    }

    checkAuthAndInit();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    const toastId = toast.loading("Mengunggah gambar dan menyimpan data...");
    let uploadedThumbnailUrl = "";

    try {
      // 1. Handle image upload to `account-images` bucket if chosen
      if (thumbnailFile) {
        const fileExt = thumbnailFile.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("account-images")
          .upload(filePath, thumbnailFile);

        if (uploadError) {
          throw new Error("Gagal mengunggah gambar produk!");
        }

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("account-images").getPublicUrl(filePath);

        uploadedThumbnailUrl = publicUrl;
      }

      // 2. Insert new account into `accounts` DB
      const { error: insertError } = await supabase.from("accounts").insert({
        seller_id: user.id,
        category_id: Number(categoryId),
        title,
        description,
        price: Number(price),
        original_price: originalPrice ? Number(originalPrice) : null,
        rank: rank || null,
        level: level ? Number(level) : null,
        heroes_count: heroesCount ? Number(heroesCount) : null,
        skins_count: skinsCount ? Number(skinsCount) : null,
        server: server || "ID",
        win_rate: winRate ? Number(winRate) : null,
        status: "available",
        thumbnail_url: uploadedThumbnailUrl || null,
      });

      if (insertError) {
        throw insertError;
      }

      toast.success("Listing akun game berhasil dipasang!", { id: toastId });
      router.push("/search");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Gagal memasang iklan akun!", { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-black min-h-screen text-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen text-white font-sans">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
            Pasang Iklan Akun Game
          </h1>
          <p className="text-neutral-400 text-sm max-w-lg mx-auto">
            Isi spesifikasi lengkap akun game Anda agar menarik minat pembeli
            dengan cepat.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 sm:p-10 backdrop-blur-md shadow-2xl"
        >
          {/* Section 1: Main info */}
          <div>
            <h3 className="font-extrabold text-lg text-neutral-200 mb-6 pb-2 border-b border-neutral-800 flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-green-400" />
              1. Informasi Utama & Game
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Judul Iklan Listing *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Akun MLBB Sultan 10 Legend"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Kategori Game *
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm text-neutral-200 outline-none"
                >
                  <option value="">-- Pilih Game --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Account details */}
          <div>
            <h3 className="font-extrabold text-lg text-neutral-200 mb-6 pb-2 border-b border-neutral-800 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-green-400" />
              2. Spesifikasi Detail Akun Game (Boleh Dikosongkan)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Rank Terakhir <span className="text-[10px] text-neutral-500 normal-case">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Mythic / Ace / Radiant"
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Level Akun <span className="text-[10px] text-neutral-500 normal-case">(Opsional)</span>
                </label>
                <input
                  type="number"
                  placeholder="Contoh: 75"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Jumlah Hero <span className="text-[10px] text-neutral-500 normal-case">(Opsional)</span>
                </label>
                <input
                  type="number"
                  placeholder="Contoh: 110"
                  value={heroesCount}
                  onChange={(e) => setHeroesCount(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Jumlah Skin <span className="text-[10px] text-neutral-500 normal-case">(Opsional)</span>
                </label>
                <input
                  type="number"
                  placeholder="Contoh: 250"
                  value={skinsCount}
                  onChange={(e) => setSkinsCount(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Server Akun <span className="text-[10px] text-neutral-500 normal-case">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: ID / Asia / SEA"
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Win Rate % <span className="text-[10px] text-neutral-500 normal-case">(Opsional)</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Contoh: 65.5"
                  value={winRate}
                  onChange={(e) => setWinRate(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm text-neutral-200 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & media */}
          <div>
            <h3 className="font-extrabold text-lg text-neutral-200 mb-6 pb-2 border-b border-neutral-800 flex items-center gap-2">
              <Coins className="h-5 w-5 text-green-400" />
              3. Harga & Foto Akun
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Harga Jual (Rp) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-neutral-500 text-sm font-semibold">
                    Rp
                  </span>
                  <input
                    type="number"
                    required
                    placeholder="Masukkan Harga Bersih"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Harga Coret / Asli (Rp - Opsional)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-neutral-500 text-sm font-semibold">
                    Rp
                  </span>
                  <input
                    type="number"
                    placeholder="Masukkan Harga Awal Sebelum Diskon"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-200 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Thumbnail upload */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                Gambar Banner Utama Akun *
              </label>
              <div className="relative border border-dashed border-neutral-800 bg-black/60 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-green-500/30 transition overflow-hidden min-h-[160px]">
                <input
                  type="file"
                  required={!thumbnailFile}
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setThumbnailFile(file);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20"
                />
                
                {thumbnailFile ? (
                  <div className="absolute inset-0 z-10">
                    <img 
                      src={URL.createObjectURL(thumbnailFile)} 
                      alt="Preview" 
                      className="w-full h-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
                      <CheckCircle className="h-10 w-10 text-green-400 mb-2" />
                      <span className="text-xs font-bold text-white shadow-sm">
                        {thumbnailFile.name}
                      </span>
                      <span className="text-[10px] text-neutral-300 mt-1 cursor-pointer underline relative z-30" onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setThumbnailFile(null);
                      }}>
                        Ganti Gambar
                      </span>
                    </div>
                  </div>
                ) : (
                  <>
                    <ImageIcon className="h-8 w-8 text-neutral-500 mb-2 relative z-10" />
                    <span className="text-xs font-bold text-neutral-300 relative z-10">
                      Pilih file gambar screenshot profil/inventory akun game
                    </span>
                    <span className="text-[10px] text-neutral-500 mt-1 relative z-10">
                      Maks 5MB (.jpg, .png, .webp)
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                Deskripsi Lengkap / Keterangan Tambahan
              </label>
              <textarea
                rows={5}
                placeholder="Jelaskan detail skin collector, spesifikasi item langka, riwayat rank, log masuk sosial media, dan informasi keamanan serah terima..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black border border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm text-neutral-200 outline-none resize-none placeholder:text-neutral-700"
              />
            </div>
          </div>

          {/* Submitting buttons */}
          <div className="pt-6 border-t border-neutral-800 flex items-center justify-between gap-4">
            <span className="text-[11px] text-neutral-500 flex items-center gap-1">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Semua listing akan dipantau oleh admin guna mencegah
              penyalahgunaan.
            </span>

            <button
              type="submit"
              disabled={submitting}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 min-w-[160px]"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Plus className="h-4.5 w-4.5" /> Pasang Iklan Akun
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
