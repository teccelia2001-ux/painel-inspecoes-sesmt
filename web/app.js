/* ============================================================
   APP — 7 páginas replicando a estrutura do relatório original
   Coordenadas extraídas do JSON de layout do Power BI (canvas 1510x720)
   ============================================================ */

const canvas = document.getElementById("canvas");
const PAGINAS = [
  { id: "painel",  nome: "PAINEL",            icone: "🏠", desc: "Menu principal" },
  { id: "taxa",    nome: "Taxa de Contato",   icone: "📊", desc: "Realizado x meta por inspetor" },
  { id: "ranking", nome: "Ranking",           icone: "🏅", desc: "Desempenho individual dos inspetores" },
  { id: "avanco",  nome: "Avanço Mensal",     icone: "📈", desc: "Evolução mês a mês da taxa e do ICIT" },
  { id: "icit",    nome: "ICIT",              icone: "🛡️", desc: "Conformidade e inconformidades" },
  { id: "dia",     nome: "Inspeções por dia", icone: "📅", desc: "Volume diário de inspeções" },
  { id: "jornada", nome: "Jornada Segura",    icone: "🏆", desc: "Ranking de pontuação das equipes" },
  { id: "insp",    nome: "Inspeções",         icone: "📋", desc: "Cada inspeção feita, e os rascunhos do app" },
  { id: "ajustes", nome: "Ajustes",           icone: "⚙️", desc: "Cadastro de equipes, usuários e perguntas" }
];
let paginaAtual = "painel";

/* Significado das siglas — aparece ao passar o cursor */
const SIGLAS = {
  ICIT: "Índice de Conformidade de Inspeção em Turmas",
  "N.C": "Não Conformidade",
  SESMT: "Serviço Especializado em Segurança e Medicina do Trabalho"
};

/* O que cada número quer dizer, em uma frase. Vira dica nos cartões de todas
   as páginas e texto visível no resumo geral.
   A dúvida que mais aparece é entre "inspeções com N.C" (conta VISITAS) e
   "N.C apontadas" (conta ITENS reprovados) — as duas frases deixam isso claro. */
const EXPLICACAO = {
  "Inspeções": "Visitas de inspeção realizadas no período filtrado.",
  "Inspeções realizadas": "Visitas de inspeção realizadas no período filtrado.",
  "Realizado": "Visitas de inspeção realizadas no período filtrado.",
  "Meta inspeção": "Total de inspeções previstas, somando a meta de cada inspetor.",
  "Meta de inspeções": "Total de inspeções previstas, somando a meta de cada inspetor.",
  "Meta até hoje": "Quanto da meta já deveria estar cumprido, rateado pelos dias úteis decorridos.",
  "% atingido": "Realizado dividido pela meta até hoje. O original limita em 100%.",
  "Insp. c/ N.C": "Quantas VISITAS acharam pelo menos um problema — a visita conta uma vez só, "
    + "tendo ela 1 ou 10 apontamentos.",
  "Inspeções com N.C": "Quantas VISITAS acharam pelo menos um problema — a visita conta uma vez só, "
    + "tendo ela 1 ou 10 apontamentos.",
  "N.C apontadas": "Quantos ITENS do checklist foram reprovados no total. Uma mesma visita "
    + "pode gerar vários apontamentos.",
  "ICIT": "Inspeções sem nenhum problema dividido pelo total de inspeções. Quanto maior, melhor.",
  "ICIT (conformidade)": "Inspeções sem nenhum problema dividido pelo total de inspeções. "
    + "Quanto maior, melhor.",
  "% com N.C": "Fatia das inspeções do dia que tiveram pelo menos um problema.",
  "Gravíssimos": "Apontamentos classificados como gravíssimos.",
  "Equipes avaliadas": "Equipes com pontuação inicial cadastrada no período."
};

/* Frase curta para acompanhar o rótulo no resumo geral */
const RESUMO_DICA = {
  "Inspeções realizadas": "visitas feitas",
  "Meta de inspeções": "visitas previstas no período",
  "Meta até hoje": "previsto pelos dias úteis",
  "ICIT (conformidade)": "visitas sem nenhum problema",
  "Inspeções com N.C": "visitas com problema",
  "N.C apontadas": "itens reprovados no total"
};

/* O que o resumo do PAINEL mostra. A visão fica guardada entre as trocas de
   página, mas não na URL: é escolha de leitura, não um link a compartilhar. */
const VISOES_RESUMO = [
  { k: "geral",  rot: "Geral",     desc: "Os números do ano inteiro, somados." },
  { k: "mes",    rot: "Mês a mês", campo: null,     desc: "Um bloco por mês, com o quanto da meta foi atingido." },
  { k: "polo",   rot: "Por polo",  campo: "polo",   desc: "Cada polo no período todo, com a meta de quem é do polo." },
  { k: "equipe", rot: "Por equipe", campo: "equipe", desc: "Cada equipe de campo pelo ICIT — equipe não tem meta de inspeção." }
];
let visaoResumo = "geral";
/* Item aberto em relatório completo: {visao, chave, mesAno} ou null */
let detalheResumo = null;
/* Texto digitado na busca da lista do resumo. Some ao trocar de visão: é
   um recorte de leitura, não um filtro do painel. */
let buscaResumo = "";
/* Mês escolhido nas visões por polo e por equipe ("" = período todo). Não vale
   para "Mês a mês", que já é a lista dos meses. */
let mesResumo = "";

/* Compara ignorando acento e maiúscula: "plantao" acha "PLANTÃO". */
const semAcento = s => String(s || "").normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/* ---------- helpers de construção ---------- */
function marcaHTML() {
  return `<img class="logo" src="${LOGO_TECCEL}" alt="Teccel Energia">
    <div class="divisor"></div>
    <div><div class="nome">PAINEL DE INSPEÇÕES</div>
    <div class="sub">SESMT · Obras RD · Regional Oeste</div></div>`;
}

/* Marca as siglas conhecidas com a descrição no title (dica ao passar o cursor) */
function marcarSiglas(raiz) {
  raiz.querySelectorAll(".rot, .titulo, th, .tit").forEach(elm => {
    if (elm.dataset.sigla) return;
    const alvo = Object.keys(SIGLAS).find(s =>
      new RegExp(`(^|[^A-Za-zÀ-ú])${s.replace(".", "\\.")}([^A-Za-zÀ-ú]|$)`, "i").test(elm.textContent));
    if (!alvo) return;
    elm.dataset.sigla = alvo;
    /* Dentro de um cartão que já explica o número, a dica do rótulo repetiria
       metade da frase: junta as duas em vez de sobrescrever uma com a outra. */
    const dono = elm.closest(".card.comdica");
    elm.title = dono ? `${dono.title}\n${alvo} = ${SIGLAS[alvo]}`
                     : `${alvo} — ${SIGLAS[alvo]}`;
    elm.classList.add("sigla");
  });
}
function box(pai, x, y, w, h, cls) {
  const d = document.createElement("div");
  d.className = "v " + (cls || "");
  d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  pai.appendChild(d);
  return d;
}

/* ---------- ampliar um visual ----------
   Nada de imagem esticada: o painel passa a ocupar a página inteira e
   render() redesenha. Os gráficos leem clientWidth/clientHeight, então
   eles se refazem no tamanho novo — os rótulos que estavam apertados
   voltam a caber, e as barras finas ficam legíveis.

   Um por vez: abrir o segundo fecha o primeiro. */
let vAmpliado = null;
function fecharAmpliado() {
  if (!vAmpliado) return;
  const b = vAmpliado.querySelector(".v-ampliar");
  if (b) { b.textContent = "⤢"; b.title = "Ampliar"; b.setAttribute("aria-label", "Ampliar"); }
  vAmpliado.querySelectorAll(".v-baixar").forEach(x => x.remove());
  vAmpliado.classList.remove("ampliado");
  vAmpliado = null;
  document.querySelectorAll(".v-fundo").forEach(f => f.remove());
  document.removeEventListener("keydown", aoTeclarAmpliado);
  render();
}
function aoTeclarAmpliado(e) { if (e.key === "Escape") fecharAmpliado(); }
function alternarAmpliado(painel) {
  const abrir = vAmpliado !== painel;
  fecharAmpliado();
  if (!abrir) return;
  vAmpliado = painel;
  painel.classList.add("ampliado");
  const b = painel.querySelector(".v-ampliar");
  if (b) { b.textContent = "✕"; b.title = "Reduzir (Esc)"; b.setAttribute("aria-label", "Reduzir"); }
  /* Baixar só este gráfico. Os mesmos PNG e PDF da barra de baixo, que ao
     ver um visual ampliado passam a exportar o visual em vez da página —
     aqui eles ficam à mão, onde a pessoa já está olhando. */
  const barra = document.createElement("div");
  barra.className = "v-baixar";
  barra.innerHTML = `<button type="button" title="Baixar este gráfico como imagem">⤓ PNG</button>
    <button type="button" title="Baixar este gráfico em PDF">⤓ PDF</button>`;
  const [bPng, bPdf] = barra.querySelectorAll("button");
  bPng.onclick = e => { e.stopPropagation(); baixarPNG(e.currentTarget); };
  bPdf.onclick = e => { e.stopPropagation(); baixarPDFPagina(e.currentTarget); };
  painel.appendChild(barra);

  const fundo = document.createElement("div");
  fundo.className = "v-fundo";
  fundo.onclick = fecharAmpliado;
  painel.parentElement.insertBefore(fundo, painel);
  document.addEventListener("keydown", aoTeclarAmpliado);
  render();
}

/* Botão de ampliar de um quadro. Todo visual ganha o seu: os gráficos desta
   tela são pequenos por necessidade — cabem até 20 numa página — e alguns
   rótulos só ficam legíveis grandes. Aparece no hover, para não poluir. */
function botaoAmpliar(painel) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "v-ampliar";
  b.textContent = "⤢"; b.title = "Ampliar";
  b.setAttribute("aria-label", "Ampliar");
  b.onclick = e => { e.stopPropagation(); alternarAmpliado(painel); };
  painel.appendChild(b);
  return b;
}

function visual(pai, x, y, w, h, titulo) {
  const d = box(pai, x, y, w, h, "painel");
  if (titulo) {
    const t = Object.assign(document.createElement("div"), { className: "titulo", textContent: titulo });
    t.dataset.base = titulo;      // o título sem o período; ver render()
    d.appendChild(t);
  }
  const c = document.createElement("div");
  c.className = "corpo" + (titulo ? "" : " semtitulo");
  d.appendChild(c);
  botaoAmpliar(d);
  return c;
}
/* Quadro estreito com legenda: com o período no título (28/10/2026),
   "OPERAÇÃO — TOTAL · OUTUBRO/2026" passava por baixo da legenda, que mora no
   canto de cima. Nesses a legenda desce para o rodapé do quadro — e o gráfico
   encolhe para dar lugar a ela, porque mede o próprio tamanho ao desenhar. */
function legendaEmbaixo(...corpos) {
  corpos.forEach(c => c.parentElement.classList.add("legenda-embaixo"));
}
function cartao(pai, x, y, w, h, rotulo, classe) {
  const d = box(pai, x, y, w, h, "card " + (classe || ""));
  d.innerHTML = `<div class="valor">—</div><div class="rot">${rotulo}</div>`;
  if (EXPLICACAO[rotulo]) { d.title = EXPLICACAO[rotulo]; d.classList.add("comdica"); }
  return d.querySelector(".valor");
}

