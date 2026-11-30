/**
 * Captura as telas do painel e do app do SESMT em alta resolução e grava,
 * junto, a posição dos elementos que o vídeo destaca.
 * Saída: public/telas/<nome>.png e public/telas/telas.json.
 *
 * Uso:  node captura/capturar.mjs [url_base] [só_estas,telas]
 *   url_base = onde a pasta PROJETOS CLOUDE está sendo servida
 *              (padrão http://localhost:8777, a configuração "sesmt-local")
 *
 * NOMES FICTÍCIOS: o vídeo fica público no GitHub Pages, então antes de
 * fotografar cada pessoa do cadastro (inspetor, supervisor) ganha um nome
 * inventado, sempre o mesmo. Contas e e-mails também são de demonstração.
 * Nada é gravado no banco: login, contas e tratativas são simulados na página.
 *
 * Usa o Microsoft Edge instalado no Windows, sem janela.
 */
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const [, , BASE = "http://localhost:8777", FILTRO] = process.argv;
const PAINEL = BASE + "/painel-inspecoes/index.html";
const APP = BASE + "/app-inspecoes-publico/index.html";
const SAIDA = path.resolve("public/telas");
fs.mkdirSync(SAIDA, { recursive: true });
const ARQ_JSON = path.join(SAIDA, "telas.json");
const telas = fs.existsSync(ARQ_JSON) ? JSON.parse(fs.readFileSync(ARQ_JSON, "utf8")) : {};

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const DESKTOP = { width: 1600, height: 900, deviceScaleFactor: 2 };
const CELULAR = { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true };

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Retângulo de cada alvo, em fração da tela (0–1).
 *  "css|n" = o n-ésimo; "+css" = a união de todos; "@Texto" = pelo rótulo. */
async function medir(page, alvos) {
  return page.evaluate((alvos) => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const caixa = (sel) => {
      if (sel.startsWith("+")) {
        const rs = [...document.querySelectorAll(sel.slice(1))].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        if (!rs.length) return null;
        return { left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)),
                 right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
      }
      let el;
      if (sel.startsWith("@")) {
        const t = sel.slice(1);
        el = [...document.querySelectorAll("button, a, label, h2, h3")].find((e) => e.textContent.trim().startsWith(t));
      } else {
        const k = sel.lastIndexOf("|");
        const css = k >= 0 ? sel.slice(0, k) : sel;
        el = document.querySelectorAll(css)[Number(k >= 0 ? sel.slice(k + 1) : 0)];
      }
      return el ? el.getBoundingClientRect() : null;
    };
    const out = {};
    for (const [k, sel] of Object.entries(alvos)) {
      const r = caixa(sel);
      if (!r) continue;
      const x = Math.max(0, r.left);
      const y = Math.max(0, r.top);
      out[k] = [x / W, y / H, (Math.min(W, r.right) - x) / W, (Math.min(H, r.bottom) - y) / H].map(
        (v) => Math.round(v * 10000) / 10000,
      );
    }
    return out;
  }, alvos);
}

