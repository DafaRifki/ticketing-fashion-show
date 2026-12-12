export default function Statistik({ data }) {
  const total = data.length;
  const hadir = data.filter((t) => t.status_hadir === "Hadir").length;
  const belum = total - hadir;
  const vip = data.filter((t) => t.kategori === "VIP").length;

  const kartu = [
    { label: "TOTAL", nilai: total, aksen: false },
    { label: "HADIR", nilai: hadir, aksen: true },
    { label: "BELUM", nilai: belum, aksen: false },
    { label: "VIP", nilai: vip, aksen: false },
  ];

  return (
    <section aria-label="Ringkasan statistik peserta">
      <div className="grid grid-cols-2 border-l border-t border-[#111111] md:grid-cols-4">
        {kartu.map((item) => (
          <div
            key={item.label}
            className="border-b border-r border-[#111111] bg-[#F4F1EA] p-5 sm:p-6">
            <p className="text-xs tracking-[0.2em] uppercase text-[#4F4A41]">
              {item.label}
            </p>
            <p
              className={`font-editorial mt-2 text-4xl sm:text-5xl ${
                item.aksen ? "text-[#C8402F]" : "text-[#111111]"
              }`}>
              {item.nilai}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
