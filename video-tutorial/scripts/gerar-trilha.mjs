/**
 * Trilha de fundo gerada por código: um "loop" calmo de 32 s (pad suave +
 * arpejo de sino + pulso grave), sem emendas audíveis — o rabo do último
 * acorde é somado ao começo. Saída: public/trilha.wav (44,1 kHz, estéreo).
 */
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DUR = 32; // segundos do loop
const N = SR * DUR;
const L = new Float32Array(N);
const R = new Float32Array(N);

const nota = (n) => 440 * 2 ** ((n - 69) / 12); // MIDI -> Hz
// Cmaj9, Am9, Fmaj9, G6/9 — 4 s cada, duas voltas
const ACORDES = [
  [48, 55, 59, 62, 64],
  [45, 52, 55, 59, 64],
  [41, 48, 52, 55, 60],
  [43, 50, 55, 57, 62],
];

/** Soma no buffer circular (o que passa do fim volta para o começo). */
function somar(i, l, r) {
  const k = ((i % N) + N) % N;
  L[k] += l;
  R[k] += r;
}

// --- pad: senoides levemente desafinadas, ataque e soltura longos
for (let volta = 0; volta < 2; volta++) {
  ACORDES.forEach((ac, c) => {
    const ini = (volta * 4 + c) * 4 * SR;
    const dur = 5.5 * SR; // sobrepõe 1,5 s no próximo
    ac.forEach((n, v) => {
      const f = nota(n);
      const amp = (v === 0 ? 0.06 : 0.035) / 1.4;
      for (let i = 0; i < dur; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 1.6) * Math.min(1, (dur - i) / SR / 1.8);
        const s =
          Math.sin(2 * Math.PI * f * t) +
          0.5 * Math.sin(2 * Math.PI * f * 1.003 * t + v) +
          0.25 * Math.sin(2 * Math.PI * f * 2 * t);
        const pan = 0.5 + (v - 2) * 0.12;
        somar(ini + i, s * amp * env * (1 - pan), s * amp * env * pan);
      }
    });
  });
}

// --- arpejo de sino em colcheias (90 bpm), notas do acorde uma oitava acima
const COLCHEIA = 60 / 90 / 2;
for (let k = 0; k * COLCHEIA < DUR; k++) {
  const t0 = k * COLCHEIA;
  const c = Math.floor(t0 / 4) % 4;
  const ac = ACORDES[c];
  const padrao = [1, 2, 3, 4, 3, 2, 4, 3];
  if (k % 8 === 7 && (Math.floor(k / 8) % 2)) continue; // respiro
  const f = nota(ac[padrao[k % 8]] + 12);
  const ini = Math.round(t0 * SR);
  const dur = 1.4 * SR;
  const amp = 0.022;
  const pan = k % 2 ? 0.62 : 0.38;
  for (let i = 0; i < dur; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 3.2);
    const s = Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 3.01 * t) * Math.exp(-t * 6);
    somar(ini + i, s * amp * env * (1 - pan), s * amp * env * pan);
  }
}

// --- pulso grave macio na cabeça de cada tempo
for (let k = 0; k * (60 / 90) < DUR; k++) {
  const t0 = k * (60 / 90);
  const c = Math.floor(t0 / 4) % 4;
  const f = nota(ACORDES[c][0] - 12);
  const ini = Math.round(t0 * SR);
  for (let i = 0; i < 0.6 * SR; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 5);
    const s = Math.sin(2 * Math.PI * f * t) * env * (k % 2 ? 0.03 : 0.045);
    somar(ini + i, s, s);
  }
}

// --- eco simples para dar ar
const ATRASO = Math.round(SR * 0.375);
for (let pass = 0; pass < 2; pass++) {
  for (let i = 0; i < N; i++) {
    const j = (i - ATRASO + N) % N;
    L[i] += R[j] * 0.18;
    R[i] += L[j] * 0.18;
  }
}

// --- normaliza e grava WAV 16 bits
let pico = 0;
for (let i = 0; i < N; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
const ganho = 0.85 / pico;
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * ganho)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * ganho)) * 32767), 46 + i * 4);
}
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync(path.resolve("public/trilha.wav"), buf);
console.log("ok: public/trilha.wav", DUR, "s");
