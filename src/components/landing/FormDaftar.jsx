import { useState } from "react";
import { registrasi } from "../../api/client";
import { ambilPesanError } from "../../lib/pesanError";
import {
  bersihkanTeks,
  formatEmail,
  validasiFormPendaftaran,
} from "../../lib/validasi";

const KOSONG = { nama: "", email: "" };

export default function FormDaftar({ kuota, onSuksesDaftar }) {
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

  const sisa = kuota?.sisa;
  const kuotaHabis = typeof sisa === "number" && sisa <= 0;
  const maksTiketTersedia =
    typeof sisa === "number" ? Math.min(3, Math.max(0, sisa)) : 3;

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
    <section
      id="daftar"
      aria-labelledby="form-daftar-heading"
      className="border-t border-[#111111] bg-[#111111] text-[#F4F1EA]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="mb-3 text-xs tracking-[0.22em] uppercase text-[#CFC9BC]">
              Reservasi Kursi
            </p>
            <h2
              id="form-daftar-heading"
              className="font-editorial text-4xl font-normal leading-tight text-[#F4F1EA] sm:text-5xl">
              Daftarkan Kehadiran Anda
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#CFC9BC]">
              Satu pemesan dapat mendaftarkan maksimal 3 tiket sekaligus (1
              pemesan + 2 undangan). Setiap peserta wajib menggunakan alamat
              email aktif yang berbeda untuk menerima tiket QR masing-masing.
            </p>
          </div>

          <div className="lg:col-span-7">
            {kuotaHabis ? (
              <div className="border border-[#3A3730] bg-[#1A1916] p-8">
                <p className="text-xs tracking-[0.2em] uppercase text-[#C8402F]">
                  Kuota Penuh
                </p>
                <h3 className="font-editorial mt-2 text-3xl text-[#F4F1EA]">
                  Pendaftaran ditutup
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#CFC9BC]">
                  Seluruh kursi telah terisi. Terima kasih atas antusiasme Anda.
                </p>
              </div>
            ) : suksesData ? (
              <div className="animate-fade-in border border-[#3A3730] bg-[#181714] p-8">
                <div className="mb-4 h-1 w-12 bg-[#C8402F]" />
                <p className="text-xs tracking-[0.2em] uppercase text-[#CFC9BC]">
                  Pendaftaran Berhasil
                </p>
                <h3 className="font-editorial mt-2 text-3xl text-[#F4F1EA]">
                  {suksesData.jumlah} Tiket Telah Tercatat
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#CFC9BC]">
                  Tiket QR sedang dikirimkan ke alamat email berikut:
                </p>
                <ul className="mt-4 divide-y divide-[#3A3730] border-y border-[#3A3730]">
                  {suksesData.emails.map((email) => (
                    <li
                      key={email}
                      className="py-2.5 font-mono text-sm text-[#F4F1EA]">
                      {email}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border border-[#3A3730] bg-[#111111] p-4 text-xs leading-relaxed text-[#CFC9BC]">
                  <strong className="uppercase tracking-wider text-[#F4F1EA]">
                    Catatan Pengiriman:
                  </strong>{" "}
                  Jika email tidak muncul di kotak masuk utama dalam beberapa
                  menit, silakan periksa folder{" "}
                  <strong className="text-[#F4F1EA]">Spam</strong> atau{" "}
                  <strong className="text-[#F4F1EA]">Promosi</strong>.
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-6 border border-[#6A665C] px-5 py-2.5 text-xs tracking-[0.16em] uppercase text-[#F4F1EA] transition-colors hover:border-[#F4F1EA]">
                  Daftar grup lain
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-8 border border-[#3A3730] p-6 sm:p-8">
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

                <div>
                  <span className="block text-xs tracking-[0.18em] uppercase text-[#CFC9BC]">
                    Jumlah Tiket
                  </span>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((n) => {
                      const aktif = jumlahTiket === n;
                      const nonaktif = n > maksTiketTersedia;
                      return (
                        <button
                          key={n}
                          type="button"
                          disabled={nonaktif}
                          onClick={() => ubahJumlahTiket(n)}
                          className={`border py-3 text-sm font-medium tracking-wider transition-colors ${
                            aktif
                              ? "border-[#C8402F] bg-[#C8402F] text-[#F4F1EA]"
                              : "border-[#6A665C] text-[#CFC9BC] hover:border-[#F4F1EA]"
                          } ${nonaktif ? "cursor-not-allowed opacity-40" : ""}`}>
                          {n} Tiket
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4 border-t border-[#3A3730] pt-6">
                  <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F4F1EA]">
                    Data Pemesan (Tiket 1)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pemesan-nama"
                        className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]">
                        Nama Lengkap
                      </label>
                      <input
                        id="pemesan-nama"
                        type="text"
                        required
                        value={pemesan.nama}
                        onChange={(e) => ubahPemesan("nama", e.target.value)}
                        placeholder="Nama lengkap sesuai identitas"
                        className="w-full border border-[#6A665C] bg-transparent px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6A665C] focus:border-[#F4F1EA] focus:outline-none"
                      />
                      {errors.pemesan.nama && (
                        <p className="mt-1 text-xs text-[#C8402F]">
                          {errors.pemesan.nama}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pemesan-email"
                        className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]">
                        Email Aktif
                      </label>
                      <input
                        id="pemesan-email"
                        type="email"
                        required
                        value={pemesan.email}
                        onChange={(e) => ubahPemesan("email", e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full border border-[#6A665C] bg-transparent px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6A665C] focus:border-[#F4F1EA] focus:outline-none"
                      />
                      {errors.pemesan.email && (
                        <p className="mt-1 text-xs text-[#C8402F]">
                          {errors.pemesan.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {undangan.map((item, idx) => (
                  <div
                    key={idx}
                    className="animate-fade-in space-y-4 border-t border-[#3A3730] pt-6">
                    <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#CFC9BC]">
                      Data Undangan {idx + 1} (Tiket {idx + 2})
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`undangan-nama-${idx}`}
                          className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]">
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
                          className="w-full border border-[#6A665C] bg-transparent px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6A665C] focus:border-[#F4F1EA] focus:outline-none"
                        />
                        {errors.undangan[idx]?.nama && (
                          <p className="mt-1 text-xs text-[#C8402F]">
                            {errors.undangan[idx].nama}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`undangan-email-${idx}`}
                          className="mb-1.5 block text-xs tracking-wider uppercase text-[#CFC9BC]">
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
                          className="w-full border border-[#6A665C] bg-transparent px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6A665C] focus:border-[#F4F1EA] focus:outline-none"
                        />
                        {errors.undangan[idx]?.email && (
                          <p className="mt-1 text-xs text-[#C8402F]">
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
                    className="border border-[#C8402F] bg-[#C8402F]/15 px-4 py-3 text-sm text-[#F4F1EA]">
                    {errors.umum}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#C8402F] py-4 text-sm font-medium tracking-[0.18em] uppercase text-[#F4F1EA] transition-colors hover:bg-[#a83223] disabled:cursor-not-allowed disabled:opacity-60">
                  {loading
                    ? "Memproses pendaftaran..."
                    : `Kirim Pendaftaran (${jumlahTiket} Tiket)`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
