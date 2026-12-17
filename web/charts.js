/* ============================================================
   VISUAIS — SVG puro, sem bibliotecas externas
   Réplica dos tipos usados no relatório original:
   lineClusteredColumnComboChart, Tachometer, waterfallChart, tableEx, card
   ============================================================ */

const NS = "http://www.w3.org/2000/svg";
const el = (t, a = {}, txt) => {
  const n = document.createElementNS(NS, t);
  for (const k in a) if (a[k] !== null && a[k] !== undefined) n.setAttribute(k, a[k]);
  if (txt !== undefined) n.textContent = txt;
  return n;
};
const fmtN  = v => v === null || v === undefined ? "—" : Math.round(v).toLocaleString("pt-BR");
const fmtP  = (v, d = 1) => v === null || v === undefined ? "—" : (v * 100).toFixed(d).replace(".", ",") + "%";
const fmtD  = (v, d = 1) => v === null || v === undefined ? "—" : v.toFixed(d).replace(".", ",");
const corta = (s, n) => s.length > n ? s.slice(0, n - 1) + "…" : s;

/* ---------- Legenda de cores ----------

   Quem desenha a cor escreve a legenda. Estava solta em app.js, chamada à
   mão depois de cada gráfico, e por isso só quatro dos onze tinham: no
   "ICIT por inspetor" as duas colunas laranja e a linha azul não diziam o
   que eram. Aqui dentro, gráfico novo já nasce com legenda.

   É REFEITA a cada render — a legenda é irmã do host no mesmo quadro, e sem
   apagar a anterior o painel acumularia uma por filtro aplicado. */
function legenda(host, itens) {
  const pai = host && host.parentElement;
  if (!pai) return;
  const velha = pai.querySelector(".legenda");
  if (velha) velha.remove();
  itens = (itens || []).filter(i => i && i.txt);
  if (!itens.length) return;
  const l = document.createElement("div");
  l.className = "legenda";
  l.innerHTML = itens.map(i =>
    `<span><i style="background:${i.cor}"></i>${i.txt}</span>`).join("");
  pai.appendChild(l);
}

