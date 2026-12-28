/** @jsxRuntime automatic */

const F = { fontFamily: "Arial,Helvetica,sans-serif" };
const S = { fontFamily: "Georgia,'Times New Roman',serif" };
const M = { fontFamily: "'Courier New',Courier,monospace" };

const WARNA = {
  outerBg: "#E9E5DC",
  navy: "#10192B",
  navyDeep: "#0B1220",
  gold: "#F3C623",
  goldSoft: "#594F32", // setara #E2C15A/35 di atas #10192B (aman untuk email client)
  goldRule: "#6D5F33",
  ivory: "#F4F1EA",
  parchment: "#EAE4D7",
  mutedDark: "#CFC9BC",
  mutedLight: "#6E685C",
  bodyLight: "#3F3B34",
  sandBorder: "#C9C3B5",
};

function Baris({ label, nilai }) {
  const garis = {
    padding: "12px 0",
    borderBottom: `1px solid ${WARNA.goldSoft}`,
  };
  return (
    <tr>
      <td
        style={{
          ...F,
          ...garis,
          fontSize: "10px",
          fontWeight: "bold",
          letterSpacing: "2px",
          color: WARNA.mutedDark,
          width: "110px",
          verticalAlign: "top",
          paddingTop: "14px",
        }}>
        {label}
      </td>
      <td
        style={{
          ...S,
          ...garis,
          fontSize: "17px",
          lineHeight: "1.4",
          color: WARNA.ivory,
        }}>
        {nilai}
      </td>
    </tr>
  );
}

