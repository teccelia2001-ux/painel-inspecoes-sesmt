/**
 * Gera web/tutorialVideo.js (no painel) a partir do roteiro e das durações da
 * voz: título, início (em segundos) e as páginas do painel de cada capítulo —
 * o player abre o vídeo destacando o capítulo da página em que a pessoa está.
 * Rode depois de gerar a voz (as durações definem os tempos), e depois rode o
 * build do painel (web/build.sh) para o arquivo entrar no index.html.
 */
import fs from "node:fs";
import path from "node:path";

import { FPS, linhaDoTempo } from "../src/roteiro.js";

const duracoes = JSON.parse(fs.readFileSync("public/voz/duracoes.json", "utf8"));
const cenas = linhaDoTempo(duracoes);
const total = cenas.reduce((n, c) => n + c.duracao, 0);

const capitulos = [];
for (const c of cenas) {
  if (c.capitulo) capitulos.push({ titulo: c.capitulo, inicio: Math.round((c.inicio / FPS) * 10) / 10, paginas: [] });
  const cap = capitulos[capitulos.length - 1];
  if (c.pagina && cap && !cap.paginas.includes(c.pagina)) cap.paginas.push(c.pagina);
}

const dados = {
  arquivo: "tutorial-sesmt.mp4",
  capa: "tutorial-capa.jpg",
  duracao: Math.round(total / FPS),
  capitulos,
};
const destino = path.resolve("../web/tutorialVideo.js");
fs.writeFileSync(
  destino,
  "/* Gerado por video-tutorial/scripts/capitulos.mjs — não edite à mão:\n"
    + "   mude o roteiro, refaça a voz e rode o script de novo. */\n"
    + "const TUTORIAL_VIDEO = " + JSON.stringify(dados, null, 2) + ";\n",
);
console.log(`ok: ${capitulos.length} capítulos, ${dados.duracao} s ->`, destino);