/* ---------- cabeçalho comum (marca + cards + slicers) ---------- */
function cabecalho(pg, cards) {
  const topo = document.createElement("div");
  topo.className = "faixa-topo";
  pg.appendChild(topo);
  const marca = document.createElement("div");
  marca.className = "marca";
  marca.innerHTML = marcaHTML();
  pg.appendChild(marca);

  const b = document.createElement("button");
  b.className = "voltar"; b.textContent = "←"; b.title = "Voltar ao painel";
  b.onclick = () => irPara("painel");
  pg.appendChild(b);

  const refs = {};
  const larg = 150, gap = 8;
  const x0 = 1494 - cards.length * (larg + gap);
  cards.forEach((c, i) => {
    refs[c.k] = cartao(pg, x0 + i * (larg + gap), 8, larg, 62, c.rot, c.cls);
  });

  // No modo fluido a faixa de filtros fica recolhida atrás deste botão,
  // para não empurrar os gráficos para fora da primeira tela do celular.
  const alt = document.createElement("button");
  alt.className = "btn-filtros";
  alt.innerHTML = `<span>Filtros</span><span class="cont"></span>`;
  alt.onclick = e => { e.stopPropagation(); pg.classList.toggle("filtros-abertos"); };
  pg.appendChild(alt);

  const faixa = document.createElement("div");
  faixa.className = "faixa-slicers";
  pg.appendChild(faixa);
  /* "Supervisor" saiu da faixa em 27/08/2026, a pedido: o supervisor vem da
     equipe, então filtrar por ele é o mesmo que filtrar pelas equipes dele —
     e eram 8 filtros disputando a mesma linha. O CAMPO continua no modelo
     (a coluna Supervisor da Jornada Segura o usa); apenas não há mais como
     acioná-lo pela tela, e por isso ele nunca fica ativo. */
  /* "Semana" entrou em 20/10/2026, junto com o pódio por período: a
     premiação é semanal, e sem ela só dava para recortar o mês inteiro. */
  [["ano", "Ano"], ["mes", "Mês"], ["semana", "Semana"], ["tipo", "Departamento"],
   ["polo", "Polo"], ["inspetor", "Inspetor"], ["funcao", "Função"], ["equipe", "Equipe"]]
    .forEach(([campo, rot]) => faixa.appendChild(montarSlicer(campo, rot)));

  const lim = document.createElement("button");
  lim.className = "limpar"; lim.textContent = "✕ Limpar filtros";
  lim.onclick = () => { CAMPOS.forEach(c => filtros[c].clear()); render(); };
  faixa.appendChild(lim);
  return refs;
}

function montarSlicer(campo, rotulo) {
  const d = document.createElement("div");
  d.className = "slicer";
  d.dataset.campo = campo;
  d.innerHTML = `<button><span class="lb">${rotulo}</span><span class="vl">Tudo</span></button><div class="lista"></div>`;
  d.querySelector("button").onclick = e => {
    e.stopPropagation();
    const aberto = d.classList.contains("aberto");
    document.querySelectorAll(".slicer.aberto").forEach(s => s.classList.remove("aberto"));
    if (!aberto) { preencherLista(d, campo); d.classList.add("aberto"); }
  };
  return d;
}
function preencherLista(d, campo) {
  const lista = d.querySelector(".lista");
  lista.innerHTML = "";
  opcoes(campo).forEach(v => {
    const lab = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = filtros[campo].has(v);
    cb.onchange = () => {
      cb.checked ? filtros[campo].add(v) : filtros[campo].delete(v);
      render();
      preencherLista(d, campo);
      d.classList.add("aberto");
    };
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode(
      campo === "mes" ? MESES_NOME[+v] : campo === "semana" ? rotuloSemana(v) : v));
    lista.appendChild(lab);
  });
}
document.addEventListener("click", () => document.querySelectorAll(".slicer.aberto").forEach(s => s.classList.remove("aberto")));

/* De quando são os dados que estão na tela.

   ATUALIZACAO é a data em que o histórico foi extraído do Power BI, em
   26/08/2026 — e ficou congelada ali. Desde que o painel passou a ler do
   banco, dizer "Atualizado em 26/08" ao lado de uma inspeção enviada hoje é
   falso, e é justamente esse rodapé que alguém usa para decidir se confia
   no número. Quando há sincronização, vale a hora dela. */
function dataDosDados() {
  const r = Sincronia.resumo();
  if (r && r.em) return {
    texto: r.em.toLocaleString("pt-BR"),
    dica: `Última sincronização com o banco — ${r.inspecoes} inspeções.`
  };
  return {
    texto: ATUALIZACAO,
    dica: "Histórico embutido no painel. Entre com sua conta e use ⟳ Sincronizar "
      + "em Ajustes para trazer o que o app enviou."
  };
}

/* ---------- abas ---------- */
function abas() {
  const d = document.createElement("div");
  d.className = "abas";
  PAGINAS.forEach(p => {
    const b = document.createElement("button");
    b.textContent = p.nome;
    b.dataset.pg = p.id;
    b.onclick = () => irPara(p.id);
    d.appendChild(b);
  });
  /* Exportar fica na barra de baixo, e não em cada página, porque vale para a
     página aberta seja ela qual for. A barra não entra na imagem: a captura
     leva só o .pagina.ativa, e ela é irmã, não filha. */
  const exp = document.createElement("span");
  exp.className = "att exportar";
  exp.innerHTML = `<button class="exp-png" title="Salvar esta página como imagem">⭳ PNG</button>
    <button class="exp-pdf" title="Salvar esta página como PDF">⭳ PDF</button>`;
  exp.querySelector(".exp-png").onclick = e => baixarPNG(e.target);
  exp.querySelector(".exp-pdf").onclick = e => baixarPDFPagina(e.target);
  d.appendChild(exp);

  /* Botão de atualizar — e a versão, que diz se ele já fez efeito.

     O painel não tem service worker: quem manda é o cache do navegador, e o
     GitHub Pages responde com max-age=600. No celular isso significa abrir a
     versão de dez minutos atrás — ou a de ontem, se a página ficou aberta
     numa aba. Recarregar "normal" muitas vezes não resolve, porque a URL é a
     mesma; por isso aqui a página é pedida com um endereço novo (?v=agora),
     que o cache não tem como responder de memória.

     No celular o texto da versao fica escondido por falta de espaço, mas o
     botão continua à mão: era justamente lá que dava para ficar preso numa
     versão velha sem nenhum jeito óbvio de sair dela. */
  const att = document.createElement("button");
  att.className = "att-bt";
  att.innerHTML = `<span class="ic">⟳</span><span class="tx">Atualizar</span>`;
  att.title = "Buscar a versão mais nova do painel no servidor";
  att.onclick = () => {
    att.disabled = true;
    att.querySelector(".tx").textContent = "Buscando…";
    location.replace(location.pathname + "?v=" + Date.now() + location.hash);
  };
  d.appendChild(att);

  const s = document.createElement("span");
  s.className = "att";
  // A versão ajuda a saber se o navegador está mostrando o build atual
  s.textContent = `Atualizado em ${dataDosDados().texto} · v${VERSAO_NUM}`;
  s.title = "Versão do painel — use para conferir se a página está atualizada";
  d.appendChild(s);
  return d;
}

/* ============================================================
   MONTAGEM DAS PÁGINAS
   ============================================================ */
const R = {};   // referências para atualização

/* --- 1. PAINEL (menu, 7 visuais no original) --- */
function pgPainel() {
  const pg = document.createElement("div");
  pg.className = "pagina"; pg.id = "pg-painel";
  const topo = document.createElement("div"); topo.className = "faixa-topo"; pg.appendChild(topo);
  const marca = document.createElement("div"); marca.className = "marca";
  marca.innerHTML = marcaHTML();
  pg.appendChild(marca);

  R.painelAtt = cartao(pg, 1180, 8, 300, 62, "Última atualização");

  /* O passo se ajusta à quantidade de páginas: com 8 itens o espaçamento
     antigo (82px) passava do rodapé do canvas. */
  const itens = PAGINAS.slice(1);
  const topo0 = 122, fundo = 684;
  const passo = Math.min(82, (fundo - topo0) / itens.length);
  const altura = Math.min(66, passo - 10);
  itens.forEach((p, i) => {
    const d = box(pg, 60, topo0 + i * passo, 560, altura);
    const b = document.createElement("button");
    b.className = "menu-btn";
    b.innerHTML = `<span class="ic">${p.icone}</span><span>${p.nome}<span class="desc">${p.desc}</span></span>`;
    b.onclick = () => irPara(p.id);
    d.appendChild(b);
  });

  const res = box(pg, 680, 122, 770, 552, "painel");
  /* No PAINEL o que se leva para a reunião é ESTE quadro, não a página inteira
     — o resto é menu de navegação. A marca diz ao exportador o que capturar. */
  res.classList.add("alvo-export");
  /* O resumo é o maior quadro da tela, mas continua sendo um quadro: ampliar
     vale para ele como para qualquer gráfico — com 20 polos ou 40 equipes na
     lista, é onde mais rende. Mesmo botão, mesmo comportamento. */
  res.innerHTML = `<div class="titulo">Resumo geral (sem filtros)</div>`;
  R.painelTitulo = res.querySelector(".titulo");
  const c = document.createElement("div"); c.className = "corpo"; res.appendChild(c);
  botaoAmpliar(res);   /* depois do innerHTML acima, senão ele apaga o botão */

  /* Seletor do que aparece no resumo — mesmas pílulas do resto do painel */
  const sel = document.createElement("div");
  sel.className = "pilulas rp-sel";
  VISOES_RESUMO.forEach(v => {
    const b = document.createElement("button");
    b.textContent = v.rot; b.dataset.visao = v.k; b.title = v.desc;
    b.onclick = () => { visaoResumo = v.k; detalheResumo = null; buscaResumo = ""; resumoPainel(); };
    sel.appendChild(b);
  });
  c.appendChild(sel);
  R.painelSel = sel;

  const conteudo = document.createElement("div");
  conteudo.className = "rp-conteudo";
  c.appendChild(conteudo);
  R.painelResumo = conteudo;
  return pg;
}

/* --- 2. Taxa de Contato (18 visuais) --- */
function pgTaxa() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-taxa";
  R.taxaCards = cabecalho(pg, [
    { k: "meta", rot: "Meta inspeção" }, { k: "metaDia", rot: "Meta até hoje" },
    { k: "qtd", rot: "Realizado", cls: "destaque" }, { k: "pct", rot: "% atingido" }
  ]);
  R.taxaSesmt  = visual(pg, 14, 171, 1095, 256, "SESMT — realizado x meta por inspetor");
  R.taxaOper   = visual(pg, 14, 450, 1095, 225, "OPERAÇÃO — realizado x meta por inspetor");
  /* A coluna da direita leva três quadros em vez de dois desde 27/10/2026.
     Os dois totais encolheram: eles mostram uma barra só e aguentam menos
     altura, enquanto a lista de quem ficou sem visita precisa de linhas. */
  R.taxaResumo  = visual(pg, 1126, 171, 370, 140, "SESMT — total");
  R.taxaOperR   = visual(pg, 1126, 321, 370, 125, "OPERAÇÃO — total");
  R.taxaSemInsp = visual(pg, 1126, 456, 370, 219, "Equipes sem inspeção");
  legendaEmbaixo(R.taxaResumo, R.taxaOperR);
  return pg;
}

/* --- 3. Ranking (15 visuais) --- */
function pgRanking() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-ranking";
  R.rkCards = cabecalho(pg, [
    { k: "meta", rot: "Meta inspeção" }, { k: "metaDia", rot: "Meta até hoje" },
    { k: "qtd", rot: "Realizado", cls: "destaque" }, { k: "pct", rot: "% atingido" }
  ]);
  const c = visual(pg, 14, 166, 1482, 510, "Ranking de inspetores");
  c.classList.add("rolagem");
  R.rkTabela = c;
  return pg;
}

/* --- 4. Avanço Mensal (17 visuais) --- */
function pgAvanco() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-avanco";
  R.avCards = cabecalho(pg, [
    { k: "meta", rot: "Meta inspeção" }, { k: "metaDia", rot: "Meta até hoje" },
    { k: "qtd", rot: "Realizado", cls: "destaque" }, { k: "icit", rot: "ICIT", cls: "ok" }
  ]);
  R.avTaxa  = visual(pg, 14, 171, 1003, 257, "Taxa de contato mês a mês");
  R.avIcit  = visual(pg, 14, 448, 1003, 227, "ICIT mês a mês");
  R.avG1    = visual(pg, 1029, 171, 464, 257, "Taxa de contato total");
  R.avG2    = visual(pg, 1029, 448, 464, 227, "ICIT total");
  legendaEmbaixo(R.avG1);
  return pg;
}

/* --- 5. ICIT (27 visuais) --- */
function pgIcit() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-icit";
  R.icCards = cabecalho(pg, [
    { k: "qtd", rot: "Inspeções", cls: "destaque" }, { k: "insNC", rot: "Insp. c/ N.C", cls: "alerta" },
    { k: "icit", rot: "ICIT", cls: "ok" }, { k: "gravissimo", rot: "Gravíssimos", cls: "alerta" }
  ]);
  /* O velocímetro do ICIT saiu em 27/08/2026, a pedido: o mesmo número já
     está no cartão do cabeçalho, em letra grande, e o ponteiro ocupava 349px
     para dizer a mesma coisa. O espaço foi para os três que restaram. */
  R.icInsp   = visual(pg, 17, 164, 486, 269, "ICIT por inspetor");
  R.icCat    = visual(pg, 513, 164, 400, 269, "Inconformidades por categoria");
  legendaEmbaixo(R.icCat);
  R.icTop    = visual(pg, 923, 164, 573, 269, "Top 5 inconformidades");
  R.icEquipe = visual(pg, 17, 444, 894, 231, "ICIT por equipe");
  /* "ICIT por supervisor" saiu em 27/08/2026, a pedido: repetia o mesmo recorte
     do ICIT por equipe, já que o supervisor vem da equipe. O espaço foi para o
     tipo de serviço, que estava espremido em 290px. */
  R.icTipo   = visual(pg, 923, 444, 573, 231, "ICIT por tipo de serviço");
  return pg;
}

