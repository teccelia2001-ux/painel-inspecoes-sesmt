import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

import telas from "../../public/telas/telas.json";
import { Cursor } from "../comp/Cursor";
import { COR } from "../tema";

// Janela do navegador no quadro de 1920×1080
const CW = 1408;
const CH = 792;
const BARRA = 38;
const X0 = (1920 - CW) / 2;
const Y0 = 86;

/** Endereço mostrado na barra do navegador: o painel é uma página só, e a
 *  página aberta vai no "#" — o mesmo que aparece no navegador de verdade. */
const ROTA_TELA = (tela) => (tela.pagina ? "#" + tela.pagina : "");

const lim = (v, a, b) => Math.max(a, Math.min(b, v));

/** Enquadramento que leva o retângulo `r` (frações da tela) para o centro. */
export function enquadrar(r, zoomFixo) {
  if (!r) return { s: 1, tx: 0, ty: 0 };
  const [x, y, w, h] = r;
  const s = zoomFixo ? zoomFixo : lim(Math.min(0.84 / w, 0.78 / h), 1, 1.9);
  const cx = x + w / 2;
  const cy = y + h / 2;
  return { s, tx: lim(0.5 - cx * s, 1 - s, 0), ty: lim(0.5 - cy * s, 1 - s, 0) };
}

const misturar = (a, b, p) => ({ s: a.s + (b.s - a.s) * p, tx: a.tx + (b.tx - a.tx) * p, ty: a.ty + (b.ty - a.ty) * p });

export const CenaTela = ({ cena, anterior, seguinte }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tela = telas[cena.tela];
  const alvos = tela?.alvos || {};
  const rota = ROTA_TELA(tela || {});

  // --- câmera: vai de uma fala para a outra com mola
  const cams = cena.falas.map((f) => enquadrar(alvos[f.alvo], f.zoom));
  let cam = { s: 1, tx: 0, ty: 0 };
  let k = -1;
  cena.falas.forEach((f, i) => {
    if (frame >= f.inicio - 8) k = i;
  });
  if (k >= 0) {
    const de = k === 0 ? cam : cams[k - 1];
    const p = spring({ frame: frame - (cena.falas[k].inicio - 8), fps, config: { damping: 200 }, durationInFrames: 32 });
    cam = misturar(de, cams[k], p);
  }
  // respiro: quando está na visão geral, aproxima bem devagar
  const deriva = 1 + 0.018 * (frame / cena.duracao) * (cam.s < 1.05 ? 1 : 0);

  // --- entrada e saída da cena
  const mesmaAntes = anterior?.tela === cena.tela;
  const mesmaDepois = seguinte?.tela === cena.tela;
  const entra = mesmaAntes ? 1 : spring({ frame, fps, config: { damping: 18, mass: 0.8 } });
  const sai = mesmaDepois ? 1 : interpolate(frame, [cena.duracao - 10, cena.duracao], [1, 0], { extrapolateLeft: "clamp" });
  const op = Math.min(1, entra) * sai;
  const y = (1 - entra) * 60;

  // --- destaque da fala atual
  const fala = k >= 0 ? cena.falas[k] : null;
  const r = fala ? alvos[fala.alvo] : null;
  const opDestaque = fala
    ? interpolate(frame, [fala.inicio + 4, fala.inicio + 16, fala.inicio + fala.duracao + 2, fala.inicio + fala.duracao + 10], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const pulso = 0.5 + 0.5 * Math.sin(frame / 7);

  // --- cursor
  const rc = fala?.cursor ? alvos[fala.cursor] : null;
  let cursor = null;
  if (rc) {
    const s = cam.s * deriva;
    const alvoX = X0 + cam.tx * CW + (rc[0] + rc[2] / 2) * CW * s;
    const alvoY = Y0 + BARRA + cam.ty * CH + (rc[1] + rc[3] / 2) * CH * s;
    const t = frame - fala.inicio;
    const p = interpolate(t, [10, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const x = 1500 + (alvoX - 1500) * p;
    const yy = 980 + (alvoY - 980) * p;
    const opc = interpolate(t, [6, 14, fala.duracao, fala.duracao + 8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    cursor = <Cursor x={x} y={yy} opacidade={opc} clique={t - 44} />;
  }

  const s = cam.s * deriva;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div
        style={{
          position: "absolute",
          left: X0,
          top: Y0 + y,
          width: CW,
          height: CH + BARRA,
          borderRadius: 18,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 30px 80px rgba(15,23,42,.22), 0 0 0 1px rgba(15,23,42,.08)",
        }}
      >
        {/* barra do navegador */}
        <div
          style={{
            height: BARRA,
            background: "#eef2f7",
            borderBottom: `1px solid ${COR.border}`,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 16px",
          }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
          ))}
          <div
            style={{
              marginLeft: 18,
              background: "#fff",
              borderRadius: 8,
              padding: "4px 14px",
              fontSize: 15,
              color: COR.muted,
              border: `1px solid ${COR.border}`,
              minWidth: 420,
            }}
          >
            🔒 teccelia2001-ux.github.io/painel-inspecoes-sesmt/{rota}
          </div>
        </div>
        {/* tela capturada, com a câmera */}
        <div style={{ position: "relative", width: CW, height: CH, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: CW,
              height: CH,
              transformOrigin: "0 0",
              transform: `translate(${cam.tx * CW}px, ${cam.ty * CH}px) scale(${s})`,
            }}
          >
            <Img src={staticFile(`telas/${tela.arquivo}`)} style={{ width: CW, height: CH, display: "block" }} />
            {r && opDestaque > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: r[0] * CW - 6 / s,
                  top: r[1] * CH - 6 / s,
                  width: r[2] * CW + 12 / s,
                  height: r[3] * CH + 12 / s,
                  borderRadius: 12 / s,
                  border: `${4 / s}px solid ${COR.brand}`,
                  boxShadow: `0 0 0 ${4000}px rgba(36,31,26,${0.3 * opDestaque}), 0 0 ${(18 + 14 * pulso) / s}px rgba(251,69,19,.55)`,
                  opacity: opDestaque,
                }}
              />
            )}
          </div>
        </div>
      </div>
      {cursor}
    </AbsoluteFill>
  );
};