/* ---------- Combo: colunas agrupadas + linha (o visual mais usado) ---------- */
function comboChart(host, dados, opt) {
  opt = Object.assign({
    series: [{ key: "qtd", label: "Realizado", cor: "var(--c1)" }],
    linha: null, rotulo: "chave", pctLinha: true, rotacionar: true,
    metaLinha: null, maxRot: 14, minColuna: 0,
    /* Largura mínima de coluna para escrever o valor da linha, e quantas casas
       decimais usar. Padrão 34px com uma casa ("57,4%"). Em gráficos de muitas
       colunas — o de inspeções por dia tem ~60 em 1482px, 24px cada — o rótulo
       simplesmente não aparecia. Baixando o mínimo e tirando a casa decimal,
       "100%" cabe em 24px. */
    larguraRotuloLinha: 34, casasLinha: 1
  }, opt);

  const H = host.clientHeight;

  /* Visual ampliado: o painel triplica de tamanho e a fonte tem que crescer
     junto, senão o gráfico grande fica com letra de gráfico pequeno — foi o
     que se viu ao ampliar o ICIT por inspetor. O fator vale para o TEXTO (no
     CSS, por .v.ampliado) e para tudo que é medido em pixel aqui: margens,
     folgas dos rótulos e a largura máxima da barra. Sem isso o rótulo do eixo
     cresce e sai cortado na margem de baixo, que continuaria com 62px. */
  const amp = host.closest && host.closest(".ampliado") ? 1.6 : 1;
  // ampliado cabe mais texto no rótulo do eixo: "PLANTÃO - P…" volta inteiro
  const maxRot = Math.round(opt.maxRot * amp);
  const largRotLinha = opt.larguraRotuloLinha * amp;

  /* O rótulo do eixo X é inclinado a -35°: quanto mais longo, mais fundo ele
     desce. Ampliado o texto cresce E cabe mais caractere, então a margem de
     baixo tem que sair do maior rótulo — com os 62px de sempre, "PLANTÃO -
     PTSCX02" passava por baixo da borda do quadro. Em tamanho normal a conta
     dá menos que 62 e nada muda. */
  const maiorRot = opt.rotacionar
    ? Math.max(0, ...dados.map(d => corta(String(d[opt.rotulo]), maxRot).length))
    : 0;
  const alturaRot = maiorRot * 9.5 * amp * 0.55 * 0.574 + 16 * amp;

  // com linha de % o rótulo do ponto sobe 11px: sem folga no topo ele sai cortado
  const m = { t: (opt.linha ? 26 : 16) * amp, r: (opt.linha ? 44 : 14) * amp,
              b: Math.max((opt.rotacionar ? 62 : 30) * amp, alturaRot), l: 40 * amp };

  /* No celular caberiam 68 dias em 500px — as barras viram fios e os rótulos
     somem. Havendo largura mínima por coluna, o gráfico cresce e rola na
     horizontal em vez de espremer (e perder) a informação. */
  const preciso = opt.minColuna ? dados.length * opt.minColuna + m.l + m.r : 0;
  const W = Math.max(host.clientWidth, preciso);
  host.style.overflowX = W > host.clientWidth ? "auto" : "";
  host.style.overflowY = "hidden";
  const iw = Math.max(10, W - m.l - m.r), ih = Math.max(10, H - m.t - m.b);
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "chart" });
  host.innerHTML = "";
  host.appendChild(svg);
  legenda(host, opt.series.map(s => ({ cor: s.cor, txt: s.label })).concat(
    opt.linha ? [{ cor: opt.linha.cor || "var(--c-linha)", txt: opt.linha.label }] : []));
  if (!dados.length) { svg.appendChild(el("text", { x: W / 2, y: H / 2, class: "vazio", "text-anchor": "middle" }, "sem dados")); return; }

  const maxV = Math.max(1, ...dados.flatMap(d => opt.series.map(s => d[s.key] || 0)));
  const esc  = v => ih - (v / maxV) * ih;
  const bw   = iw / dados.length;
  const sw   = Math.min(26 * amp, (bw * 0.68) / opt.series.length);

  const g = el("g", { transform: `translate(${m.l},${m.t})` });
  svg.appendChild(g);

  /* grade + eixo Y */
  for (let i = 0; i <= 4; i++) {
    const y = ih - (ih / 4) * i, v = (maxV / 4) * i;
    g.appendChild(el("line", { x1: 0, x2: iw, y1: y, y2: y, class: "grade" }));
    g.appendChild(el("text", { x: -8 * amp, y: y + 4 * amp, class: "eixo", "text-anchor": "end" }, fmtN(v)));
  }

  /* Mantém o texto dentro da área desenhada: sem isso os rótulos da primeira e
     da última coluna saem pela borda do SVG e aparecem cortados. */
  const dentroX = x => Math.max(-m.l + 4, Math.min(iw + m.r - 4, x));
  const dentroY = y => Math.max(-m.t + 9 * amp, y);

  /* colunas — rotulos[i] guarda onde cada quantidade foi escrita, para a
     porcentagem depois não ser escrita por cima de nenhuma delas */
  const rotulos = [];
  const anotar = (i, x, y, txt, barra) => { (rotulos[i] = rotulos[i] || []).push({ x, y, txt, barra }); };
  /* Os NÚMEROS vão numa camada própria, posta no fim, por cima da linha de %.
     Desenhados junto com as colunas, eles ficavam por baixo da linha e da
     bolinha — o "4" da Junielly e o "8" do Aisleudo sumiam (28/11/2026). */
  /* Fica no SVG logo DEPOIS do grupo do gráfico, e não dentro dele: assim
     já está na tela (dá para medir o texto) e continua por cima de tudo o que
     o grupo ganhar depois — a linha e as bolinhas. */
  const camadaRot = el("g", { class: "camada-rotulos", transform: `translate(${m.l},${m.t})` });
  svg.appendChild(camadaRot);
  dados.forEach((d, i) => {
    const x0 = i * bw + (bw - sw * opt.series.length) / 2;
    opt.series.forEach((s, j) => {
      const v = d[s.key] || 0, y = esc(v);
      const r = el("rect", { x: x0 + j * sw, y, width: sw - 2, height: Math.max(0, ih - y), fill: s.cor, rx: 2, class: "barra" });
      r.appendChild(el("title", {}, `${d[opt.rotulo]}\n${s.label}: ${fmtN(v)}`));
      g.appendChild(r);
      // a quantidade aparece sempre que a coluna for larga o bastante para ela caber
      if (v > 0 && sw >= 11) {
        const xr = dentroX(x0 + j * sw + (sw - 2) / 2), yr = dentroY(y - 4 * amp);
        const t = el("text", { x: xr, y: yr, class: "rotulo", "text-anchor": "middle" }, fmtN(v));
        camadaRot.appendChild(t);
        /* A cor do texto dentro da coluna depende da coluna: branco no
           laranja, escuro no cinza claro da meta — branco ali sumia. */
        anotar(i, xr, yr, t, { topo: y, altura: ih - y, clara: /--c2/.test(s.cor) });
      }
    });
    /* Colunas estreitas (o gráfico por dia, com o ano inteiro) não têm espaço
       para um número por barra. Em vez de ficar sem informação nenhuma, escreve
       só o valor da primeira série — a quantidade — acima do grupo. */
    if (!rotulos[i] && bw >= 15) {
      const v = d[opt.series[0].key] || 0;
      if (v > 0) {
        const xr = dentroX(i * bw + bw / 2), yr = dentroY(esc(v) - 4 * amp);
        camadaRot.appendChild(el("text", { x: xr, y: yr, class: "rotulo", "text-anchor": "middle" }, fmtN(v)));
        anotar(i, xr, yr);
      }
    }
  });

  /* meta como linha de referência */
  if (opt.metaLinha !== null && opt.metaLinha !== undefined && opt.metaLinha <= maxV) {
    const y = esc(opt.metaLinha);
    g.appendChild(el("line", { x1: 0, x2: iw, y1: y, y2: y, class: "meta" }));
  }

  /* linha secundária (%) */
  if (opt.linha) {
    const vals = dados.map(d => d[opt.linha.key]);
    const finitos = vals.filter(v => v !== null && v !== undefined);
    const maxL = opt.pctLinha ? Math.max(1, ...finitos) : Math.max(1, ...finitos);
    const escL = v => ih - (v / maxL) * ih;
    let dpath = "", prev = false;
    dados.forEach((d, i) => {
      const v = d[opt.linha.key], x = i * bw + bw / 2;
      if (v === null || v === undefined) { prev = false; return; }
      dpath += (prev ? "L" : "M") + x + " " + escL(v);
      prev = true;
    });
    const cor = opt.linha.cor || "var(--c-linha)";
    // halo branco por baixo: destaca a linha mesmo cruzando as colunas
    g.appendChild(el("path", { d: dpath, fill: "none", stroke: "var(--painel)", "stroke-width": 6 * amp,
      "stroke-linejoin": "round", "stroke-linecap": "round", opacity: .9 }));
    g.appendChild(el("path", { d: dpath, fill: "none", stroke: cor, "stroke-width": 3.2 * amp,
      "stroke-linejoin": "round", "stroke-linecap": "round" }));
    dados.forEach((d, i) => {
      const v = d[opt.linha.key];
      if (v === null || v === undefined) return;
      const x = i * bw + bw / 2, y = escL(v);
      /* A bolinha caiu na ponta de uma coluna, bem onde o número dela está?
         O número desce para DENTRO da coluna, em branco — por cima ele ficava
         colado na bolinha, e meio escondido. Coluna baixa demais para caber o
         texto fica como está: o contorno já o mantém legível. */
      (rotulos[i] || []).forEach(r => {
        if (!r.barra) return;
        /* "Encostar" = a caixa do texto fica a menos de 6px da borda da
           bolinha (raio 5). Mede o texto de verdade: "25" é o dobro de "5". */
        const meio = (r.txt.getComputedTextLength ? r.txt.getComputedTextLength() : 8 * amp) / 2;
        if (Math.abs(r.x - x) > meio + 11 * amp || Math.abs((r.y - 4 * amp) - y) > 11 * amp) return;
        if (r.barra.altura < 15 * amp) return;
        r.y = r.barra.topo + 11 * amp;
        r.txt.setAttribute("y", r.y);
        r.txt.classList.add("dentro");
        if (r.barra.clara) r.txt.classList.add("escuro");
      });
      g.appendChild(el("circle", { cx: x, cy: y, r: 5 * amp, fill: "var(--painel)" }));
      const c = el("circle", { cx: x, cy: y, r: 3.4 * amp, fill: cor });
      c.appendChild(el("title", {}, `${d[opt.rotulo]}\n${opt.linha.label}: ${opt.pctLinha ? fmtP(v) : fmtD(v)}`));
      g.appendChild(c);
      // valor exato (uma casa decimal) sempre que houver espaço para o rótulo
      if (bw >= largRotLinha) {
        const xl = dentroX(x);
        let yl = y - 11 * amp;
        /* Enquanto cair em cima de alguma quantidade da mesma coluna, sobe
           para logo acima dela. São no máximo três rótulos por coluna. */
        const perto = () => (rotulos[i] || []).filter(r =>
          Math.abs(r.x - xl) < 16 * amp && Math.abs(r.y - yl) < 11 * amp);
        for (let n = 0; n < 4; n++) {
          const c = perto();
          if (!c.length) break;
          yl = Math.min(...c.map(r => r.y)) - 11 * amp;
        }
        /* Coluna estreita ganha texto menor: com 24px por dia, o rótulo do
           tamanho normal encostaria no vizinho. */
        camadaRot.appendChild(el("text", {
          x: xl, y: dentroY(yl), "text-anchor": "middle",
          class: "rotulo-linha" + (bw < 30 * amp ? " miudo" : "")
        }, opt.pctLinha ? fmtP(v, opt.casasLinha) : fmtD(v, opt.casasLinha)));
      }
    });
    for (let i = 0; i <= 4; i++) {
      const y = ih - (ih / 4) * i, v = (maxL / 4) * i;
      g.appendChild(el("text", { x: iw + 8 * amp, y: y + 4 * amp, class: "eixo eixo2" }, opt.pctLinha ? fmtP(v, 0) : fmtD(v, 0)));
    }
  }

  /* eixo X */
  dados.forEach((d, i) => {
    const x = i * bw + bw / 2;
    const t = el("text", { x, y: ih + 14 * amp, class: "eixo", "text-anchor": opt.rotacionar ? "end" : "middle" },
      corta(String(d[opt.rotulo]), maxRot));
    if (opt.rotacionar) t.setAttribute("transform", `rotate(-35 ${x} ${ih + 14 * amp})`);
    g.appendChild(t);
  });
}

