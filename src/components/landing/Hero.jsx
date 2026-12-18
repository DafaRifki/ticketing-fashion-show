import { useEffect, useRef, useState } from "react";
import { EVENT_CONFIG } from "../../config/event";

export default function Hero({ kuota, loadingKuota, errorKuota }) {
  const [scrolled, setScrolled] = useState(false);
  const heroBgRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (!reducedMotion && heroBgRef.current) {
        heroBgRef.current.style.transform = `translate3d(0, ${Math.min(y * 0.16, 120)}px, 0)`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* 1. FIXED TOP BAR (Smoked Glass saat scroll) */}
      <nav
        aria-label="Navigasi Utama"
        className={`fixed top-0 left-0 right-0 z-50 text-[#F4F1EA] transition-all duration-300 ${
          scrolled
            ? "border-b border-[#E2C15A]/40 bg-[#10192B]/85 backdrop-blur-md shadow-lg"
            : "bg-transparent"
        }`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-12">
          <div
            className={`flex items-center justify-between gap-3 py-3.5 ${
              scrolled ? "" : "border-b border-[#E2C15A]/40"
            }`}>
            {/* KIRI: Logo Acara Utama + Nama Acara */}
            <a href="#top" className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[#10192B] shadow-sm ring-1 ring-[#F3C623]/80">
                <img
                  src={EVENT_CONFIG.heroImage || "/logo-acara.png"}
                  alt={`Logo ${EVENT_CONFIG.nama}`}
                  className="h-full w-full translate-y-[12%] scale-[2.4] object-contain brightness-0 invert"
                />
              </div>
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F4F1EA] sm:text-xs sm:tracking-[0.2em]">
                {EVENT_CONFIG.nama}
              </span>
            </a>

            {/* KANAN: Info Singkat */}
            <div className="flex items-center gap-3 sm:gap-6 text-sm">
              <span className="hidden font-editorial text-base font-normal tracking-[0.01em] text-[#F4F1EA] lg:inline">
                {EVENT_CONFIG.tanggal} · {EVENT_CONFIG.kota}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* 2. HERO STICKY + PARALLAX BATIK MEGAMENDUNG */}
      <header
        id="top"
        className="relative flex min-h-screen items-center overflow-hidden bg-[#10192B] pt-20 text-[#F4F1EA] md:sticky md:top-0 md:z-10">
        {/* Background Batik Megamendung */}
        <div
          ref={heroBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-[12%] inset-x-0 bg-[#10192B] bg-cover bg-center will-change-transform"
          style={{ backgroundImage: "url('/megamendung_bg.jpeg')" }}
        />

        {/* Feather Scrim Gradient (sisi kiri sedikit lebih pekat agar tema tajam) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(16,25,43,0.92) 0%, rgba(16,25,43,0.82) 46%, rgba(16,25,43,0.38) 76%, rgba(16,25,43,0.24) 100%), linear-gradient(180deg, rgba(16,25,43,0.82) 0%, rgba(16,25,43,0.45) 14%, rgba(16,25,43,0.08) 36%, rgba(16,25,43,0.38) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12 sm:px-12 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.12fr_1.08fr]">
            {/* KIRI: Judul, Tema (Opsi 1), Deskripsi, & Tombol Daftar */}
            <div className="flex flex-col justify-center gap-7 sm:gap-8">
              <h1
                className="font-editorial text-5xl leading-[1.04] font-normal italic tracking-[-0.01em] text-[#F4F1EA] sm:text-7xl lg:text-[92px]"
                style={{
                  textShadow: "0 6px 32px rgba(10, 15, 28, 0.65)",
                }}>
                Rancakarya
                <br />
                Mode UIKA
              </h1>

              {/* Highlight Tema — Opsi 1 (Garis Vertikal Editorial) */}
              <div className="border-l-2 border-[#F3C623] py-0.5 pl-4">
                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#CFC9BC]">
                  Tema Utama
                </p>
                <p className="mt-1 font-editorial text-[28px] leading-tight font-normal italic text-[#F3C623] sm:text-[34px]">
                  “{EVENT_CONFIG.subjudul}”
                </p>
              </div>

              <div className="flex max-w-lg flex-col gap-6">
                <p className="text-base leading-relaxed text-[#EAE4D7] sm:text-[17px]">
                  Perwujudan proses pembentukan diri, pendewasaan, dan
                  perjalanan kreatif mahasiswa dalam menciptakan karya busana
                  bernilai estetika, karakter, dan makna.
                </p>

                <div className="flex flex-wrap items-center gap-5">
                  <a
                    href="#daftar"
                    className="inline-flex min-h-[52px] items-center justify-center bg-[#F3C623] px-8 text-[15px] font-semibold text-[#10192B] transition-transform duration-150 hover:scale-[1.02]">
                    Daftar tiket
                  </a>

                  <span className="inline-flex items-center gap-2 text-[13px] text-[#E3DCCB]">
                    <span className="inline-block h-2 w-2 bg-[#F3C623]" />
                    {loadingKuota
                      ? "Memuat sisa kursi..."
                      : errorKuota || !kuota
                        ? "Kuota kursi terbatas"
                        : `Sisa ${kuota.sisa} dari ${kuota.total} kursi`}
                  </span>
                </div>
              </div>
            </div>

            {/* KANAN: HERO SPOTLIGHT LOGO ACARA UTAMA (PADDING & TENGAH RATA) */}
            <div className="relative flex min-h-[380px] flex-col items-center justify-between overflow-hidden border border-[#F3C623]/75 bg-[#10192B]/80 p-7 text-center shadow-[0_28px_70px_rgba(8,12,24,0.75)] backdrop-blur-md sm:min-h-[480px] sm:p-10">
              {/* Ambient Gold Glow tepat di tengah kartu */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3C623]/15 blur-3xl"
              />

              <span className="relative z-10 inline-block shrink-0 border border-[#F3C623]/50 bg-[#F3C623]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.24em] uppercase text-[#F3C623]">
                Official Event
              </span>

              {/* Area tengah otomatis mengisi ruang sisa antara badge & teks bawah */}
              <div className="relative flex w-full flex-1 items-center justify-center">
                <img
                  src={EVENT_CONFIG.heroImage || "/logo-acara.png"}
                  alt={`Logo ${EVENT_CONFIG.nama}`}
                  className="pointer-events-none absolute left-1/2 top-1/2 max-h-[270px] w-auto max-w-[280px] -translate-x-1/2 -translate-y-[43%] scale-[1.35] object-contain brightness-0 invert sm:max-h-[340px] sm:max-w-[360px] sm:scale-[1.45]"
                />
              </div>

              <div className="relative z-10 flex shrink-0 flex-col items-center">
                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F3C623] sm:text-sm">
                  {EVENT_CONFIG.nama}
                </span>
                <span className="mt-1 text-[11px] tracking-[0.16em] uppercase text-[#CFC9BC]">
                  {EVENT_CONFIG.subjudul}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