/* --- 6. Inspeções por dia (15 visuais) --- */
function pgDia() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-dia";
  R.diCards = cabecalho(pg, [
    { k: "meta", rot: "Meta inspeção" }, { k: "metaDia", rot: "Meta até hoje" },
    { k: "qtd", rot: "Realizado", cls: "destaque" }, { k: "pctNC", rot: "% com N.C", cls: "alerta" }
  ]);
  R.diChart = visual(pg, 14, 165, 1482, 510, "Quantidade de inspeções por dia");
  return pg;
}

/* --- 7. Jornada Segura (20 visuais) --- */
function pgJornada() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-jornada";
  R.joCards = cabecalho(pg, [
    { k: "qtd", rot: "Inspeções", cls: "destaque" }, { k: "insNC", rot: "Insp. c/ N.C", cls: "alerta" },
    { k: "icit", rot: "ICIT", cls: "ok" }, { k: "equipes", rot: "Equipes avaliadas" }
  ]);
  const c = visual(pg, 23, 163, 910, 512, "Jornada Segura — pontuação por equipe");
  c.classList.add("rolagem");
  R.joTabela = c;
  R.joPodio  = visual(pg, 951, 163, 537, 316, "Pódio — melhores equipes");
  R.joPiores = visual(pg, 951, 487, 537, 188, "Pódio — piores equipes");
  /* O que se leva para a reunião desta página são os PÓDIOS, com o cabeçalho
     dos números — a tabela de 17 linhas é consulta, não apresentação. Marcar
     assim faz o PNG e o PDF pegarem só isso. Pedido de 27/08/2026. */
  pg.classList.add("export-marcado");
  [pg.querySelector(".faixa-topo"), pg.querySelector(".marca")]
    .forEach(e => e && e.classList.add("export-junto"));
  pg.querySelectorAll(".card").forEach(e => e.classList.add("export-junto"));
  R.joPodio.closest(".v").classList.add("export-junto");
  R.joPiores.closest(".v").classList.add("export-junto");
  return pg;
}

/* --- 8. Ajustes (cadastros) --- */
/* Duas páginas com a mesma tela por baixo: uma lista o que o campo produziu,
   a outra o cadastro. São remontadas quando abrem — ver Ajustes.montar. */
function pgAjustes() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-ajustes";
  return Ajustes.montar(pg, Ajustes.VISOES.ajustes);
}
function pgInspecoes() {
  const pg = document.createElement("div"); pg.className = "pagina"; pg.id = "pg-insp";
  return Ajustes.montar(pg, Ajustes.VISOES.inspecoes);
}

/* ---------- montagem ---------- */
[pgPainel(), pgTaxa(), pgRanking(), pgAvanco(), pgIcit(), pgDia(), pgJornada(), pgInspecoes(), pgAjustes()]
  .forEach(p => canvas.appendChild(p));
canvas.appendChild(abas());

function irPara(id) {
  if (!PAGINAS.some(p => p.id === id)) id = "painel";
  paginaAtual = id;
  /* A tela de tabelas é uma só, usada por duas páginas: remonta na que abriu,
     com as seções dela. */
  if (id === "ajustes" || id === "insp") {
    const alvo = canvas.querySelector(id === "insp" ? "#pg-insp" : "#pg-ajustes");
    if (alvo) Ajustes.montar(alvo, id === "insp" ? Ajustes.VISOES.inspecoes : Ajustes.VISOES.ajustes);
  }
  canvas.querySelectorAll(".pagina").forEach(p => p.classList.toggle("ativa", p.id === "pg-" + id));
  canvas.querySelectorAll(".abas button").forEach(b => b.classList.toggle("on", b.dataset.pg === id));
  marcarSiglas(canvas);
  if (location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id);
  window.scrollTo(0, 0);
  render();
}
// permite compartilhar link direto de uma página: ...dashboard.html#icit
window.addEventListener("hashchange", () => irPara(location.hash.slice(1)));

/* ============================================================
   RENDER
   ============================================================ */
function marcarSlicers() {
  document.querySelectorAll(".slicer").forEach(s => {
    const c = s.dataset.campo, sel = [...filtros[c]];
    s.classList.toggle("on", sel.length > 0);
    s.querySelector(".vl").textContent = !sel.length ? "Tudo"
      : sel.length === 1 ? (c === "mes" ? MESES_NOME[+sel[0]]
                            : c === "semana" ? rotuloSemana(sel[0]) : sel[0])
      : sel.length + " selecionados";
  });
  const n = CAMPOS.filter(c => filtros[c].size > 0).length;
  document.querySelectorAll(".btn-filtros").forEach(b => {
    b.classList.toggle("on", n > 0);
    b.querySelector(".cont").textContent = n ? `${n} ativo${n > 1 ? "s" : ""}` : "todos os dados";
  });
}
function setCards(refs, vals) {
  for (const k in vals) if (refs[k]) refs[k].textContent = vals[k];
}

function render() {
  marcarSlicers();
  marcarSiglas(canvas);
  /* O rodapé é montado uma vez por página, mas a data dos dados muda ao
     sincronizar — e ele existe em TODAS as páginas, não só no PAINEL. */
  const quandoRodape = dataDosDados();
  document.querySelectorAll(".abas .att:not(.exportar)").forEach(s => {
    /* "v20" em vez de "v20261130-0957" (10/12/2026): número curto é o que se
       fala ao telefone para conferir se o painel atualizou. O carimbo exato
       fica na dica. */
    s.textContent = `Atualizado em ${quandoRodape.texto} · v${VERSAO_NUM}`;
    s.title = `${quandoRodape.dica}\nv${VERSAO_NUM} é a versão do painel publicada (build ${VERSAO}).`;
  });
  const f = fatoFiltrado(), ms = mesesAtivos(), k = kpis(f, ms);

  /* O período filtrado no título de CADA quadro (28/10/2026) — "Ranking de
     inspetores — outubro". O gráfico de outubro e o do ano inteiro têm a
     mesma cara, e o print levado para a reunião precisa dizer de qual se
     trata; o título vai junto no PNG e no PDF. Quadro cujo título já tem
     travessão ganha um ponto, para não sair "SESMT — total — outubro".
     O resumo do PAINEL fica de fora: ele é "sem filtros" por definição. */
  const periodo = periodoFiltrado();
  canvas.querySelectorAll(".pagina.ativa .v > .titulo[data-base]").forEach(t => {
    const b = t.dataset.base;
    t.textContent = b + (b.includes("—") ? " · " : " — ") + periodo;
  });
  const base = {
    meta: fmtN(k.Meta_Insp), metaDia: fmtD(k.Meta_insp_dia, 0), qtd: fmtN(k.Qtd_Insp),
    pct: fmtP(k.pctInspecao, 0), icit: fmtP(k.ICIT, 0), insNC: fmtN(k.Qtd_Inspecao_NC)
  };

  if (paginaAtual === "painel") {
    const quando = dataDosDados();
    R.painelAtt.textContent = quando.texto;
    R.painelAtt.style.fontSize = "17px";
    R.painelAtt.closest(".card").title = quando.dica;
    resumoPainel();
  }

  if (paginaAtual === "taxa") {
    setCards(R.taxaCards, base);
    // O original quebra a página em dois blocos por FUNÇÃO: SESMT e OPERAÇÃO
    const porInsp = porInspetor(f, ms);
    const serie = [{ key: "meta", label: "Meta", cor: "var(--c2)" },
                   { key: "qtd", label: "Realizado", cor: "var(--c1)" }];
    const bloco = (host, hostTotal, funcoes) => {
      // função é o índice 2 de [nome, polo, função, meta]
      const d = porInsp.filter(g => funcoes.includes((IDX_INSPETOR[g.chave] || [])[2]))
                       .sort((a, b) => b.qtd - a.qtd);
      comboChart(host, d, { series: serie, linha: { key: "pctTotal", label: "% da meta" } });
      const meta = d.reduce((a, x) => a + x.meta, 0), qtd = d.reduce((a, x) => a + x.qtd, 0);
      comboChart(hostTotal, [{ chave: "Total", meta, qtd, pct: pct(qtd, meta) }],
        { series: serie, linha: { key: "pct", label: "% da meta" }, rotacionar: false });
    };
    bloco(R.taxaSesmt, R.taxaResumo, ["Técnico Segurança", "Engenheiro Segurança"]);
    bloco(R.taxaOper, R.taxaOperR, ["Supervisor", "Coordenador Operacional", "Gerente Operacional"]);
    R.taxaSemInsp.innerHTML = semInspecaoHTML(f);
  }

  if (paginaAtual === "ranking") {
    setCards(R.rkCards, base);
    // sem a linha "(vazio)": inspeções sem inspetor cadastrado não entram no ranking

    /* Ordem: quem fez MAIS INSPEÇÕES vem primeiro (09/09/2026).

       Antes era pela "% atingida", que é limitada a 100%: quem fazia 3 com meta
       de 1,3 empatava com quem fazia 10 com meta de 3,8, e o desempate acabava
       sendo a ordem do cadastro. Agora o volume decide.

       A % continua como 2º critério, para que entre dois com o mesmo número de
       inspeções fique à frente quem tinha a meta mais exigente; o nome fecha o
       desempate para a lista não mudar de ordem sozinha a cada carregamento. */
    const linhas = porInspetor(f, ms).sort((a, b) =>
      (b.qtd - a.qtd) || ((b.pct ?? -1) - (a.pct ?? -1)) || String(a.chave).localeCompare(String(b.chave), "pt-BR"));
    tabela(R.rkTabela, [
      { titulo: "#", valor: (l, i) => "", num: true },
      { titulo: "Inspetor", valor: l => l.chave },
      { titulo: "Função", valor: l => (IDX_INSPETOR[l.chave] || ["","",""])[2] },
      { titulo: "Polo", valor: l => (IDX_INSPETOR[l.chave] || ["",""])[1] },
      { titulo: "Meta inspeção", valor: l => fmtN(l.meta), num: true },
      { titulo: "Meta até hoje", valor: l => fmtD(l.metaDia, 1), num: true },
      { titulo: "Realizado", valor: l => fmtN(l.qtd), num: true },
      { titulo: "% atingida", valor: l => fmtP(l.pct), num: true, classe: l => (l.pct >= 1 ? "ok" : "nok") },
      { titulo: "ICIT", valor: l => fmtP(l.icit), num: true },
      { titulo: "👍🏼 ou 👎🏼", valor: l => l.pct >= 1 ? "👍🏼" : "👎🏼", num: true }
    ], linhas);
    /* Pódio nas três primeiras linhas. A medalha entra NO LUGAR do número,
       não ao lado: a posição já é a medalha.

       Só medalha quem inspecionou. Um pódio de quem fez zero seria o pior
       tipo de erro deste painel — premiar por estar no topo de uma lista
       vazia. Em compensação, se só duas pessoas inspecionaram, só duas
       medalhas aparecem. */
    const MEDALHAS = ["🥇", "🥈", "🥉"];
    [...R.rkTabela.querySelectorAll("tbody tr")].forEach((tr, i) => {
      const l = linhas[i];
      const noPodio = i < 3 && l && l.qtd > 0;
      tr.cells[0].textContent = noPodio ? MEDALHAS[i] : i + 1;
      if (noPodio) tr.classList.add("podio-linha", "pos" + (i + 1));
      /* Verde quem bateu a meta até hoje, vermelho quem não bateu — mesmo
         critério da coluna "% atingida", para a linha não dizer uma coisa e
         a coluna outra. Pódio e cor convivem: são perguntas diferentes.
         Quem está no topo pode estar abaixo da meta, e é bom que se veja. */
      if (l) tr.classList.add(l.pct >= 1 ? "linha-ok" : "linha-nok");
    });
  }

  if (paginaAtual === "avanco") {
    setCards(R.avCards, base);
    const meses = porMes(f, ms);
    comboChart(R.avTaxa, meses, {
      series: [{ key: "meta", label: "Meta", cor: "var(--c2)" }, { key: "qtd", label: "Realizado", cor: "var(--c1)" }],
      linha: { key: "pct", label: "% atingido" }, rotacionar: false
    });
    comboChart(R.avIcit, meses, {
      series: [{ key: "qtd", label: "Inspeções", cor: "var(--c1)" }, { key: "nc", label: "Com N.C", cor: "var(--ruim)" }],
      linha: { key: "icit", label: "ICIT" }, rotacionar: false
    });
    gauge(R.avG1, k.pctInspecao, { max: 1.2, faixas: [0.7, 0.95] });
    gauge(R.avG2, k.ICIT, { max: 1, faixas: [0.6, 0.85] });
  }

  if (paginaAtual === "icit") {
    const g = gravidades(f);
    setCards(R.icCards, Object.assign({}, base, { gravissimo: fmtN(g["Gravíssimo"]) }));
    /* Só quem inspecionou. Quem tem zero não tem ICIT — a linha caía a 0%
       como se a conformidade fosse péssima, quando na verdade não há o que
       medir. E, com 15 colunas num quadro de 363px, cada uma ficava com 20px
       e o rótulo de porcentagem não cabia: filtrando, sobra espaço e a
       porcentagem aparece em cada ponto, que foi o pedido de 27/08/2026.

       Em 29/12/2026 ela voltou a sumir: 14 inspetores em dezembro dão 31px
       por coluna, abaixo dos 34px do padrão. Nos três gráficos de ICIT o
       rótulo vai sem casa decimal ("75%"), e cabe a partir de 20px. */
    const rotIcit = { larguraRotuloLinha: 20, casasLinha: 0 };
    const porInsp = porInspetor(f, ms).filter(x => x.qtd > 0).sort((a, b) => b.qtd - a.qtd);
    comboChart(R.icInsp, porInsp, {
      series: [{ key: "qtd", label: "Inspeções", cor: "var(--c1)" }, { key: "nc", label: "Com N.C", cor: "var(--ruim)" }],
      linha: { key: "icit", label: "ICIT" }, ...rotIcit
    });
    waterfall(R.icCat, ncPorCampo(f, 2));
    barrasH(R.icTop, ncPorCampo(f, 1).slice(0, 5), { maxRot: 52 });
    const porEq = agrupar(f, "equipe", ms).filter(x => x.qtd > 0).sort((a, b) => b.qtd - a.qtd).slice(0, 22);
    comboChart(R.icEquipe, porEq, {
      series: [{ key: "qtd", label: "Inspeções", cor: "var(--c1)" }, { key: "nc", label: "Com N.C", cor: "var(--ruim)" }],
      linha: { key: "icit", label: "ICIT" }, maxRot: 12, minColuna: 30, ...rotIcit
    });
    comboChart(R.icTipo, agrupar(f, "tipo", ms).sort((a, b) => b.qtd - a.qtd), {
      series: [{ key: "qtd", label: "Inspeções", cor: "var(--c1)" }, { key: "nc", label: "Com N.C", cor: "var(--ruim)" }],
      linha: { key: "icit", label: "ICIT" }, maxRot: 10, ...rotIcit
    });
  }

  if (paginaAtual === "dia") {
    const dias = porDia(f).map(d => Object.assign(d, { pctNC: d.qtd ? d.nc / d.qtd : null }));
    setCards(R.diCards, Object.assign({}, base, {
      pctNC: fmtP(pct(k.Qtd_Inspecao_NC, k.Qtd_Insp), 1)
    }));
    comboChart(R.diChart, dias, {
      series: [{ key: "qtd", label: "Inspeções", cor: "var(--c1)" }, { key: "nc", label: "Com N.C", cor: "var(--ruim)" }],
      /* Porcentagem em cada dia, a pedido de 27/08/2026. Sem casa decimal e
         com o mínimo de coluna baixado, "100%" cabe nos 24px de cada dia —
         com o padrão (34px e "100,0%") nenhum rótulo aparecia. */
      linha: { key: "pctNC", label: "% com N.C" }, maxRot: 6, minColuna: 22,
      larguraRotuloLinha: 14, casasLinha: 0
    });
  }

  if (paginaAtual === "ajustes" || paginaAtual === "insp") { Ajustes.render(); return; }

  if (paginaAtual === "jornada") {
    const j = jornada(f, ms).filter(l => l.pontosIniciais !== null);
    setCards(R.joCards, Object.assign({}, base, { equipes: fmtN(j.length) }));
    tabela(R.joTabela, [
      { titulo: "#", valor: l => l.ranking, num: true },
      { titulo: "Equipe", valor: l => l.equipe },
      { titulo: "Supervisor", valor: l => l.supervisor },
      { titulo: "Insp.", valor: l => fmtN(l.qtd), num: true,
        dica: "Inspeções — quantas visitas esta equipe recebeu no período." },
      { titulo: "C/ N.C", valor: l => fmtN(l.nc), num: true,
        dica: "Visitas COM não conformidade — a visita conta uma vez só, tendo "
          + "ela 1 ou 10 apontamentos." },
      { titulo: "N.C", valor: l => fmtN(l.ncLinhas), num: true,
        dica: "Não conformidades — quantos ITENS do checklist foram reprovados "
          + "no total. Uma mesma visita pode gerar vários." },
      { titulo: "ICIT", valor: l => fmtP(l.icit, 0), num: true, classe: l => (l.icit >= 0.8 ? "ok" : l.icit < 0.5 ? "nok" : ""),
        dica: "Índice de Conformidade de Inspeção em Turmas — visitas sem "
          + "nenhum problema dividido pelo total. Quanto maior, melhor." },
      { titulo: "Pts iniciais", valor: l => fmtN(l.pontosIniciais), num: true,
        dica: "Pontos que a equipe recebe no começo de cada mês avaliado." },
      { titulo: "Pts N.C", valor: l => fmtN(l.pontosNC), num: true, classe: () => "nok",
        dica: "Pontos descontados pelas não conformidades, conforme a gravidade: "
          + "Leve −1, Média −5, Gravíssimo −10." },
      { titulo: "Pts final", valor: l => fmtN(l.pontosFinal), num: true, classe: () => "ok",
        dica: "Pontos iniciais menos os descontos. É por ele que o pódio é montado." },
      { titulo: "Desempate", valor: l => fmtD(l.desempate, 1), num: true,
        dica: "Pontos finais + (visitas sem N.C ÷ 10). Só serve para ordenar "
          + "quem empatou nos pontos finais." }
    ], j);
    /* Verde nas três primeiras, vermelho nas três últimas — pedido de
       27/08/2026. Com 17 equipes a tabela é uma parede de números iguais, e o
       que se procura são as pontas.

       Só marca se houver equipes suficientes para haver "pontas": com 5 ou
       menos, três verdes e três vermelhas se sobreporiam e a marca perderia
       o sentido. */
    const trs = [...R.joTabela.querySelectorAll("tbody tr")];
    if (trs.length > 6) {
      trs.slice(0, 3).forEach(tr => tr.classList.add("linha-ok"));
      trs.slice(-3).forEach(tr => tr.classList.add("linha-nok"));
    }
    R.joPodio.innerHTML  = podioHTML(j);
    R.joPiores.innerHTML = podioPioresHTML(j);
  }
}

