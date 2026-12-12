import { EVENT_CONFIG } from "../../config/event";

export default function Rundown() {
  return (
    <section aria-labelledby="rundown-heading">
      <h2
        id="rundown-heading"
        className="mb-6 text-xs font-semibold tracking-[0.22em] uppercase text-[#4F4A41]">
        Susunan Acara
      </h2>
      <ol className="divide-y divide-[#C9C3B5] border-y border-[#111111]">
        {EVENT_CONFIG.rundown.map((item, idx) => (
          <li
            key={`${item.jam}-${idx}`}
            className="grid grid-cols-12 items-baseline gap-4 py-4">
            <span className="col-span-3 font-mono text-sm font-medium text-[#C8402F] sm:col-span-3">
              {item.jam}
            </span>
            <span className="col-span-9 text-sm leading-relaxed text-[#111111] sm:text-base">
              {item.acara}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