/* ------------------------------------------------------------------ */
/* Painel: entra sem login (histórico do arquivo), troca os nomes e     */
/* simula o que no uso real vem do banco.                               */
/* ------------------------------------------------------------------ */
async function prepararPainel(page, hash = "painel") {
  await page.setViewport(DESKTOP);
  await page.goto(`${PAINEL}?captura=${Date.now()}#${hash}`, { waitUntil: "networkidle0" });
  await page.evaluate(async () => {
    await Porta.abrir();
    await new Promise((r) => setTimeout(r, 1500));

    /* ---- nomes fictícios, sempre os mesmos ---- */
    const FICT = ["Marcos", "Paulo", "Rita", "Carlos", "Bruno", "Diego", "Fábio", "Lucas", "Renato",
      "Sérgio", "Tiago", "Vítor", "André", "Caio", "Davi", "Elias", "Igor", "Júlio", "Leandro",
      "Otávio", "Nelson", "Rafael", "Simone", "Wagner", "Ivo", "Cláudio", "Raul", "Hugo"];
    const reais = new Set();
    Cadastros.inspetores.forEach((i) => i.inspetor && reais.add(i.inspetor));
    Cadastros.equipes.forEach((e) => e.supervisor && reais.add(e.supervisor));
    INSPECOES.forEach((r) => r[1] && reais.add(r[1]));
    const mapa = new Map([...reais].sort().map((n, k) =>
      [n, FICT[k % FICT.length] + (k >= FICT.length ? " " + (Math.floor(k / FICT.length) + 1) : "")]));
    const t = (n) => mapa.get(n) || n;
    Cadastros.inspetores.forEach((i) => { i.inspetor = t(i.inspetor); i.nomes_anteriores = []; });
    Cadastros.equipes.forEach((e) => { e.supervisor = t(e.supervisor); e.nomes_anteriores = []; });
    Cadastros.acessos = {};
    INSPECOES.forEach((r) => { r[1] = t(r[1]); });
    Cadastros.aplicarNoModelo();

    /* ---- o que viria do banco: uuid, código da pergunta, modalidade ---- */
    let n = 0;
    FATO.forEach((r, k) => {
      UUID_POR_ID[r.id] = "uuid-" + r.id;
      (NC_BY_ID[r.id] || []).forEach((x) => { x[5] = "perg-" + n++; });
      if (k % 7 === 3) MODALIDADE_POR_INSPECAO[r.id] = "video";
    });
    reconstruirModelo();

    /* ---- tratativas de demonstração: um terço resolvido ---- */
    const linhas = tratativasLinhas();
    const T = [];
    linhas.forEach((l, k) => {
      if (k % 3 !== 0) return;
      T.push({ inspecao: l.uuid, pergunta: l.cod, status: "resolvido",
        descricao: "Item corrigido na hora e equipe reorientada sobre o procedimento.",
        resolvido_em: "2026-09-02T15:20:00Z", resolvido_por_nome: "tst.seguranca@teccel.com.br" });
    });
    Banco.baixarTratativas = async () => ({ tratativas: T, fotos: [] });

    /* ---- contas de demonstração ---- */
    const contas = [
      { id: "adm", email: "admin.sesmt@teccel.com.br", nome: "Administrador SESMT", cargo: "Engenheiro de Segurança",
        telefone: "", nivel: "admin", inspetor: "", ativo: true, ultimo_acesso: "2026-11-30T08:10:00Z" },
      { id: "vis1", email: "gerencia.regional@teccel.com.br", nome: "Gerência Regional", cargo: "Gerente",
        telefone: "", nivel: "visualizador", inspetor: "", ativo: true, ultimo_acesso: "2026-11-28T17:40:00Z" },
    ].concat(Cadastros.inspetores.filter((i) => i.ativo).slice(0, 9).map((i, k) => ({
      id: "u" + k, email: i.inspetor.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, ".") + "@teccel.com.br",
      nome: i.inspetor, cargo: "", telefone: "", nivel: "inspetor", inspetor: i.inspetor, ativo: true,
      ultimo_acesso: k % 3 ? "2026-11-2" + (k % 9) + "T07:30:00Z" : null })));
    Cadastros.inspetores.forEach((i) => { i.user_id = contas.find((c) => c.inspetor === i.inspetor) ? "x" : null; });
    Banco.usuarios = async (acao) => (acao === "listar" ? { ok: true, lista: JSON.parse(JSON.stringify(contas)), eu: "adm" } : { ok: true });
    Banco.podeEditar = () => true;
    Banco.autenticado = () => true;
    Banco.usuario = "admin.sesmt@teccel.com.br";

    document.querySelectorAll(".porta-falha").forEach((x) => x.remove());
    render();
  });
  await espera(600);
}

async function irPara(page, id, extra) {
  await page.evaluate(async (id, extra) => {
    /* Janela ou quadro ampliado da captura anterior não pode vazar para esta. */
    if (typeof fecharAmpliado === "function") fecharAmpliado();
    document.querySelectorAll(".aj-fundo, .vt-fundo").forEach((x) => x.remove());
    irPara(id);
    await new Promise((r) => setTimeout(r, 500));
    if (extra) await new Function("return (async () => {" + extra + "})()")();
    document.querySelectorAll(".porta-falha, .tut-raiz, .tut-menu").forEach((x) => x.remove());
  }, id, extra || "");
  await espera(900);
}

