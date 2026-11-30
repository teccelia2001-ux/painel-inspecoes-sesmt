/* ============================================================
   TUTORIAL — vídeo do sistema e passo a passo de cada página

   O mesmo desenho do sistema de Programação (30/11/2026): um botão
   "❓ Tutorial" sempre à mão, que abre um menu com duas opções —

     ▶️ Vídeo tutorial        — o sistema inteiro, painel e app, com capítulos;
     🧭 Passo a passo desta tela — ilumina cada parte da página aberta e explica,
                                  e em alguns passos espera a pessoa FAZER.

   O botão mora na barra de baixo, ao lado de PNG/PDF: no painel ela existe
   em todas as páginas e nunca sai da tela, inclusive no celular.

   Quem não é administrador (inspetor, visualizador) recebe o passo a passo
   da página sozinho na primeira visita — é quem mais precisa e quem menos
   vai procurar o botão. Uma vez por página, por aparelho.
   ============================================================ */

/* Os dados do vídeo (duração e capítulos) vêm de tutorialVideo.js, gerado
   pelo video-tutorial/ junto com o MP4. Sem ele, o menu só oferece o passo a
   passo. */
const TUT_VIDEO = typeof TUTORIAL_VIDEO !== "undefined" ? TUTORIAL_VIDEO : null;

const tutDica = t => `<p class="tut-dica">${t}</p>`;
const tutAbertura = (titulo, texto) => ({
  titulo,
  corpo: `<p>${texto}</p>${tutDica("Use as setas ← → do teclado, ou <b>Esc</b> para sair.")}`
});
/* O quadro de um gráfico, a partir do corpo guardado em R. */
const tutQuadro = nome => () => R[nome] && R[nome].closest(".v");

/* Passos comuns às páginas de gráfico: os números do topo, os filtros (com
   prática), o ampliar e a exportação. */
const tutPassosGraficos = () => [
  {
    alvo: ".pagina.ativa .card",
    titulo: "Os números do período",
    corpo: "<p>Os cartões do alto resumem a página com os filtros que estiverem "
      + "ligados. Passe o mouse sobre uma sigla para ver o que ela quer dizer.</p>"
  },
  {
    alvo: ".pagina.ativa .faixa-slicers",
    titulo: "Os filtros",
    corpo: "<p>Ano, mês, semana, departamento, polo, inspetor, função e equipe. "
      + "Dá para marcar <b>mais de uma opção</b> em cada um.</p>"
      + tutDica("Os filtros valem para <b>todas</b> as páginas, e o período escolhido "
      + "aparece no título de cada quadro — inclusive no PNG e no PDF.")
  },
  {
    alvo: ".pagina.ativa .faixa-slicers .slicer[data-campo='mes'] > button",
    titulo: "Experimente: abra o filtro Mês",
    corpo: "<p>Clique no filtro <b>Mês</b> para ver a lista. Marque um mês, ou "
      + "clique fora para fechar sem mudar nada.</p>",
    espera: { evento: "click" }
  },
  {
    alvo: ".pagina.ativa .limpar",
    titulo: "Voltar a ver tudo",
    corpo: "<p><b>Limpar filtros</b> desliga todos de uma vez.</p>"
  },
  {
    alvo: ".pagina.ativa .v.painel",
    titulo: "Ampliar um quadro",
    corpo: "<p>Passe o mouse sobre qualquer quadro: no canto aparece o <b>⤢</b>. "
      + "Ele abre o quadro em tela cheia, com letra maior, e ali há o "
      + "<b>⭳ PNG</b> e o <b>⭳ PDF</b> só daquele quadro.</p>"
  },
  {
    alvo: ".abas .exportar",
    titulo: "Baixar a página",
    corpo: "<p><b>⭳ PNG</b> e <b>⭳ PDF</b> aqui embaixo salvam a página inteira, "
      + "do jeito que está na tela — bom para mandar no WhatsApp ou levar para a reunião.</p>"
  }
];

