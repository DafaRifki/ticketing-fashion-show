/** @jsxRuntime automatic */
import { renderToStaticMarkup } from "react-dom/server";
import { Resend } from "resend";
import { Buffer } from "node:buffer";
import TiketEmail from "../../src/emails/TiketEmail.jsx";
import { buatQrPngBase64 } from "../../src/lib/qrPng.js";


// ===== Konfigurasi =====
const KUOTA_TOTAL = 400;
const MAKS_UNDANGAN = 3;
const PREFIX_ID = "FS-2026";
const TZ = "Asia/Jakarta";
const BATCH_EMAIL = 10;
const SESI_JAM = 12;
const JEDA_EMAIL_MS = 600;
const BATAS_KIRIM_MS = 22000; // waitUntil di Workers dibatasi 30 detik
const DATA_ACARA_FINAL = true; // data resmi sudah diverifikasi

const EVENT = {
  nama: "Rancakarya Mode UIKA 2027",
  subjudul: "Samsakara Rupa",
  tanggal: "Sabtu, 30 Januari 2027",
  jam: "10.00–18.30 WIB",
  venue: "Universitas Ibn Khaldun (UIKA) Bogor",
  alamat: "Jl. KH. Sholeh Iskandar Km. 2, Kedungbadak, Kota Bogor",
  kontak: "Panitia Rancakarya Mode · panitia@rancakaryamode.id",
  email: "", // isi alamat Reply-To resmi jika sudah aktif
  rundown: [
    {
      jam: "10.00–11.00",
      label: "PRE-EVENT",
      acara: "Seminar Sustainable Fashion",
    },
    {
      jam: "12.00–16.30",
      label: "MAIN EVENT",
      acara: "Rancakarya Mode UIKA Fashion Show",
    },
    {
      jam: "17.00–18.30",
      label: "CLOSING PERFORMANCE",
      acara: "Art Performance",
    },
    {
      jam: "07.00–18.30",
      label: "SPECIAL AREA",
      acara: "Bazar UMKM",
    },
  ],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const enc = new TextEncoder();

// ===== Router =====
export async function onRequestGet({ request, env }) {
  try {
    const aksi = new URL(request.url).searchParams.get("action");
    if (aksi === "cekKuota") return out_(await cekKuota_(env));
    return out_(gagal_("SERVER", "Aksi tidak dikenal"));
  } catch (err) {
    return out_(serverErr_(err));
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const d = await request.json();
    if (d.action === "registrasi") return out_(await registrasi_(d, context));
    if (d.action === "login") return out_(await login_(d, env));
    const aksiAdmin = {
      getData: getData_,
      verifikasi: verifikasi_,
      updateKategori: updateKategori_,
      kirimUlang: kirimUlang_,
      hapusTiket: hapusTiket_,
    };
    if (Object.hasOwn(aksiAdmin, d.action)) {
      const user = await cekSesi_(d.sesi, env);
      if (!user)
        return out_(gagal_("TIDAK_BERHAK", "Sesi habis, silakan login lagi"));
      return out_(await aksiAdmin[d.action](d, context));
    }
    return out_(gagal_("SERVER", "Aksi tidak dikenal"));
  } catch (err) {
    return out_(serverErr_(err));
  }
}

// ===== Util =====
function out_(o) {
  return Response.json(o, { headers: { "Cache-Control": "no-store" } });
}
function gagal_(kode, pesan, extra) {
  return { ok: false, kode, pesan, ...extra };
}
function serverErr_(err) {
  console.error(err?.stack || err);
  return gagal_("SERVER", "Terjadi gangguan, coba lagi");
}
function bersih_(v) {
  return String(v ?? "").trim();
}
function sekarang_() {
  // locale sv-SE menghasilkan format yyyy-MM-dd HH:mm:ss
  return new Date().toLocaleString("sv-SE", { timeZone: TZ });
}
function token_() {
  const b = crypto.getRandomValues(new Uint8Array(5));
  return "Q" + Buffer.from(b).toString("hex").slice(0, 9).toUpperCase();
}
const tidur_ = (ms) => new Promise((r) => setTimeout(r, ms));

// ===== Rate limit =====
// Mengembalikan hitungan baru, atau null jika sudah mencapai batas.
async function ambilJatah_(env, kunci, batas, detik) {
  const now = Date.now();
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (k, count, expires_at) VALUES (?1, 1, ?2)
     ON CONFLICT (k) DO UPDATE SET
       count = CASE WHEN expires_at <= ?3 THEN 1 ELSE count + 1 END,
       expires_at = ?2
     WHERE expires_at <= ?3 OR count < ?4
     RETURNING count`,
  )
    .bind(kunci, now + detik * 1000, now, batas)
    .first();
  return row ? row.count : null;
}
function hapusJatah_(env, kunci) {
  return env.DB.prepare("DELETE FROM rate_limits WHERE k = ?")
    .bind(kunci)
    .run();
}

// ===== Akun admin & sesi =====
function cariAdmin_(env, username) {
  return env.DB.prepare(
    "SELECT hash_sandi, salt FROM admin WHERE lower(username) = ? AND aktif = 'Ya'",
  )
    .bind(username)
    .first();
}

async function hash_(salt, sandi) {
  const h = await crypto.subtle.digest(
    "SHA-256",
    enc.encode(salt + ":" + sandi),
  );
  return Buffer.from(h).toString("base64");
}

function kunciHmac_(env) {
  if (!env.SESSION_SECRET) throw new Error("SESSION_SECRET belum diisi.");
  return crypto.subtle.importKey(
    "raw",
    enc.encode(env.SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function buatSesi_(env, user) {
  const isi = user + "|" + (Date.now() + SESI_JAM * 3600000);
  const tanda = await crypto.subtle.sign(
    "HMAC",
    await kunciHmac_(env),
    enc.encode(isi),
  );
  return (
    Buffer.from(isi).toString("base64url") +
    "." +
    Buffer.from(tanda).toString("base64url")
  );
}

// username jika sesi sah, null jika tidak
async function cekSesi_(token, env) {
  if (typeof token !== "string") return null;
  const p = token.split(".");
  if (p.length !== 2) return null;
  const isi = Buffer.from(p[0], "base64url");
  const sah = await crypto.subtle.verify(
    "HMAC",
    await kunciHmac_(env),
    Buffer.from(p[1], "base64url"),
    isi,
  );
  if (!sah) return null;
  const [user, kedaluwarsa] = isi.toString("utf8").split("|");
  if (!(Number(kedaluwarsa) >= Date.now())) return null;
  return (await cariAdmin_(env, user)) ? user : null; // akun nonaktif langsung tertolak
}

async function login_(d, env) {
  const user = bersih_(d.username).toLowerCase();
  const sandi = String(d.password ?? "");
  const salah = gagal_("LOGIN_GAGAL", "Username atau kata sandi salah");
  if (!user || !sandi || user.length > 30) return salah;

  // Jatah diambil sebelum sandi diperiksa agar percobaan paralel ikut terhitung.
  const kunci = "gagal_" + user;
  if ((await ambilJatah_(env, kunci, 5, 600)) === null) {
    return gagal_(
      "LOGIN_DIKUNCI",
      "Terlalu banyak percobaan. Coba lagi 10 menit lagi",
    );
  }

  const a = await cariAdmin_(env, user);
  if (!a || (await hash_(a.salt, sandi)) !== a.hash_sandi) return salah;
  await hapusJatah_(env, kunci);
  return { ok: true, sesi: await buatSesi_(env, user), username: user };
}

// ===== Publik =====
async function jumlahTamu_(env) {
  return env.DB.prepare(
    "SELECT COUNT(*) AS n FROM tamu WHERE deleted_at IS NULL",
  ).first("n");
}

async function cekKuota_(env) {
  const n = await jumlahTamu_(env);
  return {
    ok: true,
    terdaftar: n,
    sisa: Math.max(0, KUOTA_TOTAL - n),
    total: KUOTA_TOTAL,
  };
}

function cekSisa_(n, jumlah) {
  if (n >= KUOTA_TOTAL) return gagal_("DITUTUP", "Pendaftaran ditutup");
  if (n + jumlah > KUOTA_TOTAL) {
    return gagal_("KUOTA_KURANG", "Sisa kursi tinggal " + (KUOTA_TOTAL - n), {
      sisa: KUOTA_TOTAL - n,
    });
  }
  return null;
}

async function registrasi_(d, context) {
  const { env } = context;
  if (d.website) return { ok: true, jumlah: 0, sisa: 0 }; // honeypot

  const tidakValid = gagal_(
    "INPUT_TIDAK_VALID",
    "Periksa kembali isian formulir",
  );
  const pem = d.pemesan || {};
  const und = Array.isArray(d.undangan) ? d.undangan : [];
  if (und.length > MAKS_UNDANGAN) return tidakValid;

  const orang = [
    { peran: "Pemesan", ...pem },
    ...und.map((u) => ({ ...u, peran: "Undangan" })),
  ].map((o, i) => ({
    peran: i === 0 ? "Pemesan" : "Undangan",
    nama: bersih_(o.nama),
    email: bersih_(o.email).toLowerCase(),
  }));

  const dipakai = new Set();
  for (const o of orang) {
    if (
      !o.nama ||
      o.nama.length > 100 ||
      o.email.length > 254 ||
      !EMAIL_RE.test(o.email) ||
      dipakai.has(o.email)
    )
      return tidakValid;
    dipakai.add(o.email);
  }

  const kunci = "reg_" + orang[0].email;
  if ((await ambilJatah_(env, kunci, 1, 60)) === null) {
    return gagal_("TERLALU_CEPAT", "Tunggu sebentar sebelum mengirim lagi");
  }

  let hasil;
  try {
    hasil = await simpan_(env, orang);
  } catch (err) {
    await hapusJatah_(env, kunci);
    throw err;
  }
  if (!hasil.ok) {
    await hapusJatah_(env, kunci);
    return hasil;
  }
  jadwalkanKirim_(context);
  return hasil;
}

async function simpan_(env, orang) {
  const jumlah = orang.length;
  const sudahAda = gagal_("EMAIL_SUDAH_TERDAFTAR", "Email ini sudah terdaftar");

  const n = await jumlahTamu_(env);
  const penuh = cekSisa_(n, jumlah);
  if (penuh) return penuh;
    const daftarEmail = orang.map((o) =>
    String(o.email || "").trim().toLowerCase(),
  );
  const tempat = daftarEmail.map(() => "?").join(", ");
  const sudah = await env.DB.prepare(
    `SELECT 1 FROM tamu WHERE lower(email) IN (${tempat}) AND deleted_at IS NULL LIMIT 1`,
  )
    .bind(...daftarEmail)
    .first();
  if (sudah) return sudahAda;

  const now = sekarang_();
  const tokens = orang.map(() => token_());
  const data = JSON.stringify(
    orang.map((o, i) => ({ ...o, token: tokens[i] })),
  );

  // Satu batch D1 = satu transaksi: nomor, kuota, dan insert tidak bisa tersalip.
  const insert = env.DB.prepare(
    `INSERT INTO tamu (id_kursi, group_id, peran, nama, email, qr_token, created_at)
     SELECT
       printf('${PREFIX_ID}-%03d', (SELECT v FROM counters WHERE k = 'NO_TIKET') + j.key + 1),
       printf('GRP-2026-%03d', (SELECT v FROM counters WHERE k = 'NO_GRUP') + 1),
       json_extract(j.value, '$.peran'), json_extract(j.value, '$.nama'),
       json_extract(j.value, '$.email'), json_extract(j.value, '$.token'), ?2
     FROM json_each(?1) AS j
     WHERE (SELECT COUNT(*) FROM tamu WHERE deleted_at IS NULL) + ?3 <= ?4
     ORDER BY j.key`,
  ).bind(data, now, jumlah, KUOTA_TOTAL);

  const naikkan = env.DB.prepare(
    `UPDATE counters SET v = v + CASE k WHEN 'NO_TIKET' THEN ?1 ELSE 1 END
     WHERE k IN ('NO_TIKET', 'NO_GRUP') AND EXISTS (SELECT 1 FROM tamu WHERE qr_token = ?2)`,
  ).bind(jumlah, tokens[0]);

  try {
    await env.DB.batch([insert, naikkan]);
  } catch (err) {
    const msg = `${err?.message || ""} ${err?.cause?.message || ""} ${err}`;
    if (msg.includes("idx_tamu_email_aktif")) return sudahAda;
    throw err;
  }

  const masuk = await env.DB.prepare("SELECT 1 FROM tamu WHERE qr_token = ?")
    .bind(tokens[0])
    .first();
  const total = await jumlahTamu_(env);
  if (!masuk)
    return (
      cekSisa_(total, jumlah) || gagal_("SERVER", "Terjadi gangguan, coba lagi")
    );
  return { ok: true, jumlah, sisa: Math.max(0, KUOTA_TOTAL - total) };
}

// ===== Antrean email =====
function modeEmail_(env) {
  return {
    mode: bersih_(env.MODE_EMAIL).toUpperCase(),
    emailTest: bersih_(env.EMAIL_TEST).toLowerCase(),
  };
}

function validasiModeEmail_(env) {
  const { mode, emailTest } = modeEmail_(env);
  if (mode !== "TEST" && mode !== "PRODUKSI") {
    throw new Error("MODE_EMAIL wajib diisi eksplisit: 'TEST' atau 'PRODUKSI'.");
  }
  if (!env.RESEND_API_KEY || !env.SENDER_EMAIL) {
    throw new Error("RESEND_API_KEY dan SENDER_EMAIL wajib diisi.");
  }
  if (mode === "TEST") {
    if (!EMAIL_RE.test(emailTest) || emailTest.includes("domainanda.com")) {
      throw new Error(
        "Isi EMAIL_TEST dengan satu alamat email pengujian yang valid.",
      );
    }
    return;
  }
  if (DATA_ACARA_FINAL !== true) {
    throw new Error(
      "Pengiriman PRODUKSI dikunci. Verifikasi data resmi lalu ubah DATA_ACARA_FINAL menjadi true.",
    );
  }
  const wajib = [
    EVENT.nama,
    EVENT.tanggal,
    EVENT.jam,
    EVENT.venue,
    EVENT.alamat,
    EVENT.kontak,
  ];
  const gabungan = wajib.join(" ").toLowerCase();
  const placeholder = [
    "nama fashion show anda",
    "nama gedung / ballroom",
    "contoh no.",
    "domainanda.com",
  ];
  if (placeholder.some((p) => gabungan.includes(p))) {
    throw new Error(
      "Masih ada placeholder pada EVENT. Pengiriman PRODUKSI dibatalkan.",
    );
  }
  if (wajib.some((v) => !v)) {
    throw new Error(
      "Konfigurasi EVENT belum lengkap. Pengiriman PRODUKSI dibatalkan.",
    );
  }
}

function jadwalkanKirim_(context) {
  context.waitUntil(
    kirimAntrian_(context.env).catch((err) => console.error(err?.stack || err)),
  );
}

async function kirimAntrian_(env) {
  validasiModeEmail_(env);
  const { mode, emailTest } = modeEmail_(env);

  // Kunci agar dua request tidak mengirim tiket yang sama.
  if ((await ambilJatah_(env, "lock_antrian", 1, 35)) === null) return;
  const mulai = Date.now();
  try {
    const filter = mode === "TEST" ? "AND lower(trim(email)) = ?1" : "";
    let q = env.DB.prepare(
      `SELECT id, id_kursi, peran, nama, email, qr_token FROM tamu
       WHERE status_email IN ('Antri', 'Gagal') AND deleted_at IS NULL ${filter}
       ORDER BY status_email = 'Gagal', id LIMIT ${BATCH_EMAIL}`,
    );
    if (mode === "TEST") q = q.bind(emailTest);
    const { results } = await q.all();

    for (let i = 0; i < results.length; i++) {
      if (Date.now() - mulai > BATAS_KIRIM_MS) break;
      const t = results[i];
      let status;
      try {
        status = await kirimTiket_(env, t);
      } catch (err) {
        console.error(t.id_kursi + ": " + (err?.message || err));
        // Kuota/rate limit habis: biarkan tetap mengantre.
        if (err?.berhenti) break;
        status = "Gagal";
      }
      // Jika email diganti saat proses berjalan, status tetap Antri.
      await env.DB.prepare(
        "UPDATE tamu SET status_email = ? WHERE id = ? AND email = ?",
      )
        .bind(status, t.id, t.email)
        .run();
      if (i < results.length - 1) await tidur_(JEDA_EMAIL_MS);
    }
  } finally {
    await hapusJatah_(env, "lock_antrian");
  }
}

async function kirimTiket_(env, t) {
  validasiModeEmail_(env);
  const { mode, emailTest } = modeEmail_(env);
  const modeTest = mode === "TEST";
  if (!t.qr_token) throw new Error("qr_token kosong untuk " + t.id_kursi);

  const qr = buatQrPngBase64(t.qr_token);

  const namaFile = `tiket-${t.id_kursi}.png`;

  // React menambahkan <link rel="preload"> untuk <img>; dibuang agar HTML sama dengan aslinya.
  const html = renderToStaticMarkup(
    <TiketEmail
      tiket={t}
      event={EVENT}
      modeTest={modeTest}
      emailTest={emailTest}
    />,
  ).replace(/<link rel="preload"[^>]*>/g, "");

  const teksRundown = Array.isArray(EVENT.rundown)
    ? "\n\nRangkaian Acara:\n" +
      EVENT.rundown.map(
        (item) => `- ${item.jam} | ${item.label}: ${item.acara}`,
      ).join("\n")
    : "";

  const text =
    (modeTest ? "[EMAIL PENGUJIAN - BUKAN TIKET BERLAKU]\n\n" : "") +
    `Halo ${t.nama},\n\n` +
    `Pendaftaran Anda untuk ${EVENT.nama} telah tercatat.\n` +
    `ID Tiket: ${t.id_kursi}\n` +
    `Tanggal: ${EVENT.tanggal}, ${EVENT.jam}\n` +
    `Venue: ${EVENT.venue}\n` +
    `Alamat: ${EVENT.alamat}` +
    teksRundown +
    "\n\nTunjukkan QR code pada email ini kepada petugas di pintu masuk.\n" +
    `Kontak panitia: ${EVENT.kontak}` +
    (modeTest
      ? `\n\n=== EMAIL PENGUJIAN: BUKAN TIKET BERLAKU ===\nAlamat peserta tujuan asli: ${t.email}`
      : "");

  const pesan = {
    from: `${EVENT.nama} <${env.SENDER_EMAIL}>`,
    to: modeTest ? emailTest : t.email,
    subject:
      (modeTest ? "[TEST - BUKAN TIKET BERLAKU] " : "") +
      `Tiket Masuk ${EVENT.nama} (${t.id_kursi})`,
    html,
    text,
    attachments: [
      {
        filename: "qr.png",
        content: qr,
        contentType: "image/png",
        contentId: "qr",
      },
      { filename: namaFile, content: qr, contentType: "image/png" },
    ],
  };
  if (!modeTest && EVENT.email && EMAIL_RE.test(EVENT.email))
    pesan.replyTo = EVENT.email;

  const { error } = await new Resend(env.RESEND_API_KEY).emails.send(pesan);
  if (error) {
    const e = new Error(`Resend ${error.name}: ${error.message}`);
    e.berhenti = [
      "daily_quota_exceeded",
      "monthly_quota_exceeded",
      "rate_limit_exceeded",
    ].includes(error.name);
    throw e;
  }
  return modeTest ? "Terkirim_TEST" : "Terkirim";
}

// ===== Admin =====
async function getData_(_d, context) {
  // qr_token sengaja tidak dikirim
  const { results } = await context.env.DB.prepare(
    `SELECT id_kursi, group_id, peran, nama, email, kategori, status_hadir,
            waktu_hadir, status_email, created_at FROM tamu
     WHERE deleted_at IS NULL ORDER BY id`,
  ).all();
  // Pengganti trigger 10 menit: sisa antrean diproses saat panel memuat data.
  jadwalkanKirim_(context);
  return { ok: true, data: results, total: KUOTA_TOTAL };
}

async function verifikasi_(d, { env }) {
  let kolom, nilai;
  if (d.qr_token)
    [kolom, nilai] = ["qr_token", bersih_(d.qr_token).toUpperCase()];
  else if (d.id_kursi) [kolom, nilai] = ["id_kursi", bersih_(d.id_kursi)];
  else
    return {
      ok: true,
      hasil: "TIDAK_VALID",
      pesan: "Kode tiket tidak valid atau tidak ditemukan.",
    };

  const now = sekarang_();
  const ubah = await env.DB.prepare(
    `UPDATE tamu SET status_hadir = 'Hadir', waktu_hadir = ?1
     WHERE ${kolom} = ?2 AND status_hadir <> 'Hadir' AND deleted_at IS NULL`,
  )
    .bind(now, nilai)
    .run();

  const r = await env.DB.prepare(
    `SELECT id_kursi, nama, kategori, waktu_hadir FROM tamu WHERE ${kolom} = ? AND deleted_at IS NULL`,
  )
    .bind(nilai)
    .first();
  if (!r)
    return {
      ok: true,
      hasil: "TIDAK_VALID",
      pesan: "Kode tiket tidak valid atau tidak ditemukan.",
    };
  return {
    ok: true,
    ...r,
    hasil: ubah.meta.changes === 1 ? "BERHASIL" : "SUDAH_HADIR",
  };
}

async function updateKategori_(d, { env }) {
  const kat = bersih_(d.kategori);
  if (kat !== "VIP" && kat !== "Umum")
    return gagal_("INPUT_TIDAK_VALID", "Kategori tidak valid");
  const res = await env.DB.prepare(
    "UPDATE tamu SET kategori = ? WHERE id_kursi = ? AND deleted_at IS NULL",
  )
    .bind(kat, bersih_(d.id_kursi))
    .run();
  return res.meta.changes
    ? { ok: true }
    : gagal_("TIDAK_DITEMUKAN", "Tiket tidak ditemukan");
}

async function kirimUlang_(d, context) {
  const baru = bersih_(d.email_baru).toLowerCase();
  if (baru && (!EMAIL_RE.test(baru) || baru.length > 254)) {
    return gagal_("INPUT_TIDAK_VALID", "Email tidak valid");
  }
  let res;
  try {
    res = await context.env.DB.prepare(
      `UPDATE tamu SET status_email = 'Antri', email = COALESCE(NULLIF(?1, ''), email)
       WHERE id_kursi = ?2 AND deleted_at IS NULL`,
    )
      .bind(baru, bersih_(d.id_kursi))
      .run();
  } catch (err) {
    const msg = `${err?.message || ""} ${err?.cause?.message || ""} ${err}`;
    if (/UNIQUE constraint failed/i.test(msg)) {
      return gagal_(
        "EMAIL_SUDAH_TERDAFTAR",
        "Email sudah dipakai peserta aktif lain",
      );
    }
    throw err;
  }

  if (!res.meta.changes)
    return gagal_("TIDAK_DITEMUKAN", "Tiket tidak ditemukan");
  jadwalkanKirim_(context);
  return { ok: true };
}

async function hapusTiket_(d, { env }) {
  const res = await env.DB.prepare(
    "UPDATE tamu SET deleted_at = ?1 WHERE id_kursi = ?2 AND deleted_at IS NULL",
  )
    .bind(sekarang_(), bersih_(d.id_kursi))
    .run();
  return res.meta.changes
    ? { ok: true }
    : gagal_("TIDAK_DITEMUKAN", "Tiket tidak ditemukan");
}
