import { EVENT_CONFIG } from "../../config/event";

function getUkuranLogo(nama = "") {
  const key = nama.toLowerCase();

  if (key.includes("fkip")) {
    return "h-20 sm:h-24 max-w-[180px]";
  }
  if (key.includes("pvdf")) {
    return "h-16 sm:h-20 max-w-[210px]";
  }
  return "h-16 sm:h-20 max-w-[160px]";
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
                className={`w-auto object-contain brightness-105 contrast-125 mix-blend-multiply ${getUkuranLogo(sp.nama)}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}