/* ---------- Tachometer (velocímetro) ---------- */
function gauge(host, valor, opt) {
  opt = Object.assign({ min: 0, max: 1, faixas: [0.5, 0.8], formato: fmtP, alvo: null }, opt);
  const W = host.clientWidth, H = host.clientHeight;
  // mesmo fator de ampliação do comboChart — ver o comentário de lá
  const amp = host.closest && host.closest(".ampliado") ? 1.6 : 1;
  const cx = W / 2, cy = H * 0.72, R = Math.min(W * 0.42, H * 0.62), r = R * 0.62;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "chart" });
  host.innerHTML = ""; host.appendChild(svg);

  const ang = v => Math.PI * (1 - Math.min(1, Math.max(0, (v - opt.min) / (opt.max - opt.min))));
  const arco = (a0, a1, cor) => {
    const p = (a, rr) => [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
    const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [x2, y2] = p(a1, r), [x3, y3] = p(a0, r);
    const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
    return el("path", {
      d: `M${x0} ${y0} A${R} ${R} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 ${large} 0 ${x3} ${y3} Z`,
      fill: cor
    });
  };
  const lim = [opt.min, ...opt.faixas, opt.max];
  const cores = ["var(--ruim)", "var(--medio)", "var(--bom)"];
  /* A legenda diz ONDE cada cor começa. Vermelho e verde num velocímetro
     todo mundo lê, mas "a partir de quanto fica verde" só o desenho sabia. */
  if (opt.faixas.length === 2) {
    const r = v => opt.formato(v, 0);
    legenda(host, [
      { cor: cores[0], txt: `Ruim < ${r(opt.faixas[0])}` },
      { cor: cores[1], txt: `Atenção ${r(opt.faixas[0])}–${r(opt.faixas[1])}` },
      { cor: cores[2], txt: `Bom ≥ ${r(opt.faixas[1])}` }
    ]);
  } else legenda(host, []);
  for (let i = 0; i < lim.length - 1; i++) svg.appendChild(arco(ang(lim[i]), ang(lim[i + 1]), cores[i] || "var(--bom)"));

  if (valor !== null && valor !== undefined) {
    const a = ang(valor);
    const px = cx + (R * 0.98) * Math.cos(a), py = cy - (R * 0.98) * Math.sin(a);
    svg.appendChild(el("line", { x1: cx, y1: cy, x2: px, y2: py, class: "ponteiro" }));
    svg.appendChild(el("circle", { cx, cy, r: 6 * amp, class: "pivo" }));
  }
  svg.appendChild(el("text", { x: cx, y: cy + 34 * amp, class: "gauge-valor", "text-anchor": "middle" }, opt.formato(valor)));
  svg.appendChild(el("text", { x: cx - R - 2, y: cy + 16 * amp, class: "eixo", "text-anchor": "middle" }, opt.formato(opt.min, 0)));
  svg.appendChild(el("text", { x: cx + R + 2, y: cy + 16 * amp, class: "eixo", "text-anchor": "middle" }, opt.formato(opt.max, 0)));
}