/* Agrupa por pontuação: equipes com a mesma pontuação dividem o lugar.
   A ordem dentro do grupo é a do critério de desempate. */
function agruparPorPontos(linhas) {
  const lugares = [];
  linhas.forEach(l => {
    const ultimo = lugares[lugares.length - 1];
    if (ultimo && ultimo.pontos === l.pontosFinal) ultimo.equipes.push(l);
    else lugares.push({ pontos: l.pontosFinal, equipes: [l] });
  });
  return lugares;
}

/* Pódio invertido: as equipes que mais perderam pontos */
/* Equipes empatadas num mesmo lugar: uma por linha, cada uma com as suas N.C.

   Antes saíam todas na mesma frase, separadas por "·", e o nome quebrava no
   meio — "PERDAS - PTSRG12 · CNT 09 · REAVISO - ITORI01" lia-se como um nome
   só, e a soma de N.C no canto não dizia de quem era. Empatar nos pontos não
   é ter as mesmas N.C: a conta por equipe aparece ao lado do nome.

   A ORDEM é o critério de desempate do pódio dos melhores, lido ao
   contrário (pedido de 27/10/2026): pontos finais + visitas sem N.C ÷ 10,
   e entre empatadas nos pontos fica por último quem teve MENOS visita
   limpa. jornada() já entrega as equipes do mais alto desempate para o
   mais baixo; o pior vem primeiro, então é só virar a lista. */
function nomesEmpatados(equipes) {
  const ordem = equipes.slice().reverse();
  return `<span class="nomes lista-empate">
    <i class="empatadas" data-dica="${esc("Critério de desempate: pontos finais + (visitas sem N.C ÷ 10)."
      + "\nEmpatadas na pontuação, fica por último quem recebeu menos visita sem nenhuma não conformidade."
      + "\n\nPasse o mouse (ou toque) em cada equipe para ver a conta dela.")}">${ordem.length} equipes empatadas · pior primeiro</i>
    ${ordem.map(e => `<span class="par" data-dica="${esc(dicaDesempate(e, ordem, true))}">`
      + `<em>${esc(e.equipe)}</em><small>${fmtN(e.ncLinhas)} N.C</small></span>`).join("")}
  </span>`;
}

function podioPioresHTML(linhas) {
  if (!linhas.length) return `<div class="podio piores"><div class="tit">sem dados</div></div>`;
  const lugares = agruparPorPontos(linhas);
  // do fim para o começo: o último grupo é o de menor pontuação.
  // Não repete grupos que já aparecem no pódio dos melhores.
  const topo = new Set(lugares.slice(0, 3).map(l => l.pontos));
  const fundo = lugares.slice(-3).reverse().filter(l => !topo.has(l.pontos));
  const marcas = ["🚩", "2º", "3º"];

  if (!fundo.length) return `<div class="podio piores" title="Menor pontuação final — cada não conformidade desconta pontos da equipe">
    <div class="tit">⚠️ Precisam de atenção</div>
    <div class="empate">Todas as equipes filtradas estão no pódio dos melhores</div></div>`;

  return `<div class="podio piores">
    <div class="tit">⚠️ Precisam de atenção</div>
    <div class="lista-lugares">
      ${fundo.map((lug, i) => `
        <div class="lugar${i === 0 ? " pior" : ""}"${lug.equipes.length > 1 ? "" : ` title="${esc(
            `${lug.equipes[0].equipe} — ${lug.equipes[0].ncLinhas} N.C, ICIT ${fmtP(lug.equipes[0].icit, 0)}`)}"`}>
          <span class="medalha">${marcas[i]}</span>
          ${lug.equipes.length > 1 ? nomesEmpatados(lug.equipes) : `
          <span class="nomes">${esc(lug.equipes[0].equipe)}</span>
          <span class="detalhe">${fmtN(lug.equipes[0].ncLinhas)} N.C</span>`}
          <b>${fmtN(lug.pontos)}</b></div>`).join("")}
    </div>
  </div>`;
}

/* QUEM PODE SER PREMIADA (20/10/2026).

   Pontuação cheia não é mérito: a equipe começa o mês com 100 pontos e só
   perde ao ser inspecionada. Quem recebeu uma visita e saiu limpa empatava,
   no topo, com quem não recebeu visita nenhuma — e com quem só foi vista
   pelo próprio supervisor.

   Para subir ao pódio a equipe precisa de inspeção no período, e pelo menos
   uma delas tem de ser do SESMT (técnico ou engenheiro de segurança). A
   TABELA ao lado continua mostrando todas: ali o assunto é acompanhar, aqui
   é premiar. */
const podeSerPremiada = l => l.qtd > 0 && l.qtdSesmt > 0;

/* O período que está valendo, escrito como se lê. Premiação sem período na
   tela é convite a discussão: a mesma equipe campeã da semana não é a
   campeã do mês, e quem olha precisa saber qual das duas está vendo. */
/* ============================================================
   EQUIPES SEM INSPEÇÃO NO PERÍODO

   Os gráficos da Taxa de Contato contam o que FOI feito, por inspetor.
   Quem não aparece em lugar nenhum é a equipe que ninguém visitou — e
   era justamente ela que não tinha onde ser vista. Pedido de 27/10/2026.

   O universo são as equipes ATIVAS do cadastro, não as que aparecem nas
   inspeções: uma equipe sem nenhuma visita não existe no fato, então
   contar pelo fato nunca a encontraria.

   Os filtros de equipe e de departamento estreitam esse universo — se a
   tela está mostrando só o DECP, não faz sentido cobrar as equipes de
   poda. Os filtros de inspetor, polo e função são de QUEM inspeciona,
   não da equipe: eles mudam o que conta como "visitada", e por isso a
   lista avisa quando estão ligados.
   ============================================================ */
