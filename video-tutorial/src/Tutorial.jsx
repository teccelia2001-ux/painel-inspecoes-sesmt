import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

import { Fundo } from "./comp/Fundo";
import { Legenda } from "./comp/Legenda";
import { Abertura3D } from "./cenas/Abertura3D";
import { CenaCelular } from "./cenas/CenaCelular";
import { CenaTela } from "./cenas/CenaTela";
import { Conceito } from "./cenas/Conceito";
import { Encerramento3D } from "./cenas/Encerramento3D";
import { COR, FONTE } from "./tema";

const CENAS = {
  abertura: Abertura3D,
  encerramento: Encerramento3D,
  tela: CenaTela,
  celular: CenaCelular,
  conceito: Conceito,
};

/** Capítulo em andamento: o último marcado até esta cena. */
function capituloDe(cenas, idx) {
  const marcados = cenas.filter((c) => c.capitulo && c.tipo !== "abertura");
  for (let i = idx; i >= 0; i--) {
    if (cenas[i].capitulo) {
      const n = marcados.findIndex((c) => c.id === cenas[i].id);
      return n >= 0 ? { titulo: cenas[i].capitulo, n: n + 1, de: marcados.length } : null;
    }
  }
  return null;
}

function Selo({ cenas }) {
  const frame = useCurrentFrame();
  const idx = cenas.findIndex((c) => frame >= c.inicio && frame < c.inicio + c.duracao);
  const cena = cenas[idx];
  if (!cena || cena.tipo === "abertura" || cena.tipo === "encerramento") return null;
  const cap = capituloDe(cenas, idx);
  if (!cap) return null;
  // Entra junto com o capítulo
  const inicioCap = cenas.slice(0, idx + 1).reverse().find((c) => c.capitulo)?.inicio ?? cena.inicio;
  const t = frame - inicioCap;
  const op = interpolate(t, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const dx = interpolate(t, [0, 16], [-30, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 26,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: op,
        transform: `translateX(${dx}px)`,
        fontFamily: FONTE,
      }}
    >
      <div
        style={{
          background: COR.brand,
          color: "#fff",
          fontWeight: 800,
          fontSize: 20,
          borderRadius: 10,
          padding: "6px 12px",
          letterSpacing: 0.5,
          boxShadow: "0 6px 16px rgba(251,69,19,.3)",
        }}
      >
        {String(cap.n).padStart(2, "0")}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: COR.text }}>{cap.titulo}</div>
    </div>
  );
}

function Marca({ cenas }) {
  const frame = useCurrentFrame();
  const cena = cenas.find((c) => frame >= c.inicio && frame < c.inicio + c.duracao);
  if (!cena || cena.tipo === "abertura" || cena.tipo === "encerramento") return null;
  return (
    <Img
      src={staticFile("marca/logo-teccel-sesmt.png")}
      style={{ position: "absolute", right: 52, top: 30, height: 34, objectFit: "contain" }}
    />
  );
}

function Progresso() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: "100%", background: "rgba(15,23,42,.06)" }}>
      <div style={{ height: "100%", width: `${(frame / durationInFrames) * 100}%`, background: COR.brand }} />
    </div>
  );
}

export const Tutorial = ({ cenas }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, background: COR.bg }}>
      <Fundo />
      {cenas.map((cena, i) => {
        const Comp = CENAS[cena.tipo];
        return (
          <Sequence key={cena.id} from={cena.inicio} durationInFrames={cena.duracao} name={cena.id}>
            <Comp cena={cena} anterior={cenas[i - 1]} seguinte={cenas[i + 1]} />
            {cena.falas.map((f, i) => (
              <Sequence key={i} from={f.inicio} durationInFrames={f.duracao + 6} name={`voz ${i}`}>
                <Audio src={staticFile(f.audio)} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      <Selo cenas={cenas} />
      <Marca cenas={cenas} />
      <Legenda cenas={cenas} />
      <Progresso />
      <Audio
        src={staticFile("trilha.wav")}
        loop
        volume={(f) =>
          interpolate(f, [0, 45, durationInFrames - 90, durationInFrames - 1], [0, 0.11, 0.11, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    </AbsoluteFill>
  );
};
