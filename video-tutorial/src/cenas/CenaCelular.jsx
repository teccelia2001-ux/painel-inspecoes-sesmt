import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

import telas from "../../public/telas/telas.json";
import { COR } from "../tema";

const TW = 380; // largura da tela do aparelho
const TH = 822;

/** Tela do app aberta num celular: o aparelho entra girando e a tela rola. */
export const CenaCelular = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tela = telas[cena.tela];
  const imgH = (TW * tela.altura) / tela.largura;
  const rolagem = Math.max(0, imgH - TH);
  const p = interpolate(frame, [40, cena.duracao - 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const entra = spring({ frame, fps, config: { damping: 16, mass: 0.9 } });
  const sai = interpolate(frame, [cena.duracao - 10, cena.duracao], [1, 0], { extrapolateLeft: "clamp" });
  const giro = interpolate(entra, [0, 1], [-28, -8]);
  const chips = cena.chips || [];

  return (
    <AbsoluteFill style={{ opacity: Math.min(1, entra) * sai }}>
      {/* texto à esquerda */}
      <div style={{ position: "absolute", left: 190, top: 270, width: 760 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            background: COR.brandSoft,
            color: COR.brand700,
            border: `1px solid ${COR.brandBorda}`,
            borderRadius: 999,
            padding: "8px 18px",
            fontSize: 22,
            fontWeight: 700,
            opacity: interpolate(frame, [6, 18], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          {cena.selo || "📱 No celular"}
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 72,
            lineHeight: 1.05,
            fontWeight: 800,
            color: COR.text,
            letterSpacing: -1.5,
            opacity: interpolate(frame, [10, 24], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(frame, [10, 28], [24, 0], { extrapolateRight: "clamp" })}px)`,
          }}
        >
          {cena.titulo}
        </div>
        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 16 }}>
          {chips.map((c, i) => {
            const ini = 30 + i * Math.max(24, (cena.duracao - 90) / chips.length);
            const s = spring({ frame: frame - ini, fps, config: { damping: 14 } });
            return (
              <div
                key={c}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  fontSize: 32,
                  fontWeight: 600,
                  color: COR.text,
                  opacity: Math.min(1, s),
                  transform: `translateX(${(1 - s) * -40}px)`,
                }}
              >
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: COR.brand,
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 24,
                    boxShadow: "0 8px 18px rgba(251,69,19,.3)",
                  }}
                >
                  ✓
                </span>
                {c}
              </div>
            );
          })}
        </div>
      </div>

      {/* aparelho */}
      <div style={{ position: "absolute", left: 1150, top: 92, perspective: 1800 }}>
        <div
          style={{
            width: TW + 28,
            height: TH + 28,
            borderRadius: 58,
            background: "#0b1220",
            padding: 14,
            boxShadow: "0 40px 90px rgba(15,23,42,.35), inset 0 0 0 2px #334155",
            transform: `rotateY(${giro}deg) rotateX(4deg) translateY(${(1 - entra) * 80}px)`,
          }}
        >
          <div style={{ width: TW, height: TH, borderRadius: 44, overflow: "hidden", position: "relative", background: "#fff" }}>
            <Img
              src={staticFile(`telas/${tela.arquivo}`)}
              style={{ width: TW, height: imgH, transform: `translateY(${-rolagem * p}px)`, display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                top: 10,
                left: "50%",
                width: 110,
                height: 30,
                marginLeft: -55,
                borderRadius: 20,
                background: "#0b1220",
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