const TUT_PASSOS = {
  painel: [
    tutAbertura("Bem-vindo ao Painel de Inspeções",
      "Aqui ficam os números das inspeções de segurança feitas pelo SESMT e pela "
      + "operação: quantas foram feitas, contra a meta, e o que foi encontrado em campo. "
      + "Este passo a passo leva cerca de um minuto."),
    {
      alvo: ".pagina.ativa .menu-btn",
      titulo: "O menu",
      corpo: "<p>Cada botão abre uma página do painel: Taxa de Contato, Ranking, "
        + "Avanço Mensal, ICIT, Inspeções por dia e Jornada Segura.</p>"
    },
    {
      alvo: ".pagina.ativa .alvo-export",
      titulo: "O resumo geral",
      corpo: "<p>O quadro da direita resume tudo de uma vez — <b>sem filtros</b>. "
        + "Nas pílulas do alto dá para ver o resumo por polo, por inspetor ou por equipe.</p>"
    },
    {
      alvo: ".abas",
      titulo: "A barra de baixo",
      corpo: "<p>As mesmas páginas, a um clique, em qualquer tela. À direita ficam o "
        + "<b>⭳ PNG</b> e o <b>⭳ PDF</b> da página aberta e o <b>⟳ Atualizar</b>, que "
        + "busca a versão mais nova do painel.</p>"
    },
    {
      alvo: ".tut-botao",
      titulo: "Ajuda em qualquer tela",
      corpo: "<p>Este botão abre o <b>vídeo tutorial</b> do sistema inteiro — painel e app "
        + "do celular — e o passo a passo da página em que você estiver.</p>"
    }
  ],

  taxa: [
    tutAbertura("Taxa de Contato",
      "Quantas inspeções cada inspetor fez, contra a meta dele. A página é dividida "
      + "em dois blocos: SESMT (técnicos e engenheiros de segurança) e OPERAÇÃO "
      + "(supervisores e coordenadores)."),
    ...tutPassosGraficos().slice(0, 3),
    {
      alvo: tutQuadro("taxaSesmt"),
      titulo: "Realizado x meta",
      corpo: "<p>A coluna <b>cinza</b> é a meta, a <b>laranja</b> é o que foi feito, e a "
        + "linha azul é a porcentagem da meta já cumprida.</p>"
    },
    {
      alvo: tutQuadro("taxaSemInsp"),
      titulo: "Equipes sem inspeção",
      corpo: "<p>As equipes que <b>ninguém visitou</b> no período, agrupadas por supervisor, "
        + "com a data da última inspeção de cada uma. Amplie (⤢) para agrupar por "
        + "departamento.</p>"
    },
    ...tutPassosGraficos().slice(3)
  ],

  ranking: [
    tutAbertura("Ranking de inspetores",
      "Quem mais inspecionou no período, com a meta e a porcentagem atingida."),
    ...tutPassosGraficos().slice(0, 3),
    {
      alvo: tutQuadro("rkTabela"),
      titulo: "A ordem do ranking",
      corpo: "<p>Vem primeiro quem fez <b>mais inspeções</b>. Empatando, fica à frente "
        + "quem tinha a meta mais exigente.</p>"
    },
    ...tutPassosGraficos().slice(3)
  ],

  avanco: [
    tutAbertura("Avanço Mensal",
      "A evolução mês a mês: a taxa de contato e o ICIT de cada mês, e o total do período."),
    ...tutPassosGraficos().slice(0, 3),
    {
      alvo: tutQuadro("avTaxa"),
      titulo: "Mês a mês",
      corpo: "<p>Cada grupo de colunas é um mês. A linha mostra se a porcentagem da meta "
        + "está subindo ou caindo.</p>"
    },
    {
      alvo: tutQuadro("avIcit"),
      titulo: "O ICIT de cada mês",
      corpo: "<p>ICIT é o Índice de Conformidade de Inspeção em Turmas: das visitas "
        + "feitas, quantas não encontraram <b>nenhum</b> problema. Quanto maior, melhor.</p>"
    },
    ...tutPassosGraficos().slice(3)
  ],

  icit: [
    tutAbertura("ICIT e inconformidades",
      "O que as inspeções encontraram: a conformidade por inspetor, por equipe e por "
      + "tipo de serviço, e quais itens mais reprovam."),
    ...tutPassosGraficos().slice(0, 3),
    {
      alvo: tutQuadro("icCat"),
      titulo: "Por categoria",
      corpo: "<p>As não conformidades separadas em Procedimentos, Veículos e EPI/EPC.</p>"
    },
    {
      alvo: tutQuadro("icTop"),
      titulo: "As que mais aparecem",
      corpo: "<p>Os cinco itens do checklist que mais reprovaram no período — por onde "
        + "começar a orientação das equipes.</p>"
    },
    ...tutPassosGraficos().slice(3)
  ],

  dia: [
    tutAbertura("Inspeções por dia",
      "Quantas inspeções foram feitas em cada dia, e quantas delas encontraram não conformidade."),
    ...tutPassosGraficos().slice(0, 3),
    {
      alvo: tutQuadro("diChart"),
      titulo: "Dia a dia",
      corpo: "<p>A coluna laranja é o total do dia; a vermelha, as visitas com não "
        + "conformidade. A linha é a porcentagem com problema.</p>"
        + tutDica("Com o ano inteiro o gráfico fica largo: no celular ele rola para o lado.")
    },
    ...tutPassosGraficos().slice(3)
  ],

  jornada: [
    tutAbertura("Jornada Segura",
      "A pontuação das equipes. Cada equipe começa o mês com 100 pontos e perde a cada "
      + "não conformidade: Leve −1, Média −5, Gravíssimo −10."),
    ...tutPassosGraficos().slice(0, 3),
    {
      alvo: tutQuadro("joTabela"),
      titulo: "A tabela de pontos",
      corpo: "<p>Todas as equipes do período, da maior para a menor pontuação. Passe o "
        + "mouse no cabeçalho para ver o que cada coluna quer dizer.</p>"
    },
    {
      alvo: tutQuadro("joPodio"),
      titulo: "O pódio das melhores",
      corpo: "<p>Só sobe ao pódio quem teve <b>pelo menos uma inspeção do SESMT</b> no "
        + "período. Empatando nos pontos, fica à frente quem teve mais visitas sem "
        + "nenhuma não conformidade.</p>"
        + tutDica("Passe o mouse (ou toque) em cada equipe empatada para ver a conta dela.")
    },
    {
      alvo: tutQuadro("joPiores"),
      titulo: "As que precisam de atenção",
      corpo: "<p>As menores pontuações, uma equipe por linha, com as não conformidades "
        + "de cada uma — pelo mesmo critério de desempate, lido ao contrário.</p>"
    },
    ...tutPassosGraficos().slice(3)
  ],

  insp: [
    tutAbertura("Inspeções",
      "Cada inspeção feita, com as não conformidades, as fotos e o relato do inspetor — "
      + "e, na aba Tratativas, o que foi feito para corrigir cada problema."),
    {
      alvo: ".pagina.ativa .aj-abas",
      titulo: "Três abas",
      corpo: "<p><b>Inspeções</b>: as enviadas. <b>Rascunhos</b>: as começadas no app e "
        + "ainda não enviadas, que não contam em número nenhum. <b>Tratativas</b>: a "
        + "correção de cada não conformidade.</p>"
    },
    {
      alvo: ".pagina.ativa .aj-modo",
      titulo: "Dois jeitos de ver",
      corpo: "<p><b>Por inspeção</b>: uma linha por visita. <b>Por não conformidade</b>: "
        + "uma linha por problema encontrado — o jeito certo para filtrar por gravidade "
        + "e imprimir.</p>"
    },
    {
      alvo: ".pagina.ativa .aj-filtros",
      titulo: "Filtros desta lista",
      corpo: "<p>Ano, mês, polo, equipe, inspetor, gravidade, departamento, tipo de "
        + "equipe e <b>modalidade</b> (de campo ou de vídeo), além da busca por texto.</p>"
    },
    {
      alvo: ".pagina.ativa .aj-tabela tbody tr",
      titulo: "Abra uma inspeção",
      corpo: "<p>Clique numa linha para ver a inspeção inteira: todas as não "
        + "conformidades, o relato, a placa e as fotos.</p>"
        + tutDica("O ⭳ no começo da linha baixa só aquela inspeção em PDF, com as fotos.")
    },
    {
      alvo: ".pagina.ativa .aj-novo",
      titulo: "Baixar a lista",
      corpo: "<p><b>⭳ Baixar PDF</b> imprime o que estiver na tela, já com os filtros.</p>"
    },
    {
      alvo: ".pagina.ativa .aj-abas button[data-sec='tratativas']",
      titulo: "Tratativas",
      corpo: "<p>Aqui cada não conformidade pode ser marcada como <b>resolvida</b>, com o "
        + "que foi feito e fotos da correção. As pílulas de categoria mostram quantas "
        + "ainda estão pendentes.</p>"
    }
  ],

  ajustes: [
    tutAbertura("Ajustes",
      "O cadastro do sistema: as equipes, os usuários e as perguntas do checklist. "
      + "Só o administrador altera; os demais veem."),
    {
      alvo: ".pagina.ativa .aj-abas",
      titulo: "As abas do cadastro",
      corpo: "<p><b>Equipes</b>: supervisor, tipo, departamento e pontos de cada equipe. "
        + "<b>Usuários</b>: quem entra no painel e no app, com o nível de cada um. "
        + "<b>Perguntas</b>: a gravidade de cada item do checklist.</p>"
    },
    {
      alvo: ".pagina.ativa .aj-abas button[data-sec='usuarios']",
      titulo: "Os níveis de acesso",
      corpo: "<p><b>Administrador</b> edita e usa todas as ferramentas. <b>Inspetor do "
        + "app</b> faz inspeção pelo celular e vê o painel. <b>Visualizador</b> só vê.</p>"
        + tutDica("Do inspetor também ficam ali a função, o polo e a meta mensal.")
    },
    {
      alvo: ".pagina.ativa .aj-filtros",
      titulo: "Filtros e busca",
      corpo: "<p>Cada aba tem os filtros dela. A contagem à direita diz quantos registros "
        + "aparecem.</p>"
    },
    {
      alvo: ".pagina.ativa .aj-novo",
      soAdmin: true,
      titulo: "Cadastrar",
      corpo: "<p>O botão do canto cria um registro novo na aba aberta. Para editar ou "
        + "apagar, use os botões no começo de cada linha.</p>"
    }
  ]
};

