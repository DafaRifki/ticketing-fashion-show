const PETA_ERROR = {
  SERVER: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi.",
  TIDAK_BERHAK: "Sesi Anda telah berakhir. Silakan login kembali.",
  LOGIN_GAGAL: "Username atau kata sandi salah.",
  LOGIN_DIKUNCI: "Terlalu banyak percobaan gagal. Coba lagi 10 menit lagi.",
  DITUTUP: "Pendaftaran sudah ditutup karena kuota penuh.",
  INPUT_TIDAK_VALID: "Periksa kembali isian formulir Anda.",
  TERLALU_CEPAT: "Tunggu sebentar sebelum mengirim pendaftaran lagi.",
  EMAIL_SUDAH_TERDAFTAR: "Email ini sudah terdaftar pada tiket aktif lain.",
  TIDAK_DITEMUKAN: "Data tiket tidak ditemukan.",
  TIDAK_VALID: "Kode tiket tidak valid atau tidak ditemukan.",
};

export function ambilPesanError(res, fallback = "Terjadi kesalahan.") {
  if (!res) return fallback;
  if (res.kode === "KUOTA_KURANG" && typeof res.sisa === "number") {
    return `Sisa kursi saat ini tinggal ${res.sisa}. Kurangi jumlah tiket.`;
  }
  if (res.kode && PETA_ERROR[res.kode]) {
    return PETA_ERROR[res.kode];
  }
  return res.pesan || fallback;
}
