import React from "react";

export function QrCodePlaceholder({
  method,
  number,
}: {
  method: "BKASH" | "NAGAD" | "ROCKET";
  number: string;
}) {
  const accent =
    method === "BKASH" ? "#e2136e" : method === "NAGAD" ? "#f97316" : "#8b5cf6";

  // Deterministic pseudo-QR matrix so it looks crisp and authentic
  const seedStr = `${method}-${number}`;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 999983;
  }

  const cells: React.ReactElement[] = [];
  const size = 21;
  const inFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inFinder(r, c)) continue;
      seed = (seed * 16807) % 2147483647;
      if (seed % 100 < 52) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c + 2}
            y={r + 2}
            width={1}
            height={1}
            rx={0.18}
            fill="#0a0f0d"
          />
        );
      }
    }
  }

  const renderFinder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.1} fill={accent} />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={0.6} fill="#ffffff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.4} fill="#0a0f0d" />
    </g>
  );

  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-emerald-500/20 bg-white p-3 shadow-lg">
      <svg
        width="132"
        height="132"
        viewBox="0 0 25 25"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${method} payment QR code placeholder`}
      >
        <rect width="25" height="25" fill="#ffffff" />
        {renderFinder(2, 2)}
        {renderFinder(16, 2)}
        {renderFinder(2, 16)}
        {cells}
      </svg>
      <span
        className="mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase"
        style={{ backgroundColor: accent }}
      >
        {method} QR
      </span>
    </div>
  );
}