function equipesSemInspecao(f) {
  const visitadas = new Set(f.map(x => x.equipe));
  const doFiltro = e =>
    (!ativo("equipe") || filtros.equipe.has(e[0])) &&
    (!ativo("tipo")   || filtros.tipo.has(DEPARTAMENTO_DO_TIPO[e[1]]));
  const universo = EQUIPES.filter(doFiltro);

  /* Última visita de CADA equipe, olhando o histórico inteiro e não só o
     período: a pergunta de quem cobra não é "ficou de fora em outubro?",
     que a lista já responde, e sim "há quanto tempo ninguém passa lá?". */
  const ultima = new Map();
  FATO.forEach(x => {
    if (x.equipe && (!ultima.has(x.equipe) || x.data > ultima.get(x.equipe)))
      ultima.set(x.equipe, x.data);
  });
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);

  const fora = universo
    .filter(e => !visitadas.has(e[0]))
    .map(e => {
      const u = ultima.get(e[0]) || null;
      return { equipe: e[0], supervisor: e[2] || "Sem supervisor",
               departamento: DEPARTAMENTO_DO_TIPO[e[1]] || "Sem departamento",
               ultima: u, dias: u ? Math.round((hoje - u) / 864e5) : null };
    });
  return { fora, total: universo.length };
}

/* Como agrupar a lista. Por supervisor é o padrão porque quem usa isto
   cobra pessoas, não equipes soltas: "Junielly tem 11 sem visita" vira uma
   conversa; uma lista de 16 nomes, não. */
let semInspAgrupar = "supervisor";

function semInspecaoHTML(f) {
  const { fora, total } = equipesSemInspecao(f);
  const quando = periodoFiltrado();
  if (!total) return `<div class="sem-insp"><p class="nada">Nenhuma equipe no `
    + `recorte escolhido.</p></div>`;
  if (!fora.length) return `<div class="sem-insp"><p class="tudo-ok">✓ `
    + (total === 1 ? "A equipe recebeu" : `As ${fmtN(total)} equipes receberam`)
    + ` inspeção em ${esc(quando)}.</p></div>`;

  /* Filtro de quem inspeciona muda o sentido da lista: a equipe pode ter
     sido visitada por outro e ainda assim aparecer aqui. Dizer isso é mais
     honesto do que esconder o filtro. */
  const deQuem = ["inspetor", "polo", "funcao"].filter(ativo);
  const ressalva = deQuem.length
    ? `<p class="ressalva">Contando só as inspeções do filtro de `
      + `${deQuem.map(c => c === "funcao" ? "função" : c).join(" e ")}.</p>`
    : "";

  const cobertas = total - fora.length;
  const pctCob = Math.round(cobertas / total * 100);
  const n = fora.length;

  /* Mais abandonada primeiro: nunca visitada, depois a que está há mais
     tempo sem visita. É a ordem em que alguém precisa agir. */
  const maisAntiga = (a, b) => (b.dias ?? 1e9) - (a.dias ?? 1e9)
    || a.equipe.localeCompare(b.equipe, "pt-BR", { numeric: true });

  const ultimaCel = e => e.ultima
    ? `<span class="ult ${e.dias >= 30 ? "velha" : ""}">há ${fmtN(e.dias)} ${e.dias === 1 ? "dia" : "dias"}</span>`
      + `<small>${e.ultima.toLocaleDateString("pt-BR")}</small>`
    : `<span class="ult nunca">nunca inspecionada</span>`;
  const chip = t => `<span class="etiqueta">${esc(t)}</span>`;

  const modo = semInspAgrupar;
  const colunas = modo === "supervisor"
    ? [["Equipe", e => esc(e.equipe)], ["Departamento", e => chip(e.departamento)]]
    : modo === "departamento"
    ? [["Equipe", e => esc(e.equipe)], ["Supervisor", e => esc(e.supervisor)]]
    : [["Equipe", e => esc(e.equipe)], ["Supervisor", e => esc(e.supervisor)],
       ["Departamento", e => chip(e.departamento)]];
  const nCol = colunas.length + 1;

  const linha = e => `<tr>${colunas.map(c => `<td>${c[1](e)}</td>`).join("")}`
    + `<td class="ult-cel">${ultimaCel(e)}</td></tr>`;

  let corpo;
  if (modo === "nenhum") {
    corpo = fora.slice().sort(maisAntiga).map(linha).join("");
  } else {
    const campo = modo === "departamento" ? "departamento" : "supervisor";
    const grupos = new Map();
    fora.forEach(e => {
      if (!grupos.has(e[campo])) grupos.set(e[campo], []);
      grupos.get(e[campo]).push(e);
    });
    corpo = [...grupos]
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "pt-BR"))
      .map(([nome, eqs]) => `<tr class="grupo"><td colspan="${nCol}"><b>${esc(nome)}</b>`
        + `<span class="qtd">${eqs.length} ${eqs.length === 1 ? "equipe" : "equipes"}</span></td></tr>`
        + eqs.sort(maisAntiga).map(linha).join("")).join("");
  }

  const botao = (k, rot) => `<button type="button" data-agrupa="${k}"`
    + `${modo === k ? ' class="on"' : ""}>${rot}</button>`;

  return `<div class="sem-insp">
    <p class="resumo"><b>${fmtN(n)}</b> ${n === 1 ? "equipe sem inspeção" : "equipes sem inspeção"}
      em ${esc(quando)}</p>
    <div class="cobertura" title="${fmtN(cobertas)} de ${fmtN(total)} equipes receberam ao menos uma inspeção">
      <div class="barra"><i style="width:${pctCob}%"></i></div>
      <span>${fmtN(cobertas)} de ${fmtN(total)} inspecionadas · ${pctCob}%</span>
    </div>
    ${ressalva}
    <div class="agrupar"><span>Agrupar por</span>
      ${botao("supervisor", "Supervisor")}${botao("departamento", "Departamento")}${botao("nenhum", "Nenhum")}
    </div>
    <div class="rolo">
      <table class="tbl">
        <thead><tr>${colunas.map(c => `<th>${c[0]}</th>`).join("")}<th>Última inspeção</th></tr></thead>
        <tbody>${corpo}</tbody>
      </table>
    </div>
  </div>`;
}

document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-agrupa]");
  if (!b || semInspAgrupar === b.dataset.agrupa) return;
  semInspAgrupar = b.dataset.agrupa;
  render();
});

function periodoFiltrado() {
  const sem = [...filtros.semana], mes = [...filtros.mes], ano = [...filtros.ano];
  if (sem.length === 1) return "semana de " + rotuloSemana(sem[0]);
  if (sem.length) return sem.length + " semanas escolhidas";
  const m = mes.length === 1 ? MESES_EXTENSO[+mes[0]] : mes.length ? mes.length + " meses" : "";
  const a = ano.length === 1 ? ano[0] : ano.length ? ano.length + " anos" : "";
  if (!m && !a) return "todo o período";
  if (!m || !a) return m || a;
  /* "agosto/2026" só quando os dois são um só. "2 meses/2026" dava a
     entender que o 2026 fazia parte da contagem. */
  return mes.length === 1 && ano.length === 1 ? m + "/" + a : m + " · " + a;
}

/* ============================================================
   DICA FLUTUANTE — a dica do navegador não serve aqui

   O painel inteiro usa o title do HTML, e em quase todo lugar basta. Nas
   etiquetas do pódio não aparecia: o cursor virava "?" e nada mais. A dica
   nativa é do navegador, não da página — não dá para depurar nem garantir, e
   no celular ela simplesmente não existe, porque não há "passar o mouse".

   Então o painel desenha a sua: um balão nosso, que abre na hora (sem o
   segundo de espera), respeita a quebra de linha e, no toque, abre e fecha
   no clique. Vale para qualquer elemento com data-dica.

   Posição em coordenadas de tela (position:fixed + getBoundingClientRect):
   o canvas é escalado por transform, e só assim o balão cai sobre o elemento
   em vez de ao lado dele. Ver escalar().
   ============================================================ */
const Dica = {
  el: null,
  alvo: null,

  caixa() {
    if (!this.el) {
      this.el = document.createElement("div");
      this.el.className = "dica-flutuante";
      document.body.appendChild(this.el);
    }
    return this.el;
  },

  mostrar(alvo) {
    const txt = alvo.dataset.dica;
    if (!txt) return;
    const d = this.caixa();
    this.alvo = alvo;
    d.textContent = txt;
    d.classList.add("on");

    /* Mede depois de preencher: o balão quebra linha, e a altura só existe
       com o texto dentro. Acima do alvo, e abaixo quando não couber. */
    const r = alvo.getBoundingClientRect();
    const c = d.getBoundingClientRect();
    const margem = 8;
    let x = r.left + r.width / 2 - c.width / 2;
    x = Math.max(margem, Math.min(x, window.innerWidth - c.width - margem));
    let y = r.top - c.height - 6;
    if (y < margem) y = Math.min(r.bottom + 6, window.innerHeight - c.height - margem);
    d.style.left = Math.round(x) + "px";
    d.style.top = Math.round(y) + "px";
  },

  esconder() {
    this.alvo = null;
    if (this.el) this.el.classList.remove("on");
  }
};
document.addEventListener("mouseover", e => {
  const alvo = e.target.closest && e.target.closest("[data-dica]");
  if (alvo) Dica.mostrar(alvo);
  else if (Dica.alvo && !(e.target.closest && e.target.closest(".dica-flutuante"))) Dica.esconder();
});
/* Toque: o celular não tem "passar o mouse", então o toque abre — e o
   próximo toque, em qualquer lugar, fecha. */
document.addEventListener("click", e => {
  const alvo = e.target.closest && e.target.closest("[data-dica]");
  if (alvo) { alvo === Dica.alvo ? Dica.esconder() : Dica.mostrar(alvo); }
  else Dica.esconder();
});
window.addEventListener("scroll", () => Dica.esconder(), true);
window.addEventListener("resize", () => Dica.esconder());

/* O resumo que aparece ao passar o mouse em cada equipe empatada.

   Empate de 12 equipes com a mesma pontuação é o caso normal aqui, e a
   pergunta que vem junto é sempre a mesma: por que ESTA ganhou? A conta
   inteira fica na etiqueta, com os números de onde ela sai.

   Quando duas ficam iguais TAMBÉM no desempate, a etiqueta diz isso. É o
   limite do critério, e esconder isso numa premiação seria pior do que
   admitir: entre elas a ordem é a de chegada dos dados, não mérito. */
function dicaDesempate(e, empatadas, pior) {
  const limpas = e.qtd - e.nc;
  /* No pódio dos piores o critério é o MESMO, lido ao contrário: quem tem
     menos visita limpa fica por último. Por isso a posição conta quem está
     abaixo, e não acima. */
  const pos = pior
    ? empatadas.filter(x => x.desempate < e.desempate).length + 1
    : empatadas.filter(x => x.desempate > e.desempate).length + 1;
  const iguais = empatadas.filter(x => x !== e && x.desempate === e.desempate);
  const insp = n => `${fmtN(n)} inspeç${n === 1 ? "ão" : "ões"}`;
  const linhas = [
    `${e.equipe} — ${pos}º ${pior ? "pior " : ""}no desempate, entre ${empatadas.length} equipes `
      + `com ${fmtN(e.pontosFinal)} pontos`,
    "",
    `Desempate ${fmtD(e.desempate, 1)} = ${fmtN(e.pontosFinal)} pontos `
      + `+ ${fmtN(limpas)} visita${limpas === 1 ? "" : "s"} sem N.C ÷ 10`,
    pior ? "Empatadas nos pontos, fica por último quem tem menos visita limpa: "
           + "cada uma vale 0,1."
         : "Empatadas nos pontos, fica à frente quem tem mais visita limpa: "
           + "cada uma vale 0,1.",
    "",
    `${insp(e.qtd)} no período · ${fmtN(limpas)} sem nenhuma N.C `
      + `· ${fmtN(e.ncLinhas)} N.C no total · ICIT ${fmtP(e.icit, 0)}`
  ];
  if (iguais.length) linhas.push("",
    `Igual também no desempate a ${iguais.map(x => x.equipe).join(", ")} `
    + "— entre elas o critério não decide, e a ordem é a de chegada dos dados.");
  return linhas.join("\n");
}

/* Pódio: só o primeiro lugar. Havendo empate em pontos, vence quem lidera
   no critério de desempate — a mesma ordem da tabela ao lado. */
