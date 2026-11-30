import { interpolate } from "remotion";

import { COR } from "../tema";

/** Seta do mouse com o "clique" (anel que se abre). `clique` = quadros desde o clique. */
export function Cursor({ x, y, opacidade, clique }) {
  const aperta = clique >= 0 && clique < 8 ? 0.82 : 1;
  const anel = interpolate(clique, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: opacidade, pointerEvents: "none" }}>
      {clique >= 0 && clique < 20 && (
        <div
          style={{
            position: "absolute",
            left: -40 * anel,
            top: -40 * anel,
            width: 80 * anel,
            height: 80 * anel,
            borderRadius: "50%",
            border: `4px solid ${COR.brand}`,
            opacity: 1 - anel,
          }}
        />
      )}
      <svg
        width="44"
        height="44"
        viewBox="0 0 24 24"
        style={{ transform: `scale(${aperta})`, transformOrigin: "4px 3px", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.35))" }}
      >
        <path d="M4 3l14.5 8.2-6.3 1.6 3.6 6.6-2.7 1.4-3.6-6.6L4.8 18.6z" fill="#0f172a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
