/**
 * Gera a narração de cada fala com o edge-tts (voz neural Francisca, pt-BR)
 * e grava as durações em public/voz/duracoes.json.
 *
 * Requer:  python -m pip install edge-tts
 * Só refaz o áudio de uma fala quando o texto muda (guarda o texto ao lado).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { ROTEIRO } from "../src/roteiro.js";

const VOZ = "pt-BR-FranciscaNeural";
const VELOCIDADE = "-4%";
const DIR = path.resolve("public/voz");
fs.mkdirSync(DIR, { recursive: true });

const duracoes = {};
for (const cena of ROTEIRO) {
  for (const [i, fala] of cena.falas.entries()) {
    const nome = `${cena.id}-${i}`;
    const mp3 = path.join(DIR, `${nome}.mp3`);
    const txt = path.join(DIR, `${nome}.txt`);
    const igual = fs.existsSync(mp3) && fs.existsSync(txt) && fs.readFileSync(txt, "utf8") === fala.t;
    if (!igual) {
      console.log("voz:", nome);
      execFileSync("python", ["-m", "edge_tts", "--voice", VOZ, `--rate=${VELOCIDADE}`, "--text", fala.t, "--write-media", mp3], {
        stdio: "inherit",
      });
      fs.writeFileSync(txt, fala.t);
    }
    const saida = execFileSync(
      "npx",
      ["remotion", "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.relative(process.cwd(), mp3).replaceAll("\\", "/")],
      { encoding: "utf8", shell: true },
    );
    duracoes[nome] = Number(saida.trim());
  }
}
fs.writeFileSync(path.join(DIR, "duracoes.json"), JSON.stringify(duracoes, null, 2));
const total = Object.values(duracoes).reduce((a, b) => a + b, 0);
console.log(`ok: ${Object.keys(duracoes).length} falas, ${Math.round(total)} s de narração`);
