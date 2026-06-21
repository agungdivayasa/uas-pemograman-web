import Link from "next/link";
import { Account } from "@/lib/types";
import { ShieldCheck, Trophy, Sparkles, User } from "lucide-react";

interface AccountCardProps {
  account: Account;
}

export default function AccountCard({ account }: AccountCardProps) {
  // Helper to format price to Rupiah
  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="group bg-white dark:bg-neutral-900/40 hover:bg-white dark:hover:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 hover:border-green-300 dark:hover:border-green-500/40 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col shadow-md dark:shadow-xl shadow-neutral-200/50 dark:shadow-black/50 hover:shadow-green-100 dark:hover:shadow-green-950/20 hover:-tranneutral-y-1">
      {/* Details Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-3">
            {/* Category Label */}
            {account.categories && (
              <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/30 rounded-md">
                {account.categories.name}
              </span>
            )}

            {/* Server Label */}
            {account.server && (
              <span className="px-2 py-1 text-[10px] font-semibold text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 rounded-md">
                {account.server}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-bold text-lg text-neutral-800 dark:text-neutral-100 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors line-clamp-1">
            {account.title}
          </h3>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 my-4">
            {account.rank && (
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white dark:bg-black/60 border border-neutral-200 dark:border-neutral-800/80">
                <Trophy className="h-3.5 w-3.5 text-amber-500 mb-1" />
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium">
                  Rank
                </span>
                <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200 truncate max-w-full text-center">
                  {account.rank}
                </span>
              </div>
            )}

            {account.skins_count !== null &&
              account.skins_count !== undefined && (
                <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white dark:bg-black/60 border border-neutral-200 dark:border-neutral-800/80">
                  <Sparkles className="h-3.5 w-3.5 text-green-500 mb-1" />
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium">
                    Skins
                  </span>
                  <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                    {account.skins_count}
                  </span>
                </div>
              )}

            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white dark:bg-black/60 border border-neutral-200 dark:border-neutral-800/80">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 mb-1" />
              <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium">
                Level
              </span>
              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                {account.level || "Max"}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing & Footer Actions */}
        <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
          <div className="flex items-end justify-between mb-4">
            <div>
              {account.original_price && (
                <span className="text-xs text-neutral-400 line-through block leading-tight">
                  {formatPrice(Number(account.original_price))}
                </span>
              )}
              <span className="text-xl font-black text-green-600 dark:text-green-400 block leading-none mt-0.5">
                {formatPrice(Number(account.price))}
              </span>
            </div>

            <div className="flex items-center space-x-1.5 text-neutral-500 dark:text-neutral-400 text-xs bg-neutral-100 dark:bg-black/40 px-2 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800">
              <User className="h-3 w-3 text-neutral-400 dark:text-neutral-500" />
              <span className="truncate max-w-[80px]">
                {account.profiles?.full_name ||
                  account.profiles?.username ||
                  "Seller"}
              </span>
            </div>
          </div>

          <Link
            href={`/account/${account.id}`}
            className="w-full bg-neutral-100 dark:bg-neutral-800 group-hover:bg-green-600 dark:group-hover:bg-green-600 text-neutral-700 dark:text-white group-hover:text-white font-bold text-center block py-2.5 rounded-xl transition duration-300 text-sm shadow-sm group-hover:shadow-green-600/20"
          >
            Lihat Detail Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
