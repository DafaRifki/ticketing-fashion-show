import { EVENT_CONFIG } from "../../config/event";

export default function Rundown() {
  const jadwalUtama = EVENT_CONFIG.rundown.filter(
    (item) => item.label?.toUpperCase() !== "SPECIAL AREA",
  );
  const specialArea = EVENT_CONFIG.rundown.filter(
    (item) => item.label?.toUpperCase() === "SPECIAL AREA",
  );

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6E685C] sm:text-xs">
          Susunan Acara
        </span>
        <h2 className="font-editorial mt-1 text-2xl font-normal text-[#111111] sm:text-3xl">
          Rangkaian Acara
        </h2>
      </div>

      <div className="divide-y divide-[#111111]/15 border-y border-[#111111]/15">
        {jadwalUtama.map((item, idx) => {
          const isMain = item.label?.toUpperCase() === "MAIN EVENT";

          return (
            <div
              key={idx}
              className={`flex flex-col gap-1.5 py-4 sm:flex-row sm:items-baseline sm:gap-8 sm:py-5 ${
                isMain
                  ? "border-l-2 border-l-[#C99B1D] bg-[#EFEADD]/70 pl-4 pr-3 sm:pl-5 sm:pr-4"
                  : ""
              }`}
            >
              <span className="whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-[#8C6D1F] sm:w-32 sm:shrink-0 sm:text-sm">
                {item.jam}
              </span>
              <div className="min-w-0">
                {item.label && (
                  <span
                    className={`inline-block text-[10px] font-semibold tracking-[0.2em] uppercase ${
                      isMain
                        ? "bg-[#10192B] px-2 py-0.5 text-[#F3C623]"
                        : "text-[#6E685C]"
                    }`}
                  >
                    {item.label}
                  </span>
                )}
                <p
                  className={`font-editorial mt-1 text-lg leading-snug text-[#111111] sm:text-xl ${
                    isMain ? "font-medium" : "font-normal"
                  }`}
                >
                  {item.acara}
                </p>
                {item.keterangan && (
                  <p className="mt-0.5 text-xs text-[#4F4A41]">
                    {item.keterangan}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {specialArea.length > 0 && (
        <div className="border border-[#C9C3B5] bg-[#10192B] p-4 text-[#F4F1EA] sm:p-5">
          {specialArea.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-8"
            >
              <span className="whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-[#F3C623] sm:w-32 sm:shrink-0 sm:text-sm">
                {item.jam}
              </span>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.22em] uppercase text-[#CFC9BC]">
                  {item.label}
                </span>
                <p className="font-editorial mt-0.5 text-lg font-normal text-[#F4F1EA] sm:text-xl">
                  {item.acara}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
