import { ThreeCanvas } from "@remotion/three";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

import { COR } from "../tema";

/* Pares de colunas (meta cinza, realizado laranja), como no gráfico de Taxa
   de Contato do painel. Alturas fixas: nada de aleatório por quadro. */
const PARES = [
  [3.0, 2.1], [2.6, 2.4], [3.4, 1.6], [2.2, 2.2], [2.9, 2.6], [2.4, 1.2], [3.1, 2.9],
];
const PASSO = 1.18;

/** O "painel" em 3D: uma base clara com pares de colunas que crescem, e uma
 *  faixa da cor da marca na frente. `montado` = já começa de pé. */
export function Painel3D({ largura, altura, montado = false, deslocX = 4.3 }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const girarY = interpolate(frame, [0, 240], montado ? [-0.36, -0.5] : [-1.0, -0.44], { extrapolateRight: "clamp" });
  const girarX = interpolate(frame, [0, 240], montado ? [0.24, 0.3] : [0.62, 0.28], { extrapolateRight: "clamp" });
  const flutua = Math.sin(frame / 30) * 0.12;
  const n = PARES.length;

  return (
    <ThreeCanvas width={largura} height={altura} camera={{ position: [0, 1.2, 16], fov: 38 }} flat>
      <ambientLight intensity={1.5} />
      <directionalLight position={[6, 8, 10]} intensity={2.2} />
      <directionalLight position={[-8, -4, 6]} intensity={0.6} color="#ffe0d0" />
      <group position={[deslocX, -1.2 + flutua, 0]} rotation={[girarX, girarY, 0.03]}>
        {/* base */}
        <mesh position={[0, -0.12, 0]}>
          <boxGeometry args={[n * PASSO + 0.8, 0.24, 3.2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} emissive="#ffffff" emissiveIntensity={0.3} />
        </mesh>
        {/* faixa da marca, na frente da base */}
        <mesh position={[0, -0.12, 1.62]}>
          <boxGeometry args={[n * PASSO + 0.8, 0.26, 0.08]} />
          <meshStandardMaterial color={COR.brand} roughness={0.35} />
        </mesh>
        {PARES.map(([meta, real], i) => {
          const p = montado ? 1 : spring({ frame: frame - 8 - i * 4, fps, config: { damping: 14, mass: 0.9 } });
          const x = (i - (n - 1) / 2) * PASSO;
          const hm = Math.max(0.02, meta * p);
          const hr = Math.max(0.02, real * spring({ frame: frame - 18 - i * 4, fps, config: { damping: 13 } }) * (montado ? 1 : 1));
          return (
            <group key={i} position={[x, 0, 0]}>
              <mesh position={[-0.26, hm / 2, 0]}>
                <boxGeometry args={[0.42, hm, 0.6]} />
                <meshStandardMaterial color={COR.meta} roughness={0.5} />
              </mesh>
              <mesh position={[0.26, (montado ? real : hr) / 2, 0]}>
                <boxGeometry args={[0.42, montado ? real : hr, 0.6]} />
                <meshStandardMaterial color={COR.brand} roughness={0.38} metalness={0.05} />
              </mesh>
            </group>
          );
        })}
      </group>
    </ThreeCanvas>
  );
}