const TELAS = [
  {
    nome: "login",
    tipo: "painel-porta",
    acoes: async (p) => {
      await p.setViewport(DESKTOP);
      await p.goto(`${PAINEL}?captura=${Date.now()}`, { waitUntil: "networkidle0" });
      await espera(800);
      await p.evaluate(() => {
        const e = document.querySelector(".porta input[type=email]");
        if (e) e.value = "inspetor@teccel.com.br";
        const s = document.querySelector(".porta input[type=password]");
        if (s) s.value = "senha1234";
      });
    },
    alvos: { form: ".porta-caixa", entrar: ".porta button[type=submit]" },
  },
  {
    nome: "painel", pagina: "painel",
    acoes: async (p) => irPara(p, "painel"),
    alvos: { menu: "+.pagina.ativa .menu-btn", resumo: ".pagina.ativa .alvo-export", pilulas: ".pagina.ativa .rp-sel",
             abas: ".abas", tutorial: ".abas .tut-botao" },
  },
  {
    nome: "taxa", pagina: "taxa",
    acoes: async (p) => irPara(p, "taxa"),
    alvos: { filtros: ".pagina.ativa .faixa-slicers", mes: ".pagina.ativa .slicer[data-campo='mes'] > button",
             sesmt: "#pg-taxa .v.painel|0", oper: "#pg-taxa .v.painel|1", seminsp: "#pg-taxa .v.painel|4",
             limpar: ".pagina.ativa .limpar" },
  },
  {
    nome: "taxa-filtro", pagina: "taxa",
    acoes: async (p) => irPara(p, "taxa", `
      const s = document.querySelector(".pagina.ativa .slicer[data-campo='mes'] > button"); s.click();`),
    alvos: { lista: ".slicer.aberto .lista", limpar: ".pagina.ativa .limpar" },
  },
  { nome: "ranking", pagina: "ranking", acoes: async (p) => irPara(p, "ranking"), alvos: { tabela: "#pg-ranking .v.painel" } },
  { nome: "avanco", pagina: "avanco", acoes: async (p) => irPara(p, "avanco"),
    alvos: { taxa: "#pg-avanco .v.painel|0", icit: "#pg-avanco .v.painel|1" } },
  { nome: "icit", pagina: "icit", acoes: async (p) => irPara(p, "icit"),
    alvos: { insp: "#pg-icit .v.painel|0", cat: "#pg-icit .v.painel|1", top: "#pg-icit .v.painel|2" } },
  { nome: "dia", pagina: "dia", acoes: async (p) => irPara(p, "dia"), alvos: { grafico: "#pg-dia .v.painel" } },
  { nome: "jornada", pagina: "jornada", acoes: async (p) => irPara(p, "jornada"),
    alvos: { tabela: "#pg-jornada .v.painel|0", podio: "#pg-jornada .v.painel|1", piores: "#pg-jornada .v.painel|2" } },
  {
    nome: "ampliado", pagina: "taxa",
    acoes: async (p) => irPara(p, "taxa", `
      document.querySelector("#pg-taxa .v.painel .v-ampliar").click();
      await new Promise(r => setTimeout(r, 700));`),
    alvos: { quadro: ".v.ampliado", baixar: ".v.ampliado .v-baixar" },
  },
  {
    nome: "inspecoes", pagina: "insp",
    acoes: async (p) => irPara(p, "insp", `Ajustes.secao = "inspecoes"; Ajustes.render();`),
    alvos: { tabela: ".pagina.ativa .aj-tabela", modo: ".pagina.ativa .aj-modo", filtros: ".pagina.ativa .aj-filtros",
             baixar: ".pagina.ativa .aj-novo" },
  },
  {
    nome: "ficha", pagina: "insp",
    acoes: async (p) => irPara(p, "insp", `
      Ajustes.secao = "inspecoes"; Ajustes.render();
      const r = FATO.slice().reverse().find(x => (NC_BY_ID[x.id] || []).length >= 2) || FATO[0];
      Ajustes.verInspecao(r);
      await new Promise(r => setTimeout(r, 600));`),
    alvos: { janela: ".aj-ficha .aj-dialogo" },
  },
  {
    nome: "tratativas", pagina: "insp",
    acoes: async (p) => irPara(p, "insp", `
      Ajustes.secao = "tratativas"; Ajustes.tratEm = null; await Ajustes.carregarTratativas();`),
    alvos: { tabela: ".pagina.ativa .aj-tabela", pilulas: ".pagina.ativa .trat-pilulas" },
  },
  {
    nome: "tratar", pagina: "insp",
    acoes: async (p) => irPara(p, "insp", `
      Ajustes.secao = "tratativas"; Ajustes.tratEm = null; await Ajustes.carregarTratativas();
      const r = Ajustes.linhasVisiveis().find(x => x.situacao === "Pendente");
      Ajustes.abrirTratativa(r);
      await new Promise(r => setTimeout(r, 400));
      const f = [...document.querySelectorAll(".aj-fundo")].pop().querySelector("form");
      f.status.value = "resolvido";
      f.descricao.value = "Cinto do banco traseiro trocado e equipe orientada no mesmo dia.";`),
    alvos: { janela: ".aj-fundo .aj-dialogo" },
  },
  {
    nome: "usuarios", pagina: "ajustes",
    acoes: async (p) => irPara(p, "ajustes", `
      Ajustes.secao = "usuarios"; Ajustes.usuariosEm = null; await Ajustes.carregarUsuarios();`),
    alvos: { abas: ".pagina.ativa .aj-abas", tabela: ".pagina.ativa .aj-tabela" },
  },
  {
    nome: "usuario-form", pagina: "ajustes",
    acoes: async (p) => irPara(p, "ajustes", `
      Ajustes.secao = "usuarios"; Ajustes.usuariosEm = null; await Ajustes.carregarUsuarios();
      Ajustes.abrirUsuario(Ajustes.usuarios.find(u => u.nivel === "inspetor" && u.cad));
      await new Promise(r => setTimeout(r, 400));
      const d = [...document.querySelectorAll(".aj-fundo .aj-dialogo")].pop();
      const c = d.querySelector(".aj-cadastro"); if (c) d.scrollTop = c.offsetTop - 60;`),
    alvos: { janela: ".aj-fundo .aj-dialogo" },
  },

  /* ---------------- app do celular ---------------- */
  { nome: "app-inicio", celular: true, acoes: async (p) => prepararApp(p, "inicio") },
  { nome: "app-equipe", celular: true, acoes: async (p) => prepararApp(p, "equipe") },
  { nome: "app-perguntas", celular: true, acoes: async (p) => prepararApp(p, "perguntas") },
  { nome: "app-fim", celular: true, acoes: async (p) => prepararApp(p, "fim") },
];

