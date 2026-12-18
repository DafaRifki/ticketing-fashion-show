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
      <div className="flex flex-col justify-between border-b-2 border-[#E2C15A] bg-[#10192B] p-8 text-[#F4F1EA] sm:p-12 lg:col-span-5 lg:border-r-2 lg:border-b-0">
        <div>
          <Link
            to="/"
            className="inline-block border border-[#CFC9BC]/50 px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#F4F1EA] transition-colors hover:border-[#E2C15A] hover:text-[#E2C15A]"
          >
            Beranda
          </Link>
        </div>

        <div className="my-12">
          <p className="mb-3 text-[11px] font-medium tracking-[0.22em] uppercase text-[#E2C15A]">
            Panel Panitia
          </p>
          <h1 className="font-editorial text-4xl font-normal leading-tight text-[#F4F1EA] sm:text-5xl">
            {EVENT_CONFIG.nama}
          </h1>
          <div className="mt-6 h-[2px] w-12 bg-[#E2C15A]" />
        </div>

        <p className="text-[11px] tracking-[0.18em] uppercase text-[#CFC9BC]">
          Sistem Check-In &amp; Manajemen Tamu
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#F4F1EA] p-6 sm:p-12 lg:col-span-7">
        <div className="w-full max-w-md border border-[#10192B]/20 border-t-2 border-t-[#E2C15A] bg-[#FAF8F3] p-8">
          <h2 className="font-editorial text-3xl font-normal text-[#10192B]">
            Masuk Panitia
          </h2>
          <p className="mt-2 text-sm text-[#5A6270]">
            Gunakan akun admin yang terdaftar di database.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4B5262]"
              >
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
                className="w-full border border-[#10192B]/25 bg-white px-3.5 py-2.5 text-sm text-[#10192B] focus:border-[#10192B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4B5262]"
              >
                Kata Sandi
              </label>
              <div className="flex border border-[#10192B]/25 bg-white focus-within:border-[#10192B]">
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
                  className="w-full bg-transparent px-3.5 py-2.5 text-sm text-[#10192B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setLihatSandi((v) => !v)}
                  className="border-l border-[#10192B]/25 bg-[#FAF8F3] px-3.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#10192B] transition-colors hover:bg-[#10192B] hover:text-[#F4F1EA]"
                >
                  {lihatSandi ? "Tutup" : "Lihat"}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#A63429] bg-[#F9EAE8] px-4 py-3 text-sm text-[#A63429]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#10192B] py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#F4F1EA] transition-colors hover:bg-[#1A2742] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
