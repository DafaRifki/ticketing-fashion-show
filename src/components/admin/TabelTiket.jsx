import { useMemo, useState } from "react";

function badgeStatusEmail(status) {
  const upper = String(status || "").trim().toUpperCase();
  if (upper.startsWith("TERKIRIM")) {
    return "border-[#1E6B52]/40 bg-[#E6F2EE] text-[#1E6B52]";
  }
  if (upper === "GAGAL") {
    return "border-[#A63429]/40 bg-[#F9EAE8] text-[#A63429]";
  }
  return "border-[#B89B5E] bg-[#EFE7D3] text-[#6E541B]";
}

export default function TabelTiket({
  data = [],
  onCheckIn,
  onUbahKategori,
  onKirimUlang,
  onHapus,
  busyId = "",
}) {
  const [cari, setCari] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua");
  const [filterHadir, setFilterHadir] = useState("Semua");
  const [perHalaman, setPerHalaman] = useState(10);
  const [halaman, setHalaman] = useState(1);

  const hasilFilter = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return data.filter((row) => {
      if (filterKategori !== "Semua" && row.kategori !== filterKategori) {
        return false;
      }
      if (filterHadir !== "Semua" && row.status_hadir !== filterHadir) {
        return false;
      }
      if (!q) return true;
      return (
        (row.nama || "").toLowerCase().includes(q) ||
        (row.email || "").toLowerCase().includes(q) ||
        (row.id_kursi || "").toLowerCase().includes(q) ||
        (row.group_id || "").toLowerCase().includes(q)
      );
    });
  }, [data, cari, filterKategori, filterHadir]);

  const totalHalaman = Math.max(1, Math.ceil(hasilFilter.length / perHalaman));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const mulai = (halamanAktif - 1) * perHalaman;
  const barisTampil = hasilFilter.slice(mulai, mulai + perHalaman);

  function handleCariChange(val) {
    setCari(val);
    setHalaman(1);
  }

  function handleFilterKategori(val) {
    setFilterKategori(val);
    setHalaman(1);
  }

  function handleFilterHadir(val) {
    setFilterHadir(val);
    setHalaman(1);
  }

  function handlePerHalaman(val) {
    setPerHalaman(Number(val));
    setHalaman(1);
  }

  const inputClass =
    "w-full border border-[#10192B]/25 bg-white px-3 py-2 text-xs text-[#10192B] placeholder:text-[#8C8475] focus:border-[#10192B] focus:outline-none sm:text-sm";

  return (
    <section aria-label="Daftar tiket tamu" className="space-y-6">
      {/* Bar Filter & Pencarian */}
      <div className="grid grid-cols-1 gap-2.5 border border-[#10192B]/20 bg-[#FAF8F3] p-3 md:grid-cols-12 md:gap-3 md:p-4">
        <div className="md:col-span-5">
          <label htmlFor="cari-tamu" className="sr-only">
            Cari nama, email, atau ID kursi
          </label>
          <input
            id="cari-tamu"
            type="search"
            value={cari}
            onChange={(e) => handleCariChange(e.target.value)}
            placeholder="Cari nama, email, atau ID kursi..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:col-span-7 md:gap-3">
          <select
            aria-label="Filter kategori"
            value={filterKategori}
            onChange={(e) => handleFilterKategori(e.target.value)}
            className={inputClass}
          >
            <option value="Semua">Kategori: Semua</option>
            <option value="Umum">Umum</option>
            <option value="VIP">VIP</option>
          </select>

          <select
            aria-label="Filter status hadir"
            value={filterHadir}
            onChange={(e) => handleFilterHadir(e.target.value)}
            className={inputClass}
          >
            <option value="Semua">Status: Semua</option>
            <option value="Belum">Belum</option>
            <option value="Hadir">Hadir</option>
          </select>

          <select
            aria-label="Jumlah baris per halaman"
            value={perHalaman}
            onChange={(e) => handlePerHalaman(e.target.value)}
            className={inputClass}
          >
            <option value={10}>10 / hal</option>
            <option value={20}>20 / hal</option>
            <option value={50}>50 / hal</option>
          </select>
        </div>
      </div>

      {barisTampil.length === 0 ? (
        <div className="border border-[#10192B]/20 bg-[#FAF8F3] px-4 py-10 text-center text-sm text-[#6E685C]">
          {data.length === 0
            ? "Belum ada peserta terdaftar."
            : "Tidak ada data tamu yang cocok dengan filter saat ini."}
        </div>
      ) : (
        <>
          {/* Mode Mobile & Tablet: Kartu Peserta */}
          <div className="divide-y divide-[#10192B]/20 border border-[#10192B]/20 bg-[#FAF8F3] lg:hidden">
            {barisTampil.map((row) => {
              const sibuk = busyId === row.id_kursi;
              const sudahHadir = row.status_hadir === "Hadir";
              return (
                <article
                  key={row.id_kursi}
                  className={`space-y-4 p-4 ${sibuk ? "opacity-60" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-xs font-bold tracking-wide text-[#10192B]">
                        {row.id_kursi}
                      </div>
                      {row.group_id && (
                        <div className="mt-0.5 font-mono text-[10px] tracking-wide text-[#8C8475]">
                          {row.group_id}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block border px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase ${
                          sudahHadir
                            ? "border-[#1E6B52]/50 bg-[#E6F2EE] text-[#1E6B52]"
                            : "border-[#10192B]/25 bg-[#F4F1EA] text-[#10192B]/75"
                        }`}
                      >
                        {row.status_hadir}
                      </span>
                      {row.waktu_hadir && (
                        <div className="mt-1 font-mono text-[10px] text-[#6E685C]">
                          {row.waktu_hadir}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-[#10192B]">
                      {row.nama}
                      {row.peran && (
                        <span className="ml-2 text-xs font-normal text-[#6E685C]">
                          · {row.peran}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 break-all text-xs text-[#4B5262]">
                      {row.email}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-[#10192B]/10 pt-3">
                    <div>
                      <span className="mb-1 block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6E685C]">
                        Kategori
                      </span>
                      <select
                        aria-label={`Kategori ${row.id_kursi}`}
                        value={row.kategori}
                        disabled={sibuk}
                        onChange={(e) =>
                          onUbahKategori(row.id_kursi, e.target.value)
                        }
                        className="w-full border border-[#10192B]/25 bg-white px-2.5 py-1.5 text-xs font-medium text-[#10192B] focus:border-[#10192B] focus:outline-none disabled:opacity-50"
                      >
                        <option value="Umum">Umum</option>
                        <option value="VIP">VIP</option>
                      </select>
                    </div>

                    <div>
                      <span className="mb-1 block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6E685C]">
                        Status Email
                      </span>
                      <span
                        className={`inline-flex h-[34px] items-center border px-2.5 text-xs font-medium ${badgeStatusEmail(row.status_email)}`}
                      >
                        {row.status_email}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {sudahHadir ? (
                      <span className="col-span-2 border border-[#1E6B52]/30 bg-[#E6F2EE] px-3 py-2.5 text-center text-xs font-semibold tracking-[0.14em] uppercase text-[#1E6B52]">
                        Sudah Hadir
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={sibuk}
                        onClick={() => onCheckIn(row.id_kursi)}
                        className="col-span-2 border border-[#1E6B52] bg-[#1E6B52] px-3 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-white transition-colors hover:bg-[#16533F] disabled:opacity-50"
                      >
                        Check-in
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={sibuk}
                      onClick={() => onKirimUlang(row)}
                      className="border border-[#10192B]/30 bg-white px-3 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#10192B] transition-colors hover:bg-[#F4F1EA] disabled:opacity-50"
                    >
                      Kirim Ulang
                    </button>

                    <button
                      type="button"
                      disabled={sibuk}
                      onClick={() => onHapus(row)}
                      className="border border-[#A63429] bg-white px-3 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#A63429] transition-colors hover:bg-[#A63429] hover:text-white disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Mode Desktop: Tabel 7 Kolom */}
          <div className="hidden overflow-x-auto border border-[#10192B]/20 bg-[#FAF8F3] lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#10192B] text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F4F1EA]">
                  <th className="px-4 py-3.5">ID Kursi</th>
                  <th className="px-4 py-3.5">Nama &amp; Peran</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Status Email</th>
                  <th className="px-4 py-3.5">Kehadiran</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10192B]/15">
                {barisTampil.map((row) => {
                  const sibuk = busyId === row.id_kursi;
                  const sudahHadir = row.status_hadir === "Hadir";
                  return (
                    <tr
                      key={row.id_kursi}
                      className={`transition-colors hover:bg-[#F4F1EA]/70 ${
                        sibuk ? "opacity-60" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 align-middle font-mono">
                        <div className="text-xs font-bold tracking-wide text-[#10192B]">
                          {row.id_kursi}
                        </div>
                        {row.group_id && (
                          <div className="mt-0.5 text-[10px] font-normal tracking-wide text-[#8C8475]">
                            {row.group_id}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        <div className="text-xs font-semibold text-[#10192B]">
                          {row.nama}
                        </div>
                        {row.peran && (
                          <div className="mt-0.5 text-[11px] text-[#6E685C]">
                            {row.peran}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-middle text-xs text-[#4B5262]">
                        {row.email}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                        <select
                          aria-label={`Kategori ${row.id_kursi}`}
                          value={row.kategori}
                          disabled={sibuk}
                          onChange={(e) =>
                            onUbahKategori(row.id_kursi, e.target.value)
                          }
                          className="border border-[#10192B]/25 bg-white px-2.5 py-1 text-xs font-medium text-[#10192B] focus:border-[#10192B] focus:outline-none disabled:opacity-50"
                        >
                          <option value="Umum">Umum</option>
                          <option value="VIP">VIP</option>
                        </select>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                        <span
                          className={`inline-block border px-2 py-0.5 text-[11px] font-medium ${badgeStatusEmail(row.status_email)}`}
                        >
                          {row.status_email}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                        <span
                          className={`inline-block border px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase ${
                            sudahHadir
                              ? "border-[#1E6B52]/50 bg-[#E6F2EE] text-[#1E6B52]"
                              : "border-[#10192B]/25 bg-[#F4F1EA] text-[#10192B]/75"
                          }`}
                        >
                          {row.status_hadir}
                        </span>
                        {row.waktu_hadir && (
                          <div className="mt-1 font-mono text-[10px] text-[#6E685C]">
                            {row.waktu_hadir}
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => onKirimUlang(row)}
                            className="border border-[#10192B]/30 bg-white px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#10192B] transition-colors hover:border-[#10192B] hover:bg-[#F4F1EA] disabled:opacity-50"
                          >
                            Kirim Ulang
                          </button>

                          {sudahHadir ? (
                            <span className="border border-[#1E6B52]/30 bg-[#E6F2EE] px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#1E6B52]">
                              Hadir
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={sibuk}
                              onClick={() => onCheckIn(row.id_kursi)}
                              className="border border-[#1E6B52] bg-[#1E6B52] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-white transition-colors hover:bg-[#16533F] disabled:opacity-50"
                            >
                              Check-in
                            </button>
                          )}

                          <span
                            aria-hidden="true"
                            className="mx-1.5 h-5 w-px bg-[#10192B]/15"
                          />

                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => onHapus(row)}
                            className="border border-[#A63429] bg-white px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#A63429] transition-colors hover:bg-[#A63429] hover:text-white disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Paginasi */}
      <div className="flex flex-col items-center justify-between gap-3 border border-[#10192B]/20 bg-[#FAF8F3] px-4 py-3 text-xs text-[#4B5262] sm:flex-row sm:px-5">
        <span>
          Menampilkan {hasilFilter.length === 0 ? 0 : mulai + 1}–
          {Math.min(mulai + perHalaman, hasilFilter.length)} dari{" "}
          {hasilFilter.length} peserta
        </span>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={halamanAktif <= 1}
            onClick={() => setHalaman((h) => Math.max(1, h - 1))}
            className="border border-[#10192B]/25 bg-white px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#10192B] transition-colors hover:border-[#10192B] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sebelumnya
          </button>
          <span className="min-w-[3.5rem] text-center font-sans text-xs font-medium tabular-nums text-[#10192B]">
            {halamanAktif} / {totalHalaman}
          </span>
          <button
            type="button"
            disabled={halamanAktif >= totalHalaman}
            onClick={() => setHalaman((h) => Math.min(totalHalaman, h + 1))}
            className="border border-[#10192B]/25 bg-white px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#10192B] transition-colors hover:border-[#10192B] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </section>
  );
}
