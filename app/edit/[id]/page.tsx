"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useParams } from "next/navigation";
import {
  Gamepad2,
  Coins,
  ShieldAlert,
  Sparkles,
  Save,
  Image as ImageIcon,
} from "lucide-react";
import { Category } from "@/lib/types";
import toast, { Toaster } from "react-hot-toast";

export default function EditAccountPage() {
  const supabase = createClient();
  const router = useRouter();
  const params = useParams();
  const accountId = params.id as string;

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
  const [status, setStatus] = useState("available");

  const [thumbnailUrl, setThumbnailUrl] = useState("");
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
  ];

  useEffect(() => {
    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Silakan login terlebih dahulu!");
        router.push("/login");
        return;
      }
      setUser(session.user);

      // Fetch Categories
      const { data: catData } = await supabase.from("categories").select("*");
      setCategories(
        catData && catData.length > 0 ? catData : fallbackCategories,
      );

      // Fetch Account Data
      const { data: accountData, error } = await supabase
        .from("accounts")
        .select("*")
        .eq("id", accountId)
        .single();

      if (error || !accountData) {
        toast.error("Akun tidak ditemukan!");
        router.push("/profile");
        return;
      }

      // Check if user is the owner
      if (accountData.seller_id !== session.user.id) {
        toast.error("Anda tidak memiliki akses untuk mengedit akun ini!");
        router.push("/profile");
        return;
      }

      // Pre-fill fields
      setTitle(accountData.title || "");
      setCategoryId(String(accountData.category_id));
      setPrice(String(accountData.price || ""));
      setOriginalPrice(
        accountData.original_price ? String(accountData.original_price) : "",
      );
      setRank(accountData.rank || "");
      setLevel(accountData.level ? String(accountData.level) : "");
      setHeroesCount(
        accountData.heroes_count ? String(accountData.heroes_count) : "",
      );
      setSkinsCount(
        accountData.skins_count ? String(accountData.skins_count) : "",
      );
      setServer(accountData.server || "");
      setWinRate(accountData.win_rate ? String(accountData.win_rate) : "");
      setDescription(accountData.description || "");
      setStatus(accountData.status || "available");
      setThumbnailUrl(accountData.thumbnail_url || "");

      setLoading(false);
    }

    init();
  }, [accountId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    let finalThumbnailUrl = thumbnailUrl;

    try {
      // 1. Handle image upload if a new file is chosen
      if (thumbnailFile) {
        const fileExt = thumbnailFile.name.split(".").pop();
        const fileName = `${user.id}-edited-${Date.now()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("account-images")
          .upload(filePath, thumbnailFile);

        if (uploadError) {
          throw new Error("Gagal mengunggah gambar produk!");
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("account-images").getPublicUrl(filePath);

        finalThumbnailUrl = publicUrl;
      }

      // 2. Update account in DB
      const { error: updateError } = await supabase
        .from("accounts")
        .update({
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
          status: status,
          thumbnail_url: finalThumbnailUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", accountId)
        .eq("seller_id", user.id); // Extra safety check

      if (updateError) {
        throw updateError;
      }

      toast.success("Postingan akun berhasil diperbarui!");
      router.push("/profile");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Gagal memperbarui iklan akun!");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans transition-colors duration-300">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-800 dark:text-white mb-2">
            Edit Iklan Akun
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm max-w-lg mx-auto">
            Perbarui detail akun game Anda atau ubah status menjadi terjual.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-10 shadow-xl"
        >
          {/* Section 1: Main info */}
          <div>
            <h3 className="font-extrabold text-lg text-neutral-800 dark:text-neutral-200 mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-green-500" />
              1. Informasi Utama & Status
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Judul Iklan Listing *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Akun MLBB Sultan 10 Legend"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Kategori Game *
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm outline-none transition"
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

            <div>
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                Status Penjualan *
              </label>
              <select
                required
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm outline-none transition font-bold"
              >
                <option value="available">🟢 Tersedia (Bisa Dibeli)</option>
                <option value="sold">🔴 Terjual (Habis)</option>
                <option value="pending">🟡 Menunggu Pembayaran</option>
              </select>
            </div>
          </div>

          {/* Section 2: Account details */}
          <div>
            <h3 className="font-extrabold text-lg text-neutral-800 dark:text-neutral-200 mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-green-500" />
              2. Spesifikasi Detail Akun Game
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Rank Terakhir
                </label>
                <input
                  type="text"
                  placeholder="Mythic / Ace"
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Level
                </label>
                <input
                  type="number"
                  placeholder="75"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Jumlah Hero
                </label>
                <input
                  type="number"
                  placeholder="110"
                  value={heroesCount}
                  onChange={(e) => setHeroesCount(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Jumlah Skin
                </label>
                <input
                  type="number"
                  placeholder="250"
                  value={skinsCount}
                  onChange={(e) => setSkinsCount(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Server
                </label>
                <input
                  type="text"
                  placeholder="ID / Asia"
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Win Rate %
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="65.5"
                  value={winRate}
                  onChange={(e) => setWinRate(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & media */}
          <div>
            <h3 className="font-extrabold text-lg text-neutral-800 dark:text-neutral-200 mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2">
              <Coins className="h-5 w-5 text-green-500" />
              3. Harga & Foto Akun
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Harga Jual (Rp) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-neutral-400 font-semibold">
                    Rp
                  </span>
                  <input
                    type="number"
                    required
                    placeholder="Harga Bersih"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                  Harga Coret / Asli (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-neutral-400 font-semibold">
                    Rp
                  </span>
                  <input
                    type="number"
                    placeholder="Harga Sebelum Diskon"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Thumbnail upload */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                Gambar Banner Utama (Biarkan kosong jika tidak diubah)
              </label>

              {thumbnailUrl && !thumbnailFile && (
                <div className="mb-3 relative w-32 h-24 rounded-lg overflow-hidden border border-neutral-300 dark:border-neutral-700">
                  <img
                    src={thumbnailUrl}
                    alt="Current thumbnail"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="relative border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-black/60 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-green-500/50 transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setThumbnailFile(file);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <ImageIcon className="h-8 w-8 text-neutral-400 mb-2" />
                <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  {thumbnailFile
                    ? thumbnailFile.name
                    : "Klik untuk mengubah gambar (Maks 5MB)"}
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
                Deskripsi Lengkap / Keterangan Tambahan
              </label>
              <textarea
                rows={5}
                placeholder="Jelaskan detail spesifikasi item, dsb..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-3 text-sm outline-none resize-none"
              />
            </div>
          </div>

          {/* Submitting buttons */}
          <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="h-4.5 w-4.5" /> Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
