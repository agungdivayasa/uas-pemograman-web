"use client";

import Navbar from "@/components/Navbar";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  ShoppingBag,
  CheckSquare,
  Square,
  Tag,
  MapPin,
  ArrowLeft,
  MessageCircle,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";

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

const ADMIN_WA = "6281237429618"; // Admin WhatsApp: 081237429618

export default function CartPage() {
  const supabase = createClient();
  const router = useRouter();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    setMounted(true);

    // Verify user is logged in
    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error(
          "Silakan login terlebih dahulu untuk mengakses keranjang belanja!",
          { icon: "🔐" },
        );
        setTimeout(() => router.push("/login"), 1200);
        return;
      }
      setCheckingAuth(false);

      // Load cart from localStorage
      try {
        const stored: CartItem[] = JSON.parse(
          localStorage.getItem("cart") || "[]",
        );
        setCartItems(stored);
        // Select all by default
        setSelectedIds(new Set(stored.map((i) => i.id)));
      } catch (e) {
        setCartItems([]);
      }
    }

    checkAuth();
  }, []);

  // Format IDR price
  const formatPrice = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);

  // Toggle selection of an item
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Select / Deselect all
  const toggleSelectAll = () => {
    if (selectedIds.size === cartItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(cartItems.map((i) => i.id)));
    }
  };

  // Remove single item
  const removeItem = (id: string) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cart-updated"));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    toast.success("Item dihapus dari keranjang.");
  };

  // Clear all cart
  const clearCart = () => {
    setCartItems([]);
    setSelectedIds(new Set());
    localStorage.setItem("cart", JSON.stringify([]));
    window.dispatchEvent(new Event("cart-updated"));
    toast("Keranjang dikosongkan.", { icon: "🗑️" });
  };

  // Get selected items
  const selectedItems = cartItems.filter((item) => selectedIds.has(item.id));
  const totalPrice = selectedItems.reduce((sum, item) => sum + item.price, 0);

  // Handle checkout to WhatsApp Admin
  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      toast.error("Pilih minimal 1 akun untuk dibeli!");
      return;
    }

    // Build WhatsApp message
    const itemLines = selectedItems
      .map((item, i) => {
        const lines = [
          `*${i + 1}. ${item.title}*`,
          `   • Kategori: ${item.category_name || "Game"}`,
          item.server ? `   • Server: ${item.server}` : null,
          item.seller_name ? `   • Penjual: ${item.seller_name}` : null,
          `   • Harga: ${formatPrice(item.price)}`,
          item.thumbnail_url ? `   • Foto Akun: ${item.thumbnail_url}` : null,
        ].filter(Boolean);
        return lines.join("\n");
      })
      .join("\n\n");

    const message = [
      `Halo Admin GameVault! 👋`,
      ``,
      `Saya ingin membeli akun game berikut:`,
      ``,
      itemLines,
      ``,
      `━━━━━━━━━━━━━━━━━━━━`,
      `🛒 *Total Akun Dibeli:* ${selectedItems.length} item`,
      `💰 *Total Pembayaran:* ${formatPrice(totalPrice)}`,
      ``,
      `Mohon konfirmasi ketersediaan dan informasi pembayaran. Terima kasih! 🙏`,
    ].join("\n");

    const waUrl = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");

    // Remove purchased items from cart
    const remainingItems = cartItems.filter(
      (item) => !selectedIds.has(item.id),
    );
    setCartItems(remainingItems);
    setSelectedIds(new Set());
    localStorage.setItem("cart", JSON.stringify(remainingItems));
    window.dispatchEvent(new Event("cart-updated"));

    toast.success("Mengarahkan ke WhatsApp Admin...", { icon: "📲" });
  };

  if (!mounted || checkingAuth) {
    return (
      <div className="bg-white dark:bg-black min-h-screen flex items-center justify-center transition-colors duration-300">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-black min-h-screen text-neutral-900 dark:text-white font-sans transition-colors duration-300">
      <Navbar />
      <Toaster position="bottom-right" reverseOrder={false} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400 hover:text-green-600 dark:hover:text-green-400 mb-3 transition"
            >
              <ArrowLeft className="h-4 w-4" /> Lanjut Belanja
            </Link>
            <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white flex items-center gap-3">
              <ShoppingCart className="h-7 w-7 text-green-600" />
              Keranjang Belanja
            </h1>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
              {cartItems.length === 0
                ? "Keranjang kamu masih kosong."
                : `${cartItems.length} akun game ada di keranjang kamu.`}
            </p>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-semibold text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 flex items-center gap-1.5 transition px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20"
            >
              <Trash2 className="h-4 w-4" /> Kosongkan
            </button>
          )}
        </div>

        {/* Empty State */}
        {cartItems.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 rounded-3xl">
            <ShoppingCart className="h-16 w-16 text-neutral-300 dark:text-neutral-600 mx-auto mb-4" />
            <h3 className="text-xl font-black text-neutral-700 dark:text-neutral-300 mb-2">
              Keranjangmu Kosong
            </h3>
            <p className="text-neutral-500 text-sm mb-6">
              Yuk, cari akun game impianmu sekarang!
            </p>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all text-sm"
            >
              <ShoppingBag className="h-4 w-4" /> Cari Akun Game
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {/* Select All header */}
              <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm">
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300 hover:text-green-600 dark:hover:text-green-400 transition"
                >
                  {selectedIds.size === cartItems.length ? (
                    <CheckSquare className="h-5 w-5 text-green-600" />
                  ) : (
                    <Square className="h-5 w-5 text-neutral-400" />
                  )}
                  Pilih Semua ({cartItems.length} akun)
                </button>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {selectedIds.size} dipilih
                </span>
              </div>

              {/* Each cart item */}
              {cartItems.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex gap-4 p-4 bg-white dark:bg-neutral-900/30 border rounded-2xl transition-all duration-200 shadow-sm cursor-pointer select-none ${
                      isSelected
                        ? "border-green-300 dark:border-green-500/50 ring-1 ring-green-300 dark:ring-green-500/30"
                        : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                    }`}
                    onClick={() => toggleSelect(item.id)}
                  >
                    {/* Checkbox */}
                    <div className="flex items-start pt-1 shrink-0">
                      {isSelected ? (
                        <CheckSquare className="h-5 w-5 text-green-600" />
                      ) : (
                        <Square className="h-5 w-5 text-neutral-400" />
                      )}
                    </div>

                    {/* Thumbnail */}
                    <div className="w-24 h-16 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shrink-0">
                      {item.thumbnail_url ? (
                        <img
                          src={item.thumbnail_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="h-6 w-6 text-neutral-400" />
                        </div>
                      )}
                    </div>

                    {/* Item info */}
                    <div className="flex-grow min-w-0">
                      <h3 className="font-bold text-sm text-neutral-800 dark:text-neutral-100 line-clamp-2 mb-2">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        {item.category_name && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-500/20">
                            <Tag className="h-2.5 w-2.5" />
                            {item.category_name}
                          </span>
                        )}
                        {item.server && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800">
                            <MapPin className="h-2.5 w-2.5" />
                            {item.server}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price and remove */}
                    <div className="flex flex-col items-end justify-between shrink-0">
                      <div className="text-right">
                        {item.original_price && (
                          <span className="block text-[10px] text-neutral-400 line-through">
                            {formatPrice(item.original_price)}
                          </span>
                        )}
                        <span className="block font-black text-green-600 dark:text-green-400">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(item.id);
                        }}
                        className="p-1.5 text-neutral-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition"
                        title="Hapus dari keranjang"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sticky top-28 shadow-xl shadow-green-950/5">
                <h3 className="font-extrabold text-neutral-800 dark:text-neutral-100 mb-5 pb-3 border-b border-neutral-200 dark:border-neutral-800 text-base">
                  Ringkasan Pesanan
                </h3>

                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500 dark:text-neutral-400">
                      Akun Dipilih
                    </span>
                    <span className="font-bold text-neutral-800 dark:text-neutral-100">
                      {selectedItems.length} akun
                    </span>
                  </div>
                  {selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400"
                    >
                      <span className="line-clamp-1 max-w-[150px]">
                        {item.title}
                      </span>
                      <span className="font-semibold">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 mb-5">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-neutral-700 dark:text-neutral-300">
                      Total Bayar
                    </span>
                    <span className="text-xl font-black text-green-600 dark:text-green-400">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* WA Admin info */}
                <div className="flex items-start gap-2 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/50 p-3 rounded-xl mb-4 text-xs text-green-700 dark:text-green-400">
                  <MessageCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p>
                    Pembelian akan dikirim ke <strong>Admin GameVault</strong>{" "}
                    via WhatsApp. Admin akan membantu proses serah terima akun.
                  </p>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 disabled:from-neutral-400 disabled:to-neutral-400 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-sm transition-all duration-200 shadow-lg shadow-green-600/10 hover:scale-[1.02] active:scale-95 disabled:scale-100 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  {selectedItems.length === 0
                    ? "Pilih akun terlebih dahulu"
                    : `Beli ${selectedItems.length} Akun via WhatsApp`}
                </button>

                {selectedItems.length === 0 && (
                  <p className="mt-3 text-center text-[10px] text-neutral-400 flex items-center justify-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Centang minimal 1 akun untuk checkout
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
