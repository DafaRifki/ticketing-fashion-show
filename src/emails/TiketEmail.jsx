/** @jsxRuntime automatic */

const F = { fontFamily: "Arial,Helvetica,sans-serif" };
const S = { fontFamily: "Georgia,'Times New Roman',serif" };

function Baris({ label, nilai }) {
  const garis = { padding: "12px 0", borderBottom: "1px solid #3A3730" };
  return (
    <tr>
      <td
        style={{
          ...F,
          ...garis,
          fontSize: "11px",
          letterSpacing: "2px",
          color: "#A8A295",
          width: "110px",
          verticalAlign: "top",
        }}>
        {label}
      </td>
      <td
        style={{
          ...F,
          ...garis,
          fontSize: "16px",
          lineHeight: "1.4",
          color: "#F4F1EA",
        }}>
        {nilai}
      </td>
    </tr>
  );
}

export default function TiketEmail({ tiket, event, modeTest, emailTest }) {
  return (
    <div style={{ background: "#E9E5DC", padding: "24px 12px" }}>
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
                  fontSize: "13px",
                  fontWeight: "bold",
                }}>
                {`EMAIL PENGUJIAN — BUKAN TIKET BERLAKU. Tujuan uji: ${emailTest}`}
              </td>
            </tr>
          )}
          <tr>
            <td
              style={{
                ...F,
                padding: "0 0 16px 0",
                fontSize: "15px",
                lineHeight: "1.5",
                color: "#3F3B34",
              }}>
              {`Halo ${tiket.nama}, pendaftaran Anda tercatat. Ini tiket masuk Anda.`}
            </td>
          </tr>
          <tr>
            <td style={{ background: "#111111", padding: "32px" }}>
              <table
                role="presentation"
                width="100%"
                cellPadding="0"
                cellSpacing="0">
                <tbody>
                  <tr>
                    <td
                      style={{
                        ...F,
                        fontSize: "11px",
                        letterSpacing: "3px",
                        color: "#CFC9BC",
                      }}>
                      TIKET MASUK
                    </td>
                    <td
                      align="right"
                      style={{
                        fontFamily: "'Courier New',monospace",
                        fontSize: "13px",
                        color: "#CFC9BC",
                      }}>
                      {tiket.id_kursi}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div
                style={{
                  ...S,
                  fontSize: "42px",
                  lineHeight: "1.05",
                  color: "#F4F1EA",
                  margin: "36px 0 20px 0",
                }}>
                {event.nama}
              </div>
              <div
                style={{
                  width: "48px",
                  height: "3px",
                  background: "#C8402F",
                  marginBottom: "24px",
                  fontSize: "0",
                  lineHeight: "0",
                }}>
                &nbsp;
              </div>
              <table
                role="presentation"
                width="100%"
                cellPadding="0"
                cellSpacing="0"
                style={{ borderTop: "1px solid #3A3730" }}>
                <tbody>
                  <Baris label="TANGGAL" nilai={event.tanggal} />
                  <Baris label="JAM" nilai={event.jam} />
                  <Baris label="VENUE" nilai={event.venue} />
                  <Baris label="ALAMAT" nilai={event.alamat} />
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td
              align="center"
              style={{
                background: "#F4F1EA",
                borderTop: "2px dashed #8A8578",
                padding: "28px 24px",
              }}>
              <img
                src="cid:qr"
                width="176"
                height="176"
                alt="QR tiket"
                style={{
                  display: "block",
                  margin: "0 auto 16px auto",
                  border: "1px solid #111111",
                  background: "#ffffff",
                }}
              />
              <div
                style={{
                  ...F,
                  fontSize: "11px",
                  letterSpacing: "3px",
                  color: "#5C574D",
                }}>
                PEMEGANG TIKET
              </div>
              <div
                style={{
                  ...S,
                  fontSize: "26px",
                  lineHeight: "1.2",
                  color: "#111111",
                  marginTop: "4px",
                }}>
                {tiket.nama}
              </div>
              <div
                style={{
                  ...F,
                  fontSize: "13px",
                  color: "#5C574D",
                  marginTop: "4px",
                }}>{`${tiket.peran} · 1 orang`}</div>
              <div
                style={{
                  ...F,
                  fontSize: "14px",
                  lineHeight: "1.5",
                  color: "#111111",
                  marginTop: "16px",
                }}>
                Tunjukkan QR ini kepada petugas di pintu masuk. Satu QR hanya
                berlaku sekali untuk satu orang.
              </div>
            </td>
          </tr>
          <tr>
            <td
              style={{
                ...F,
                padding: "16px 0 0 0",
                fontSize: "13px",
                lineHeight: "1.5",
                color: "#3F3B34",
              }}>
              QR tidak tampil? Buka lampiran PNG di email ini dan simpan ke
              galeri HP. Jangan bagikan tiket ke orang lain.
              <br />
              {event.kontak}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