/* ---------- Waterfall (inconformidades por categoria) ---------- */
function waterfall(host, dados) {
  const W = host.clientWidth, H = host.clientHeight;
  // mesmo fator de ampliação do comboChart — ver o comentário de lá
  const amp = host.closest && host.closest(".ampliado") ? 1.6 : 1;
  const m = { t: 18 * amp, r: 12 * amp, b: 58 * amp, l: 38 * amp };
  const iw = W - m.l - m.r;
  /* Quantidade e % do total em cada coluna. Lado a lado quando cabe na faixa
     da coluna; senão (celular, muitas categorias) o % desce para uma segunda
     linha, e o topo ganha espaço para ela. */
  const duasLinhas = iw / (dados.length + 1) < 72 * amp;
  if (duasLinhas) m.t += 12 * amp;
  const ih = H - m.t - m.b;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "chart" });
  host.innerHTML = ""; host.appendChild(svg);
  if (!dados.length) { svg.appendChild(el("text", { x: W / 2, y: H / 2, class: "vazio", "text-anchor": "middle" }, "sem dados")); return; }

  legenda(host, [{ cor: "var(--ruim)", txt: "Por categoria" },
                 { cor: "var(--c-total)", txt: "Total" }]);
  const total = dados.reduce((a, d) => a + d.qtd, 0);
  const passos = [...dados, { chave: "Total", qtd: total, total: true }];
  const max = total;
  const bw = iw / passos.length, sw = Math.min(40 * amp, bw * 0.62);
  const g = el("g", { transform: `translate(${m.l},${m.t})` });
  svg.appendChild(g);
  for (let i = 0; i <= 4; i++) {
    const y = ih - (ih / 4) * i;
    g.appendChild(el("line", { x1: 0, x2: iw, y1: y, y2: y, class: "grade" }));
    g.appendChild(el("text", { x: -8 * amp, y: y + 4 * amp, class: "eixo", "text-anchor": "end" }, fmtN((max / 4) * i)));
  }
  let acc = 0;
  passos.forEach((d, i) => {
    const x = i * bw + (bw - sw) / 2;
    const y0 = ih - (acc / max) * ih;
    const alt = (d.qtd / max) * ih;
    const y = d.total ? ih - alt : y0 - alt;
    const rect = el("rect", { x, y, width: sw, height: Math.max(1, alt), rx: 2, fill: d.total ? "var(--c-total)" : "var(--ruim)" });
    /* A dica lista QUAIS itens formam a coluna. Nasceu de "(sem categoria)":
       uma coluna sem nome não diz o que corrigir. Vale para todas — passar o
       cursor em "Procedimentos" mostra quais procedimentos foram reprovados. */
    const detalhe = (d.itens || []).slice(0, 12)
      .map(x => `• ${corta(x.texto, 70)}${x.n > 1 ? ` (${x.n}×)` : ""}`).join("\n");
    const sobra = (d.itens || []).length - 12;
    rect.appendChild(el("title", {},
      `${d.chave}: ${d.qtd} (${fmtP(d.qtd / total)} do total)` + (detalhe ? `\n\n${detalhe}` : "")
      + (sobra > 0 ? `\n… e mais ${sobra}` : "")));
    g.appendChild(rect);
    const rotulo = (txt, sobe) => g.appendChild(el("text", { x: x + sw / 2,
      y: y - (5 + sobe) * amp, class: "rotulo", "text-anchor": "middle" }, txt));
    const pct = fmtP(d.qtd / total, d.total ? 0 : 1);
    if (duasLinhas) { rotulo(fmtN(d.qtd), 12); rotulo(pct, 0); }
    else rotulo(`${fmtN(d.qtd)} (${pct})`, 0);
    if (!d.total) acc += d.qtd;
    const t = el("text", { x: x + sw / 2, y: ih + 14 * amp, class: "eixo", "text-anchor": "end" }, corta(d.chave, Math.round(16 * amp)));
    t.setAttribute("transform", `rotate(-35 ${x + sw / 2} ${ih + 14 * amp})`);
    g.appendChild(t);
  });
}

