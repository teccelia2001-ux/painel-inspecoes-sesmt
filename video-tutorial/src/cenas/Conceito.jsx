import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

import { BRILHO, COR } from "../tema";

const ic = {
  celular: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
  nuvem: "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z",
  grafico: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  check: "M4 12l5 5L20 6",
};

/* O caminho de uma inspeção, do celular até a correção. `fala` diz em qual
   das três falas cada etapa acende. */
const ETAPAS = [
  { i: "celular", t: "Inspeção", d: "No celular, de campo ou de vídeo", fala: 0 },
  { i: "nuvem", t: "Sistema", d: "Recebe na hora, mesmo sem sinal depois", fala: 1 },
  { i: "grafico", t: "Painel", d: "Meta, ranking, ICIT e pódio", fala: 1 },
  { i: "check", t: "Tratativa", d: "A correção, com foto", fala: 2 },
];

function Icone({ d, tam = 56, cor = "#fff" }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** "Como funciona": as quatro etapas lado a lado, acendendo junto com a fala. */
export const Conceito = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const falas = cena.falas;
  const sai = interpolate(frame, [cena.duracao - 10, cena.duracao], [1, 0], { extrapolateLeft: "clamp" });
  const atual = falas.reduce((a, f, i) => (frame >= f.inicio - 6 ? i : a), 0);
  const titulos = ["Do celular ao painel", "Tudo vira número", "E nada fica esquecido"];
  const tit = spring({ frame: frame - (falas[atual].inicio - 6), fps, config: { damping: 200 }, durationInFrames: 18 });

  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
          fontSize: 70,
          fontWeight: 800,
          color: COR.text,
          letterSpacing: -1.5,
          opacity: tit,
          transform: `translateY(${(1 - tit) * 16}px)`,
        }}
      >
        {titulos[atual]}
      </div>

      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34 }}>
        {ETAPAS.map((e, k) => {
          const ini = 8 + k * 9;
          const entra = spring({ frame: frame - ini, fps, config: { damping: 14 } });
          const aceso = atual >= e.fala;
          const pulsa = atual === e.fala ? 1 + 0.035 * Math.sin(frame / 6) : 1;
          return (
            <div key={e.t} style={{ display: "flex", alignItems: "center", gap: 34 }}>
              <div
                style={{
                  width: 330,
                  height: 300,
                  borderRadius: 28,
                  background: aceso ? COR.surface : "#fbf8f5",
                  border: `2px solid ${aceso ? COR.brand : COR.border}`,
                  boxShadow: aceso ? `0 24px 60px ${BRILHO(0.22)}` : "0 10px 30px rgba(36,31,26,.06)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 20,
                  opacity: Math.min(1, entra) * (aceso ? 1 : 0.55),
                  transform: `translateY(${(1 - entra) * 40}px) scale(${pulsa})`,
                }}
              >
                <div
                  style={{
                    width: 104,
                    height: 104,
                    borderRadius: 26,
                    background: aceso ? COR.brand : COR.soft,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icone d={ic[e.i]} />
                </div>
                <div style={{ fontSize: 38, fontWeight: 800, color: COR.text }}>{e.t}</div>
                <div style={{ fontSize: 23, color: COR.muted, textAlign: "center", padding: "0 26px", lineHeight: 1.3 }}>{e.d}</div>
              </div>
              {k < ETAPAS.length - 1 && (
                <div style={{ fontSize: 46, fontWeight: 800, color: atual >= ETAPAS[k + 1].fala ? COR.brand : COR.soft, opacity: Math.min(1, entra) }}>
                  →
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* na primeira fala, as duas modalidades aparecem debaixo do celular */}
      <div
        style={{
          position: "absolute",
          top: 720,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 20,
          opacity: interpolate(frame, [falas[0].inicio + 30, falas[0].inicio + 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        {["🦺 Inspeção de campo", "📹 Inspeção de vídeo"].map((m) => (
          <div
            key={m}
            style={{
              fontSize: 30,
              fontWeight: 700,
              color: COR.brand700,
              background: COR.brandSoft,
              border: `2px solid ${COR.brandBorda}`,
              borderRadius: 999,
              padding: "12px 28px",
            }}
          >
            {m}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