/* App: sem login de verdade. Sessão, departamentos, equipes e perguntas de
   demonstração; a rede é desligada (api() devolve vazio) para nada sair. */
async function prepararApp(page, qual) {
  await page.setViewport(CELULAR);
  await page.goto(`${APP}?captura=${Date.now()}`, { waitUntil: "networkidle0" });
  await espera(900);
  await page.evaluate(async (qual) => {
    try { localStorage.clear(); } catch (e) {}
    window.api = async () => [];
    Sessao.inspetor = "Marcos"; Sessao.uid = "demo";
    App.semSinal = false;
    App.departamentos = [
      { codigo: "DEOP", nome: "DEOP" }, { codigo: "DECP", nome: "DECP" },
      { codigo: "DCMD_PODA", nome: "DCMD PODA" }, { codigo: "DCMD_CM", nome: "DCMD C&M" },
      { codigo: "DCMD_LV", nome: "DCMD LINHA VIVA" }, { codigo: "DESC", nome: "DESC" }];
    App.tipos = [{ tipo: "LM", departamento: "DCMD_CM" }, { tipo: "MAN", departamento: "DCMD_CM" }];
    const sup = ["Paulo", "Rita", "Bruno", "Diego"];
    App.equipes = ["CNT 01", "CNT 02", "CNT 03", "CNT 06", "CNT 07", "CNT 08", "MNT 01 PTS", "MNT 02 CTR"]
      .map((e, k) => ({ equipe: e, tipo: k < 6 ? "LM" : "MAN", supervisor: sup[k % sup.length] }));
    const P = [
      "A área de trabalho foi isolada e sinalizada corretamente?",
      "Foi realizada a APR antes do início das atividades?",
      "Os EPIs para risco elétrico foram utilizados em boas condições de uso?",
      "O cinto de segurança foi utilizado durante o deslocamento?",
      "Em caso de desligamento da rede, todos os aterramentos foram instalados?",
      "As ferramentas foram içadas e descidas com corda e carretilha?",
      "Os veículos utilizados estão em boas condições de uso?",
    ].map((t, k) => ({ codigo: "p" + k, texto: t }));
    App.departamentos.forEach((d) => { App.perguntas[d.codigo] = P; });
    const cm = App.departamentos[3];
    if (qual === "inicio") { App.modalidade = null; await telaInicio(); }
    if (qual === "equipe") { App.modalidade = "campo"; telaEquipe(cm); }
    if (qual === "perguntas" || qual === "fim") {
      App.modalidade = "campo";
      await abrirPerguntas(cm, "CNT 02", "2026-11-30", "QFD8E92", "");
      Object.assign(App.rascunho.respostas, { p0: "conforme", p1: "conforme", p2: "nao_conforme", p3: "conforme", p4: "na" });
      App.rascunho.desvios = "Luva isolante com desgaste no dorso; substituída antes de começar.";
      if (qual === "perguntas") telaPerguntas();
      else telaFim(App.rascunho, true);
    }
    document.querySelectorAll(".recado.aviso").forEach((r) => { if (/sinal/i.test(r.textContent) && qual !== "fim") r.remove(); });
    window.scrollTo(0, 0);
  }, qual);
  await espera(700);
}