/* ---------- Barras horizontais (TOP 5 inconformidades) ---------- */
function barrasH(host, dados, opt) {
  opt = Object.assign({ cor: "var(--ruim)", maxRot: 46, legenda: "Ocorrências" }, opt);
  const W = host.clientWidth, H = host.clientHeight;
  // mesmo fator de ampliação do comboChart — ver o comentário de lá
  const amp = host.closest && host.closest(".ampliado") ? 1.6 : 1;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "chart" });
  host.innerHTML = ""; host.appendChild(svg);
  legenda(host, [{ cor: opt.cor, txt: opt.legenda }]);
  if (!dados.length) { svg.appendChild(el("text", { x: W / 2, y: H / 2, class: "vazio", "text-anchor": "middle" }, "sem dados")); return; }
  /* A descrição vai ACIMA da barra, não dentro dela.

     Dentro, o texto era branco e começava no x=6: barra curta deixava metade
     da frase caindo no fundo branco, ilegível — e o número da ponta ainda
     colidia com ela. Acima, a frase tem a largura inteira do quadro e a barra
     vira só a medida. Pedido de 27/08/2026.

     O corte é calculado pela largura disponível, e não por um número fixo de
     caracteres: o mesmo visual aparece em quadros de tamanhos diferentes. */
  const max = Math.max(...dados.map(d => d.qtd));
  const alt = Math.min(56 * amp, (H - 8) / dados.length);
  const hBarra = Math.max(8 * amp, Math.min(13 * amp, alt - 32 * amp));
  /* Quantos caracteres cabem numa linha, pela largura real do quadro. */
  const cabe = Math.max(20, Math.floor((W - 30) / (5.4 * amp)));

  /* Quebra em ATÉ DUAS linhas, sem partir palavra ao meio. Antes era uma
     linha cortada com "…", e a frase morria justamente onde começava a
     dizer o que foi reprovado: "Os veículos utlizados na atividade estão em
     boas co…". Duas linhas cobrem quase toda pergunta do checklist. */
  const quebrar = (txt, largura, linhas) => {
    const palavras = String(txt).split(/\s+/);
    const saida = [];
    let atual = "";
    palavras.forEach(p => {
      const teste = atual ? atual + " " + p : p;
      if (teste.length <= largura) { atual = teste; return; }
      if (saida.length + 1 === linhas) { atual = corta(teste, largura); return; }
      if (atual) saida.push(atual);
      atual = p;
    });
    if (atual && saida.length < linhas) saida.push(atual);
    return saida.slice(0, linhas);
  };

  dados.forEach((d, i) => {
    const y = 6 + i * alt;
    const larg = (d.qtd / max) * (W - 34 * amp);
    const partes = quebrar(d.chave, cabe, 2);
    const dica = `${d.chave}\n${d.qtd} ocorrência(s)`;

    const t = el("text", { x: 0, y: y + 10 * amp, class: "rotulo-barra-fora" });
    partes.forEach((linha, n) => t.appendChild(
      el("tspan", { x: 0, dy: n ? 12 * amp : 0 }, linha)));
    t.appendChild(el("title", {}, dica));
    svg.appendChild(t);

    const yBarra = y + (10 + (partes.length - 1) * 12 + 7) * amp;
    const r = el("rect", { x: 0, y: yBarra, width: Math.max(2, larg), height: hBarra, rx: 2, fill: opt.cor });
    r.appendChild(el("title", {}, dica));
    svg.appendChild(r);
    svg.appendChild(el("text", { x: Math.max(2, larg) + 6 * amp, y: yBarra + hBarra - 1, class: "rotulo" }, d.qtd));
  });
}

