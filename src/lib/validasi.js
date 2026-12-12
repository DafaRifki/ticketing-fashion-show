const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function bersihkanTeks(val) {
  return String(val ?? "").trim();
}

export function formatEmail(val) {
  return bersihkanTeks(val).toLowerCase();
}

export function validasiEmail(email) {
  const bersih = formatEmail(email);
  return Boolean(bersih) && bersih.length <= 254 && EMAIL_RE.test(bersih);
}

export function validasiFormPendaftaran(pemesan, undanganList) {
  const errors = {
    pemesan: {},
    undangan: undanganList.map(() => ({})),
    umum: "",
  };

  const semua = [
    { ...pemesan, target: errors.pemesan },
    ...undanganList.map((u, idx) => ({ ...u, target: errors.undangan[idx] })),
  ];

  const emailDipakai = new Set();
  let adaError = false;

  for (const item of semua) {
    const nama = bersihkanTeks(item.nama);
    const email = formatEmail(item.email);

    if (!nama) {
      item.target.nama = "Nama lengkap wajib diisi.";
      adaError = true;
    } else if (nama.length > 100) {
      item.target.nama = "Nama maksimal 100 karakter.";
      adaError = true;
    }

    if (!email) {
      item.target.email = "Alamat email wajib diisi.";
      adaError = true;
    } else if (!validasiEmail(email)) {
      item.target.email = "Format email tidak valid.";
      adaError = true;
    } else if (emailDipakai.has(email)) {
      item.target.email = "Email tidak boleh sama dengan peserta lain.";
      adaError = true;
    } else {
      emailDipakai.add(email);
    }
  }

  return {
    valid: !adaError,
    errors,
  };
}
