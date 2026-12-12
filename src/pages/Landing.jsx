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

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#111111]">
      <Hero
        kuota={kuota}
        loadingKuota={loadingKuota}
        errorKuota={errorKuota}
      />

      <main>
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <InfoAcara />
            <Rundown />
          </div>
        </div>

        <Sponsor />

        <FormDaftar kuota={kuota} onSuksesDaftar={handleUpdateSisa} />
      </main>

      <footer className="border-t border-[#3A3730] bg-[#111111] px-5 py-6 text-center text-xs tracking-[0.14em] uppercase text-[#CFC9BC] sm:px-8">
        {EVENT_CONFIG.nama} · {EVENT_CONFIG.kota}
      </footer>
    </div>
  );
}
