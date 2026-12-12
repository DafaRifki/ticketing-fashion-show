CREATE TABLE IF NOT EXISTS tamu (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  id_kursi     TEXT NOT NULL UNIQUE,
  group_id     TEXT NOT NULL,
  peran        TEXT NOT NULL CHECK (peran IN ('Pemesan','Undangan')),
  nama         TEXT NOT NULL,
  email        TEXT NOT NULL,
  kategori     TEXT NOT NULL DEFAULT 'Umum' CHECK (kategori IN ('VIP','Umum')),
  status_hadir TEXT NOT NULL DEFAULT 'Belum',
  waktu_hadir  TEXT NOT NULL DEFAULT '',
  qr_token     TEXT NOT NULL UNIQUE,
  status_email TEXT NOT NULL DEFAULT 'Antri',
  created_at   TEXT NOT NULL DEFAULT (datetime('now','+7 hours')),
  deleted_at   TEXT DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_tamu_status_email ON tamu (status_email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tamu_email_pemesan
  ON tamu (lower(email)) WHERE peran = 'Pemesan' AND deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS admin (
  username   TEXT PRIMARY KEY,
  hash_sandi TEXT NOT NULL,
  salt       TEXT NOT NULL,
  aktif      TEXT NOT NULL DEFAULT 'Ya' CHECK (aktif IN ('Ya','Tidak')),
  dibuat     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS counters (
  k TEXT PRIMARY KEY,
  v INTEGER NOT NULL
);
INSERT OR IGNORE INTO counters (k, v) VALUES ('NO_TIKET', 0), ('NO_GRUP', 0);

CREATE TABLE IF NOT EXISTS rate_limits (
  k          TEXT PRIMARY KEY,
  count      INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL
);