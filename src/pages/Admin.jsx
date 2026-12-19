import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
  getData,
  hapusTiket,
  kirimUlang,
  updateKategori,
  verifikasi,
} from "../api/client";
import LoginAdmin from "../components/admin/LoginAdmin";
import Statistik from "../components/admin/Statistik";
import TabelTiket from "../components/admin/TabelTiket";
import Scanner from "../components/admin/Scanner";
import { EVENT_CONFIG } from "../config/event";
import { ambilPesanError } from "../lib/pesanError";

const KEY_SESI = "fs_admin_sesi";
const KEY_USER = "fs_admin_user";

export default function Admin() {
  const [sesi, setSesi] = useState(
    () => sessionStorage.getItem(KEY_SESI) || "",
  );
  const [username, setUsername] = useState(
    () => sessionStorage.getItem(KEY_USER) || "",
  );
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notif, setNotif] = useState(null);
  const [pesanLogin, setPesanLogin] = useState("");
  const [busyId, setBusyId] = useState("");
  const [bukaScanner, setBukaScanner] = useState(false);

  const keluar = useCallback((pesan = "") => {
    sessionStorage.removeItem(KEY_SESI);
    sessionStorage.removeItem(KEY_USER);
    setSesi("");
    setUsername("");
    setData([]);
    setPesanLogin(pesan);
  }, []);

  const muatData = useCallback(
    async (tokenSesi) => {
      if (!tokenSesi) return;
      setLoading(true);
      try {
        const res = await getData(tokenSesi);
        if (!res.ok) {
          if (res.kode === "TIDAK_BERHAK") {
            keluar(ambilPesanError(res));
            return;
          }
          setNotif({ tipe: "error", teks: ambilPesanError(res) });
          return;
        }
        setData(res.data || []);
      } catch {
        setNotif({
          tipe: "error",
          teks: "Gagal memuat data peserta dari server.",
        });
      } finally {
        setLoading(false);
      }
    },
    [keluar],
  );

  useEffect(() => {
    if (!sesi) return;
    let aktif = true;
    getData(sesi)
      .then((res) => {
        if (!aktif) return;
        if (!res.ok) {
          if (res.kode === "TIDAK_BERHAK") {
            keluar(ambilPesanError(res));
            return;
          }
          setNotif({ tipe: "error", teks: ambilPesanError(res) });
          return;
        }
        setData(res.data || []);
      })
      .catch(() => {
        if (aktif) {
          setNotif({
            tipe: "error",
            teks: "Gagal memuat data peserta dari server.",
          });
        }
      });
    return () => {
      aktif = false;
    };
  }, [sesi, keluar]);

  function handleLoginSukses({ sesi: sesiBaru, username: userBaru }) {
    sessionStorage.setItem(KEY_SESI, sesiBaru);
    sessionStorage.setItem(KEY_USER, userBaru);
    setPesanLogin("");
    setSesi(sesiBaru);
    setUsername(userBaru);
  }

  async function handleVerifikasi(payload) {
    const res = await verifikasi(sesi, payload);
    if (!res.ok && res.kode === "TIDAK_BERHAK") {
      setBukaScanner(false);
      keluar(ambilPesanError(res));
      return res;
    }
    if (res.ok && (res.hasil === "BERHASIL" || res.hasil === "SUDAH_HADIR")) {
      await muatData(sesi);
    }
    return res;
  }

  async function handleCheckInManual(idKursi) {
    setBusyId(idKursi);
    setNotif(null);
    try {
      const res = await handleVerifikasi({ id_kursi: idKursi });
      if (res.ok && res.hasil === "BERHASIL") {
        setNotif({
          tipe: "sukses",
          teks: `${res.nama} (${idKursi}) berhasil check-in.`,
        });
      } else if (res.ok && res.hasil === "SUDAH_HADIR") {
        setNotif({
          tipe: "info",
          teks: `${res.nama} (${idKursi}) sudah tercatat hadir.`,
        });
      } else {
        setNotif({
          tipe: "error",
          teks: ambilPesanError(res, "Check-in gagal."),
        });
      }
    } catch {
      setNotif({ tipe: "error", teks: "Gagal melakukan check-in." });
    } finally {
      setBusyId("");
    }
  }

  async function handleUbahKategori(idKursi, kategori) {
    setBusyId(idKursi);
    setNotif(null);
    try {
      const res = await updateKategori(sesi, { id_kursi: idKursi, kategori });
      if (!res.ok) {
        if (res.kode === "TIDAK_BERHAK") {
          keluar(ambilPesanError(res));
          return;
        }
        setNotif({ tipe: "error", teks: ambilPesanError(res) });
        return;
      }
      setData((prev) =>
        prev.map((row) =>
          row.id_kursi === idKursi ? { ...row, kategori } : row,
        ),
      );
      setNotif({
        tipe: "sukses",
        teks: `Kategori ${idKursi} diubah menjadi ${kategori}.`,
      });
    } catch {
      setNotif({ tipe: "error", teks: "Gagal mengubah kategori." });
    } finally {
      setBusyId("");
    }
  }

  async function handleKirimUlang(row) {
    const emailInput = window.prompt(
      `Kirim ulang tiket ${row.id_kursi} (${row.nama}).\nKosongkan jika tetap mengirim ke ${row.email}, atau masukkan email baru:`,
      "",
    );
    if (emailInput === null) return;

    setBusyId(row.id_kursi);
    setNotif(null);
    try {
      const emailBaru = emailInput.trim();
      const res = await kirimUlang(sesi, {
        id_kursi: row.id_kursi,
        ...(emailBaru ? { email_baru: emailBaru } : {}),
      });
      if (!res.ok) {
        if (res.kode === "TIDAK_BERHAK") {
          keluar(ambilPesanError(res));
          return;
        }
        setNotif({ tipe: "error", teks: ambilPesanError(res) });
        return;
      }
      setNotif({
        tipe: "sukses",
        teks: `Tiket ${row.id_kursi} dimasukkan ke antrean pengiriman ulang.`,
      });
      await muatData(sesi);
    } catch {
      setNotif({ tipe: "error", teks: "Gagal menjadwalkan kirim ulang." });
    } finally {
      setBusyId("");
    }
  }

  async function handleHapus(row) {
    const setuju = window.confirm(
      `Hapus tiket ${row.id_kursi} atas nama ${row.nama} (${row.email})?\nKuota kursi akan dikembalikan.`,
    );
    if (!setuju) return;

    setBusyId(row.id_kursi);
    setNotif(null);
    try {
      const res = await hapusTiket(sesi, { id_kursi: row.id_kursi });
      if (!res.ok) {
        if (res.kode === "TIDAK_BERHAK") {
          keluar(ambilPesanError(res));
          return;
        }
        setNotif({ tipe: "error", teks: ambilPesanError(res) });
        return;
      }
      setData((prev) => prev.filter((item) => item.id_kursi !== row.id_kursi));
      setNotif({
        tipe: "sukses",
        teks: `Tiket ${row.id_kursi} (${row.nama}) berhasil dihapus.`,
      });
    } catch {
      setNotif({ tipe: "error", teks: "Gagal menghapus tiket." });
    } finally {
      setBusyId("");
    }
  }

  if (!sesi) {
    return (
      <LoginAdmin onLoginSukses={handleLoginSukses} pesanAwal={pesanLogin} />
    );
  }

  const notifClass =
    notif?.tipe === "error"
      ? "border-[#A63429]/70 bg-[#F8ECE9] text-[#A63429]"
      : notif?.tipe === "sukses"
        ? "border-[#267457] bg-[#E8F1EC] text-[#267457]"
        : "border-[#10192B]/25 bg-[#EFE7D3] text-[#10192B]";

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#10192B]">
      <header className="relative isolate overflow-hidden border-b-2 border-[#F3C623]/80 bg-[#10192B] text-[#F4F1EA]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[url('/megamendung_bg.jpeg')] bg-cover bg-center opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(16,25,43,0.96),rgba(16,25,43,0.78)),linear-gradient(180deg,rgba(16,25,43,0.35),rgba(16,25,43,0.88))]"
        />
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <Link
              to="/"
              className="text-[11px] tracking-[0.2em] uppercase text-[#CFC9BC] transition-colors hover:text-[#F3C623]">
              {EVENT_CONFIG.nama}
            </Link>
            <h1 className="font-editorial text-2xl font-normal leading-snug text-[#F4F1EA]">
              Panel Panitia{" "}
              {username && (
                <span className="font-sans text-[11px] font-medium tracking-[0.16em] uppercase text-[#CFC9BC]">
                  · {username}
                </span>
              )}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
            <button
              type="button"
              onClick={() => setBukaScanner(true)}
              className="col-span-2 border border-[#F3C623] bg-[#F3C623] px-4 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#10192B] transition-colors hover:bg-[#ffe066] sm:py-2">
              Scan QR
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => muatData(sesi)}
              className="border border-[#CFC9BC]/40 px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase text-[#F4F1EA] transition-colors hover:border-[#F4F1EA] disabled:opacity-50">
              {loading ? "Memuat..." : "Muat ulang"}
            </button>
            <button
              type="button"
              onClick={() => keluar("")}
              className="border border-[#CFC9BC]/40 px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase text-[#CFC9BC] transition-colors hover:border-[#F3C623] hover:text-[#F4F1EA]">
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-7 sm:space-y-7 sm:px-8 sm:py-8">
        {notif && (
          <div
            role="status"
            className={`flex items-center justify-between gap-4 border px-4 py-3 text-sm ${notifClass}`}>
            <span>{notif.teks}</span>
            <button
              type="button"
              onClick={() => setNotif(null)}
              className="shrink-0 text-xs font-medium uppercase tracking-wider underline">
              Tutup
            </button>
          </div>
        )}

        <Statistik data={data} />

        <TabelTiket
          data={data}
          onCheckIn={handleCheckInManual}
          onUbahKategori={handleUbahKategori}
          onKirimUlang={handleKirimUlang}
          onHapus={handleHapus}
          busyId={busyId}
        />
      </main>

      {bukaScanner && (
        <Scanner
          onVerifikasi={handleVerifikasi}
          onTutup={() => setBukaScanner(false)}
        />
      )}
    </div>
  );
}
