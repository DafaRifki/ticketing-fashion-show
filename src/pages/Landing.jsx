import { useEffect, useState } from "react";
import { cekKuota } from "../api/client";
import Hero from "../components/landing/Hero";
import InfoAcara from "../components/landing/InfoAcara";
import Rundown from "../components/landing/Rundown";
import Sponsor from "../components/landing/Sponsor";
import FormDaftar from "../components/landing/FormDaftar";
import { EVENT_CONFIG } from "../config/event";

export default function Landing() {
  const [kuota, setKuota] = useState(null);
  const [loadingKuota, setLoadingKuota] = useState(true);
  const [errorKuota, setErrorKuota] = useState(false);
  const [modalDaftarOpen, setModalDaftarOpen] = useState(
    () => window.location.hash === "#daftar",
  );

  useEffect(() => {
    let aktif = true;
    cekKuota()
      .then((res) => {
        if (!aktif) return;
        if (res.ok) {
          setKuota(res);
          setErrorKuota(false);
        } else {
          setErrorKuota(true);
        }
      })
      .catch(() => {
        if (aktif) setErrorKuota(true);
      })
      .finally(() => {
        if (aktif) setLoadingKuota(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  // Tangkap klik #daftar (termasuk dari tombol di Hero)
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === "#daftar") {
        setModalDaftarOpen(true);
      }
    };

    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href="#daftar"]');
      if (anchor) {
        e.preventDefault();
        setModalDaftarOpen(true);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    document.addEventListener("click", handleAnchorClick);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      document.removeEventListener("click", handleAnchorClick);
    };
  }, []);

  function tutupModalDaftar() {
    setModalDaftarOpen(false);
    if (window.location.hash === "#daftar") {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }

  function handleUpdateSisa(sisaBaru) {
    setKuota((prev) =>
      prev
        ? {
            ...prev,
            sisa: sisaBaru,
            terdaftar: Math.max(0, prev.total - sisaBaru),
          }
        : prev,
    );
  }

  const sisa = kuota?.sisa;
  const total = kuota?.total;
  const persenTerisi =
    typeof sisa === "number" && typeof total === "number" && total > 0
      ? Math.min(100, Math.max(0, Math.round(((total - sisa) / total) * 100)))
      : 0;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4F1EA] text-[#111111]">
      <Hero
        kuota={kuota}
        loadingKuota={loadingKuota}
        errorKuota={errorKuota}
      />

      <main className="relative z-20 bg-[#F4F1EA] shadow-[0_-20px_50px_rgba(8,12,24,0.35)]">
        {/* SECTION 1: Running Text Sponsor (Trust Bar tepat di bawah Hero) */}
        <Sponsor />

        {/* SECTION 2: Informasi Acara & Susunan Acara Berdampingan */}
        <section className="border-b-2 border-[#E2C15A]/60 bg-[#F4F1EA]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-20">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <InfoAcara />
              </div>
              <div className="lg:col-span-7">
                <Rundown />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Panggung Penutup Batik Megamendung (Reservasi Kursi) */}
        <section className="relative overflow-hidden bg-[#10192B] text-[#F4F1EA]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[url('/megamendung-bg.jpg')] bg-cover bg-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1220]/90 via-[#0B1220]/80 to-[#0B1220]/85"
          />

          <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center lg:gap-12">
              <div className="max-w-xl">
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F3C623] sm:text-xs">
                  Reservasi Kehadiran
                </span>
                <h2 className="font-editorial mt-2 text-3xl font-normal leading-tight text-[#F4F1EA] sm:text-4xl">
                  Amankan Kursi Anda Sekarang
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-[#CFC9BC] sm:text-sm">
                  Pendaftaran terbuka gratis untuk mahasiswa dan umum. Satu
                  pemesanan dapat mendaftarkan hingga 3 tiket sekaligus dengan
                  tiket QR dikirim langsung ke email.
                </p>

                {typeof sisa === "number" && (
                  <div className="mt-6 max-w-md">
                    <div className="flex items-center justify-between text-[11px] tracking-wider uppercase sm:text-xs">
                      <span className="text-[#CFC9BC]">
                        {persenTerisi}% Kursi Terisi
                      </span>
                      <span className="font-semibold text-[#F3C623]">
                        {sisa <= 0
                          ? "Kuota Penuh"
                          : `Sisa ${sisa} dari ${total} Kursi · Gratis`}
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
              </div>

              <div className="w-full shrink-0 sm:w-auto">
                <button
                  type="button"
                  onClick={() => setModalDaftarOpen(true)}
                  disabled={sisa <= 0}
                  className="min-h-[52px] w-full border border-[#F3C623] bg-[#F3C623] px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase text-[#10192B] shadow-xl transition-transform duration-150 hover:scale-[1.02] hover:bg-[#ffe066] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-sm"
                >
                  {sisa <= 0 ? "Kuota Habis" : "Daftar Tiket Sekarang →"}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-20 border-t border-[#E2C15A]/25 bg-[#0B1220] px-4 py-6 text-center text-xs tracking-[0.14em] uppercase text-[#CFC9BC] sm:px-8">
        {EVENT_CONFIG.nama} · {EVENT_CONFIG.kota}
      </footer>

      {/* Kontainer Modal Pendaftaran */}
      <FormDaftar
        isOpen={modalDaftarOpen}
        onClose={tutupModalDaftar}
        kuota={kuota}
        onSuksesDaftar={handleUpdateSisa}
      />
    </div>
  );
}