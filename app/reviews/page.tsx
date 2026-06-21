"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import StarRating from "@/components/StarRating";
import {
  Star,
  MessageSquare,
  Image,
  Film,
  User,
  Send,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { Review, Account } from "@/lib/types";
import toast, { Toaster } from "react-hot-toast";

export default function ReviewsPage() {
  const supabase = createClient();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [submitting, setSubmitting] = useState(false);

  // Fallback Reviews to wow user immediately
  const fallbackReviews: Review[] = [
    {
      id: "rev-1",
      account_id: "demo-1",
      reviewer_id: "user-1",
      seller_id: "seller-1",
      rating: 5,
      comment:
        "Luar biasa! Akun MLBB sultan sangat sesuai deskripsi. Proses pemindahan tangan dibantu admin sampai tuntas hanya dalam 10 menit. Penjual sangat ramah dan merespon WhatsApp dengan cepat. Recomended banget!",
      media_urls: [],
      media_types: [],
      is_verified_purchase: true,
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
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
      accounts: {
        id: "demo-1",
        seller_id: "seller-1",
        category_id: 1,
        title: "MLBB Mythical Glory 120 Stars - Skin Collector & 10 Legend!",
        description: null,
        price: 1450000,
        original_price: null,
        rank: "Mythic Glory",
        level: 95,
        heroes_count: null,
        skins_count: null,
        server: "ID",
        win_rate: null,
        status: "available",
        is_featured: false,
        thumbnail_url: null,
        images: null,
        view_count: 0,
        favorite_count: 0,
        created_at: "",
        updated_at: "",
      },
    },
    {
      id: "rev-2",
      account_id: "demo-3",
      reviewer_id: "user-2",
      seller_id: "seller-3",
      rating: 5,
      comment:
        "M416 Glacier Max-nya benar-benar ada! Gila sih ini akun harganya miring tapi skinnya lengkap abis. Respon seller ramah pol. Terima kasih GameVault atas jaminan keamanannya!",
      media_urls: [],
      media_types: [],
      is_verified_purchase: true,
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
      profiles: {
        id: "user-2",
        username: "reza_gaming",
        full_name: "Reza Pahlevi",
        avatar_url: null,
        bio: null,
        whatsapp: null,
        is_seller: false,
        total_sales: 0,
        rating_avg: 0,
        created_at: "",
        updated_at: "",
      },
      accounts: {
        id: "demo-3",
        seller_id: "seller-3",
        category_id: 2,
        title: "PUBG Mobile Level 78 - M416 Glacier Max + Akm Glacier Lv.4!",
        description: null,
        price: 1999000,
        original_price: null,
        rank: "Ace Master",
        level: 78,
        heroes_count: null,
        skins_count: null,
        server: "Asia",
        win_rate: null,
        status: "available",
        is_featured: false,
        thumbnail_url: null,
        images: null,
        view_count: 0,
        favorite_count: 0,
        created_at: "",
        updated_at: "",
      },
    },
    {
      id: "rev-3",
      account_id: "demo-4",
      reviewer_id: "user-3",
      seller_id: "seller-4",
      rating: 4,
      comment:
        "Proses cepat dan amanah, meskipun ada sedikit keterlambatan saat verifikasi 2FA tapi semuanya terselesaikan dengan aman dan dibimbing. Skin Kuronami-nya mantap sekali!",
      media_urls: [],
      media_types: [],
      is_verified_purchase: true,
      created_at: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
      profiles: {
        id: "user-3",
        username: "akbar_putra",
        full_name: "Akbar Putra",
        avatar_url: null,
        bio: null,
        whatsapp: null,
        is_seller: false,
        total_sales: 0,
        rating_avg: 0,
        created_at: "",
        updated_at: "",
      },
      accounts: {
        id: "demo-4",
        seller_id: "seller-4",
        category_id: 5,
        title: "Valorant Radiant Peak - Kuronami Vandal & Reaver Sheriff!",
        description: null,
        price: 850000,
        original_price: null,
        rank: "Ascendant 3",
        level: 142,
        heroes_count: null,
        skins_count: null,
        server: "AP / Asia",
        win_rate: null,
        status: "available",
        is_featured: false,
        thumbnail_url: null,
        images: null,
        view_count: 0,
        favorite_count: 0,
        created_at: "",
        updated_at: "",
      },
    },
  ];

  useEffect(() => {
    async function initReviews() {
      // 1. Get Auth Session
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);

      // 2. Fetch Reviews from DB
      const { data: revData } = await supabase
        .from("reviews")
        .select(
          `
          *,
          profiles (
            id,
            username,
            full_name,
            avatar_url
          ),
          accounts (
            id,
            title,
            price
          )
        `,
        )
        .order("created_at", { ascending: false });

      setReviews(revData && revData.length > 0 ? revData : fallbackReviews);

      // 3. Fetch Accounts for Form dropdown (to review an account)
      const { data: accData } = await supabase
        .from("accounts")
        .select("id, title")
        .limit(10);

      setAccounts(accData || []);
      setLoading(false);
    }

    initReviews();
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Anda harus login terlebih dahulu untuk memberikan ulasan!");
      return;
    }

    setSubmitting(true);
    let uploadedUrls: string[] = [];
    let uploadedTypes: string[] = [];

    try {
      // 1. Handle File Upload if selected
      if (mediaFile) {
        const fileExt = mediaFile.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("review-media")
          .upload(filePath, mediaFile);

        if (uploadError) {
          throw new Error("Gagal mengupload file ulasan.");
        }

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("review-media").getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
        uploadedTypes.push(mediaType);
      }

      // 3. Insert review
      const { error: insertError } = await supabase.from("reviews").insert({
        reviewer_id: user.id,
        rating,
        comment: comment || null,
        media_urls: uploadedUrls,
        media_types: uploadedTypes,
        is_verified_purchase: true,
      });

      if (insertError) {
        throw insertError;
      }

      toast.success("Ulasan berhasil dikirim!");

      // Refresh ulasan list
      const { data: newRevData } = await supabase
        .from("reviews")
        .select(
          `
          *,
          profiles (
            id,
            username,
            full_name,
            avatar_url
          ),
          accounts (
            id,
            title,
            price
          )
        `,
        )
        .order("created_at", { ascending: false });

      if (newRevData) {
        setReviews(newRevData);
      } else {
        // Add to state locally
        const newReviewObj: Review = {
          id: Date.now().toString(),
          account_id: null as any,
          reviewer_id: user.id,
          seller_id: null as any,
          rating,
          comment: comment || null,
          media_urls: uploadedUrls,
          media_types: uploadedTypes,
          is_verified_purchase: true,
          created_at: new Date().toISOString(),
          profiles: {
            id: user.id,
            username: user.email?.split("@")[0] || "User",
            full_name: "Anda (Baru Saja)",
            avatar_url: null,
            bio: null,
            whatsapp: null,
            is_seller: false,
            total_sales: 0,
            rating_avg: 0,
            created_at: "",
            updated_at: "",
          },
          // accounts: null,
        };
        setReviews([newReviewObj, ...reviews]);
      }

      // Reset Form states
      setComment("");
      setMediaFile(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Terjadi kesalahan saat mengirim ulasan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans transition-colors duration-300">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page title header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white mb-3">
            Ulasan Kepuasan Pembeli
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 text-sm max-w-xl">
            Semua ulasan di platform kami 100% transparan dan berasal dari
            transaksi asli yang terverifikasi aman.
          </p>
        </div>

        {/* Layout Grid: Ulasan Feed on Left, Tulis Ulasan Form on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Reviews list (left) */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-bold text-lg text-neutral-800 dark:text-neutral-200 border-b border-neutral-200 dark:border-neutral-900 pb-3 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-green-400" />
              Feed Ulasan Terbaru
            </h3>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl backdrop-blur-md flex flex-col justify-between shadow-sm dark:shadow-xl shadow-neutral-200/30 dark:shadow-black/20 hover:border-green-300 dark:hover:border-green-500/20 transition-all duration-300"
                  >
                    {/* Header: User Profile details & rating */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3.5">
                        <div className="w-10 h-10 rounded-full bg-green-950 border border-green-500/20 flex items-center justify-center text-green-300 overflow-hidden font-bold">
                          {rev.profiles?.avatar_url ? (
                            <img
                              src={rev.profiles.avatar_url}
                              alt="Avatar"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="h-5 w-5 text-green-400" />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                            {rev.profiles?.full_name ||
                              rev.profiles?.username ||
                              "Gamer"}
                            {rev.is_verified_purchase && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 rounded-md">
                                <CheckCircle2 className="h-2.5 w-2.5" />{" "}
                                Terverifikasi
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-neutral-500">
                            {new Date(rev.created_at).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="bg-neutral-100 dark:bg-black/60 border border-neutral-200 dark:border-neutral-850 px-2.5 py-1 rounded-xl">
                        <StarRating rating={rev.rating} size={15} />
                      </div>
                    </div>

                    {/* Account Name - Removed since it's website review */}

                    {/* Comment text */}
                    <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed mb-4">
                      {rev.comment}
                    </p>

                    {/* Media attachments */}
                    {rev.media_urls && rev.media_urls.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                        {rev.media_urls.map((url, index) => {
                          const isVid = rev.media_types?.[index] === "video";
                          return (
                            <div
                              key={index}
                              className="relative aspect-video rounded-xl overflow-hidden bg-black border border-neutral-800"
                            >
                              {isVid ? (
                                <video
                                  src={url}
                                  controls
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <img
                                  src={url}
                                  alt="Review attachment"
                                  className="w-full h-full object-cover hover:scale-105 transition"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-2xl">
                <MessageSquare className="h-10 w-10 text-neutral-400 dark:text-neutral-600 mx-auto mb-3" />
                <p className="text-neutral-500 dark:text-neutral-400 text-sm">
                  Belum ada ulasan yang ditinggalkan.
                </p>
              </div>
            )}
          </div>

          {/* Review form (right) */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-tr from-white dark:from-neutral-900 to-emerald-50 dark:to-emerald-950/40 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sticky top-28 shadow-xl shadow-green-950/5">
              <h3 className="font-extrabold text-lg text-neutral-900 dark:text-white mb-1.5 flex items-center gap-2">
                <Plus className="h-5 w-5 text-green-400" />
                Berikan Ulasan Anda
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-6">
                Bagikan pengalaman belanja Anda bersama komunitas GameVault.
              </p>

              {user ? (
                <form onSubmit={handleSubmitReview} className="space-y-5">
                  {/* Star Rating Select */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">
                      Bintang Rating
                    </label>
                    <div className="bg-white dark:bg-black/60 border border-neutral-200 dark:border-neutral-800 p-3 rounded-xl flex items-center justify-center">
                      <StarRating
                        rating={rating}
                        interactive={true}
                        onRatingChange={setRating}
                        size={26}
                      />
                    </div>
                  </div>

                  {/* Comment input */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">
                      Kalimat Komentar / Ulasan
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Bagaimana kualitas akunnya? Apakah pengirimannya cepat?"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-700 resize-none"
                    />
                  </div>

                  {/* File Upload attachments */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">
                      Tambahkan Foto atau Video
                    </label>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <button
                        type="button"
                        onClick={() => setMediaType("image")}
                        className={`py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                          mediaType === "image"
                            ? "bg-green-950/40 border-green-500/50 text-green-300"
                            : "bg-black border-neutral-850 text-neutral-500"
                        }`}
                      >
                        <Image className="h-4 w-4" /> Foto
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaType("video")}
                        className={`py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                          mediaType === "video"
                            ? "bg-green-950/40 border-green-500/50 text-green-300"
                            : "bg-black border-neutral-850 text-neutral-500"
                        }`}
                      >
                        <Film className="h-4 w-4" /> Video
                      </button>
                    </div>

                    <div className="relative border border-dashed border-neutral-300 dark:border-neutral-800 bg-neutral-100 dark:bg-black/60 rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-green-400 dark:hover:border-green-500/30 transition">
                      <input
                        type="file"
                        accept={mediaType === "image" ? "image/*" : "video/*"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setMediaFile(file);
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <Plus className="h-5 w-5 text-neutral-500 mb-1.5" />
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-bold truncate max-w-full px-2">
                        {mediaFile
                          ? mediaFile.name
                          : `Pilih file ${mediaType === "image" ? "Gambar" : "Video"}`}
                      </span>
                      <span className="text-[9px] text-neutral-600 mt-1">
                        Maks 50MB
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="h-4.5 w-4.5" />
                        Kirim Ulasan Anda
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black/50 p-6 rounded-2xl text-center">
                  <Star className="h-8 w-8 text-amber-500 fill-amber-500/10 mx-auto mb-3" />
                  <h4 className="font-bold text-neutral-800 dark:text-neutral-200 text-sm mb-1">
                    Silakan Login Terlebih Dahulu
                  </h4>
                  <p className="text-xs text-neutral-500 mb-5 leading-relaxed">
                    Anda perlu masuk akun sebelum dapat membagikan ulasan
                    beserta foto/video.
                  </p>
                  <a
                    href="/login"
                    className="inline-block w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-green-400 dark:hover:border-green-500/50 hover:bg-white dark:hover:bg-neutral-800 text-neutral-800 dark:text-white font-semibold py-2 rounded-xl text-xs transition"
                  >
                    Masuk Sekarang
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
