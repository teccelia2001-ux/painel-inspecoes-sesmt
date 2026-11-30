import { Composition } from "remotion";

import duracoes from "../public/voz/duracoes.json";
import { FPS, linhaDoTempo } from "./roteiro";
import { H, W } from "./tema";
import { Tutorial } from "./Tutorial";

const cenas = linhaDoTempo(duracoes);
const total = cenas.reduce((n, c) => n + c.duracao, 0);

export const Root = () => (
  <Composition
    id="Tutorial"
    component={Tutorial}
    durationInFrames={total}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{ cenas }}
  />
);
