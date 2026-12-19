import { useCallback, useEffect, useRef, useState } from "react";
import HasilScan from "./HasilScan";

export default function Scanner({ onVerifikasi, onTutup }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const mengunciRef = useRef(false);

  const [tokenManual, setTokenManual] = useState("");
  const [kameraError, setKameraError] = useState("");
  const [memproses, setMemproses] = useState(false);
  const [hasil, setHasil] = useState(null);

  const hentikanKamera = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const prosesKode = useCallback(
    async (kode) => {
      const bersih = String(kode ?? "")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "");
      if (!bersih || mengunciRef.current) return;
      mengunciRef.current = true;
      setMemproses(true);
      hentikanKamera();

      try {
        const res = await onVerifikasi({ qr_token: bersih });
        setHasil(res);
      } catch (err) {
        setHasil({
          ok: false,
          hasil: "ERROR",
          pesan: err?.pesan || "Gagal menghubungi server untuk verifikasi.",
        });
      } finally {
        setMemproses(false);
        mengunciRef.current = false;
      }
    },
    [hentikanKamera, onVerifikasi],
  );

  const mulaiKamera = useCallback(async () => {
    mengunciRef.current = false;

    if (!navigator.mediaDevices?.getUserMedia) {
      await Promise.resolve();
      setKameraError(
        "Browser ini tidak mendukung akses kamera. Gunakan input token manual di bawah.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      if (!("BarcodeDetector" in window)) {
        setKameraError(
          "Deteksi QR otomatis (BarcodeDetector) tidak tersedia di browser ini. Gunakan input token manual di bawah.",
        );
        return;
      }

      const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      timerRef.current = setInterval(async () => {
        if (
          !videoRef.current ||
          videoRef.current.readyState < 2 ||
          mengunciRef.current
        ) {
          return;
        }
        try {
          const barcodes = await detector.detect(videoRef.current);
          if (barcodes.length > 0 && barcodes[0].rawValue) {
            prosesKode(barcodes[0].rawValue);
          }
        } catch {
          // Abaikan error frame tunggal
        }
      }, 300);
    } catch {
      setKameraError(
        "Izin kamera ditolak atau kamera tidak ditemukan. Gunakan input token manual.",
      );
    }
  }, [prosesKode]);

  useEffect(() => {
    let aktif = true;
    if (!hasil) {
      Promise.resolve().then(() => {
        if (aktif) mulaiKamera();
      });
    }
    return () => {
      aktif = false;
      hentikanKamera();
    };
  }, [hasil, mulaiKamera, hentikanKamera]);

  function handleSubmitManual(e) {
    e.preventDefault();
    if (!tokenManual.trim() || memproses) return;
    prosesKode(tokenManual.trim());
  }

  function handleScanLagi() {
    setHasil(null);
    setKameraError("");
    setTokenManual("");
    mengunciRef.current = false;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pemindai QR Tiket"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#10192B] text-[#F4F1EA]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/megamendung_bg.jpeg')] bg-cover bg-center opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(16,25,43,0.96),rgba(16,25,43,0.82)),linear-gradient(180deg,rgba(16,25,43,0.35),rgba(16,25,43,0.92))]"
      />
      <div className="relative z-10 flex items-center justify-between border-b border-[#E2C15A]/40 bg-[#10192B]/65 px-5 py-4 backdrop-blur-md">
        <span className="text-xs font-semibold tracking-[0.2em] uppercase">
          Pemindai QR Check-In
        </span>
        <button
          type="button"
          onClick={() => {
            hentikanKamera();
            onTutup();
          }}
          className="border border-[#CFC9BC]/50 px-4 py-1.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#F4F1EA] transition-colors hover:border-[#F3C623] hover:text-[#F3C623]">
          Tutup
        </button>
      </div>

      {hasil ? (
        <HasilScan
          hasil={hasil}
          onScanLagi={handleScanLagi}
          onTutup={() => {
            hentikanKamera();
            onTutup();
          }}
        />
      ) : (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto p-5">
          <div className="relative aspect-square w-full max-w-sm overflow-hidden border border-[#F3C623]/65 bg-[#080E19] shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-8 border-2 border-[#F3C623] shadow-[0_0_24px_rgba(243,198,35,0.2)]" />
            {memproses && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#10192B]/85 text-xs font-semibold tracking-[0.2em] uppercase text-[#F3C623] backdrop-blur-sm">
                Memverifikasi...
              </div>
            )}
          </div>

          {kameraError && (
            <p className="max-w-sm border border-[#E2C15A]/35 bg-[#10192B]/80 px-4 py-3 text-center text-xs leading-relaxed text-[#CFC9BC] backdrop-blur-sm">
              {kameraError}
            </p>
          )}

          <form
            onSubmit={handleSubmitManual}
            className="flex w-full max-w-sm gap-2">
            <input
              type="text"
              value={tokenManual}
              onChange={(e) => setTokenManual(e.target.value)}
              placeholder="Atau ketik token QR (mis. Q1A2B3C4D5)"
              className="min-w-0 flex-1 border border-[#CFC9BC]/40 bg-[#10192B]/75 px-3.5 py-2.5 font-mono text-sm text-[#F4F1EA] placeholder:text-[#8F918F] focus:border-[#F3C623] focus:outline-none"
            />
            <button
              type="submit"
              disabled={memproses || !tokenManual.trim()}
              className="border border-[#F3C623] bg-[#F3C623] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#10192B] transition-colors hover:bg-[#ffe066] disabled:cursor-not-allowed disabled:opacity-50">
              Cek
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
