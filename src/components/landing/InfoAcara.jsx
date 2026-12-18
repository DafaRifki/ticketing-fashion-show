import { EVENT_CONFIG } from "../../config/event";

export default function InfoAcara() {
  const jamAcara =
    EVENT_CONFIG.jam || EVENT_CONFIG.pukul || EVENT_CONFIG.waktu || "";
  const lokasiAcara =
    EVENT_CONFIG.lokasi ||
    EVENT_CONFIG.tempat ||
    EVENT_CONFIG.venue ||
    EVENT_CONFIG.gedung ||
    "";

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6E685C] sm:text-xs">
          Informasi Acara
        </span>
        <h2 className="font-editorial mt-1 text-2xl font-normal text-[#111111] sm:text-3xl">
          Waktu &amp; Tempat
        </h2>
      </div>

      <div className="divide-y divide-[#111111]/15 border-y border-[#111111]/15">
        {/* Baris 1: Tanggal & Waktu */}
        <div className="py-4">
          <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6E685C]">
            Tanggal &amp; Waktu
          </span>
          <p className="font-editorial mt-1.5 text-lg text-[#111111] sm:text-xl">
            {EVENT_CONFIG.tanggal}
          </p>
          {jamAcara && (
            <p className="mt-1 font-mono text-xs font-medium text-[#4F4A41] sm:text-sm">
              Pukul {jamAcara} — Selesai
            </p>
          )}
        </div>

        {/* Baris 2: Lokasi */}
        <div className="py-4">
          <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6E685C]">
            Lokasi Peragaan
          </span>
          {lokasiAcara && (
            <p className="font-editorial mt-1.5 text-lg text-[#111111] sm:text-xl">
              {lokasiAcara}
            </p>
          )}
          <p className="mt-1 text-xs leading-relaxed text-[#4F4A41] sm:text-sm">
            {EVENT_CONFIG.alamat}
          </p>
        </div>

        {/* Baris 3: Narahubung */}
        <div className="py-4">
          <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6E685C]">
            Narahubung Panitia
          </span>
          <p className="mt-1.5 text-xs leading-relaxed text-[#111111] sm:text-sm">
            {EVENT_CONFIG.kontak}
          </p>
        </div>
      </div>
    </div>
  );
}