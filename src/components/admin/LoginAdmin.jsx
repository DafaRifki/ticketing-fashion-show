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
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div className="flex flex-col justify-between bg-[#111111] p-8 text-[#F4F1EA] sm:p-12 lg:col-span-5">
        <div>
          <Link
            to="/"
            className="inline-block border border-[#6A665C] px-4 py-2 text-xs tracking-[0.18em] uppercase text-[#CFC9BC] transition-colors hover:border-[#F4F1EA] hover:text-[#F4F1EA]">
            Beranda
          </Link>
        </div>

        <div className="my-12">
          <p className="mb-3 text-xs tracking-[0.22em] uppercase text-[#CFC9BC]">
            Panel Panitia
          </p>
          <h1 className="font-editorial text-4xl font-normal leading-tight text-[#F4F1EA] sm:text-5xl">
            {EVENT_CONFIG.nama}
          </h1>
          <div className="mt-6 h-[3px] w-12 bg-[#C8402F]" />
        </div>

        <p className="text-xs tracking-[0.16em] uppercase text-[#CFC9BC]">
          Sistem Check-In &amp; Manajemen Tamu
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#F4F1EA] p-6 sm:p-12 lg:col-span-7">
        <div className="w-full max-w-md border border-[#111111] bg-[#F4F1EA] p-8">
          <h2 className="font-editorial text-3xl font-normal text-[#111111]">
            Masuk Panitia
          </h2>
          <p className="mt-2 text-sm text-[#4F4A41]">
            Gunakan akun admin yang terdaftar di database.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs tracking-[0.16em] uppercase text-[#4F4A41]">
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
                className="w-full border border-[#111111] bg-transparent px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#C8402F] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs tracking-[0.16em] uppercase text-[#4F4A41]">
                Kata Sandi
              </label>
              <div className="flex border border-[#111111] focus-within:border-[#C8402F]">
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
                  className="w-full bg-transparent px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setLihatSandi((v) => !v)}
                  className="border-l border-[#111111] px-3.5 text-xs tracking-wider uppercase text-[#4F4A41] hover:bg-[#111111] hover:text-[#F4F1EA]">
                  {lihatSandi ? "Tutup" : "Lihat"}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#C8402F] bg-[#C8402F]/10 px-4 py-3 text-sm text-[#C8402F]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#111111] py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-[#F4F1EA] transition-colors hover:bg-[#C8402F] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Memverifikasi..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
