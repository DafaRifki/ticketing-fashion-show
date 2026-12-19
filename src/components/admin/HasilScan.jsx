export default function HasilScan({ hasil, onScanLagi, onTutup }) {
  if (!hasil) return null;

  let warna = "bg-[#10192B]";
  let aksen = "border-[#A63429]";
  let labelStatus = "text-[#F3C623]";
  let judul = "QR tidak valid";
  let subjudul =
    hasil.pesan || "Kode tiket tidak ditemukan atau gagal terhubung ke server.";

  if (hasil.hasil === "BERHASIL") {
    warna = "bg-[#10192B]";
    aksen = "border-[#4D9B7B]";
    labelStatus = "text-[#8ED0B2]";
    judul = "Berhasil check-in";
    subjudul = "Tamu dipersilakan masuk ke area acara.";
  } else if (hasil.hasil === "SUDAH_HADIR") {
    warna = "bg-[#10192B]";
    aksen = "border-[#F3C623]";
    labelStatus = "text-[#F3C623]";
    judul = "Sudah hadir";
    subjudul = `Tiket ini sudah check-in pada ${hasil.waktu_hadir || "-"}.`;
  }

  return (
    <div
      className={`animate-fade-in relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#10192B] p-6 text-center text-[#F4F1EA] ${warna}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/megamendung_bg.jpeg')] bg-cover bg-center opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(16,25,43,0.96),rgba(16,25,43,0.78)),linear-gradient(180deg,rgba(16,25,43,0.2),rgba(16,25,43,0.85))]"
      />
      <div
        className={`relative z-10 w-full max-w-md border border-[#F3C623]/45 border-t-2 ${aksen} bg-[#10192B]/85 p-8 shadow-[0_28px_70px_rgba(8,12,24,0.55)] backdrop-blur-md`}>
        <p
          className={`text-xs font-semibold tracking-[0.22em] uppercase ${labelStatus}`}>
          Status Verifikasi
        </p>
        <h2 className="font-editorial mt-2 text-4xl font-normal">{judul}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/90">
          {subjudul}
        </p>

        {hasil.nama && (
          <div className="mt-6 space-y-2 border-t border-[#F4F1EA]/30 pt-5 text-left text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#F4F1EA]/75">Nama</span>
              <span className="font-medium">{hasil.nama}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#F4F1EA]/75">ID Kursi</span>
              <span className="font-mono">{hasil.id_kursi}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#F4F1EA]/75">Kategori</span>
              <span className="uppercase">{hasil.kategori}</span>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onScanLagi}
            className="min-h-11 border border-[#F3C623] bg-[#F3C623] py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#10192B] transition-colors hover:bg-[#ffe066]">
            Scan Lagi
          </button>
          <button
            type="button"
            onClick={onTutup}
            className="min-h-11 border border-[#F4F1EA]/65 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F4F1EA] transition-colors hover:border-[#F3C623] hover:bg-[#F3C623]/10">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
