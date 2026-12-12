import { createHash, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

// Dipakai lewat environment agar kata sandi tidak tersimpan di file kode.
const username = String(process.env.ADMIN_USER || "")
  .trim()
  .toLowerCase();
const sandi = String(process.env.ADMIN_PASS || "");

if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
  console.error("ADMIN_USER harus 3-30 karakter: huruf kecil, angka, _ . -");
  process.exit(1);
}
if (sandi.length < 10) {
  console.error("ADMIN_PASS minimal 10 karakter.");
  process.exit(1);
}

const salt = "S" + randomBytes(16).toString("hex");
const hash = createHash("sha256")
  .update(`${salt}:${sandi}`, "utf8")
  .digest("base64");

writeFileSync(
  "admin.sql",
  `INSERT OR REPLACE INTO admin (username, hash_sandi, salt, aktif, dibuat)
VALUES ('${username}', '${hash}', '${salt}', 'Ya', datetime('now','+7 hours'));\n`,
);
console.log("admin.sql berhasil dibuat.");
