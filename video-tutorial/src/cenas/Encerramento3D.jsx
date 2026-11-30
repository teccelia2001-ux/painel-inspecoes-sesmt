import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

import { Painel3D } from "../comp/Painel3D";
import { BRILHO, COR } from "../tema";

/** Encerramento: o painel de pé girando devagar, o recado final e a marca. */
export const Encerramento3D = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const entra = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" });
  const sai = interpolate(frame, [cena.duracao - 24, cena.duracao], [1, 0], { extrapolateLeft: "clamp" });
  const t1 = spring({ frame: frame - 8, fps, config: { damping: 15 } });
  const t2 = spring({ frame: frame - 30, fps, config: { damping: 15 } });
  const t3 = spring({ frame: frame - 60, fps, config: { damping: 15 } });

  return (
    <AbsoluteFill style={{ opacity: entra * sai }}>
      <Painel3D largura={width} altura={height} montado />
      <div style={{ position: "absolute", left: 150, top: 280, width: 880 }}>
        <div
          style={{
            fontSize: 92,
            fontWeight: 800,
            color: COR.text,
            letterSpacing: -2.5,
            lineHeight: 1.02,
            opacity: Math.min(1, t1),
            transform: `translateY(${(1 - t1) * 30}px)`,
          }}
        >
          Bom trabalho,
          <br />e trabalho seguro!
        </div>
        <div style={{ fontSize: 36, color: COR.muted, marginTop: 22, lineHeight: 1.35, opacity: Math.min(1, t2) }}>
          Dúvidas? Clique em
          <span
            style={{
              display: "inline-block",
              margin: "0 12px",
              background: COR.brand700,
              color: "#fff",
              fontWeight: 700,
              borderRadius: 999,
              padding: "2px 20px",
              fontSize: 30,
              boxShadow: `0 8px 20px ${BRILHO(0.3)}`,
            }}
          >
            ❓ Tutorial
          </span>
          <br />
          em qualquer página do painel.
        </div>
        <Img
          src={staticFile("marca/logo-teccel-sesmt.png")}
          style={{
            height: 64,
            borderRadius: 8,
            marginTop: 56,
            opacity: Math.min(1, t3),
            transform: `scale(${0.9 + 0.1 * Math.min(1, t3)})`,
            transformOrigin: "left",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