function podioHTML(todas) {
  const linhas = todas.filter(podeSerPremiada);
  if (!linhas.length) return `<div class="podio"><div class="tit">🏆 Equipe campeã</div>
    <div class="empate">${todas.length
      ? "Nenhuma equipe do período recebeu inspeção do SESMT — sem isso não há "
        + "premiação. A tabela ao lado continua mostrando todas."
      : "Sem inspeções no período escolhido."}</div></div>`;

  const lugares = agruparPorPontos(linhas);
  const campea = lugares[0].equipes[0];        // já vêm ordenadas pelo desempate
  const empatadas = lugares[0].equipes.length;

  return `<div class="podio">
    <img class="marca-podio" src="${LOGO_TECCEL}" alt="Teccel Energia">
    <div class="coroa">
      <div class="tit">🏆 Equipe campeã</div>
      <div class="periodo" title="Período em que esta premiação vale — mude em Ano, Mês e Semana, na faixa de filtros">${periodoFiltrado()}</div>
      <div class="eq">${campea.equipe}</div>
      <div class="pts">${fmtN(campea.pontosFinal)} pontos · ICIT ${fmtP(campea.icit, 1)}
        · ${campea.qtd} inspeç${campea.qtd === 1 ? "ão" : "ões"}
        <span class="sesmt" title="Só concorre a equipe inspecionada pelo SESMT no período">(${campea.qtdSesmt} do SESMT)</span></div>
      ${campea.supervisor ? `<div class="sup">Supervisor: ${campea.supervisor}</div>` : ""}
      ${empatadas > 1 ? `
        <div class="empate" data-dica="${esc("Critério de desempate: pontos finais + (visitas sem N.C ÷ 10)."
          + "\nEmpatadas na pontuação, fica à frente quem recebeu mais visita sem nenhuma não conformidade."
          + "\n\nPasse o mouse (ou toque) em cada equipe para ver a conta dela.")}">${empatadas} equipes empatadas com ${fmtN(campea.pontosFinal)} pontos
          — a ordem abaixo segue o critério de desempate</div>
        <div class="chips">${lugares[0].equipes.map((e, i) =>
          `<span class="chip${i === 0 ? " lider" : ""}"
            data-dica="${esc(dicaDesempate(e, lugares[0].equipes))}"
            >${i === 0 ? "🏆 " : ""}${e.equipe}</span>`).join("")}</div>` : ""}
      <div class="criterio" title="Para concorrer, a equipe precisa de pelo menos uma inspeção do SESMT (técnico ou engenheiro de segurança) no período. As demais continuam na tabela ao lado.">Concorrem ${fmtN(linhas.length)} de ${fmtN(todas.length)} — com inspeção do SESMT</div>
    </div>
  </div>`;
}

/* Resumo geral — mesmo desenho do painel de obras: um bloco de progresso em
   destaque, os números em cartões e a gravidade dos desvios em barras.
   As cores continuam as da Teccel. */
function resumoPainel() {
  const v = VISOES_RESUMO.find(x => x.k === visaoResumo) || VISOES_RESUMO[0];
  R.painelSel.querySelectorAll("button").forEach(b =>
    b.classList.toggle("on", b.dataset.visao === v.k));
  /* o mês só existe nas listas de polo e equipe */
  if (v.k === "geral" || v.k === "mes") mesResumo = "";
  const escopoTit = mesResumo ? nomeMes(mesResumo) : "sem filtros";
  R.painelTitulo.textContent = v.k === "geral"
    ? "Resumo geral (sem filtros)" : `Resumo ${v.rot.toLowerCase()} (${escopoTit})`;
  R.painelTitulo.title = v.desc;
  // o detalhe só vale para a visão em que foi aberto
  if (detalheResumo && detalheResumo.visao !== v.k) detalheResumo = null;
  if (detalheResumo) return resumoPainelDetalhe();
  if (v.k !== "geral") return resumoPainelLista(v);
  resumoPainelGeral();
}

/* Soma as linhas mês a mês do resumo mensal numa linha por chave — o painel
   mostra o período inteiro, não cada mês de cada polo. */
function consolidar(linhas) {
  const mapa = new Map();
  linhas.forEach(l => {
    const k = l.chave;
    if (!mapa.has(k)) mapa.set(k, { chave: k, qtd: 0, nc: 0, ncLinhas: 0, meta: 0,
      metaDia: 0, pontosNC: 0, supervisor: l.supervisor || "" });
    const a = mapa.get(k);
    a.qtd += l.qtd; a.nc += l.nc; a.ncLinhas += l.ncLinhas;
    a.meta += l.meta; a.metaDia += l.metaDia; a.pontosNC += l.pontosNC;
  });
  return [...mapa.values()].map(a => Object.assign(a, {
    icit: a.qtd ? (a.qtd - a.nc) / a.qtd : null,
    pct: a.metaDia ? pctAtingida(a.qtd, a.metaDia) : null
  }));
}

/* Lista de progresso: um bloco por mês, polo ou equipe, na mesma linguagem
   do resumo geral — barra, porcentagem grande e os números embaixo. */
function resumoPainelLista(v) {
  const faixa = x => x === null || x === undefined ? "" : x >= 1 ? "bom" : x >= 0.8 ? "medio" : "ruim";
  const faixaIcit = x => x === null || x === undefined ? "" : x >= 0.85 ? "bom" : x >= 0.6 ? "medio" : "ruim";
  /* Por polo e por equipe dá para olhar um mês só: recorto os meses antes de
     somar, para meta e ICIT saírem do mês escolhido, não do período todo. */
  const temMes = v.k !== "mes";
  const meses = DDATA.filter(d => !mesResumo || d[0] === mesResumo);
  const bruto = resumoMensal(FATO, temMes ? meses : DDATA, v.campo);

  // por mês a ordem é o calendário; nas outras, quem mais inspecionou primeiro
  const itens = v.k === "mes"
    ? bruto.map(l => Object.assign({}, l, { chave: l.mes }))
    : consolidar(bruto).sort((a, b) => b.qtd - a.qtd);

  const selMesHTML = !temMes ? "" : `<label class="rp-mes">Mês
    <select aria-label="Mês do resumo">
      <option value="">Todo o período</option>
      ${DDATA.map(d => `<option value="${d[0]}"${d[0] === mesResumo ? " selected" : ""}>${nomeMes(d[0])}</option>`).join("")}
    </select></label>`;

  /* Liga o seletor de mês; fica fora do if de lista vazia para o usuário
     conseguir voltar ao período todo quando o mês escolhido não tem nada. */
  const ligarMes = () => {
    const s = R.painelResumo.querySelector(".rp-mes select");
    if (s) s.onchange = () => { mesResumo = s.value; buscaResumo = ""; resumoPainel(); };
  };

  if (!itens.length) {
    R.painelResumo.innerHTML = selMesHTML + `<div class="rp-vazio">sem dados${
      mesResumo ? " em " + nomeMes(mesResumo) : ""}</div>`;
    ligarMes();
    return;
  }

  /* Equipe não tem meta de inspeção: a barra mostra o ICIT, que é o que
     realmente mede equipe. Nas demais visões a barra é a meta atingida. */
  const porIcit = v.k === "equipe";

  /* Busca: com muitos blocos, achar uma equipe rolando a lista é sofrido.
     Só aparece quando há lista o bastante para justificar. */
  const temBusca = itens.length > 8;
  const rotBusca = v.k === "equipe" ? "equipe ou supervisor"
    : v.k === "polo" ? "polo" : "mês";

  R.painelResumo.innerHTML = `${selMesHTML}${temBusca ? `<label class="rp-busca">
    <input type="search" placeholder="Buscar ${rotBusca}…" value="${buscaResumo}"
      aria-label="Buscar na lista"><span class="rp-conta"></span></label>` : ""}
  <div class="rp-lista">${itens.map(l => {
    const valor = porIcit ? l.icit : l.pct;
    const cls = porIcit ? faixaIcit(valor) : faixa(valor);
    const larg = valor === null || valor === undefined ? 0 : Math.min(100, valor * 100);
    const pe = porIcit
      ? [`${fmtN(l.qtd)} inspeç${l.qtd === 1 ? "ão" : "ões"}`,
         `${fmtN(l.nc)} com problema`, `${fmtN(l.ncLinhas)} N.C`]
      /* sem meta cadastrada não há "de quantas": mostra só o realizado.
         Uma casa decimal abaixo de 10: no começo do mês a meta até hoje é
         fração de inspeção (4/mês em 2 dias úteis = 0,4) e arredondar para
         inteiro escrevia "de 0 previstas", como se não houvesse meta. */
      : [l.meta ? `${fmtN(l.qtd)} de ${fmtD(l.metaDia, l.metaDia < 10 ? 1 : 0)} previstas`
                : `${fmtN(l.qtd)} inspeç${l.qtd === 1 ? "ão" : "ões"} · sem meta cadastrada`,
         `ICIT ${fmtP(l.icit, 0)}`, `${fmtN(l.ncLinhas)} N.C`];
    return `<button class="rp-item" data-chave="${l.chave || ""}" data-busca="${
        [l.chave, l.supervisor].filter(Boolean).join(" ")}"${
        l.mesAno ? ` data-mes="${l.mesAno}"` : ""} title="${
        l.supervisor ? `Supervisor: ${l.supervisor} · ` : ""}Ver o relatório completo">
      <div class="rp-cab"><b>${l.chave || "(vazio)"}</b>
        <span class="rp-pct ${cls}">${fmtP(valor, 1)}</span></div>
      <div class="rg-barra"><i class="${cls}" style="width:${larg.toFixed(1)}%"></i></div>
      <div class="rp-pe">${pe.map(t => `<span>${t}</span>`).join("")}</div>
      <span class="rp-abrir">ver relatório →</span>
    </button>`;
  }).join("")}</div>
  <div class="rg-nota">${porIcit
    ? "A barra é o <b>ICIT</b>: fatia das visitas da equipe que não acharam nenhum problema. "
      + "Equipe não tem meta de inspeção — a meta é cadastrada por inspetor."
    : "A barra é o <b>quanto da meta foi atingido</b>, comparando o realizado com a parte "
      + "da meta que já deveria estar cumprida pelos dias úteis."}
    Clique em um bloco para abrir o relatório completo dele.</div>`;

  /* A busca esconde os blocos que não batem em vez de redesenhar a lista:
     redesenhar tiraria o foco do campo a cada tecla digitada. */
  ligarMes();
  const cxBusca = R.painelResumo.querySelector(".rp-busca input");
  if (cxBusca) {
    const conta = R.painelResumo.querySelector(".rp-conta");
    const lista = R.painelResumo.querySelector(".rp-lista");
    const aplicar = () => {
      const q = semAcento(cxBusca.value);
      let achou = 0;
      R.painelResumo.querySelectorAll(".rp-item").forEach(b => {
        const bate = !q || semAcento(b.dataset.busca).includes(q);
        b.hidden = !bate;
        if (bate) achou++;
      });
      conta.textContent = !q ? ""
        : achou ? `${achou} de ${itens.length}` : "nada encontrado";
      lista.classList.toggle("vazia", !!q && !achou);
    };
    cxBusca.oninput = () => { buscaResumo = cxBusca.value; aplicar(); };
    if (buscaResumo) aplicar();
  }

  R.painelResumo.querySelectorAll(".rp-item").forEach(b =>
    b.onclick = () => {
      detalheResumo = { visao: v.k, chave: b.dataset.chave,
        mesAno: b.dataset.mes || (temMes ? mesResumo || null : null) };
      resumoPainel();
    });
}

/* ---------- relatório completo de um mês, polo ou equipe ----------
   Reaproveita os blocos do resumo geral, recortando o fato para o item e
   trocando a meta pela do escopo — a medida Meta_Insp soma todos os inspetores
   filtrados, então por polo ela precisa ser recalculada aqui. */
