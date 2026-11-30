# Vídeo tutorial do painel e do app do SESMT

Vídeo de cerca de 7 minutos explicando o painel de inspeções e o app de campo,
aberto pelo botão **❓ Tutorial → Vídeo tutorial** do painel. O MP4 pronto fica
em `../tutorial/tutorial-sesmt.mp4` (com a capa `tutorial-capa.jpg`), e os
capítulos em `../web/tutorialVideo.js`.

É a mesma fábrica do vídeo do sistema de Programação, adaptada às cores e às
telas do SESMT.

| Parte | Ferramenta |
| --- | --- |
| Montagem | Remotion 4.0.547 (cada cena é um componente React, animado quadro a quadro) |
| Abertura e encerramento | three.js com `@remotion/three` — colunas de gráfico em 3D |
| Fonte | Inter, via `@fontsource/inter` |
| Voz | edge-tts, voz neural Francisca (pt-BR) |
| Legendas | geradas no código, sincronizadas com cada fala |
| Trilha | gerada por código (`scripts/gerar-trilha.mjs`) |
| Telas | capturas do painel e do app rodando localmente, pelo Edge sem janela |

**Nomes fictícios.** O vídeo é público no GitHub Pages. A captura troca cada
inspetor e supervisor por um nome inventado antes de fotografar, e contas,
tratativas e login são simulados na própria página — nada é gravado no banco.

`node_modules` é uma junção para o da Programação (mesmas versões). Se aquela
pasta mudar de lugar, rode `npm install` aqui.

## Refazer o vídeo

1. Sirva a pasta `PROJETOS CLOUDE` em `http://localhost:8777` (configuração
   `sesmt-local` do `.claude/launch.json`).
2. Capturas: `node captura/capturar.mjs` (ou só algumas: `node captura/capturar.mjs http://localhost:8777 taxa,ranking`).
3. Voz e trilha: `node scripts/gerar-voz.mjs` e `node scripts/gerar-trilha.mjs`
   (`python -m pip install edge-tts` na primeira vez).
4. Capítulos: `node scripts/capitulos.mjs` — escreve `../web/tutorialVideo.js`.
5. Render:
   `npx remotion render src/index.jsx Tutorial out/tutorial-sesmt.mp4 --codec h264 --crf 26 --concurrency 4 --browser-executable="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --gl=angle`
6. Copie `out/tutorial-sesmt.mp4` para `../tutorial/`, rode `web/build.sh` e publique.

O texto falado fica em `src/roteiro.js`: mudou o texto, refaça a voz, os
capítulos e o render. Mudou uma tela do painel, refaça a captura dela.
