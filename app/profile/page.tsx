"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Edit,
  Gamepad2,
  PlusCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Link from "next/link";
import { Account, Category } from "@/lib/types";

export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfileAndAccounts() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Silakan login terlebih dahulu.");
        router.push("/login");
        return;
      }
      setUser(session.user);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      setProfile(profileData);

      // Ambil daftar kategori untuk mapping ID ke Nama
      const { data: catData } = await supabase.from("categories").select("*");
      if (catData) setCategories(catData);

      // Ambil daftar akun yang dijual user ini
      if (profileData?.is_seller) {
        const { data: accountsData } = await supabase
          .from("accounts")
          .select("*")
          .eq("seller_id", session.user.id)
          .order("created_at", { ascending: false });

        if (accountsData) {
          setAccounts(accountsData);
        }
      }

      setLoading(false);
    }

    loadProfileAndAccounts();
  }, []);

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        "Apakah Anda yakin ingin menghapus postingan ini secara permanen?",
      )
    )
      return;

    setDeletingId(id);
    try {
      const { error } = await supabase.from("accounts").delete().eq("id", id);
      if (error) throw error;

      setAccounts(accounts.filter((acc) => acc.id !== id));
      toast.success("Postingan berhasil dihapus.");
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal menghapus postingan.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-black min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans transition-colors duration-300 pb-20">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-neutral-100 dark:bg-neutral-900/50 rounded-3xl p-6 sm:p-10 border border-neutral-200 dark:border-neutral-800 mb-10 flex flex-col md:flex-row items-center gap-6 shadow-sm">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white dark:border-neutral-800 shadow-xl bg-green-100 dark:bg-green-900 flex items-center justify-center shrink-0">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <Gamepad2 className="h-12 w-12 text-green-600 dark:text-green-400" />
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-black text-neutral-800 dark:text-white mb-2">
              {profile?.full_name || profile?.username || "Pengguna"}
            </h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-full text-xs font-bold border border-green-200 dark:border-green-800/50">
                {profile?.is_seller ? "Penjual Resmi" : "Pembeli"}
              </span>
              <span className="text-sm text-neutral-500 dark:text-neutral-400">
                Bergabung sejak{" "}
                {new Date(profile?.created_at).toLocaleDateString("id-ID", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            {profile?.is_seller && (
              <Link
                href="/sell"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm"
              >
                <PlusCircle className="w-4 h-4" /> Tambah Jualan Baru
              </Link>
            )}
          </div>
        </div>

        {profile?.is_seller && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-800 dark:text-white mb-6 flex items-center gap-2">
              <Gamepad2 className="text-green-500" /> Daftar Postingan Jualan
              Anda
            </h2>

            {accounts.length === 0 ? (
              <div className="text-center py-20 bg-neutral-50 dark:bg-neutral-900/30 rounded-3xl border border-dashed border-neutral-300 dark:border-neutral-800">
                <Gamepad2 className="h-16 w-16 mx-auto text-neutral-300 dark:text-neutral-700 mb-4" />
                <h3 className="text-lg font-bold text-neutral-700 dark:text-neutral-300">
                  Belum ada akun yang dijual
                </h3>
                <p className="text-neutral-500 text-sm mt-2 mb-6">
                  Mulai hasilkan uang dengan menjual akun game Anda.
                </p>
                <Link
                  href="/sell"
                  className="bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-green-600/20 transition-all inline-block"
                >
                  Mulai Jualan
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {accounts.map((account) => {
                  const cat = categories.find(
                    (c) => c.id === account.category_id,
                  );
                  const isAvailable = account.status === "available";

                  return (
                    <div
                      key={account.id}
                      className="bg-white dark:bg-neutral-900/60 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-green-900/10 transition-all flex flex-col group"
                    >
                      <div className="aspect-[4/3] w-full relative overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                        {account.thumbnail_url ? (
                          <img
                            src={account.thumbnail_url}
                            alt={account.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Gamepad2 className="h-12 w-12 text-neutral-300 dark:text-neutral-700" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex gap-2">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider text-white shadow-md backdrop-blur-md ${isAvailable ? "bg-green-600/90" : "bg-red-600/90"}`}
                          >
                            {isAvailable ? "Tersedia" : "Terjual"}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col">
                        <div className="text-[10px] font-bold text-green-600 dark:text-green-400 mb-1 uppercase tracking-wider">
                          {cat?.name || "Game"}
                        </div>
                        <h3 className="text-sm font-bold text-neutral-800 dark:text-white leading-snug line-clamp-2 mb-2">
                          {account.title}
                        </h3>
                        <div className="mt-auto">
                          <div className="text-lg font-black text-green-600 dark:text-green-400 mb-4">
                            {formatRupiah(account.price)}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <Link
                              href={`/edit/${account.id}`}
                              className="bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-xs transition"
                            >
                              <Edit className="w-3.5 h-3.5" /> Edit
                            </Link>
                            <button
                              onClick={() => handleDelete(account.id)}
                              disabled={deletingId === account.id}
                              className="bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-transparent dark:border-red-500/30 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-xs transition disabled:opacity-50"
                            >
                              {deletingId === account.id ? (
                                <div className="w-3.5 h-3.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <>
                                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
