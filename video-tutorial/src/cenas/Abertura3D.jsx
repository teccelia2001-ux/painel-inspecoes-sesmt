import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

import { Painel3D } from "../comp/Painel3D";
import { BRILHO, COR } from "../tema";

/** Abertura: as colunas do painel sobem em 3D e o nome do sistema aparece ao lado. */
export const Abertura3D = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const sai = interpolate(frame, [cena.duracao - 14, cena.duracao], [1, 0], { extrapolateLeft: "clamp" });
  const logo = spring({ frame: frame - 26, fps, config: { damping: 14 } });
  const tit = spring({ frame: frame - 40, fps, config: { damping: 16 } });
  const sub = spring({ frame: frame - 56, fps, config: { damping: 16 } });
  const barra = interpolate(frame, [48, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <Painel3D largura={width} altura={height} />
      <div style={{ position: "absolute", left: 150, top: 290, width: 840 }}>
        <Img
          src={staticFile("marca/logo-teccel-sesmt.png")}
          style={{ height: 86, borderRadius: 10, opacity: Math.min(1, logo), transform: `translateY(${(1 - logo) * 30}px)` }}
        />
        <div style={{ height: 6, width: 160 * barra, background: COR.brand, borderRadius: 3, margin: "34px 0 30px" }} />
        <div
          style={{
            fontSize: 84,
            lineHeight: 1.02,
            fontWeight: 800,
            color: COR.text,
            letterSpacing: -2,
            opacity: Math.min(1, tit),
            transform: `translateY(${(1 - tit) * 30}px)`,
          }}
        >
          Painel de
          <br />
          Inspeções SESMT
        </div>
        <div
          style={{
            marginTop: 30,
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            fontSize: 30,
            fontWeight: 700,
            color: "#fff",
            background: COR.text,
            borderRadius: 999,
            padding: "10px 26px",
            opacity: Math.min(1, sub),
            transform: `scale(${0.9 + 0.1 * Math.min(1, sub)})`,
            boxShadow: `0 10px 26px ${BRILHO(0.18)}`,
          }}
        >
          ▶ Tutorial em vídeo
        </div>
      </div>
    </AbsoluteFill>
  );
};
