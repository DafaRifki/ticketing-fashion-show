export default function KuotaIndikator({ kuota, loading, error }) {
  if (loading) {
    return (
      <div className="inline-flex items-center gap-2 border border-[#C9C3B5] px-3 py-1.5 text-xs tracking-widest uppercase text-[#4F4A41]">
        <span className="h-2 w-2 bg-[#4F4A41] animate-pulse" />
        Memuat kuota...
      </div>
    );
  }

  if (error || !kuota) {
    return (
      <div className="inline-flex items-center gap-2 border border-[#C9C3B5] px-3 py-1.5 text-xs tracking-widest uppercase text-[#4F4A41]">
        Kuota tersedia terbatas
      </div>
    );
  }

  const habis = kuota.sisa <= 0;
  const menipis = kuota.sisa > 0 && kuota.sisa < 10;
  const merah = habis || menipis;

  return (
    <div
      className={`inline-flex items-center gap-2.5 border px-3.5 py-2 text-xs tracking-[0.14em] uppercase ${
        merah
          ? "border-[#C8402F] bg-[#C8402F]/10 text-[#C8402F]"
          : "border-[#111111] text-[#111111]"
      }`}>
      <span
        className={`h-2 w-2 ${merah ? "bg-[#C8402F]" : "bg-[#111111]"}`}
      />
      {habis ? (
        <span className="font-semibold">Kuota penuh — pendaftaran ditutup</span>
      ) : (
        <span>
          Sisa{" "}
          <strong className="font-semibold">
            {kuota.sisa} / {kuota.total}
          </strong>{" "}
          kursi
          {menipis ? " — hampir habis" : ""}
        </span>
      )}
    </div>
  );
}
