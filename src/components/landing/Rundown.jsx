import { EVENT_CONFIG } from "../../config/event";

export default function Rundown() {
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
        {EVENT_CONFIG.rundown.map((item, idx) => {
          const nilaiString = Object.values(item).filter(
            (v) => typeof v === "string" && v.trim() !== "",
          );
          const waktuItem =
            item.jam ||
            item.pukul ||
            item.waktu ||
            nilaiString.find((v) => /^\d{1,2}[.:]\d{2}/.test(v.trim())) ||
            "";
          const judulItem =
            item.acara ||
            item.judul ||
            item.kegiatan ||
            item.aktivitas ||
            item.nama ||
            nilaiString.find((v) => v !== waktuItem) ||
            "";
          const ketItem =
            item.keterangan ||
            item.deskripsi ||
            item.detail ||
            nilaiString.find((v) => v !== waktuItem && v !== judulItem) ||
            "";

          return (
            <div
              key={idx}
              className="flex flex-col py-3.5 sm:flex-row sm:items-baseline sm:gap-6 sm:py-4"
            >
              <span className="font-mono text-xs font-semibold tracking-wider text-[#8C6D1F] sm:w-20 sm:shrink-0 sm:text-sm">
                {waktuItem}
              </span>
              <div className="mt-1 sm:mt-0">
                <p className="text-sm font-medium text-[#111111] sm:text-base">
                  {judulItem}
                </p>
                {ketItem && (
                  <p className="mt-0.5 text-xs text-[#4F4A41]">{ketItem}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}