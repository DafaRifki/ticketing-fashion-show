import { EVENT_CONFIG } from "../../config/event";

export default function InfoAcara() {
  const baris = [
    { label: "TANGGAL", nilai: EVENT_CONFIG.tanggal },
    { label: "JAM", nilai: EVENT_CONFIG.jam },
    { label: "VENUE", nilai: EVENT_CONFIG.venue },
    { label: "ALAMAT", nilai: EVENT_CONFIG.alamat },
    { label: "KONTAK", nilai: EVENT_CONFIG.kontak },
  ];

  return (
    <section aria-labelledby="info-acara-heading">
      <h2
        id="info-acara-heading"
        className="mb-6 text-xs font-semibold tracking-[0.22em] uppercase text-[#4F4A41]">
        Informasi Acara
      </h2>
      <dl className="divide-y divide-[#C9C3B5] border-y border-[#111111]">
        {baris.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
            <dt className="text-xs tracking-[0.18em] uppercase text-[#4F4A41] sm:col-span-4">
              {item.label}
            </dt>
            <dd className="text-sm font-medium leading-relaxed text-[#111111] sm:col-span-8 sm:text-base">
              {item.nilai}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
