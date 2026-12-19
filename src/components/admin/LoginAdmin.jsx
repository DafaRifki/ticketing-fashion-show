import { useState } from "react";
import { Link } from "react-router";
import { loginAdmin } from "../../api/client";
import { EVENT_CONFIG } from "../../config/event";
import { ambilPesanError } from "../../lib/pesanError";

export default function LoginAdmin({ onLoginSukses, pesanAwal = "" }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lihatSandi, setLihatSandi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(pesanAwal);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    const u = username.trim();
    if (!u || !password) {
      setError("Username dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await loginAdmin({ username: u, password });
      if (!res.ok) {
        setError(ambilPesanError(res));
        return;
      }
      onLoginSukses({ sesi: res.sesi, username: res.username });
    } catch {
      setError("Gagal terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F4F1EA] lg:grid-cols-12">
      {/* PANEL KIRI: layout tetap 5 kolom, dengan visual Megamendung seperti Hero */}
      <div className="relative isolate flex flex-col justify-between overflow-hidden border-b-2 border-[#E2C15A] bg-[#10192B] p-8 text-[#F4F1EA] sm:p-12 lg:col-span-5 lg:border-r-2 lg:border-b-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-[#10192B] bg-cover bg-center"
          style={{ backgroundImage: "url('/megamendung_bg.jpeg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(90deg, rgba(16,25,43,0.94) 0%, rgba(16,25,43,0.84) 58%, rgba(16,25,43,0.62) 100%), linear-gradient(180deg, rgba(16,25,43,0.72) 0%, rgba(16,25,43,0.28) 48%, rgba(16,25,43,0.86) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-1/3 -z-10 h-64 w-64 rounded-full bg-[#F3C623]/10 blur-[90px]"
        />

        <div>
          <Link
            to="/"
            className="inline-block border border-[#F3C623]/55 bg-[#10192B]/35 px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#F3C623] backdrop-blur-sm transition-colors hover:bg-[#F3C623] hover:text-[#10192B]">
            ← Beranda
          </Link>
        </div>

        <div className="relative my-12">
          <p className="mb-3 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F3C623]">
            Panel Panitia
          </p>
          <h1
            className="font-editorial text-4xl font-normal leading-tight text-[#F4F1EA] sm:text-5xl"
            style={{ textShadow: "0 6px 32px rgba(10, 15, 28, 0.65)" }}>
            {EVENT_CONFIG.nama}
          </h1>
          <div className="mt-6 h-[2px] w-12 bg-[#F3C623]" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#EAE4D7]">
            Sistem Check-In &amp; Manajemen Tamu. Masuk menggunakan akun admin
            yang telah terdaftar untuk mengelola kehadiran acara.
          </p>
        </div>

        <p className="text-[11px] tracking-[0.18em] uppercase text-[#CFC9BC]">
          {EVENT_CONFIG.tanggal} · {EVENT_CONFIG.kota}
        </p>
      </div>

      {/* PANEL KANAN: posisi dan proporsi tetap 7 kolom seperti desain awal */}
      <div className="flex items-center justify-center bg-[#F4F1EA] p-6 sm:p-12 lg:col-span-7">
        <div className="relative w-full max-w-md overflow-hidden border border-[#10192B]/20 border-t-2 border-t-[#F3C623] bg-[#FAF8F3] p-8 shadow-[0_24px_60px_rgba(16,25,43,0.10)] sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#F3C623]/10 blur-3xl"
          />

          <div className="relative">
            <span className="inline-block border border-[#F3C623]/60 bg-[#F3C623]/10 px-3 py-1 text-[9px] font-semibold tracking-[0.22em] uppercase text-[#8A6A00]">
              Admin Access
            </span>
            <h2 className="font-editorial mt-5 text-3xl font-normal text-[#10192B]">
              Masuk Panitia
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6D6A62]">
              Gunakan akun admin yang terdaftar di database.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#10192B]">
                  Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  className="min-h-11 w-full border border-[#10192B]/25 bg-white px-3.5 py-2.5 text-sm text-[#10192B] outline-none transition-colors placeholder:text-[#8C887F] hover:border-[#10192B]/50 focus:border-[#F3C623] focus:ring-1 focus:ring-[#F3C623]/40"
                  placeholder="Masukkan username"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#10192B]">
                  Kata Sandi
                </label>
                <div className="flex min-h-11 border border-[#10192B]/25 bg-white transition-colors focus-within:border-[#F3C623] focus-within:ring-1 focus-within:ring-[#F3C623]/40">
                  <input
                    id="admin-password"
                    type={lihatSandi ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm text-[#10192B] outline-none placeholder:text-[#8C887F]"
                    placeholder="Masukkan kata sandi"
                  />
                  <button
                    type="button"
                    onClick={() => setLihatSandi((v) => !v)}
                    aria-label={
                      lihatSandi
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="border-l border-[#10192B]/20 bg-[#F4F1EA] px-3.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#10192B] transition-colors hover:bg-[#10192B] hover:text-[#F4F1EA]">
                    {lihatSandi ? "Tutup" : "Lihat"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-[#A63429] bg-[#F9EAE8] px-4 py-3 text-sm text-[#A63429]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-[52px] w-full border border-[#F3C623] bg-[#F3C623] px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase text-[#10192B] shadow-[0_10px_28px_rgba(16,25,43,0.12)] transition-all duration-200 hover:scale-[1.02] hover:bg-[#ffe066] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Memverifikasi..." : "Masuk"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
