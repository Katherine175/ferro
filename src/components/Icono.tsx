import type { IconoId } from "@/lib/areas";

const P: Record<IconoId, string> = {
  home: "M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6",
  cart: "M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2M9 19.5h.01M17 19.5h.01",
  doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
  receipt: "M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21zM9 8h6M9 12h6M9 16h4",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.4 3.2-5 6.5-5s5.9 1.6 6.5 5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 15c2 .6 3.2 2.2 3.5 5",
  coins: "M12 3v18M16.5 7H10a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5H7",
  tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01",
  box: "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9",
  truck: "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 18.5h.01M17 18.5h.01",
  clip: "M8 4h8v3H8zM6 5H5v16h14V5h-1M9 13l2 2 4-4",
  sliders: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  building: "M4 21V8l6-4v17M10 21h10V10h-6M14 14h2M14 17h2",
  undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  download: "M12 3v12M7 10l5 5 5-5M4 19h16",
  register: "M3 10h18v10H3zM7 10V5h10v5M7 14h2M11 14h2M15 14h2M7 17h10",
  minus: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12h8",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  wallet: "M3 7h16v13H3zM3 7l12-4v4M16 13h.01",
  bars: "M4 20h16M7 16v-5M12 16V7M17 16v-8",
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  book: "M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-4a3 3 0 0 0-3 3",
  store: "M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6",
  card: "M3 6h18v12H3zM3 10h18M7 15h4",
};

export function Icono({ id, size = 22 }: { id: IconoId; size?: number }) {
  return (
    <svg className="ic" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[id]} />
    </svg>
  );
}