/* ---------- motor ---------- */
const Tutorial = {
  raiz: null, i: 0, passos: null, chave: null, feito: false, medidor: null, espera: null,

  alvo(p) {
    if (!p || !p.alvo) return null;
    try {
      const el = typeof p.alvo === "function" ? p.alvo() : document.querySelector(p.alvo);
      return el && (el.offsetParent !== null || el.getClientRects().length) ? el : null;
    } catch (e) { return null; }
  },

  visto: c => { try { return !!localStorage.getItem("sesmt.tutorial_visto_" + c); } catch (e) { return true; } },
  marcar: c => { try { localStorage.setItem("sesmt.tutorial_visto_" + c, "1"); } catch (e) {} },

  iniciar(chave) {
    /* Passo de botão que só o administrador vê não entra para os demais:
       apontaria para o vazio. */
    const passos = (TUT_PASSOS[chave] || []).filter(p => !p.soAdmin || Banco.podeEditar());
    if (!passos.length) return;
    this.sair(true);
    this.chave = chave; this.passos = passos; this.i = 0;
    this.raiz = document.createElement("div");
    this.raiz.className = "tut-raiz";
    this.raiz.setAttribute("role", "dialog");
    this.raiz.setAttribute("aria-label", "Passo a passo desta tela");
    document.body.appendChild(this.raiz);
    this.tecla = e => {
      if (e.key === "Escape") this.sair();
      else if (e.key === "ArrowRight") this.ir(this.i + 1);
      else if (e.key === "ArrowLeft") this.ir(this.i - 1);
    };
    document.addEventListener("keydown", this.tecla);
    this.medidor = setInterval(() => this.posicionar(), 250);
    this.aoRolar = () => this.posicionar();
    window.addEventListener("resize", this.aoRolar);
    window.addEventListener("scroll", this.aoRolar, true);
    this.ir(0);
  },

  sair(silencioso) {
    if (!this.raiz) return;
    clearInterval(this.medidor);
    clearTimeout(this.avanco);
    if (this.espera) document.removeEventListener(this.espera.evento, this.espera.fn, true);
    document.removeEventListener("keydown", this.tecla);
    window.removeEventListener("resize", this.aoRolar);
    window.removeEventListener("scroll", this.aoRolar, true);
    this.raiz.remove();
    this.raiz = null;
    if (!silencioso && this.chave) this.marcar(this.chave);
    /* o passo "abra o filtro Mês" pode ter deixado a lista aberta */
    document.querySelectorAll(".slicer.aberto").forEach(s => s.classList.remove("aberto"));
  },

  ir(n) {
    if (!this.raiz) return;
    clearTimeout(this.avanco);
    if (this.espera) document.removeEventListener(this.espera.evento, this.espera.fn, true);
    this.espera = null;
    this.i = Math.max(0, Math.min(this.passos.length - 1, n));
    this.feito = false;
    /* A lista do filtro aberta no passo de prática ficaria por cima do
       próximo passo, escondendo o que ele mostra. */
    document.querySelectorAll(".slicer.aberto").forEach(x => x.classList.remove("aberto"));
    const p = this.passos[this.i];
    const el = this.alvo(p);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
    if (p.espera) {
      const fn = e => {
        const alvo = this.alvo(p);
        if (!alvo || !alvo.contains(e.target)) return;
        this.feito = true;
        this.desenhar();
        this.avanco = setTimeout(() => this.ir(this.i + 1), p.espera.evento === "click" ? 1600 : 1800);
      };
      this.espera = { evento: p.espera.evento, fn };
      document.addEventListener(p.espera.evento, fn, true);
    }
    this.desenhar();
  },

  desenhar() {
    const p = this.passos[this.i];
    const n = this.passos.length, ultimo = this.i === n - 1;
    this.raiz.innerHTML = `
      <div class="tut-foco" hidden></div><div class="tut-escuro" hidden></div>
      <div class="tut-cartao">
        <div class="tut-topo"><span class="tut-passo">Passo ${this.i + 1} de ${n}</span>
          <button type="button" class="tut-x" aria-label="Fechar o passo a passo">×</button></div>
        <div class="tut-barra"><i style="width:${(this.i + 1) / n * 100}%"></i></div>
        <h3>${p.titulo}</h3>
        <div class="tut-corpo">${p.corpo}</div>
        <p class="tut-aviso" hidden>Este ponto não está aparecendo agora nesta tela. Toque em
          “Próximo” para seguir.</p>
        ${p.espera ? `<p class="tut-acao${this.feito ? " ok" : ""}">${this.feito
          ? "✓ Muito bem!" : "👆 Faça a ação no painel para continuar"}</p>` : ""}
        <div class="tut-botoes">
          <button type="button" class="tut-sec"${this.i === 0 ? " disabled" : ""}>Voltar</button>
          <button type="button" class="tut-prim">${ultimo ? "Concluir"
            : p.espera && !this.feito ? "Pular" : "Próximo"}</button>
        </div>
      </div>`;
    this.raiz.querySelector(".tut-x").onclick = () => this.sair();
    this.raiz.querySelector(".tut-sec").onclick = () => this.ir(this.i - 1);
    this.raiz.querySelector(".tut-prim").onclick = () => ultimo ? this.sair() : this.ir(this.i + 1);
    this.posicionar();
  },

  /* O cartão vai abaixo do alvo, senão acima, senão ao lado, senão no canto —
     nunca em cima do que está sendo explicado. */
  posicionar() {
    if (!this.raiz) return;
    const p = this.passos[this.i];
    const foco = this.raiz.querySelector(".tut-foco");
    const escuro = this.raiz.querySelector(".tut-escuro");
    const cartao = this.raiz.querySelector(".tut-cartao");
    const aviso = this.raiz.querySelector(".tut-aviso");
    const el = this.alvo(p);
    const W = window.innerWidth, H = window.innerHeight, M = 12;
    const larg = Math.min(380, W - 2 * M);
    cartao.style.width = larg + "px";
    cartao.classList.remove("centro");
    ["left", "top", "bottom"].forEach(k => { cartao.style[k] = ""; });
    aviso.hidden = !p.alvo || !!el;
    if (!el) {
      foco.hidden = true; escuro.hidden = false;
      cartao.classList.add("centro");
      return;
    }
    const r = el.getBoundingClientRect();
    const t = Math.max(r.top, 0), b = Math.min(r.bottom, H);
    const l = Math.max(r.left, 0), d = Math.min(r.right, W);
    foco.hidden = false; escuro.hidden = true;
    foco.classList.toggle("pulsa", !!p.espera && !this.feito);
    Object.assign(foco.style, { top: t - 4 + "px", left: l - 4 + "px",
      width: d - l + 8 + "px", height: Math.max(b - t, 0) + 8 + "px" });
    if (W <= 640) return;                    // no celular o cartão fica embaixo (CSS)
    const alturaC = cartao.offsetHeight || 220;
    const meio = Math.min(Math.max(l + (d - l) / 2 - larg / 2, M), W - larg - M);
    if (H - b > alturaC + 24) { cartao.style.left = meio + "px"; cartao.style.top = b + 14 + "px"; }
    else if (t > alturaC + 24) { cartao.style.left = meio + "px"; cartao.style.bottom = H - t + 14 + "px"; }
    else if (W - d > larg + 24) { cartao.style.left = d + 14 + "px"; cartao.style.top = Math.max(M, Math.min(t, H - alturaC - M)) + "px"; }
    else if (l > larg + 24) { cartao.style.left = l - larg - 14 + "px"; cartao.style.top = Math.max(M, Math.min(t, H - alturaC - M)) + "px"; }
    else { cartao.style.left = W - larg - M + "px"; cartao.style.bottom = M + 70 + "px"; }
  },

  /* Primeira visita de quem não administra: o passo a passo abre sozinho. */
  aoAbrirPagina(id) {
    if (this.raiz || !TUT_PASSOS[id]) return;
    if (!Banco.autenticado() || Banco.podeEditar() || this.visto(id)) return;
    clearTimeout(this.agendado);
    this.agendado = setTimeout(() => {
      if (paginaAtual === id && !this.raiz && !document.querySelector(".aj-fundo, .porta"))
        this.iniciar(id);
    }, 900);
  }
};