export default function TiketEmail({ tiket, event, modeTest, emailTest }) {
  return (
    <div style={{ background: WARNA.outerBg, padding: "24px 12px" }}>
      <table
        role="presentation"
        width="600"
        cellPadding="0"
        cellSpacing="0"
        style={{
          width: "100%",
          maxWidth: "600px",
          margin: "0 auto",
          borderCollapse: "collapse",
        }}>
        <tbody>
          {modeTest && (
            <tr>
              <td
                style={{
                  ...F,
                  background: "#FFF0C2",
                  color: "#6B4B00",
                  padding: "12px 16px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  letterSpacing: "0.4px",
                  border: "1px solid #E2C15A",
                }}>
                {`EMAIL PENGUJIAN — BUKAN TIKET BERLAKU. Tujuan uji: ${emailTest}`}
              </td>
            </tr>
          )}

          {/* Sapaan singkat */}
          <tr>
            <td
              style={{
                ...F,
                padding: "0 0 16px 0",
                fontSize: "14px",
                lineHeight: "1.55",
                color: WARNA.bodyLight,
              }}>
              {`Halo ${tiket.nama}, pendaftaran Anda tercatat. Ini tiket masuk resmi Anda.`}
            </td>
          </tr>

          {/* Kartu Utama — Navy & Gold (selaras dengan Hero Landing Page) */}
          <tr>
            <td
              style={{
                background: WARNA.navy,
                borderTop: `3px solid ${WARNA.gold}`,
                borderLeft: `1px solid ${WARNA.goldRule}`,
                borderRight: `1px solid ${WARNA.goldRule}`,
                padding: "28px 32px 24px 32px",
              }}>
              {/* Top bar: Badge Official Event / Tiket Masuk & ID Kursi */}
              <table
                role="presentation"
                width="100%"
                cellPadding="0"
                cellSpacing="0"
                style={{
                  borderBottom: `1px solid ${WARNA.goldSoft}`,
                }}>
                <tbody>
                  <tr>
                    <td style={{ paddingBottom: "16px", verticalAlign: "middle" }}>
                      <span
                        style={{
                          ...F,
                          display: "inline-block",
                          border: `1px solid ${WARNA.goldRule}`,
                          background: "#192338",
                          padding: "5px 10px",
                          fontSize: "10px",
                          fontWeight: "bold",
                          letterSpacing: "2.2px",
                          color: WARNA.gold,
                        }}>
                        TIKET MASUK
                      </span>
                    </td>
                    <td
                      align="right"
                      style={{
                        ...M,
                        paddingBottom: "16px",
                        verticalAlign: "middle",
                        fontSize: "13px",
                        fontWeight: "bold",
                        letterSpacing: "1px",
                        color: WARNA.ivory,
                      }}>
                      {tiket.id_kursi}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Judul Acara — Editorial Italic Serif */}
              <div
                style={{
                  ...S,
                  fontSize: "38px",
                  lineHeight: "1.08",
                  fontStyle: "italic",
                  fontWeight: "normal",
                  color: WARNA.ivory,
                  margin: "28px 0 20px 0",
                }}>
                {event.nama}
              </div>

              {/* Tema Utama — Garis Vertikal Emas */}
              {event.subjudul && (
                <table
                  role="presentation"
                  cellPadding="0"
                  cellSpacing="0"
                  style={{ margin: "0 0 26px 0" }}>
                  <tbody>
                    <tr>
                      <td
                        style={{
                          borderLeft: `2px solid ${WARNA.gold}`,
                          paddingLeft: "14px",
                        }}>
                        <div
                          style={{
                            ...F,
                            fontSize: "10px",
                            fontWeight: "bold",
                            letterSpacing: "2.2px",
                            color: WARNA.mutedDark,
                          }}>
                          TEMA UTAMA
                        </div>
                        <div
                          style={{
                            ...S,
                            fontSize: "22px",
                            lineHeight: "1.25",
                            fontStyle: "italic",
                            color: WARNA.gold,
                            marginTop: "4px",
                          }}>
                          {`“${event.subjudul}”`}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {/* Detail Acara */}
              <table
                role="presentation"
                width="100%"
                cellPadding="0"
                cellSpacing="0"
                style={{ borderTop: `1px solid ${WARNA.goldSoft}` }}>
                <tbody>
                  <Baris label="TANGGAL" nilai={event.tanggal} />
                  <Baris label="JAM" nilai={event.jam} />
                  <Baris label="VENUE" nilai={event.venue} />
                  <Baris label="ALAMAT" nilai={event.alamat} />
                </tbody>
              </table>

              {/* Ringkasan Rangkaian Acara */}
              {Array.isArray(event.rundown) && event.rundown.length > 0 && (
                <table
                  role="presentation"
                  width="100%"
                  cellPadding="0"
                  cellSpacing="0"
                  style={{ marginTop: "22px" }}>
                  <tbody>
                    <tr>
                      <td
                        colSpan="2"
                        style={{
                          ...F,
                          paddingBottom: "10px",
                          fontSize: "10px",
                          fontWeight: "bold",
                          letterSpacing: "2.2px",
                          color: WARNA.gold,
                        }}>
                        RANGKAIAN ACARA
                      </td>
                    </tr>
                    {event.rundown.map((item, idx) => {
                      const isMain = item.label?.toUpperCase() === "MAIN EVENT";
                      return (
                        <tr key={idx}>
                          <td
                            style={{
                              ...M,
                              width: "110px",
                              verticalAlign: "top",
                              padding: "8px 10px 8px 0",
                              borderTop: `1px solid ${WARNA.goldSoft}`,
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: isMain ? WARNA.gold : WARNA.mutedDark,
                            }}>
                            {item.jam}
                          </td>
                          <td
                            style={{
                              verticalAlign: "top",
                              padding: "8px 0",
                              borderTop: `1px solid ${WARNA.goldSoft}`,
                            }}>
                            <div
                              style={{
                                ...F,
                                fontSize: "9px",
                                fontWeight: "bold",
                                letterSpacing: "1.6px",
                                color: isMain ? WARNA.gold : WARNA.mutedDark,
                              }}>
                              {item.label}
                            </div>
                            <div
                              style={{
                                ...S,
                                fontSize: "15px",
                                lineHeight: "1.35",
                                color: WARNA.ivory,
                                marginTop: "2px",
                              }}>
                              {item.acara}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </td>
          </tr>

          {/* Potongan Kupon QR — Warm Ivory */}
          <tr>
            <td
              align="center"
              style={{
                background: WARNA.ivory,
                borderTop: `2px dashed ${WARNA.gold}`,
                borderLeft: `1px solid ${WARNA.sandBorder}`,
                borderRight: `1px solid ${WARNA.sandBorder}`,
                padding: "30px 24px 26px 24px",
              }}>
              <table
                role="presentation"
                cellPadding="0"
                cellSpacing="0"
                style={{ margin: "0 auto 18px auto" }}>
                <tbody>
                  <tr>
                    <td
                      style={{
                        background: "#FFFFFF",
                        border: `1px solid ${WARNA.navy}`,
                        padding: "8px",
                      }}>
                      <img
                        src="cid:qr"
                        width="176"
                        height="176"
                        alt="QR tiket"
                        style={{
                          display: "block",
                          border: "0",
                          background: "#FFFFFF",
                        }}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

              <div
                style={{
                  ...F,
                  fontSize: "10px",
                  fontWeight: "bold",
                  letterSpacing: "2.4px",
                  color: WARNA.mutedLight,
                }}>
                PEMEGANG TIKET
              </div>
              <div
                style={{
                  ...S,
                  fontSize: "26px",
                  lineHeight: "1.2",
                  color: WARNA.navy,
                  marginTop: "6px",
                }}>
                {tiket.nama}
              </div>
              <div
                style={{
                  ...F,
                  fontSize: "12px",
                  letterSpacing: "1px",
                  color: WARNA.mutedLight,
                  marginTop: "6px",
                }}>
                {`${tiket.peran} · 1 orang · ${tiket.id_kursi}`}
              </div>
              <div
                style={{
                  ...F,
                  fontSize: "13px",
                  lineHeight: "1.55",
                  color: WARNA.navy,
                  marginTop: "18px",
                  maxWidth: "420px",
                }}>
                Tunjukkan QR ini kepada petugas di pintu masuk. Satu QR hanya
                berlaku sekali untuk satu orang.
              </div>
            </td>
          </tr>

          {/* Footer Gelap — Selaras dengan Footer Landing Page */}
          <tr>
            <td
              style={{
                background: WARNA.navyDeep,
                borderTop: `1px solid ${WARNA.goldSoft}`,
                borderLeft: `1px solid ${WARNA.goldRule}`,
                borderRight: `1px solid ${WARNA.goldRule}`,
                borderBottom: `3px solid ${WARNA.gold}`,
                padding: "18px 24px",
                textAlign: "center",
              }}>
              <div
                style={{
                  ...F,
                  fontSize: "12px",
                  lineHeight: "1.55",
                  color: WARNA.parchment,
                }}>
                QR tidak tampil? Buka lampiran PNG di email ini dan simpan ke
                galeri HP. Jangan bagikan tiket ke orang lain.
              </div>
              <div
                style={{
                  ...F,
                  fontSize: "11px",
                  letterSpacing: "1px",
                  color: WARNA.gold,
                  marginTop: "10px",
                }}>
                {event.kontak}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
