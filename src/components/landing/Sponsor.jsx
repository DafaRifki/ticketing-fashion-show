import { EVENT_CONFIG } from "../../config/event";

function getUkuranLogo(nama = "") {
  const key = nama.toLowerCase();

  // Urutan penting: cek "fkip" dan "pvdf" dulu sebelum "uika"
  if (key.includes("fkip")) {
    return "h-20 sm:h-24 max-w-[180px]";
  }
  if (key.includes("pvdf")) {
    return "h-16 sm:h-20 max-w-[210px] sm:max-w-[260px]";
  }
  if (key.includes("uika")) {
    return "h-16 sm:h-20 max-w-[160px]";
  }
  return "h-14 sm:h-16 max-w-[160px]";
}

export default function Sponsor() {
  const daftarLogo = EVENT_CONFIG.sponsors.filter((sp) => Boolean(sp.logo));

  if (daftarLogo.length === 0) return null;

  return (
    <section
      aria-labelledby="sponsor-heading"
      className="bg-[#F4F1EA] pb-14 pt-4 sm:pb-20 sm:pt-6"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-8">
        <p
          id="sponsor-heading"
          className="mb-8 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#6E685C]"
        >
          Diselenggarakan &amp; Didukung Oleh
        </p>

        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14">
          {daftarLogo.map((sp) => (
            <div
              key={sp.nama}
              className="flex items-center justify-center transition-opacity duration-200 hover:opacity-80"
            >
              <img
                src={sp.logo}
                alt={sp.nama}
                title={sp.nama}
                className={`w-auto object-contain ${getUkuranLogo(sp.nama)}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
