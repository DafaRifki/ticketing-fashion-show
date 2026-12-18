export default function Statistik({ data = [] }) {
  const total = data.length;
  const hadir = data.filter((t) => t.status_hadir === "Hadir").length;
  const belum = total - hadir;
  const vip = data.filter((t) => t.kategori === "VIP").length;
  const persenHadir = total > 0 ? Math.round((hadir / total) * 100) : 0;

  return (
    <section
      aria-label="Ringkasan peserta"
      className="grid grid-cols-2 gap-px border border-[#10192B]/20 bg-[#10192B]/20 sm:grid-cols-4"
    >
      <div className="bg-[#FAF8F3] p-5 sm:p-6">
        <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#4B5262]">
          Total Tiket
        </span>
        <span className="mt-2 block font-sans text-4xl font-bold leading-none tracking-tight tabular-nums text-[#10192B] sm:text-[2.75rem]">
          {total}
        </span>
        <span className="mt-2.5 block text-[11px] text-[#8C8475]">
          {total} Peserta Terdaftar
        </span>
      </div>

      <div className="bg-[#FAF8F3] p-5 sm:p-6">
        <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#4B5262]">
          Hadir
        </span>
        <span
          className={`mt-2 block font-sans text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-[2.75rem] ${
            hadir > 0 ? "text-[#1E6B52]" : "text-[#5A6270]"
          }`}
        >
          {hadir}
        </span>
        <span className="mt-2.5 block text-[11px] text-[#8C8475]">
          {hadir === 0 ? "Belum Ada Check-in" : `${persenHadir}% Telah Hadir`}
        </span>
      </div>

      <div className="bg-[#FAF8F3] p-5 sm:p-6">
        <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#4B5262]">
          Belum Hadir
        </span>
        <span className="mt-2 block font-sans text-4xl font-bold leading-none tracking-tight tabular-nums text-[#10192B] sm:text-[2.75rem]">
          {belum}
        </span>
        <span className="mt-2.5 block text-[11px] text-[#8C8475]">
          {belum === 0 && total > 0
            ? "Semua Telah Hadir"
            : "Menunggu Kedatangan"}
        </span>
      </div>

      <div className="border-t-2 border-t-[#E2C15A] bg-[#FAF8F3] p-5 sm:p-6">
        <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C6D1F]">
          VIP
        </span>
        <span className="mt-2 block font-sans text-4xl font-bold leading-none tracking-tight tabular-nums text-[#10192B] sm:text-[2.75rem]">
          {vip}
        </span>
        <span className="mt-2.5 block text-[11px] text-[#8C8475]">
          Kategori Undangan
        </span>
      </div>
    </section>
  );
}