/* ---------- botão e menu ---------- */
function botaoTutorial() {
  const b = document.createElement("button");
  b.className = "tut-botao";
  b.type = "button";
  b.textContent = "❓ Tutorial";
  b.title = "Vídeo tutorial e passo a passo desta tela";
  b.onclick = e => { e.stopPropagation(); abrirMenuTutorial(b); };
  return b;
}

function abrirMenuTutorial(botao) {
  const velho = document.querySelector(".tut-menu");
  if (velho) { velho.remove(); return; }
  const m = document.createElement("div");
  m.className = "tut-menu";
  m.setAttribute("role", "menu");
  const min = TUT_VIDEO ? Math.max(1, Math.round(TUT_VIDEO.duracao / 60)) : 0;
  m.innerHTML = `${TUT_VIDEO ? `<button type="button" role="menuitem" data-a="video">
      <span class="tut-menu-icone">▶️</span>
      <span><b>Vídeo tutorial</b><small>Todas as funções do painel e do app, em cerca de ${min} minutos</small></span>
    </button>` : ""}
    ${TUT_PASSOS[paginaAtual] ? `<button type="button" role="menuitem" data-a="passos">
      <span class="tut-menu-icone">🧭</span>
      <span><b>Passo a passo desta tela</b><small>Pratique aqui mesmo, com dicas em cada botão</small></span>
    </button>` : ""}`;
  document.body.appendChild(m);
  const r = botao.getBoundingClientRect();
  const larg = m.offsetWidth;
  m.style.left = Math.max(12, Math.min(r.right - larg, window.innerWidth - larg - 12)) + "px";
  m.style.bottom = window.innerHeight - r.top + 8 + "px";
  m.querySelectorAll("button").forEach(x => x.onclick = () => {
    m.remove();
    if (x.dataset.a === "video") abrirVideoTutorial();
    else Tutorial.iniciar(paginaAtual);
  });
  const fora = e => { if (!m.contains(e.target) && e.target !== botao) { m.remove(); limpa(); } };
  const esc = e => { if (e.key === "Escape") { m.remove(); limpa(); } };
  const limpa = () => { document.removeEventListener("mousedown", fora); document.removeEventListener("keydown", esc); };
  setTimeout(() => { document.addEventListener("mousedown", fora); document.addEventListener("keydown", esc); });
}

