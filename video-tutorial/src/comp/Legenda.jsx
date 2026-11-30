import { interpolate, useCurrentFrame } from "remotion";

import { FONTE } from "../tema";

const MAX = 88; // caracteres por trecho (cabe em duas linhas)

/** Quebra a fala em trechos curtos, nos pontos e vírgulas quando possível. */
export function trechos(texto) {
  const partes = texto.match(/[^.!?:;,]+[.!?:;,]?\s*/g) || [texto];
  const out = [];
  let atual = "";
  for (const p of partes) {
    if ((atual + p).length > MAX && atual) {
      out.push(atual.trim());
      atual = p;
    } else atual += p;
  }
  if (atual.trim()) out.push(atual.trim());
  // trecho grande demais (sem pontuação): corta por palavras
  return out.flatMap((t) => {
    if (t.length <= MAX + 20) return [t];
    const palavras = t.split(" ");
    const res = [];
    let l = "";
    for (const w of palavras) {
      if ((l + " " + w).length > MAX && l) {
        res.push(l);
        l = w;
      } else l = l ? l + " " + w : w;
    }
    if (l) res.push(l);
    return res;
  });
}

/** Legenda sincronizada com a fala: cada trecho fica na tela pelo tempo
 *  proporcional ao seu tamanho. */
export function Legenda({ cenas }) {
  const frame = useCurrentFrame();
  const cena = cenas.find((c) => frame >= c.inicio && frame < c.inicio + c.duracao);
  if (!cena) return null;
  const t = frame - cena.inicio;
  const fala = cena.falas.find((f) => t >= f.inicio && t < f.inicio + f.duracao + 4);
  if (!fala) return null;
  const lista = trechos(fala.t);
  const pesos = lista.map((x) => x.length + 6);
  const soma = pesos.reduce((a, b) => a + b, 0);
  const rel = (t - fala.inicio) / fala.duracao;
  let acc = 0;
  let i = 0;
  for (; i < lista.length; i++) {
    acc += pesos[i] / soma;
    if (rel < acc) break;
  }
  i = Math.min(i, lista.length - 1);
  const inicioTrecho = fala.inicio + (pesos.slice(0, i).reduce((a, b) => a + b, 0) / soma) * fala.duracao;
  const op = interpolate(t - inicioTrecho, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const fim = interpolate(t, [fala.inicio + fala.duracao, fala.inicio + fala.duracao + 4], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 34,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 1240,
          padding: "14px 30px",
          borderRadius: 16,
          background: "rgba(36,31,26,.88)",
          color: "#fff",
          fontFamily: FONTE,
          fontSize: 33,
          fontWeight: 500,
          lineHeight: 1.32,
          textAlign: "center",
          opacity: op * fim,
          boxShadow: "0 12px 32px rgba(36,31,26,.25)",
        }}
      >
        {lista[i]}
      </div>
    </div>
  );
}
