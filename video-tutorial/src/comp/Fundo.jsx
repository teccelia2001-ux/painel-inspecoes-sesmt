import { AbsoluteFill, useCurrentFrame } from "remotion";

import { COR } from "../tema";

/** Fundo claro do sistema, com brilhos laranja que andam devagar e uma grade de pontos. */
export function Fundo() {
  const f = useCurrentFrame();
  const a = Math.sin(f / 140) * 60;
  const b = Math.cos(f / 170) * 50;
  return (
    <AbsoluteFill style={{ background: COR.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          left: -260 + a,
          top: -380 + b,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(251,69,19,.12), rgba(251,69,19,0) 65%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          right: -340 - a,
          bottom: -480 - b,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(23,63,95,.07), rgba(23,63,95,0) 65%)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(36,31,26,.07) 1.4px, transparent 1.4px)",
          backgroundSize: "28px 28px",
          maskImage: "linear-gradient(180deg, rgba(0,0,0,.9), rgba(0,0,0,.2))",
        }}
      />
    </AbsoluteFill>
  );
}
