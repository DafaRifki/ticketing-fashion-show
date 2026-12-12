const API_URL = import.meta.env.VITE_API_URL || "/api/EmailRouter";

async function postAction(payload) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let errorBody;
    try {
      errorBody = await res.json();
    } catch {
      errorBody = {};
    }
    throw new Error(
      JSON.stringify({
        kode: errorBody.kode || "SERVER",
        pesan: errorBody.pesan || `HTTP ${res.status}`,
      }),
    );
  }

  return res.json();
}

export async function cekKuota() {
  const separator = API_URL.includes("?") ? "&" : "?";
  const res = await fetch(`${API_URL}${separator}action=cekKuota`, {
    method: "GET",
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}

export async function registrasi({ pemesan, undangan, website = "" }) {
  return postAction({
    action: "registrasi",
    pemesan,
    undangan,
    website,
  });
}

export async function loginAdmin({ username, password }) {
  return postAction({
    action: "login",
    username,
    password,
  });
}

export async function getData(sesi) {
  return postAction({
    action: "getData",
    sesi,
  });
}

export async function verifikasi(sesi, { qr_token, id_kursi }) {
  return postAction({
    action: "verifikasi",
    sesi,
    ...(qr_token ? { qr_token } : { id_kursi }),
  });
}

export async function updateKategori(sesi, { id_kursi, kategori }) {
  return postAction({
    action: "updateKategori",
    sesi,
    id_kursi,
    kategori,
  });
}

export async function kirimUlang(sesi, { id_kursi, email_baru }) {
  return postAction({
    action: "kirimUlang",
    sesi,
    id_kursi,
    ...(email_baru ? { email_baru } : {}),
  });
}

export async function hapusTiket(sesi, { id_kursi }) {
  return postAction({
    action: "hapusTiket",
    sesi,
    id_kursi,
  });
}