/* ------------------------------------------------------------------ */
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--hide-scrollbars"] });
const page = await browser.newPage();
const so = FILTRO ? FILTRO.split(",") : null;
let painelPronto = false;

for (const t of TELAS) {
  if (so && !so.includes(t.nome)) continue;
  console.log("tela:", t.nome);
  if (!t.celular && t.tipo !== "painel-porta" && !painelPronto) { await prepararPainel(page); painelPronto = true; }
  if (t.celular || t.tipo === "painel-porta") painelPronto = false;
  await t.acoes(page);
  const arquivo = `${t.nome}.png`;
  /* Celular: a tela é mais comprida que o aparelho, e o vídeo a rola. Em vez
     de fullPage (que deixa o rodapé fixo pintado no meio da imagem), a janela
     cresce até a altura do conteúdo — o rodapé fica no fim, onde é o lugar dele. */
  let dim = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
  if (t.celular) {
    await page.setViewport({ ...CELULAR, height: Math.max(CELULAR.height, dim[1]) });
    await espera(400);
    dim = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
  }
  await page.screenshot({ path: path.join(SAIDA, arquivo) });
  const vp = t.celular ? CELULAR : DESKTOP;
  telas[t.nome] = {
    arquivo,
    largura: vp.width * vp.deviceScaleFactor,
    altura: (t.celular ? dim[1] : vp.height) * vp.deviceScaleFactor,
    celular: !!t.celular,
    pagina: t.pagina || null,
    alvos: t.alvos ? await medir(page, t.alvos) : {},
  };
  const faltam = Object.keys(t.alvos || {}).filter((k) => !telas[t.nome].alvos[k]);
  if (faltam.length) console.warn("  (alvos não encontrados)", faltam.join(", "));
}
fs.writeFileSync(ARQ_JSON, JSON.stringify(telas, null, 2));
await browser.close();
console.log("ok:", Object.keys(telas).length, "telas");