/* ---------- o vídeo, com capítulos ---------- */
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* Capítulo que explica a página aberta. */
function capituloDaPagina(id) {
  if (!TUT_VIDEO) return null;
  const i = TUT_VIDEO.capitulos.findIndex(c => (c.paginas || []).includes(id));
  return i >= 0 ? i : null;
}

function abrirVideoTutorial() {
  const caps = TUT_VIDEO.capitulos;
  const desta = capituloDaPagina(paginaAtual);
  const fundo = document.createElement("div");
  fundo.className = "vt-fundo";
  fundo.innerHTML = `<div class="vt-caixa" role="dialog" aria-label="Vídeo tutorial do sistema">
      <div class="vt-cab"><h3>Vídeo tutorial do sistema</h3>
        <button type="button" class="vt-x" aria-label="Fechar">✕</button></div>
      <div class="vt-corpo">
        <div class="vt-video">
          <video src="tutorial/${TUT_VIDEO.arquivo}" poster="tutorial/${TUT_VIDEO.capa}"
                 controls playsinline preload="metadata"></video>
          <button type="button" class="vt-atalho" hidden></button>
        </div>
        <ol class="vt-capitulos" aria-label="Capítulos do vídeo">
          ${caps.map((c, i) => `<li><button type="button" data-i="${i}"${i === desta ? ' class="desta"' : ""}>
            <span class="vt-tempo">${mmss(c.inicio)}</span>
            <span class="vt-titulo">${esc(c.titulo)}</span>
            ${i === desta ? '<span class="vt-selo">esta tela</span>' : ""}</button></li>`).join("")}
        </ol>
      </div></div>`;
  document.body.appendChild(fundo);
  const v = fundo.querySelector("video");
  const atalho = fundo.querySelector(".vt-atalho");
  const fechar = () => { v.pause(); fundo.remove(); document.removeEventListener("keydown", tecla); };
  const tecla = e => { if (e.key === "Escape") fechar(); };
  document.addEventListener("keydown", tecla);
  fundo.querySelector(".vt-x").onclick = fechar;
  fundo.onclick = e => { if (e.target === fundo) fechar(); };
  const irPara = i => { v.currentTime = caps[i].inicio; v.play().catch(() => {}); };
  fundo.querySelectorAll(".vt-capitulos button").forEach(b => b.onclick = () => irPara(+b.dataset.i));
  if (desta !== null) {
    atalho.innerHTML = `▶ Ir direto para <b>${esc(caps[desta].titulo)}</b>, a tela em que você está`;
    atalho.onclick = () => irPara(desta);
  }
  /* o capítulo em andamento fica marcado; o atalho some quando já se está nele */
  v.ontimeupdate = () => {
    const atual = caps.reduce((a, c, i) => (v.currentTime >= c.inicio - 0.2 ? i : a), 0);
    fundo.querySelectorAll(".vt-capitulos button").forEach((b, i) => b.classList.toggle("ativo", i === atual));
    atalho.hidden = desta === null || atual === desta;
  };
  v.ontimeupdate();
  v.play().catch(() => {});      // o navegador pode exigir um clique para tocar com som
}

/* ---------- ligação com o painel ----------
   tutorial.js roda depois de app.js: a barra de baixo já existe, então o
   botão entra nela agora, antes do PNG/PDF. */
(function ligarTutorial() {
  const barra = document.querySelector(".abas");
  if (barra) barra.insertBefore(botaoTutorial(), barra.querySelector(".exportar"));
  /* Trocar de página fecha o passo a passo da anterior e oferece o da nova. */
  const irParaOriginal = irPara;
  irPara = function (id) {
    if (Tutorial.raiz) Tutorial.sair(true);
    document.querySelector(".tut-menu")?.remove();
    irParaOriginal(id);
    Tutorial.aoAbrirPagina(paginaAtual);
  };
})();
