import { useEffect, useState } from "react";
import { registrasi } from "../../api/client";
import { ambilPesanError } from "../../lib/pesanError";
import {
  bersihkanTeks,
  formatEmail,
  validasiFormPendaftaran,
} from "../../lib/validasi";

const KOSONG = { nama: "", email: "" };

export default function FormDaftar({
  isOpen,
  onClose,
  kuota,
  onSuksesDaftar,
}) {
  const [jumlahTiket, setJumlahTiket] = useState(1);
  const [pemesan, setPemesan] = useState({ ...KOSONG });
  const [undangan, setUndangan] = useState([]);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState({
    pemesan: {},
    undangan: [],
    umum: "",
  });
  const [loading, setLoading] = useState(false);
  const [suksesData, setSuksesData] = useState(null);

  // Kunci scroll halaman belakang & tutup modal dengan tombol ESC
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sisa = kuota?.sisa;
  const total = kuota?.total;
  const kuotaHabis = typeof sisa === "number" && sisa <= 0;
  const maksTiketTersedia =
    typeof sisa === "number" ? Math.min(3, Math.max(0, sisa)) : 3;
  const persenTerisi =
    typeof sisa === "number" && typeof total === "number" && total > 0
      ? Math.min(100, Math.max(0, Math.round(((total - sisa) / total) * 100)))
      : 0;

  function ubahJumlahTiket(jumlah) {
    setJumlahTiket(jumlah);
    setUndangan((prev) => {
      const target = jumlah - 1;
      if (target <= 0) return [];
      const next = prev.slice(0, target);
      while (next.length < target) next.push({ ...KOSONG });
      return next;
    });
    setErrors({ pemesan: {}, undangan: [], umum: "" });
  }

  function ubahPemesan(field, value) {
    setPemesan((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({
      ...prev,
      pemesan: { ...prev.pemesan, [field]: "" },
      umum: "",
    }));
  }

  function ubahUndangan(idx, field, value) {
    setUndangan((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
    setErrors((prev) => {
      const nextUnd = [...prev.undangan];
      nextUnd[idx] = { ...(nextUnd[idx] || {}), [field]: "" };
      return { ...prev, undangan: nextUnd, umum: "" };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading || kuotaHabis) return;

    const cek = validasiFormPendaftaran(pemesan, undangan);
    if (!cek.valid) {
      setErrors(cek.errors);
      return;
    }

    const payloadPemesan = {
      nama: bersihkanTeks(pemesan.nama),
      email: formatEmail(pemesan.email),
    };
    const payloadUndangan = undangan.map((u) => ({
      nama: bersihkanTeks(u.nama),
      email: formatEmail(u.email),
    }));

    setLoading(true);
    setErrors({ pemesan: {}, undangan: [], umum: "" });

    try {
      const res = await registrasi({
        pemesan: payloadPemesan,
        undangan: payloadUndangan,
        website,
      });

      if (!res.ok) {
        setErrors((prev) => ({
          ...prev,
          umum: ambilPesanError(res),
        }));
        if (typeof res.sisa === "number" && onSuksesDaftar) {
          onSuksesDaftar(res.sisa);
        }
        return;
      }

      const daftarEmail = [
        payloadPemesan.email,
        ...payloadUndangan.map((u) => u.email),
      ];
      setSuksesData({
        jumlah: res.jumlah || daftarEmail.length,
        emails: daftarEmail,
      });
      if (typeof res.sisa === "number" && onSuksesDaftar) {
        onSuksesDaftar(res.sisa);
      }
    } catch {
      setErrors((prev) => ({
        ...prev,
        umum: "Gagal terhubung ke server. Periksa koneksi internet Anda.",
      }));
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setSuksesData(null);
    setJumlahTiket(1);
    setPemesan({ ...KOSONG });
    setUndangan([]);
    setErrors({ pemesan: {}, undangan: [], umum: "" });
  }

  return (
    <div
      id="daftar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-daftar-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-[#060A12]/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
    >
      {/* Kontainer Utama Modal */}
      <div className="animate-slide-up relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border-t border-[#E2C15A]/45 bg-[#10192B] text-[#F4F1EA] shadow-2xl sm:max-h-[90vh] sm:animate-none sm:rounded-none sm:border">
        {/* Background Motif Batik Megamendung di dalam kontainer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url('/megamendung-bg.jpg')] bg-cover bg-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B1220]/85 via-[#0B1220]/90 to-[#0B1220]/95"
        />

        {/* Header Sticky Modal (Mudah dijangkau di HP) */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#E2C15A]/30 bg-[#0B1220]/90 px-4 py-3.5 backdrop-blur-md sm:px-7 sm:py-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F3C623] sm:text-xs">
              Reservasi Kursi
            </p>
            <h2
              id="form-daftar-heading"
              className="font-editorial text-xl font-normal text-[#F4F1EA] sm:text-2xl"
            >
              Daftarkan Kehadiran Anda
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pendaftaran"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#E2C15A]/35 bg-[#10192B]/80 px-3 text-xs tracking-widest uppercase text-[#CFC9BC] transition-colors hover:border-[#F3C623] hover:text-[#F3C623]"
          >
            ✕
          </button>
        </div>

        {/* Isi Kontainer yang Bisa Di-scroll */}
        <div className="relative z-10 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
          {/* Indikator Sisa Kursi */}
          {typeof sisa === "number" && (
            <div className="mb-5 border border-[#E2C15A]/25 bg-[#10192B]/75 p-3.5">
              <div className="flex items-center justify-between text-[11px] tracking-wider uppercase sm:text-xs">
                <span className="text-[#CFC9BC]">Ketersediaan Kursi</span>
                <span className="font-semibold text-[#F3C623]">
                  {kuotaHabis ? "Penuh" : `Sisa ${sisa} dari ${total} kursi`}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#1E293B]">
                <div
                  className="h-full bg-[#F3C623] transition-all duration-500"
                  style={{ width: `${persenTerisi}%` }}
                />
              </div>
            </div>
          )}

          {kuotaHabis ? (
            <div className="border border-[#E2C15A]/35 bg-[#10192B]/80 p-5 sm:p-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#F3C623]">
                Kuota Penuh
              </p>
              <h3 className="font-editorial mt-1.5 text-2xl text-[#F4F1EA]">
                Pendaftaran ditutup
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CFC9BC]">
                Seluruh kursi telah terisi. Terima kasih atas antusiasme Anda.
              </p>
            </div>
          ) : suksesData ? (
            <div className="animate-fade-in border border-[#E2C15A]/40 bg-[#10192B]/85 p-5 sm:p-6">
              <div className="mb-3 h-1 w-12 bg-[#F3C623]" />
              <p className="text-xs tracking-[0.2em] uppercase text-[#F3C623]">
                Pendaftaran Berhasil
              </p>
              <h3 className="font-editorial mt-1.5 text-2xl text-[#F4F1EA] sm:text-3xl">
                {suksesData.jumlah} Tiket Telah Tercatat
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CFC9BC]">
                Tiket QR sedang dikirimkan ke alamat email berikut:
              </p>
              <ul className="mt-4 divide-y divide-[#E2C15A]/25 border-y border-[#E2C15A]/25">
                {suksesData.emails.map((email) => (
                  <li
                    key={email}
                    className="break-all py-2.5 font-mono text-xs text-[#F4F1EA] sm:text-sm"
                  >
                    {email}
                  </li>
                ))}
              </ul>
              <div className="mt-4 border border-[#E2C15A]/30 bg-[#0B1220]/90 p-3.5 text-xs leading-relaxed text-[#CFC9BC]">
                <strong className="uppercase tracking-wider text-[#F3C623]">
                  Catatan Pengiriman:
                </strong>{" "}
                Jika email tidak muncul di kotak masuk utama dalam beberapa
                menit, periksa folder <strong className="text-[#F4F1EA]">Spam</strong> atau{" "}
                <strong className="text-[#F4F1EA]">Promosi</strong>.
              </div>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-[#E2C15A]/50 px-5 py-3 text-xs tracking-[0.16em] uppercase text-[#F4F1EA] transition-colors hover:border-[#F3C623] hover:text-[#F3C623]"
                >
                  Daftar grup lain
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#F3C623] px-5 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#10192B] transition-colors hover:bg-[#ffe066]"
                >
                  Selesai
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <p className="text-xs leading-relaxed text-[#CFC9BC] sm:text-sm">
                Maksimal 3 tiket per pemesanan (1 pemesan + 2 undangan). Setiap
                peserta wajib memakai email aktif yang berbeda untuk tiket QR.
              </p>

              {/* Honeypot anti-bot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {/* Pilihan Jumlah Tiket */}
              <div>
                <span className="block text-xs tracking-[0.18em] uppercase text-[#CFC9BC]">
                  Jumlah Tiket
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
                  {[1, 2, 3].map((n) => {
                    const aktif = jumlahTiket === n;
                    const nonaktif = n > maksTiketTersedia;
                    return (
                      <button
                        key={n}
                        type="button"
                        disabled={nonaktif}
                        onClick={() => ubahJumlahTiket(n)}
                        className={`min-h-[44px] border py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors sm:text-sm ${
                          aktif
                            ? "border-[#F3C623] bg-[#F3C623] text-[#10192B]"
                            : "border-[#E2C15A]/35 bg-[#10192B]/70 text-[#CFC9BC] hover:border-[#F3C623] hover:text-[#F4F1EA]"
                        } ${nonaktif ? "cursor-not-allowed opacity-40" : ""}`}
                      >
                        {n} Tiket
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data Pemesan */}
              <div className="space-y-3.5 border-t border-[#E2C15A]/25 pt-5">
                <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F3C623]">
                  Data Pemesan (Tiket 1)
                </h3>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="pemesan-nama"
                      className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="pemesan-nama"
                      type="text"
                      required
                      value={pemesan.nama}
                      onChange={(e) => ubahPemesan("nama", e.target.value)}
                      placeholder="Nama sesuai identitas"
                      className="w-full border border-[#E2C15A]/35 bg-[#10192B]/75 px-3.5 py-2.5 text-base text-[#F4F1EA] placeholder:text-[#8F8A7D] focus:border-[#F3C623] focus:outline-none sm:text-sm"
                    />
                    {errors.pemesan.nama && (
                      <p className="mt-1 text-xs text-[#ff7b7b]">
                        {errors.pemesan.nama}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pemesan-email"
                      className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]"
                    >
                      Email Aktif
                    </label>
                    <input
                      id="pemesan-email"
                      type="email"
                      required
                      value={pemesan.email}
                      onChange={(e) => ubahPemesan("email", e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full border border-[#E2C15A]/35 bg-[#10192B]/75 px-3.5 py-2.5 text-base text-[#F4F1EA] placeholder:text-[#8F8A7D] focus:border-[#F3C623] focus:outline-none sm:text-sm"
                    />
                    {errors.pemesan.email && (
                      <p className="mt-1 text-xs text-[#ff7b7b]">
                        {errors.pemesan.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Data Undangan */}
              {undangan.map((item, idx) => (
                <div
                  key={idx}
                  className="animate-fade-in space-y-3.5 border-t border-[#E2C15A]/25 pt-5"
                >
                  <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#CFC9BC]">
                    Data Undangan {idx + 1} (Tiket {idx + 2})
                  </h3>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`undangan-nama-${idx}`}
                        className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id={`undangan-nama-${idx}`}
                        type="text"
                        required
                        value={item.nama}
                        onChange={(e) =>
                          ubahUndangan(idx, "nama", e.target.value)
                        }
                        placeholder="Nama tamu undangan"
                        className="w-full border border-[#E2C15A]/35 bg-[#10192B]/75 px-3.5 py-2.5 text-base text-[#F4F1EA] placeholder:text-[#8F8A7D] focus:border-[#F3C623] focus:outline-none sm:text-sm"
                      />
                      {errors.undangan[idx]?.nama && (
                        <p className="mt-1 text-xs text-[#ff7b7b]">
                          {errors.undangan[idx].nama}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`undangan-email-${idx}`}
                        className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]"
                      >
                        Email Aktif
                      </label>
                      <input
                        id={`undangan-email-${idx}`}
                        type="email"
                        required
                        value={item.email}
                        onChange={(e) =>
                          ubahUndangan(idx, "email", e.target.value)
                        }
                        placeholder="tamu@email.com"
                        className="w-full border border-[#E2C15A]/35 bg-[#10192B]/75 px-3.5 py-2.5 text-base text-[#F4F1EA] placeholder:text-[#8F8A7D] focus:border-[#F3C623] focus:outline-none sm:text-sm"
                      />
                      {errors.undangan[idx]?.email && (
                        <p className="mt-1 text-xs text-[#ff7b7b]">
                          {errors.undangan[idx].email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {errors.umum && (
                <div
                  role="alert"
                  className="border border-red-400/60 bg-red-950/60 px-4 py-3 text-sm text-[#F4F1EA]"
                >
                  {errors.umum}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-[48px] w-full bg-[#F3C623] py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#10192B] transition-colors hover:bg-[#ffe066] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                {loading
                  ? "Memproses pendaftaran..."
                  : `Kirim Pendaftaran (${jumlahTiket} Tiket)`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}