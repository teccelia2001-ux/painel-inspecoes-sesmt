#!/bin/bash
# Gera dashboard.html — versão single-file (para publicar/compartilhar)
set -e
out=../index.html
{
  # charset e viewport: sem eles o celular renderiza a página a 980px e
  # encolhe tudo (era por isso que o painel "não era responsivo" no telefone),
  # e o acento depende do header do servidor para não virar caractere estranho.
  echo '<meta charset="utf-8">'
  echo '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
  echo '<title>Painel de Inspeções SESMT</title>'
  echo '<meta name="theme-color" content="#ffffff">'
  echo '<link rel="preconnect" href="https://fonts.googleapis.com">'
  echo '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
  echo '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=swap">'
  echo '<style>'
  sed -n '/^<style>$/,/^<\/style>$/p' index.html | sed '1d;$d'
  echo '</style>'
  echo '<div id="palco"><div id="canvas"></div></div>'
  # tutorialVideo.js é gerado pelo video-tutorial/ junto com o MP4; sem ele
  # o menu do Tutorial só oferece o passo a passo.
  for f in assets.js data.js model.js servidor.js charts.js ajustes.js app.js tutorialVideo.js tutorial.js; do
    [ -f "$f" ] || continue
    echo '<script>'
    # O carimbo do rodapé é escrito AQUI, na geração, e não à mão no data.js:
    # escrito à mão ele envelhece e deixa de servir para conferir se o
    # navegador está com a versão nova — que é a única razão de existir.
    if [ "$f" = "data.js" ]; then
      # O número curto (v20, v21…) vem de versao.txt: SUBA UM a cada publicação.
      sed -e "s/^const VERSAO = \"DEV\";/const VERSAO = \"$(date +%Y%m%d-%H%M)\";/" \
          -e "s/^const VERSAO_NUM = \"DEV\";/const VERSAO_NUM = \"$(tr -d ' \r\n' < versao.txt)\";/" "$f"
    else
      cat "$f"
    fi
    echo '</script>'
  done
} > "$out"
# index.html   -> https://teccelia2001-ux.github.io/painel-inspecoes-sesmt/
# dashboard.html -> cópia para anexar em e-mail
cp "$out" ../dashboard.html
echo "gerado: index.html e dashboard.html ($(wc -c < "$out") bytes cada)"
