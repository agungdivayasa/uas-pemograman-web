"use client";

import Navbar from "@/components/Navbar";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Gamepad2, LogIn, Mail, Lock, User, CheckCircle } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register Specific States
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSeller, setIsSeller] = useState(false);
  const [umur, setUmur] = useState("");
  const [pekerjaan, setPekerjaan] = useState("");
  const [alamat, setAlamat] = useState("");

  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // --- LOGIN PROCESS ---
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        toast.success("Berhasil masuk! Selamat datang kembali.");
        router.push("/");
        router.refresh();
      } else {
        // --- REGISTER PROCESS ---
        if (!username || !fullName) {
          toast.error("Silakan isi semua bidang profil utama!");
          setLoading(false);
          return;
        }

        if (isSeller && (!umur || !pekerjaan || !alamat)) {
          toast.error(
            "Silakan isi semua form tambahan untuk penjual (Umur, Pekerjaan, Alamat)!",
          );
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: username.toLowerCase().replace(/\s+/g, ""),
              full_name: fullName,
              whatsapp: "",
              is_seller: isSeller,
              umur: isSeller ? umur : null,
              pekerjaan: isSeller ? pekerjaan : null,
              alamat: isSeller ? alamat : null,
            },
          },
        });

        if (error) throw error;

        // Auto creation profile handled by PG trigger in supabase_schema.sql.
        // Let's also do a fast profile upsert to guarantee profile exists if trigger has latency
        if (data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            username: username.toLowerCase().replace(/\s+/g, ""),
            full_name: fullName,
            is_seller: isSeller,
          });
        }



        if (data.session) {
          toast.success("Registrasi berhasil! Anda langsung masuk.");
          router.push("/");
          router.refresh();
        } else {
          toast.success(
            "Registrasi sukses! Silakan Cek Email Anda untuk memverifikasi akun sebelum login.",
            { duration: 6000 },
          );
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Terjadi kesalahan!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans flex flex-col justify-between transition-colors duration-300">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="flex-grow flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,rgba(120,119,198,0.08),rgba(255,255,255,0))]">
        {/* Glow assets */}
        <div className="absolute top-1/2 left-1/2 -tranneutral-x-1/2 -tranneutral-y-1/2 w-[500px] h-[500px] bg-green-600/5 dark:bg-green-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Card */}
        <div className="w-full max-w-md bg-white dark:bg-neutral-900/45 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-8 backdrop-blur-md shadow-2xl shadow-green-950/5 relative z-10">
          {/* Logo Heading */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-tr from-green-600 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/20">
              <Gamepad2 className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-black text-neutral-850 dark:text-neutral-100">
              {isLogin ? "Selamat Datang" : "Gabung GameVault"}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 max-w-[280px] mx-auto">
              {isLogin
                ? "Masuk untuk membeli akun premium dan mengelola transaksi Anda."
                : "Buat akun gratis Anda untuk mulai menjelajah dan menjual hari ini."}
            </p>
          </div>

          {/* Toggle buttons */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 dark:bg-black rounded-xl border border-neutral-200 dark:border-neutral-800 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                isLogin
                  ? "bg-green-600 text-white shadow-md"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
              }`}
            >
              Masuk
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                !isLogin
                  ? "bg-green-600 text-white shadow-md"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
              }`}
            >
              Daftar
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {/* REGISTER ONLY FIELDS */}
            {!isLogin && (
              <>
                {/* Full name */}
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-450 dark:text-neutral-500" />
                    <input
                      type="text"
                      required
                      placeholder="Masukkan Nama Lengkap"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-11 pr-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none"
                    />
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                    Username Toko / Akun
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-450 dark:text-neutral-500" />
                    <input
                      type="text"
                      required
                      placeholder="Username (tanpa spasi)"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-11 pr-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none"
                    />
                  </div>
                </div>

                {/* Seller Option Checkbox */}
                <div
                  onClick={() => setIsSeller(!isSeller)}
                  className={`border p-3.5 rounded-xl flex items-center justify-between cursor-pointer transition ${
                    isSeller
                      ? "bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-500/50 text-green-650 dark:text-green-300"
                      : "bg-white dark:bg-black/60 border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:border-neutral-350 dark:hover:border-neutral-750"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle
                      className={`h-4.5 w-4.5 shrink-0 ${isSeller ? "text-green-500 dark:text-green-400" : "text-neutral-400 dark:text-neutral-650"}`}
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                        Ingin Menjadi Penjual?
                      </span>
                      <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                        Aktifkan untuk mulai memasang iklan akun game.
                      </span>
                    </div>
                  </div>
                </div>

                {/* Additional Seller Fields */}
                {isSeller && (
                  <div className="space-y-4 p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl border border-neutral-200 dark:border-neutral-800/80 animate-in fade-in slide-in-from-top-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                        Umur
                      </label>
                      <input
                        type="number"
                        required={isSeller}
                        placeholder="Contoh: 21"
                        value={umur}
                        onChange={(e) => setUmur(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                        Pekerjaan
                      </label>
                      <input
                        type="text"
                        required={isSeller}
                        placeholder="Contoh: Mahasiswa"
                        value={pekerjaan}
                        onChange={(e) => setPekerjaan(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                        Alamat Lengkap
                      </label>
                      <textarea
                        required={isSeller}
                        placeholder="Masukkan alamat lengkap..."
                        value={alamat}
                        onChange={(e) => setAlamat(e.target.value)}
                        rows={2}
                        className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl px-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 outline-none resize-none"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-450 dark:text-neutral-500" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-11 pr-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-450 dark:text-neutral-500" />
                <input
                  type="password"
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 focus:border-green-500 rounded-xl pl-11 pr-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:ring-1 focus:ring-green-500 outline-none"
                />
              </div>
            </div>

            {/* CTA Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="h-4.5 w-4.5" />
                  {isLogin ? "Masuk ke Akun" : "Daftar Akun Baru"}
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="bg-white dark:bg-black border-t border-neutral-200 dark:border-neutral-900 py-6 text-center text-xs text-neutral-500 transition-colors duration-300">
        &copy; {new Date().getFullYear()} GameVault Marketplace. All rights
        reserved.
      </footer>
    </div>
  );
}
