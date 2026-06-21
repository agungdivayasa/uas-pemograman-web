import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const secret = searchParams.get("secret");

  if (secret !== "admin123") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!id) {
    return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  // Call the RPC function that bypasses RLS
  const { error } = await supabase.rpc("confirm_seller_by_admin", {
    seller_id: id,
    secret_key: secret,
  });

  if (error) {
    console.error("RPC Error:", error);
    // If the RPC function doesn't exist, we inform the user to create it!
    return new NextResponse(
      `
      <html>
        <body style="font-family: sans-serif; padding: 2rem; max-width: 800px; margin: auto;">
          <h2 style="color: #ef4444;">Setup Database Diperlukan!</h2>
          <p>Fungsi database untuk mengkonfirmasi penjual belum dibuat di Supabase Anda.</p>
          <p>Silakan buka <b>SQL Editor</b> di dashboard Supabase Anda dan jalankan kode SQL berikut sekali saja:</p>
          <pre style="background: #171717; color: #a3e635; padding: 1.5rem; border-radius: 12px; overflow-x: auto; font-size: 14px;">
CREATE OR REPLACE FUNCTION public.confirm_seller_by_admin(seller_id UUID, secret_key TEXT)
RETURNS TEXT AS $$
BEGIN
  IF secret_key != 'admin123' THEN
    RAISE EXCEPTION 'Invalid secret key';
  END IF;
  UPDATE public.profiles SET is_seller = TRUE WHERE id = seller_id;
  RETURN 'Success';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
          </pre>
          <p>Setelah menjalankan SQL tersebut, silakan <b>refresh (muat ulang)</b> halaman ini untuk menyelesaikan konfirmasi.</p>
        </body>
      </html>
    `,
      { headers: { "Content-Type": "text/html" } },
    );
  }

  return new NextResponse(
    `
    <html>
      <body style="font-family: sans-serif; padding: 3rem; text-align: center; background: #f0fdf4;">
        <h1 style="color: #16a34a; font-size: 3rem; margin-bottom: 1rem;">✅ Berhasil!</h1>
        <p style="font-size: 1.25rem; color: #374151;">Pendaftaran penjual telah berhasil disetujui.</p>
        <p style="color: #6b7280; font-size: 0.9rem;">ID Pengguna: ${id}</p>
        <a href="/" style="display: inline-block; margin-top: 2rem; padding: 12px 24px; background: #16a34a; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">Kembali ke Beranda</a>
      </body>
    </html>
  `,
    { headers: { "Content-Type": "text/html" } },
  );
}
