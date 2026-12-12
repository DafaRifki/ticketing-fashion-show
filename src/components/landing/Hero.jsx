import { EVENT_CONFIG } from "../../config/event";
import KuotaIndikator from "./KuotaIndikator";

export default function Hero({ kuota, loadingKuota, errorKuota }) {
  return (
    <header className="border-b border-[#111111]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between border-b border-[#C9C3B5] px-5 py-4 text-xs tracking-[0.18em] uppercase sm:px-8">
        <span className="font-semibold text-[#111111]">
          {EVENT_CONFIG.nama}
        </span>
        <div className="flex items-center gap-6">
          <span className="hidden text-[#4F4A41] sm:inline">
            {EVENT_CONFIG.tanggalRingkas} · {EVENT_CONFIG.kota}
          </span>
          <a
            href="#daftar"
            className="border border-[#111111] px-3.5 py-1.5 font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F4F1EA]">
            Daftar
          </a>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16">
        <p className="mb-4 text-xs tracking-[0.22em] uppercase text-[#4F4A41]">
          {EVENT_CONFIG.subjudul} · {EVENT_CONFIG.kota}
        </p>

        <h1
          className="font-editorial font-normal uppercase tracking-tight text-[#111111]"
          style={{
            fontSize: "clamp(42px, 11vw, 128px)",
            lineHeight: 0.92,
          }}>
          {EVENT_CONFIG.nama}
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#C9C3B5] pt-8 md:grid-cols-12 md:items-end">
          <div className="space-y-6 md:col-span-7">
            <p className="max-w-xl text-base leading-relaxed text-[#4F4A41] sm:text-lg">
              {EVENT_CONFIG.deskripsi}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#daftar"
                className="inline-block bg-[#C8402F] px-7 py-3.5 text-sm font-medium tracking-[0.14em] uppercase text-[#F4F1EA] transition-colors hover:bg-[#111111]">
                Daftar tiket
              </a>
              <KuotaIndikator
                kuota={kuota}
                loading={loadingKuota}
                error={errorKuota}
              />
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#111111] bg-[#E8E3D7]">
              {EVENT_CONFIG.heroImage ? (
                <img
                  src={EVENT_CONFIG.heroImage}
                  alt={EVENT_CONFIG.nama}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <span className="font-mono text-xs tracking-[0.25em] text-[#4F4A41]">
                    [ASET FOTO]
                  </span>
                  <span className="mt-2 text-xs text-[#4F4A41]/80">
                    {EVENT_CONFIG.tanggal} · {EVENT_CONFIG.jam}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
