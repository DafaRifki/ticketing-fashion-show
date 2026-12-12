export default function HasilScan({ hasil, onScanLagi, onTutup }) {
  if (!hasil) return null;

  let warna = "bg-[#B3261E]";
  let judul = "QR tidak valid";
  let subjudul =
    hasil.pesan || "Kode tiket tidak ditemukan atau gagal terhubung ke server.";

  if (hasil.hasil === "BERHASIL") {
    warna = "bg-[#1B5E20]";
    judul = "Berhasil check-in";
    subjudul = "Tamu dipersilakan masuk ke area acara.";
  } else if (hasil.hasil === "SUDAH_HADIR") {
    warna = "bg-[#8D6E00]";
    judul = "Sudah hadir";
    subjudul = `Tiket ini sudah check-in pada ${hasil.waktu_hadir || "-"}.`;
  }

  return (
    <div
      className={`animate-fade-in flex flex-1 flex-col items-center justify-center p-6 text-center text-[#F4F1EA] ${warna}`}>
      <div className="w-full max-w-md border border-[#F4F1EA]/40 bg-black/20 p-8">
        <p className="text-xs tracking-[0.22em] uppercase text-[#F4F1EA]/80">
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
            className="bg-[#F4F1EA] py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#111111] hover:bg-white">
            Scan Lagi
          </button>
          <button
            type="button"
            onClick={onTutup}
            className="border border-[#F4F1EA] py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F4F1EA] hover:bg-black/30">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
