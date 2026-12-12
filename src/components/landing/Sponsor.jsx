import { EVENT_CONFIG } from "../../config/event";

export default function Sponsor() {
  return (
    <section
      aria-labelledby="sponsor-heading"
      className="border-t border-[#111111] bg-[#F4F1EA]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2
          id="sponsor-heading"
          className="mb-6 text-xs font-semibold tracking-[0.22em] uppercase text-[#4F4A41]">
          DIDUKUNG OLEH
        </h2>
        <div className="grid grid-cols-2 border-l border-t border-[#B9B3A5] md:grid-cols-4">
          {EVENT_CONFIG.sponsors.map((sp) => (
            <div
              key={sp.nama}
              className="flex h-24 items-center justify-center border-b border-r border-[#B9B3A5] px-4 text-center grayscale transition-all hover:grayscale-0">
              {sp.logo ? (
                <img
                  src={sp.logo}
                  alt={sp.nama}
                  className="max-h-10 max-w-full object-contain"
                />
              ) : (
                <span className="font-editorial text-lg tracking-wide text-[#4F4A41]">
                  {sp.nama}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