function resumoPainelDetalhe() {
  const d = detalheResumo;
  const v = VISOES_RESUMO.find(x => x.k === d.visao);
  const campo = v.campo;
  const igual = x => (x[campo] || "(vazio)") === (d.chave || "(vazio)");

  let f, ms, k, opt = {};
  if (d.visao === "mes") {
    const linha = DDATA.find(x => x[0] === d.mesAno);
    ms = linha ? [linha] : DDATA;
    f = FATO.filter(x => x.mesAno === d.mesAno);
    k = kpis(f, ms);
    opt.rotuloDias = "no mês";
  } else {
    /* quando o resumo estava recortado num mês, o relatório segue nele */
    ms = d.mesAno ? DDATA.filter(x => x[0] === d.mesAno) : DDATA;
    f = FATO.filter(igual);
    if (d.mesAno) f = f.filter(x => x.mesAno === d.mesAno);
    k = Object.assign({}, kpis(f, ms));
    if (d.mesAno) opt.rotuloDias = "no mês";
    const escopo = consolidar(resumoMensal(FATO, ms, campo))
      .find(l => (l.chave || "(vazio)") === (d.chave || "(vazio)"));
    if (campo === "polo") {
      k.Meta_Insp = escopo ? escopo.meta : 0;
      k.Meta_insp_dia = escopo ? escopo.metaDia : 0;
      k.pctInspecao = escopo ? escopo.pct : null;
      // meses COM META, não todos os da tela: com os 12 do ano, um polo de um
      // inspetor só mostrava "12" onde a meta era de 5 meses.
      k.Qtd_Inspetor = inspetoresValidos().filter(i => i[1] === d.chave).length
        * mesesComMeta(ms).length;
      opt.semMeta = !k.Meta_Insp;
    } else {
      opt.semMeta = true;   // equipe não tem meta de inspeção
    }
  }

  const nome = d.visao === "mes" ? nomeMes(d.mesAno) : (d.chave || "(vazio)");
  R.painelTitulo.textContent = `Relatório de ${nome} (${
    d.visao !== "mes" && d.mesAno ? nomeMes(d.mesAno) : "sem filtros"})`;
  R.painelTitulo.title = `Os mesmos números do resumo geral, recortados para ${nome}.`;

  R.painelResumo.innerHTML =
    `<button class="rp-voltar">← ${v.rot.toLowerCase()}</button>` + blocosResumo(k, gravidades(f), opt);
  R.painelResumo.querySelector(".rp-voltar").onclick = () => {
    detalheResumo = null; resumoPainel();
  };
}

function resumoPainelGeral() {
  const f = FATO, ms = DDATA;
  R.painelResumo.innerHTML = blocosResumo(kpis(f, ms), gravidades(f), {});
}

/* Os mesmos blocos do resumo geral, mas alimentados por fora: servem tanto ao
   ano inteiro quanto ao relatório de um mês, polo ou equipe.
   opt.semMeta — o escopo não tem meta cadastrada (equipe): o progresso passa a
   ser o ICIT e os cartões de meta saem. */
function blocosResumo(k, g, opt) {
  opt = opt || {};
  const faixa = v => v === null || v === undefined ? "" : v >= 1 ? "bom" : v >= 0.8 ? "medio" : "ruim";
  // mesmas faixas do velocímetro do ICIT
  const faixaIcit = v => v === null || v === undefined ? "" : v >= 0.85 ? "bom" : v >= 0.6 ? "medio" : "ruim";

  const cartoes = [
    ["Inspeções realizadas", fmtN(k.Qtd_Insp), ""],
    ...(opt.semMeta ? [] : [
      ["Meta de inspeções", fmtN(k.Meta_Insp), ""],
      ["Meta até hoje", fmtD(k.Meta_insp_dia, 1), ""]]),
    ["ICIT (conformidade)", fmtP(k.ICIT), faixaIcit(k.ICIT)],
    ["Inspeções com N.C", fmtN(k.Qtd_Inspecao_NC), "ruim"],
    ["N.C apontadas", fmtN(k.Qtd_NC), "ruim"]
  ];

  /* Parte das N.C vem da origem sem gravidade preenchida. Sem esta quarta
     linha a soma das barras fica menor que o total de N.C apontadas. */
  const desvios = [
    ["Gravíssimo", g["Gravíssimo"], "var(--ruim)", ""],
    ["Média", g["Média"], "var(--medio)", ""],
    ["Leve", g["Leve"], "var(--c2)", ""],
    ["Sem classificação", g[""], "var(--txt3)",
      "Não conformidades que vieram sem gravidade preenchida na origem"]
  ].filter(d => d[1] > 0);
  const totalDesvios = desvios.reduce((a, d) => a + (d[1] || 0), 0);

  // sem meta cadastrada, o indicador de topo passa a ser o ICIT
  const topo = opt.semMeta
    ? { rot: "Conformidade (ICIT)", v: k.ICIT, cls: faixaIcit(k.ICIT), icone: "🛡️",
        pe: [`Visitas sem problema: ${fmtN(k.Qtd_Insp - k.Qtd_Inspecao_NC)}`,
             `Inspeções: ${fmtN(k.Qtd_Insp)}`] }
    : { rot: "Progresso geral", v: k.pctInspecao, cls: faixa(k.pctInspecao), icone: "🎯",
        pe: [`Meta: ${fmtN(k.Meta_Insp)}`, `Realizado: ${fmtN(k.Qtd_Insp)}`] };

  return `
    <div class="rg">
      <div class="rg-progresso">
        <div class="rg-cab"><span>${topo.rot}</span><span class="rg-alvo">${topo.icone}</span></div>
        <div class="rg-pct ${topo.cls}">${fmtP(topo.v)}</div>
        <div class="rg-barra"><i class="${topo.cls}"
          style="width:${Math.min(100, (topo.v || 0) * 100).toFixed(1)}%"></i></div>
        <div class="rg-pe">${topo.pe.map(t => `<span>${t}</span>`).join("")}</div>
      </div>

      <div class="rg-cartoes">
        ${cartoes.map(([rot, val, cls]) => `<div class="rg-card"${
            EXPLICACAO[rot] ? ` title="${EXPLICACAO[rot]}"` : ""}>
          <div class="rg-val ${cls}">${val}</div>
          <div class="rg-rot">${rot}</div>
          ${RESUMO_DICA[rot] ? `<div class="rg-dica">${RESUMO_DICA[rot]}</div>` : ""}</div>`).join("")}
      </div>

      <div class="rg-nota">Uma visita entra uma vez só em <b>inspeções com N.C</b>, mas pode
        reprovar vários itens do checklist${k.Qtd_Inspecao_NC ? `: as ${fmtN(k.Qtd_Inspecao_NC)}
        visitas com problema geraram ${fmtN(k.Qtd_NC)} apontamentos, média de
        ${fmtD(k.Qtd_NC / k.Qtd_Inspecao_NC, 1)} por visita` : ""}.</div>

      <div class="rg-desvios">
        <div class="rg-cab"><span>Desvios por gravidade</span>
          <b title="Soma igual ao total de N.C apontadas">${fmtN(totalDesvios)}</b></div>
        ${desvios.map(([nome, qtd, cor, dica]) => `<div class="rg-linha"${dica ? ` title="${dica}"` : ""}>
          <i style="background:${cor}"></i><span>${nome}</span>
          <div class="rg-mini"><i style="background:${cor};width:${
            totalDesvios ? ((qtd || 0) / totalDesvios * 100).toFixed(1) : 0}%"></i></div>
          <b>${fmtN(qtd)}</b>
          <em>${totalDesvios ? fmtP((qtd || 0) / totalDesvios, 0) : "—"}</em></div>`).join("")}
      </div>

      <div class="rg-pedaco">
        ${opt.semMeta ? "" : `<span>Inspetores × meses com meta <b>${fmtN(k.Qtd_Inspetor)}</b></span>`}
        <span>Dias úteis ${opt.rotuloDias || "no período com meta"} / até hoje
          <b>${k.Dias_uteis} / ${k.Dias_uteis_ate_hoje}</b></span>
      </div>
    </div>`;
}

/* ---------- dois modos de layout ----------
   "canvas": telas largas — canvas 1510x720 escalado, fiel ao Power BI
   "fluido": telas estreitas — os mesmos visuais reempilhados em grade  */
const LARGURA_CANVAS = 1100;

function escalar() {
  const fluido = window.innerWidth < LARGURA_CANVAS;
  document.body.dataset.modo = fluido ? "fluido" : "canvas";
  if (fluido) {
    canvas.style.transform = "none";
  } else {
    const s = Math.min(window.innerWidth / 1510, window.innerHeight / 720);
    canvas.style.transform = `scale(${s})`;
  }
  return fluido;
}

/* Os gráficos leem clientWidth/clientHeight, então precisam ser redesenhados
   sempre que o layout muda de tamanho. */
let tRedesenho;
function aoRedimensionar() {
  escalar();
  clearTimeout(tRedesenho);
  tRedesenho = setTimeout(render, 120);
}
window.addEventListener("resize", aoRedimensionar);
window.addEventListener("orientationchange", aoRedimensionar);

/* ---------- marca aplicada ao documento ---------- */
// ícone da aba / do atalho no celular
["icon", "apple-touch-icon"].forEach(rel => {
  const l = document.createElement("link");
  l.rel = rel; l.href = ICONE_TECCEL; l.type = "image/png";
  document.head.appendChild(l);
});
// foto de fundo do pódio, entregue ao CSS por variável
document.documentElement.style.setProperty("--foto-podio", `url("${FOTO_PODIO}")`);

escalar();
irPara(location.hash.slice(1) || "painel");


/* ============================================================
   PORTA — o painel não abre sem login

   Decidido em 26/08/2026: nem os números nem os cadastros ficam
   visíveis para quem não entrou. Administrador e inspetor têm
   conta; quem não tem, não vê nada.

   A tela cobre o painel inteiro em vez de esvaziá-lo: painel
   vazio parece defeito, e alguém ia tentar "consertar".
   ============================================================ */
const Porta = {
  el: null,

  mostrar(aviso) {
    if (!this.el) {
      this.el = document.createElement("div");
      this.el.className = "porta";
      document.body.appendChild(this.el);
    }
    this.el.innerHTML = `
      <form class="porta-caixa">
        <img class="porta-logo" src="${LOGO_TECCEL}" alt="Teccel Energia">
        <h1>Painel de Inspeções</h1>
        <p class="porta-sub">SESMT · Regional Oeste</p>
        <p class="porta-txt">Entre com a sua conta. Se ainda não tem,
          fale com o administrador do painel.</p>
        <label class="porta-campo"><span>E-mail</span>
          <input name="email" type="email" required autocomplete="username"
                 inputmode="email" autocapitalize="none" spellcheck="false"></label>
        <label class="porta-campo"><span>Senha</span>
          <input name="senha" type="password" required autocomplete="current-password"></label>
        <div class="porta-erro">${aviso ? esc(aviso) : ""}</div>
        <button class="porta-ok" type="submit">Entrar</button>
      </form>`;
    document.body.classList.add("trancado");

    const f = this.el.querySelector("form");
    f.onsubmit = async ev => {
      ev.preventDefault();
      const b = f.querySelector(".porta-ok");
      b.disabled = true; b.textContent = "Entrando…";
      try {
        await Banco.entrar(f.elements.email.value.trim(), f.elements.senha.value);
        await this.abrir();
      } catch (e) {
        this.mostrar(e.message);
        f.elements.email.value = f.elements.email.value;
      }
    };
    f.elements.email.focus();
  },

  /* Entrou: carrega cadastro, traz as inspeções do banco e destranca.

     Falha ao buscar as inspeções NÃO tranca de volta. Quem entrou,
     entrou: mandá-lo para a tela de login por causa de uma consulta que
     não respondeu faria parecer que a senha estava errada. Abre o painel
     com o que houver e avisa — dá para tentar de novo no ⟳ Sincronizar. */
  async abrir() {
    if (this.el) this.el.innerHTML =
      `<div class="porta-caixa"><p class="porta-txt">Carregando o painel…</p></div>`;
    await Cadastros.carregar();
    let recado = null;
    try {
      const ok = await Sincronia.sincronizar();
      if (!ok) recado = Sincronia.erro;
    } catch (e) {
      recado = e.message;
    }
    if (this.el) { this.el.remove(); this.el = null; }
    document.body.classList.remove("trancado");
    render();
    if (paginaAtual === "ajustes" || paginaAtual === "insp") Ajustes.render();
    if (recado) this.avisarFalha(recado);
  },

  /* Faixa no topo: o painel abriu, mas está mostrando só o histórico
     do arquivo. Sem isso o número apareceria menor sem explicação. */
  avisarFalha(motivo) {
    const d = document.createElement("div");
    d.className = "porta-falha";
    d.innerHTML = `<b>As inspeções não vieram do banco.</b> O painel está
      mostrando apenas o histórico. Motivo: ${esc(motivo)}.
      Tente de novo em Ajustes, no botão ⟳ Sincronizar.
      <button aria-label="Fechar">✕</button>`;
    d.querySelector("button").onclick = () => d.remove();
    document.body.appendChild(d);
  },

  /* Saiu: tranca de novo e apaga o que estava na tela. */
  trancar() {
    Banco.sair();
    Sincronia.esquecer();
    this.mostrar();
  }
};

/* O painel só abre com login. Se já houver sessão guardada, entra direto;
   senão, mostra a porta. */
if (Banco.autenticado()) {
  Porta.abrir().catch(() => Porta.mostrar("A sessão expirou. Entre de novo."));
} else {
  Porta.mostrar();
}