/* ---------- Tabela (tableEx) ---------- */
function tabela(host, colunas, linhas) {
  const t = document.createElement("table");
  t.className = "tbl";
  const thead = document.createElement("thead"), tr = document.createElement("tr");
  colunas.forEach(c => {
    const th = document.createElement("th");
    th.textContent = c.titulo;
    if (c.num) th.classList.add("num");
    /* Cabeçalho abreviado que se explica ao passar o cursor. "C/ N.C" e
       "Insp." economizam largura, mas quem lê pela primeira vez não adivinha
       — e a abreviação sozinha já causou a confusão entre VISITAS com
       problema e ITENS reprovados. Pedido de 27/08/2026. */
    if (c.dica) { th.title = c.dica; th.classList.add("sigla"); }
    tr.appendChild(th);
  });
  thead.appendChild(tr); t.appendChild(thead);
  const tb = document.createElement("tbody");
  linhas.forEach(l => {
    const r = document.createElement("tr");
    colunas.forEach(c => {
      const td = document.createElement("td");
      const v = c.valor(l);
      if (v instanceof Node) td.appendChild(v); else td.textContent = v;
      if (c.num) td.classList.add("num");
      if (c.classe) td.className += " " + (c.classe(l) || "");
      r.appendChild(td);
    });
    tb.appendChild(r);
  });
  t.appendChild(tb);
  host.innerHTML = ""; host.appendChild(t);
}
