"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  Gamepad2,
  Search,
  Star,
  LogIn,
  LogOut,
  User,
  Menu,
  X,
  PlusCircle,
  Sun,
  Moon,
  ShoppingCart,
} from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [theme, setTheme] = useState<string>("dark");
  const [cartCount, setCartCount] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    // Initialize Theme
    const storedTheme = localStorage.getItem("theme") || "dark";
    setTheme(storedTheme);
    if (storedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Initialize Cart
    const updateCartCount = () => {
      try {
        const cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
        setCartCount(cartItems.length);
      } catch (e) {
        setCartCount(0);
      }
    };

    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);
    // Listen to storage events from other tabs
    window.addEventListener("storage", updateCartCount);

    async function getSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);

      if (session?.user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setProfile(data);
      }
    }
    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setProfile(data);
      } else {
        setProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("cart-updated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, [supabase]);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
    router.push("/");
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-black/80 border-b border-neutral-200 dark:border-neutral-800/60 shadow-lg shadow-green-950/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="p-2 bg-gradient-to-tr from-green-600 to-emerald-600 rounded-xl group-hover:scale-110 transition duration-300 shadow-md shadow-green-500/30">
                <Gamepad2 className="h-6 w-6 text-white" />
              </div>
              <span className="font-extrabold text-2xl bg-gradient-to-r from-green-600 via-emerald-600 to-cyan-500 dark:from-green-400 dark:via-emerald-200 dark:to-cyan-400 bg-clip-text text-transparent tracking-wide">
                GAME
                <span className="text-green-600 dark:text-green-400">
                  VAULT
                </span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            <Link
              href="/"
              className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/50 transition"
            >
              Home
            </Link>
            <Link
              href="/search"
              className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/50 transition flex items-center gap-1.5"
            >
              <Search className="h-4 w-4" />
              Cari Akun
            </Link>
            <Link
              href="/reviews"
              className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/50 transition flex items-center gap-1.5"
            >
              <Star className="h-4 w-4 text-amber-500 fill-amber-500/20" />
              Ulasan Pembeli
            </Link>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle Button */}
            {mounted && (
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-850 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-green-600 dark:hover:text-green-400 transition-all hover:scale-105 active:scale-95"
                title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
              >
                {theme === "dark" ? (
                  <Sun className="h-4.5 w-4.5 text-amber-400" />
                ) : (
                  <Moon className="h-4.5 w-4.5 text-emerald-650" />
                )}
              </button>
            )}

            {/* Shopping Cart Icon */}
            <Link
              href="/cart"
              className="relative p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-850 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-green-600 dark:hover:text-green-400 transition-all hover:scale-105 active:scale-95"
              title="Keranjang Belanja"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] font-bold text-white ring-2 ring-white dark:ring-black animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center space-x-3">
                {profile?.is_seller && (
                  <Link
                    href="/sell"
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-green-600/10 flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Jual Akun
                  </Link>
                )}
                <div className="flex items-center space-x-3 bg-neutral-100 dark:bg-neutral-900/80 px-1.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                  <Link
                    href="/profile"
                    className="flex items-center space-x-3 px-2 py-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/60 border border-green-300 dark:border-green-500/30 flex items-center justify-center overflow-hidden">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="h-4 w-4 text-green-600 dark:text-green-300" />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 leading-tight">
                        {profile?.full_name || profile?.username || "Gamer"}
                      </span>
                      <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono">
                        {profile?.is_seller ? "Penjual" : "Pembeli"}
                      </span>
                    </div>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 hover:bg-red-500/10 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-red-650 dark:hover:text-red-400 transition"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-green-500/30 dark:hover:border-green-500/50 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 text-neutral-700 dark:text-neutral-200 hover:text-green-600 dark:hover:text-white font-medium text-sm px-5 py-2.5 rounded-xl transition flex items-center gap-1.5"
              >
                <LogIn className="h-4 w-4 text-green-600 dark:text-green-400" />
                Masuk / Daftar
              </Link>
            )}
          </div>

          {/* Mobile actions and menu button */}
          <div className="md:hidden flex items-center space-x-3">
            {/* Theme Toggle Mobile */}
            {mounted && (
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-emerald-650" />
                )}
              </button>
            )}

            {/* Cart Mobile */}
            <Link
              href="/cart"
              className="relative p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400"
            >
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-600 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-black border-b border-neutral-200 dark:border-neutral-800 px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          <Link
            href="/"
            onClick={() => setIsMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Home
          </Link>
          <Link
            href="/search"
            onClick={() => setIsMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Cari Akun
          </Link>
          <Link
            href="/reviews"
            onClick={() => setIsMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Ulasan Pembeli
          </Link>
          {user && profile?.is_seller && (
            <Link
              href="/sell"
              onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-white bg-green-600 hover:bg-green-500 text-center shadow-md shadow-green-600/10"
            >
              Jual Akun
            </Link>
          )}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
            {user ? (
              <div className="flex items-center justify-between px-3">
                <Link
                  href="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center space-x-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 p-2 rounded-xl transition w-full"
                >
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center overflow-hidden border border-green-200 dark:border-green-500/20">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5 text-green-600 dark:text-green-300" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                      {profile?.full_name || profile?.username}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-450">
                      {profile?.is_seller ? "Penjual" : "Pembeli"}
                    </div>
                  </div>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-red-655 dark:text-red-400"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="block text-center px-4 py-3 bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-800 dark:text-white rounded-xl font-medium border border-neutral-200 dark:border-neutral-800"
              >
                Masuk / Daftar
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
