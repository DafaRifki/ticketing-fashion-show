import { useMemo, useState } from "react";

export default function TabelTiket({
  data,
  onCheckIn,
  onUbahKategori,
  onKirimUlang,
  onHapus,
  busyId,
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
        row.nama.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.id_kursi.toLowerCase().includes(q) ||
        row.group_id.toLowerCase().includes(q)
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

  function badgeStatusEmail(status) {
    if (status === "Terkirim" || status === "Terkirim_TEST") {
      return "border-[#111111] text-[#111111]";
    }
    if (status === "Gagal") {
      return "border-[#C8402F] text-[#C8402F]";
    }
    return "border-[#C9C3B5] text-[#4F4A41]";
  }

  return (
    <section aria-label="Daftar tiket tamu" className="space-y-4">
      <div className="grid grid-cols-1 gap-3 border border-[#111111] bg-[#F4F1EA] p-4 md:grid-cols-12">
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
            className="w-full border border-[#111111] bg-transparent px-3.5 py-2 text-sm text-[#111111] placeholder:text-[#4F4A41] focus:border-[#C8402F] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-3 md:col-span-7">
          <select
            aria-label="Filter kategori"
            value={filterKategori}
            onChange={(e) => handleFilterKategori(e.target.value)}
            className="border border-[#111111] bg-[#F4F1EA] px-3 py-2 text-sm text-[#111111] focus:border-[#C8402F] focus:outline-none">
            <option value="Semua">Kategori: Semua</option>
            <option value="Umum">Umum</option>
            <option value="VIP">VIP</option>
          </select>

          <select
            aria-label="Filter status hadir"
            value={filterHadir}
            onChange={(e) => handleFilterHadir(e.target.value)}
            className="border border-[#111111] bg-[#F4F1EA] px-3 py-2 text-sm text-[#111111] focus:border-[#C8402F] focus:outline-none">
            <option value="Semua">Status: Semua</option>
            <option value="Belum">Belum</option>
            <option value="Hadir">Hadir</option>
          </select>

          <select
            aria-label="Jumlah baris per halaman"
            value={perHalaman}
            onChange={(e) => handlePerHalaman(e.target.value)}
            className="border border-[#111111] bg-[#F4F1EA] px-3 py-2 text-sm text-[#111111] focus:border-[#C8402F] focus:outline-none">
            <option value={10}>10 / hal</option>
            <option value={20}>20 / hal</option>
            <option value={50}>50 / hal</option>
          </select>
        </div>
      </div>

      {barisTampil.length === 0 ? (
        <div className="border border-[#111111] p-10 text-center text-sm text-[#4F4A41]">
          Tidak ada data tamu yang cocok dengan filter saat ini.
        </div>
      ) : (
        <>
          {/* Tampilan Kartu Mobile */}
          <div className="space-y-3 md:hidden">
            {barisTampil.map((row) => {
              const sibuk = busyId === row.id_kursi;
              const sudahHadir = row.status_hadir === "Hadir";
              return (
                <div
                  key={row.id_kursi}
                  className="space-y-3 border border-[#111111] bg-[#F4F1EA] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#111111]">
                        {row.id_kursi}
                      </span>
                      <span className="ml-2 text-xs text-[#4F4A41]">
                        {row.peran}
                      </span>
                      <h3 className="mt-1 font-medium text-[#111111]">
                        {row.nama}
                      </h3>
                      <p className="break-all text-xs text-[#4F4A41]">
                        {row.email}
                      </p>
                    </div>
                    <span
                      className={`border px-2 py-0.5 text-[11px] uppercase tracking-wider ${
                        sudahHadir
                          ? "border-[#1B5E20] bg-[#1B5E20] text-[#F4F1EA]"
                          : "border-[#C9C3B5] text-[#4F4A41]"
                      }`}>
                      {row.status_hadir}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C9C3B5] pt-3">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Kategori ${row.id_kursi}`}
                        value={row.kategori}
                        disabled={sibuk}
                        onChange={(e) =>
                          onUbahKategori(row.id_kursi, e.target.value)
                        }
                        className="border border-[#111111] bg-[#F4F1EA] px-2 py-1 text-xs text-[#111111]">
                        <option value="Umum">Umum</option>
                        <option value="VIP">VIP</option>
                      </select>
                      <span
                        className={`border px-2 py-1 text-[11px] ${badgeStatusEmail(row.status_email)}`}>
                        {row.status_email}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={sibuk}
                        onClick={() => onKirimUlang(row)}
                        className="border border-[#111111] px-2.5 py-1 text-xs uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#F4F1EA] disabled:opacity-50">
                        Kirim ulang
                      </button>
                      {!sudahHadir && (
                        <button
                          type="button"
                          disabled={sibuk}
                          onClick={() => onCheckIn(row.id_kursi)}
                          className="bg-[#C8402F] px-3 py-1 text-xs uppercase tracking-wider text-[#F4F1EA] hover:bg-[#111111] disabled:opacity-50">
                          Check-in
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={sibuk}
                        onClick={() => onHapus(row)}
                        className="border border-[#C8402F] px-2.5 py-1 text-xs uppercase tracking-wider text-[#C8402F] hover:bg-[#C8402F] hover:text-[#F4F1EA] disabled:opacity-50">
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tampilan Tabel Desktop */}
          <div className="hidden overflow-x-auto border border-[#111111] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#111111] bg-[#111111] text-xs tracking-[0.16em] uppercase text-[#F4F1EA]">
                  <th className="px-4 py-3 font-medium">ID Kursi</th>
                  <th className="px-4 py-3 font-medium">Nama &amp; Peran</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Kategori</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Kehadiran</th>
                  <th className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C9C3B5] bg-[#F4F1EA]">
                {barisTampil.map((row) => {
                  const sibuk = busyId === row.id_kursi;
                  const sudahHadir = row.status_hadir === "Hadir";
                  return (
                    <tr key={row.id_kursi} className="hover:bg-[#ECE8DD]">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold">
                        <div>{row.id_kursi}</div>
                        <div className="text-[11px] font-normal text-[#4F4A41]">
                          {row.group_id}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#111111]">
                          {row.nama}
                        </div>
                        <div className="text-xs text-[#4F4A41]">
                          {row.peran}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4F4A41]">
                        {row.email}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Kategori ${row.id_kursi}`}
                          value={row.kategori}
                          disabled={sibuk}
                          onChange={(e) =>
                            onUbahKategori(row.id_kursi, e.target.value)
                          }
                          className="border border-[#111111] bg-transparent px-2 py-1 text-xs text-[#111111] focus:border-[#C8402F] focus:outline-none">
                          <option value="Umum">Umum</option>
                          <option value="VIP">VIP</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block border px-2 py-0.5 text-xs ${badgeStatusEmail(row.status_email)}`}>
                          {row.status_email}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block border px-2 py-0.5 text-xs uppercase tracking-wider ${
                            sudahHadir
                              ? "border-[#1B5E20] bg-[#1B5E20] text-[#F4F1EA]"
                              : "border-[#C9C3B5] text-[#4F4A41]"
                          }`}>
                          {row.status_hadir}
                        </span>
                        {row.waktu_hadir && (
                          <div className="mt-0.5 font-mono text-[11px] text-[#4F4A41]">
                            {row.waktu_hadir}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => onKirimUlang(row)}
                            className="border border-[#111111] px-2.5 py-1 text-xs uppercase tracking-wider text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F4F1EA] disabled:opacity-50">
                            Kirim ulang
                          </button>
                          {!sudahHadir && (
                            <button
                              type="button"
                              disabled={sibuk}
                              onClick={() => onCheckIn(row.id_kursi)}
                              className="bg-[#C8402F] px-3 py-1 text-xs uppercase tracking-wider text-[#F4F1EA] transition-colors hover:bg-[#111111] disabled:opacity-50">
                              Check-in
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => onHapus(row)}
                            className="border border-[#C8402F] px-2.5 py-1 text-xs uppercase tracking-wider text-[#C8402F] transition-colors hover:bg-[#C8402F] hover:text-[#F4F1EA] disabled:opacity-50">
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

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#111111] bg-[#F4F1EA] px-4 py-3 text-xs text-[#4F4A41]">
        <span>
          Menampilkan {hasilFilter.length === 0 ? 0 : mulai + 1}–
          {Math.min(mulai + perHalaman, hasilFilter.length)} dari{" "}
          {hasilFilter.length} peserta
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={halamanAktif <= 1}
            onClick={() => setHalaman((h) => Math.max(1, h - 1))}
            className="border border-[#111111] px-3 py-1 uppercase tracking-wider text-[#111111] disabled:border-[#C9C3B5] disabled:text-[#C9C3B5]">
            Sebelumnya
          </button>
          <span className="px-2 font-mono text-[#111111]">
            {halamanAktif} / {totalHalaman}
          </span>
          <button
            type="button"
            disabled={halamanAktif >= totalHalaman}
            onClick={() => setHalaman((h) => Math.min(totalHalaman, h + 1))}
            className="border border-[#111111] px-3 py-1 uppercase tracking-wider text-[#111111] disabled:border-[#C9C3B5] disabled:text-[#C9C3B5]">
            Berikutnya
          </button>
        </div>
      </div>
    </section>
  );
}