/* ============================================================
   EXPORTAR A PÁGINA — PNG e PDF

   Sem biblioteca: o painel é um arquivo só e não carrega dependência
   externa. O truque é embrulhar o HTML da página dentro de um <svg>
   com <foreignObject> e mandar o navegador rasterizar. Funciona porque
   TODA imagem daqui é data: URI (logo, ícone, foto do pódio) — imagem de
   outro domínio contaminaria o canvas e o toBlob seria recusado.

   O PDF sai da mesma imagem, numa folha deitada. É de propósito: PDF
   gerado do DOM quebraria o posicionamento absoluto da tela de 1510x720,
   e o que se quer aqui é o gráfico como ele aparece.

   Limite conhecido: a fonte Open Sans vem do Google e NÃO carrega dentro
   do SVG rasterizado — o texto sai na fonte de sistema. O desenho, as
   cores e os números ficam idênticos.
   ============================================================ */
const LARGURA_EXPORT = 1510, ALTURA_EXPORT = 720;

function cssDoPainel() {
  return [...document.querySelectorAll("style")].map(s => s.textContent).join("\n");
}

async function imagemDaPagina(escala) {
  const pg = canvas.querySelector(".pagina.ativa");
  if (!pg) throw new Error("nenhuma página aberta");

  /* Três modos, do mais específico para o mais geral:
     1. .export-marcado  — a página escolhe PEDAÇOS (Jornada Segura: cabeçalho
        e os dois pódios). Eles são remontados numa coluna, porque na tela
        estão espalhados e no meio deles fica a tabela, que não vai.
     2. .alvo-export     — um quadro só é o conteúdo (PAINEL).
     3. sem marca        — a página inteira. */
  /* Visual ampliado manda em tudo: se há um aberto, ele É o conteúdo —
     quem clicou em baixar com um gráfico ampliado quer AQUELE gráfico,
     não a página atrás dele. Vale para os botões da barra de baixo e para
     os ⤓ PNG / ⤓ PDF do próprio quadro ampliado. */
  const ampl = pg.querySelector(".v.ampliado");
  const marcado = !ampl && pg.classList.contains("export-marcado");
  const alvo = ampl || pg.querySelector(".alvo-export") || pg;
  const soOQuadro = alvo !== pg;

  let copia;
  if (marcado) {
    copia = document.createElement("div");
    copia.className = "pagina ativa export-composto";
    const cards = [...pg.querySelectorAll(".card.export-junto")];
    if (cards.length) {
      const linha = document.createElement("div");
      linha.className = "export-cards";
      cards.forEach(c => {
        const k = c.cloneNode(true);
        k.style.cssText = "";        // solta da posição absoluta da tela
        linha.appendChild(k);
      });
      copia.appendChild(linha);
    }
    pg.querySelectorAll(".v.painel.export-junto").forEach(v => {
      const k = v.cloneNode(true);
      k.style.cssText = "position:relative;left:0;top:0;width:100%;height:auto";
      copia.appendChild(k);
    });
  } else {
    copia = alvo.cloneNode(true);
    /* Sem a classe o clone herda .pagina{display:none} e a imagem sai em branco. */
    copia.classList.add("ativa");
  }

  /* Os botões do quadro (ampliar, fechar, baixar) são controles da tela,
     não conteúdo: na imagem apareceriam como enfeite sem função. */
  copia.querySelectorAll(".v-ampliar,.v-baixar").forEach(n => n.remove());

  let larg = LARGURA_EXPORT, alt = ALTURA_EXPORT;
  if (soOQuadro) {
    /* UM QUADRO (o ampliado, ou o resumo do PAINEL).

       O tamanho é o que está na tela, e não uma medição com height:auto: o
       conteúdo do quadro é posicionado por absolute, então altura automática
       dava 25px — só o título — e o PNG do PAINEL saía uma tira. Defeito
       antigo, achado em 02/09/2026 ao ampliar o resumo.

       Ao tamanho da tela soma-se o que está fora da vista por rolagem: a
       imagem cresce até o conteúdo inteiro e a barra de rolagem não vai
       desenhada no arquivo. É o que faz a lista de polos sair completa e o
       gráfico por dia sair com todos os dias.

       A medida sai do elemento REAL: o clone está solto do documento e não
       tem layout para medir. */
    larg = alvo.offsetWidth; alt = alvo.offsetHeight;
    const corpoTela = alvo.querySelector(".corpo");
    const corpoCopia = copia.querySelector(".corpo");
    if (corpoTela && corpoCopia) {
      larg += Math.max(0, corpoTela.scrollWidth - corpoTela.clientWidth);
      alt  += Math.max(0, corpoTela.scrollHeight - corpoTela.clientHeight);
      corpoCopia.style.overflow = "visible";
      /* rolagem interna da lista também: sem isso a barra fina reaparece e
         a lista sai cortada dentro de um quadro já do tamanho certo */
      corpoCopia.querySelectorAll("*").forEach(n => {
        n.style.maxHeight = "none";
        if (n.style.overflow || n.style.overflowY) n.style.overflow = "visible";
      });

      /* Caixa de rolagem DENTRO do corpo, com o estilo vindo do CSS e não de
         style inline — a lista de "Equipes sem inspeção" é assim. O .corpo
         em si não rola (quem rola é a lista dentro dele), então a conta
         acima dava zero e a imagem saía com a lista cortada na altura da
         tela, mostrando 12 das 16 equipes.

         Percorre o corpo REAL e o clone em paralelo (têm a mesma estrutura)
         para saber onde há rolagem e quanto falta mostrar; no clone, solta
         a rolagem. A imagem cresce pela soma do que estava escondido. */
      const reais = alvo.querySelectorAll(".corpo *");
      const copias = corpoCopia.querySelectorAll("*");
      reais.forEach((r, i) => {
        const ov = getComputedStyle(r).overflowY;
        if (ov !== "auto" && ov !== "scroll") return;
        const falta = r.scrollHeight - r.clientHeight;
        if (falta > 0) alt += falta;
        if (copias[i]) { copias[i].style.overflow = "visible"; copias[i].style.maxHeight = "none"; }
      });
    }
    /* Tira o quadro da posição absoluta: no SVG ele começa em 0,0. */
    copia.style.position = "relative";
    copia.style.left = copia.style.top = "0";
    copia.style.width = larg + "px";
    copia.style.height = alt + "px";
  } else if (marcado) {
    larg = 620;
    copia.style.position = "relative";
    copia.style.left = copia.style.top = "0";
    copia.style.width = larg + "px";
    /* Aqui a altura automática VALE: a composição é uma coluna de pedaços
       clonados, que fluem de verdade. */
    copia.style.height = "auto";
    copia.querySelectorAll("*").forEach(n => {
      const ov = getComputedStyle(n).overflowY;
      if (ov === "auto" || ov === "scroll") {
        n.style.overflow = "visible";
        n.style.maxHeight = "none";
        n.style.height = "auto";
      }
    });
    const medidor = document.createElement("div");
    medidor.style.cssText = `position:fixed;left:-10000px;top:0;width:${larg}px;visibility:hidden`;
    medidor.appendChild(copia);
    document.body.appendChild(medidor);
    alt = Math.ceil(copia.getBoundingClientRect().height) || ALTURA_EXPORT;
    medidor.remove();
  }

  const xml = new XMLSerializer().serializeToString(copia);
  /* Variáveis CSS definidas por código no <html> não chegam aqui: dentro do
     SVG a raiz é esta div. Sem repassar, o pódio saía sem a foto de fundo. */
  /* Vai no <style>, NUNCA no atributo style: o valor é url("data:…"), com
     aspas dentro, e num atributo isso fecha o atributo antes da hora. O SVG
     virava inválido e o navegador recusava a imagem inteira — o botão dizia
     "não conseguiu desenhar a página". */
  const foto = getComputedStyle(document.documentElement).getPropertyValue("--foto-podio");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${larg}" height="${alt}">
    <foreignObject x="0" y="0" width="100%" height="100%">
      <div xmlns="http://www.w3.org/1999/xhtml" class="export-raiz"
           style="position:relative;width:${larg}px;height:${alt}px;background:#fff">
        <style>${cssDoPainel()}
          ${foto ? `.export-raiz{--foto-podio:${foto}}` : ""}</style>${xml}
      </div>
    </foreignObject></svg>`;

  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await new Promise((ok, falha) => {
    img.onload = ok;
    img.onerror = () => falha(new Error("o navegador não conseguiu desenhar a página"));
  });

  const tela = document.createElement("canvas");
  // larg/alt, não as constantes: exportando só um quadro o tamanho é o dele
  tela.width = larg * escala;
  tela.height = alt * escala;
  const ctx = tela.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.drawImage(img, 0, 0, tela.width, tela.height);
  return tela;
}

function nomeDoArquivo(ext) {
  const hoje = new Date().toISOString().slice(0, 10);
  /* Com um gráfico ampliado o arquivo leva o nome DELE: baixar cinco
     visuais da mesma página geraria cinco "icit-2026-09-02.png". */
  const amp = document.querySelector(".pagina.ativa .v.ampliado .titulo");
  if (amp) return `${semAcento(amp.textContent).replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${hoje}.${ext}`;
  const p = PAGINAS.find(x => x.id === paginaAtual) || { nome: "painel" };
  return `${semAcento(p.nome).replace(/[^a-z0-9]+/g, "-")}-${hoje}.${ext}`;
}

async function baixarPNG(botao) {
  const antes = botao.textContent;
  botao.disabled = true; botao.textContent = "Gerando…";
  try {
    /* 2x: a imagem vai para apresentação e WhatsApp, onde 1510px de largura
       fica embaçado ao ampliar. */
    const tela = await imagemDaPagina(2);
    const url = await new Promise(ok => tela.toBlob(b => ok(URL.createObjectURL(b)), "image/png"));
    const a = document.createElement("a");
    a.href = url; a.download = nomeDoArquivo("png");
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {
    alert("Não deu para gerar a imagem: " + e.message);
  } finally {
    botao.disabled = false; botao.textContent = antes;
  }
}

async function baixarPDFPagina(botao) {
  const antes = botao.textContent;
  botao.disabled = true; botao.textContent = "Gerando…";
  try {
    const tela = await imagemDaPagina(2);
    const p = PAGINAS.find(x => x.id === paginaAtual) || { nome: "Painel" };
    /* A ORIENTAÇÃO segue o formato da imagem, e a imagem cabe INTEIRA na
       folha.

       Era "A4 landscape" fixo com img{width:100%}: um relatório em pé, de
       620x787, virava 35cm de altura numa folha de 21cm e o PDF saía cortado
       no meio do pódio, com o resto em branco. Quebrou nas duas páginas que
       exportam recorte — Jornada Segura e PAINEL. Achado em 27/08/2026, pelo
       print do próprio diálogo de impressão. */
    /* Só deita quando é claramente mais larga que alta. Uma imagem quase
       quadrada numa folha deitada fica limitada pela ALTURA e sai pequena, com
       tarjas brancas dos dois lados — em pé ela aproveita bem mais papel. */
    const deitada = tela.width / tela.height >= 1.25;
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
      <title>${esc(p.nome)}</title><style>
        @page { size: A4 ${deitada ? "landscape" : "portrait"}; margin: 8mm }
        html, body { height: 100%; margin: 0 }
        body { font: 10px Arial, sans-serif; color: #241f1a;
               display: flex; flex-direction: column }
        h1 { font-size: 13px; margin: 0 0 1px }
        .quando { margin: 0 0 6px; color: #7b7168; font-size: 9px }
        /* min-height:0 é o que deixa o flex ENCOLHER a imagem; sem ele o item
           usa o tamanho natural e estoura a folha de novo. */
        .folha { flex: 1 1 auto; min-height: 0; display: flex;
                 align-items: flex-start; justify-content: center }
        .folha img { max-width: 100%; max-height: 100%; object-fit: contain }
      </style></head><body>
      <h1>${esc(p.nome)} — Inspeções SESMT · Regional Oeste</h1>
      <p class="quando">Gerado em ${new Date().toLocaleString("pt-BR")}</p>
      <div class="folha"><img src="${tela.toDataURL("image/png")}" alt="${esc(p.nome)}"></div>
      </body></html>`;

    const q = document.createElement("iframe");
    q.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    q.srcdoc = html;
    q.onload = () => {
      q.contentWindow.focus();
      q.contentWindow.print();
      setTimeout(() => q.remove(), 60000);
    };
    document.body.appendChild(q);
  } catch (e) {
    alert("Não deu para gerar o PDF: " + e.message);
  } finally {
    botao.disabled = false; botao.textContent = antes;
  }
}
