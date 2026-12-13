import { useEffect, useRef, useState } from "react";
import { EVENT_CONFIG } from "../../config/event";

export default function Hero({ kuota, loadingKuota, errorKuota }) {
  const [scrolled, setScrolled] = useState(false);
  const heroBgRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
            ? "bg-[#10192B]/80 backdrop-blur-md shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-12">
          <div className="flex items-center justify-between gap-4 border-b border-[#E2C15A]/40 py-4">
            {/* Logo Pendukung Berjejer Kecil + Nama Acara */}
            <a href="#top" className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded bg-white/95 px-2.5 py-1 shadow-sm">
                <img src="/Logo UIKA .png" alt="Logo UIKA" className="h-6 w-auto object-contain" />
                <img src="/Logo Fkip.jpg" alt="Logo FKIP" className="h-6 w-auto object-contain" />
                <img src="/Logo Pvdf.jpg" alt="Logo PVDF" className="h-6 w-auto object-contain" />
              </div>
              <span className="hidden text-xs font-medium tracking-[0.2em] uppercase text-[#F4F1EA] sm:inline">
                {EVENT_CONFIG.nama}
              </span>
            </a>

            <div className="flex items-center gap-8 text-sm">
              <span className="hidden text-[#CFC9BC] md:inline">
                {EVENT_CONFIG.tanggal} · {EVENT_CONFIG.kota}
              </span>
              <a
                href="#daftar"
                className="font-medium text-[#F3C623] underline underline-offset-4 hover:text-[#ffe066]"
              >
                Daftar
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* 2. HERO STICKY + PARALLAX BATIK MEGAMENDUNG */}
      <header
        id="top"
        className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#10192B] pt-20 text-[#F4F1EA] md:sticky md:top-0 md:z-10"
      >
        {/* Background Batik Megamendung */}
        <div
          ref={heroBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-[12%] inset-x-0 bg-[#10192B] bg-cover bg-center will-change-transform"
          style={{ backgroundImage: "url('/megamendung-bg.jpg')" }}
        />

        {/* Feather Scrim Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(16,25,43,0.90) 0%, rgba(16,25,43,0.74) 44%, rgba(16,25,43,0.36) 76%, rgba(16,25,43,0.24) 100%), linear-gradient(180deg, rgba(16,25,43,0.55) 0%, rgba(16,25,43,0.08) 32%, rgba(16,25,43,0.38) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12 sm:px-12 sm:py-16">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-[1.25fr_0.95fr]">
            {/* KIRI: Judul, Tema, Deskripsi, & Tombol Daftar */}
            <div className="flex flex-col justify-between gap-10">
              <div>
                <p className="mb-3 text-xs font-semibold tracking-[0.22em] uppercase text-[#F3C623]">
                  Tema: “{EVENT_CONFIG.subjudul}”
                </p>
                <h1
                  className="text-5xl leading-[0.94] font-normal tracking-tight text-[#F4F1EA] sm:text-7xl lg:text-[96px]"
                  style={{
                    fontFamily: '"Bodoni Moda", Georgia, serif',
                    textShadow: "0 6px 32px rgba(10, 15, 28, 0.65)",
                  }}
                >
                  Rancakarya
                  <br />
                  Mode UIKA
                </h1>
              </div>

              <div className="flex max-w-lg flex-col gap-6">
                <p className="text-base leading-relaxed text-[#EAE4D7] sm:text-[17px]">
                  <strong>{EVENT_CONFIG.nama}</strong> mengusung tema{" "}
                  <em>“{EVENT_CONFIG.subjudul}”</em>—perwujudan proses
                  pembentukan diri, pendewasaan, dan perjalanan kreatif mahasiswa
                  dalam menciptakan karya busana bernilai estetika, karakter, dan
                  makna.
                </p>

                <div className="flex flex-wrap items-center gap-5">
                  <a
                    href="#daftar"
                    className="inline-flex min-h-[52px] items-center justify-center bg-[#F3C623] px-8 text-[15px] font-semibold text-[#10192B] transition-transform duration-150 hover:scale-[1.02]"
                  >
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

            {/* KANAN: HIGHLIGHT LOGO ACARA UTAMA */}
            <div className="flex min-h-[340px] flex-col items-center justify-center border border-[#E2C15A]/45 bg-[#10192B]/70 p-8 text-center shadow-[0_24px_60px_rgba(8,12,24,0.55)] backdrop-blur-md sm:min-h-[440px]">
              <div className="mb-6 flex items-center justify-center rounded-sm bg-white/95 p-5 shadow-inner">
                <img
                  src={EVENT_CONFIG.heroImage || "/Logo Acara (1).jpg"}
                  alt={`Logo ${EVENT_CONFIG.nama}`}
                  className="max-h-[250px] w-auto max-w-[260px] object-contain sm:max-h-[280px] sm:max-w-[300px]"
                />
              </div>
              <span className="text-xs font-medium tracking-[0.18em] uppercase text-[#F3C623]">
                {EVENT_CONFIG.nama} · {EVENT_CONFIG.subjudul}
              </span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}