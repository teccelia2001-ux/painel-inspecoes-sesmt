/* ============================================================
   SERVIDOR — cadastros de equipes e inspetores no Supabase

   Leitura é pública: qualquer pessoa que abre o painel recebe os
   cadastros do banco. Escrita exige login (política de RLS).

   Se o banco não responder, o painel segue com os dados embutidos
   em data.js — nunca fica em branco por causa de rede.

   A chave abaixo é a publicável (anon). Ela é pública por natureza:
   quem manda no que pode ser gravado é a RLS, não a chave.
   ============================================================ */

/* ------------------------------------------------------------
   PROJETO SUPABASE DO PAINEL

   Projeto próprio do painel (painel-sesmt, São Paulo). Para trocar:
       url   = Project Settings → API → Project URL
       chave = Project Settings → API → publishable / anon key
   ------------------------------------------------------------ */
const SERVIDOR = {
  url: "https://ldqegnfcjeljvywbravl.supabase.co",   // projeto painel-sesmt, São Paulo
  chave: "sb_publishable_4IcV3231DtKqDuBdoPdG8A_sgt8vbOP",
  // slug da Edge Function que cria e gerencia as contas — ver usuarios()
  funcaoAcesso: "swift-responder",
  sessao: "sesmt.sessao.v1"
};

const Banco = {
  ligado: false,          // vira true quando o banco responde
  usuario: null,          // e-mail de quem está autenticado
  admin: false,           // está na lista sesmt_admins?
  erro: null,

  /* Editar exige as três coisas: banco no ar, sessão válida e ser admin.
     Ter conta não basta: o direito de gravar vem da lista sesmt_admins,
     o que permite ter contas que só consultam. */
  podeEditar() { return this.ligado && this.autenticado() && this.admin; },

  /* ---------- sessão ---------- */
  carregarSessao() {
    try {
      const s = JSON.parse(localStorage.getItem(SERVIDOR.sessao) || "null");
      if (s && s.refresh) {
        this.token = s.token; this.usuario = s.email; this.refresh = s.refresh;
        this.expiraEm = s.expira_em;
        return true;
      }
      localStorage.removeItem(SERVIDOR.sessao);
    } catch (e) { /* sessão ilegível: segue deslogado */ }
    return false;
  },
  /* Alguns contextos bloqueiam o armazenamento (navegação privada,
     páginas abertas como data:). Nesses casos a sessão vale só enquanto
     a aba estiver aberta, em vez de a página quebrar. */
  guardarSessao(token, email, segundos, refresh) {
    this.token = token; this.usuario = email;
    if (refresh) this.refresh = refresh;
    this.expiraEm = Date.now() + (segundos || 3600) * 1000;
    try {
      localStorage.setItem(SERVIDOR.sessao, JSON.stringify({
        token, email, refresh: this.refresh, expira_em: this.expiraEm
      }));
    } catch (e) { /* sessão só em memória */ }
  },

  /* O token de acesso do Supabase dura cerca de uma hora. Em vez de mandar
     o usuário entrar de novo, trocamos pelo refresh token guardado. */
  async renovar() {
    if (!this.refresh) return false;
    try {
      const r = await fetch(`${SERVIDOR.url}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { apikey: SERVIDOR.chave, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: this.refresh })
      });
      const j = await r.json();
      if (!r.ok || !j.access_token) return false;
      this.guardarSessao(j.access_token, this.usuario, j.expires_in, j.refresh_token);
      return true;
    } catch (e) { return false; }
  },
  async entrar(email, senha) {
    const r = await fetch(`${SERVIDOR.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: SERVIDOR.chave, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: senha })
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error_description || j.msg || "Não foi possível entrar");
    this.guardarSessao(j.access_token, email, j.expires_in, j.refresh_token);
    /* Não ser administrador NÃO barra a entrada. Desde a migração 10, quem
       tem conta lê o painel inteiro — o inspetor precisa ver os próprios
       números. O que continua restrito é escrever, e disso cuida
       podeEditar(): os botões de Ajustes ficam desligados e o banco
       recusaria a gravação de qualquer jeito. */
    await this.verificarAdmin();
    return j;
  },
  sair() {
    this.token = null; this.usuario = null; this.admin = false;
    this.refresh = null; this.expiraEm = 0;
    try { localStorage.removeItem(SERVIDOR.sessao); } catch (e) { /* nada a limpar */ }
  },
  autenticado() { return !!this.token; },

  /* Pergunta ao banco se a conta desta sessão administra o painel.
     A resposta vem da função sesmt_e_admin(), que lê a lista de
     administradores — a lista em si não fica exposta. */
  async verificarAdmin() {
    if (!this.autenticado()) { this.admin = false; return false; }
    try {
      const r = await this.pedir("rpc/sesmt_e_admin", { method: "POST", body: "{}" });
      this.admin = r === true;
    } catch (e) {
      this.admin = false;
    }
    return this.admin;
  },

  /* ---------- REST ---------- */
  cabecalhos(extra) {
    return Object.assign({
      apikey: SERVIDOR.chave,
      Authorization: `Bearer ${this.token || SERVIDOR.chave}`,
      "Content-Type": "application/json"
    }, extra || {});
  },
  /* Uma lista INTEIRA, em páginas. O Supabase devolve no máximo 1.000 linhas
     por pedido e corta o resto calado — sem erro, sem aviso. Foi assim que,
     em 10/12/2026, as fotos novas pararam de aparecer: passavam de mil, a
     lista vinha da mais antiga para a mais nova, e as de hoje ficavam de
     fora. As não conformidades corriam o mesmo risco, pior ainda, porque
     sem ordem o corte caía em qualquer inspeção.

     O caminho precisa ter "order" com uma chave que não se repete, senão
     a mesma linha pode vir em duas páginas (e outra em nenhuma). Pára na
     página vazia, e não na "menor que mil": se o servidor estiver
     configurado para menos de mil, a conta continua certa. */
  async pedirTudo(caminho) {
    const tudo = [], sep = caminho.includes("?") ? "&" : "?";
    for (let desde = 0; ; ) {
      const pagina = await this.pedir(`${caminho}${sep}limit=1000&offset=${desde}`);
      if (!pagina || !pagina.length) return tudo;
      tudo.push(...pagina);
      desde += pagina.length;
    }
  },

  async pedir(caminho, opcoes, jaRenovou) {
    // Atenção à ordem: os cabeçalhos precisam ser montados DEPOIS de copiar
    // as opções, senão um `headers` vindo em opcoes (como o Prefer das
    // gravações) substitui o bloco inteiro e a requisição sai sem apikey.
    const req = Object.assign({}, opcoes);
    req.headers = this.cabecalhos(opcoes && opcoes.headers);
    const r = await fetch(`${SERVIDOR.url}/rest/v1/${caminho}`, req);
    const txt = await r.text();
    if (r.ok) return txt ? JSON.parse(txt) : null;

    let corpo = {};
    try { corpo = JSON.parse(txt); } catch (e) {}
    const msg = corpo.message || corpo.error_description || txt || `Erro ${r.status}`;

    // 42501 é violação de RLS: a sessão está boa, faltou permissão.
    // Token vencido vem sem código do Postgres — aí vale tentar renovar.
    const semPermissao = corpo.code === "42501" || r.status === 403;
    if ((r.status === 401 || r.status === 403) && !semPermissao && !jaRenovou && this.refresh) {
      if (await this.renovar()) return this.pedir(caminho, opcoes, true);
    }
    // O detalhe técnico vai junto: sem ele, "não deu certo" não diz onde olhar.
    const detalhe = `[HTTP ${r.status}${corpo.code ? " · " + corpo.code : ""}${
      this.refresh ? "" : " · sem refresh"}] ${msg}`;
    if (semPermissao) throw new Error(
      "O banco recusou a gravação: esta conta não tem permissão de administrador. " +
      "Saia e entre novamente; se persistir, confira se o e-mail está em sesmt_admins. " + detalhe);
    if (r.status === 401) throw new Error(
      "Sua sessão expirou e não foi possível renovar. Clique em Sair e entre de novo. " + detalhe);
    throw new Error(detalhe);
  },

  /* O e-mail com que cada inspetor entra no app.

     Vem de uma função no banco (sesmt_acessos), não de uma consulta: o
     endereço mora em auth.users, que não é — nem deve ser — exposta ao
     PostgREST. A função devolve só inspetor e e-mail, e só para
     administrador; para inspetor volta vazio.

     Falhar aqui não pode derrubar o cadastro: sem o e-mail a tela ainda
     mostra quem tem login, que era o comportamento até 28/08/2026. */
  async baixarAcessos() {
    if (!this.autenticado() || !this.admin) return {};
    try {
      const linhas = await this.pedir("rpc/sesmt_acessos", { method: "POST", body: "{}" });
      const mapa = {};
      (linhas || []).forEach(x => { if (x.inspetor) mapa[x.inspetor] = x.email; });
      return mapa;
    } catch (e) { return {}; }
  },

  /* ---------- cadastros ---------- */
  async baixarCadastros() {
    const [eq, insp] = await Promise.all([
      this.pedirTudo("sesmt_equipes?select=*&order=equipe"),
      this.pedirTudo("sesmt_inspetores?select=*&order=inspetor")
    ]);
    this.ligado = true;
    this.erro = null;
    await this.verificarAdmin();
    return { equipes: eq, inspetores: insp };
  },
  /* ---------- aba Usuários ----------

     Todas as contas que entram no painel, com o nível de cada uma:
     administrador, inspetor do app ou visualizador. O nível não é uma coluna
     nova — sai de onde cada coisa já vivia (sesmt_admins, o vínculo do
     inspetor e a marca da conta de visualizador), e é a função de servidor
     quem junta as três. Ela também é quem cria a conta, porque isso exige a
     chave de serviço, que não pode morar num painel público. */
  async usuarios(acao, dados) {
    if (!this.podeEditar()) throw new Error("Só administrador pode mexer em acesso.");
    const r = await fetch(SERVIDOR.url + "/functions/v1/" + SERVIDOR.funcaoAcesso, {
      method: "POST",
      headers: {
        apikey: SERVIDOR.chave,
        Authorization: "Bearer " + this.token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(Object.assign({ acao: "usuario-" + acao }, dados || {}))
    });
    let j = null;
    try { j = await r.json(); } catch (e) {}
    if (!r.ok) {
      if (r.status === 404 && !j) {
        throw new Error("A função de acesso não respondeu. Confira, no Supabase, "
          + `se o slug dela ainda é ${SERVIDOR.funcaoAcesso}.`);
      }
      /* Função antiga, publicada antes desta tela existir: o pedido chega,
         mas ela não conhece a ação e cai no "Falta o nome do inspetor". */
      if (j && /nome do inspetor/i.test(j.erro || "")) {
        throw new Error("A função de acesso no Supabase ainda é a versão antiga, "
          + "que não conhece a aba Usuários. Publique a versão nova de criar-acesso.");
      }
      throw new Error((j && j.erro) || ("erro " + r.status));
    }
    return j;
  },

  /* ---------- inspeções feitas pelo app ----------
     Ficam no banco, não no data.js. Só quem tem login enxerga: foi a
     decisão de 26/08/2026, e o RLS é quem manda — para anônimo estas
     consultas voltam vazias, sem erro.

     Traz só o que foi ENVIADO. Rascunho é papel de rabisco do inspetor
     e não pode entrar em número nenhum. */
  async baixarInspecoes() {
    if (!this.autenticado()) return { inspecoes: [], nc: [], motivo: "sem-login" };
    const [insp, respostas, perguntas, fotos, observacoes] = await Promise.all([
      this.pedirTudo("sesmt_inspecoes?select=id,origem,origem_id,departamento,inspetor,equipe,data,desvios,placa,modalidade,enviada_em"
                 + "&enviada_em=not.is.null&order=data,id"),
      /* Só as não conformes: é o que vira linha de N.C no painel. As
         conformes e as N/A não entram em conta nenhuma. */
      this.pedirTudo("sesmt_respostas?select=inspecao,pergunta&resposta=eq.nao_conforme&order=inspecao,pergunta"),
      this.pedirTudo("sesmt_perguntas?select=codigo,texto,categoria,gravidade,pontos_nc&order=codigo"),
      /* As fotos vêm junto, e não sob demanda: são poucas linhas (só o
         caminho), e pedi-las por inspeção faria uma consulta por linha
         aberta na tela. O arquivo em si só é buscado ao abrir a foto. */
      this.pedirTudo("sesmt_fotos?select=inspecao,tipo,caminho&order=enviada_em,caminho"),
      /* O que o inspetor escreveu ao marcar N/A numa inspeção de vídeo. */
      this.pedirTudo("sesmt_respostas?select=inspecao,pergunta,observacao&resposta=eq.na"
                 + "&observacao=not.is.null&order=inspecao,pergunta")
    ]);
    return { inspecoes: insp, respostas, perguntas, fotos, observacoes };
  },

  /* URLs assinadas para as fotos. O bucket é privado — foto de inspeção
     mostra rosto, placa e o interior da instalação do cliente —, então o
     painel pede um link temporário para cada arquivo.

     Em UMA chamada para todas: assinar de uma em uma seria uma requisição
     por miniatura, e uma inspeção com 8 fotos abriria 8 conexões. */
  async assinarFotos(caminhos) {
    if (!caminhos.length) return {};
    const r = await fetch(`${SERVIDOR.url}/storage/v1/object/sign/inspecoes`, {
      method: "POST",
      headers: {
        apikey: SERVIDOR.chave,
        Authorization: "Bearer " + this.token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ expiresIn: 3600, paths: caminhos })
    });
    if (!r.ok) throw new Error("não deu para abrir as fotos");
    const lista = await r.json();
    const mapa = {};
    (lista || []).forEach(x => {
      const u = x.signedURL || x.signedUrl || "";
      if (x.path && u) mapa[x.path] = u.startsWith("http") ? u : SERVIDOR.url + "/storage/v1" + u;
    });
    return mapa;
  },

  /* ---------- tratativas das não conformidades ----------
     Sem linha = pendente: só existe tratativa para o que alguém já mexeu.
     Gravar é de administrador (RLS); ler, de quem tem login. */
  async baixarTratativas() {
    if (!this.autenticado()) return { tratativas: [], fotos: [] };
    const [t, f] = await Promise.all([
      this.pedirTudo("sesmt_tratativas?select=inspecao,pergunta,status,descricao,"
                 + "resolvido_em,resolvido_por_nome,atualizado_em&order=inspecao,pergunta"),
      this.pedirTudo("sesmt_tratativa_fotos?select=id,inspecao,pergunta,caminho,enviada_em&order=enviada_em,id")
    ]);
    return { tratativas: t || [], fotos: f || [] };
  },

  async salvarTratativa(reg) {
    return this.pedir("sesmt_tratativas?on_conflict=inspecao,pergunta", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(reg)
    });
  },

  /* A foto vai para o mesmo bucket das fotos de inspeção, na pasta da
     própria inspeção: a política que já existe deixa o administrador
     gravar ali, sem regra nova no storage. */
  async subirFotoTratativa(inspecao, pergunta, blob) {
    const caminho = `${inspecao}/tratativa/${pergunta}-${Date.now()}-`
      + Math.random().toString(36).slice(2, 7) + ".jpg";
    const r = await fetch(`${SERVIDOR.url}/storage/v1/object/inspecoes/${caminho}`, {
      method: "POST",
      headers: { apikey: SERVIDOR.chave, Authorization: "Bearer " + this.token,
                 "Content-Type": "image/jpeg", "x-upsert": "false" },
      body: blob
    });
    if (!r.ok) throw new Error("não deu para enviar a foto: " + (await r.text()).slice(0, 200));
    await this.pedir("sesmt_tratativa_fotos", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ inspecao, pergunta, caminho })
    });
    return caminho;
  },

  async apagarFotoTratativa(foto) {
    /* Primeiro a linha: se o arquivo não sair, fica um arquivo sem uso no
       bucket — o contrário deixaria uma miniatura quebrada na tela. */
    await this.pedir("sesmt_tratativa_fotos?id=eq." + foto.id, { method: "DELETE" });
    await fetch(`${SERVIDOR.url}/storage/v1/object/inspecoes`, {
      method: "DELETE",
      headers: { apikey: SERVIDOR.chave, Authorization: "Bearer " + this.token,
                 "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: [foto.caminho] })
    }).catch(() => {});
  },

  /* Inspeções COMEÇADAS e não enviadas. Não entram em número nenhum do
     painel — de propósito: rascunho não é inspeção feita. Ficam numa aba
     à parte para o administrador ver o que ficou pelo caminho, já que o
     rascunho nasce no banco antes da primeira resposta e o abandonado
     não se anuncia. O inspetor apaga o dele pelo app.
     O count vem embutido: quantas respostas cada um já tem. */
  async baixarRascunhos() {
    if (!this.autenticado()) return [];
    return this.pedirTudo("sesmt_inspecoes?select=id,departamento,inspetor,equipe,data,criada_em,"
                      + "sesmt_respostas(count)&enviada_em=is.null&order=criada_em.desc,id");
  }
,

  criar(tabela, linha)      { return this.pedir(tabela, { method: "POST", body: JSON.stringify(linha), headers: { Prefer: "return=representation" } }); },
  atualizar(tabela, id, linha) { return this.pedir(`${tabela}?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(linha), headers: { Prefer: "return=representation" } }); },
  excluir(tabela, id)       { return this.pedir(`${tabela}?id=eq.${id}`, { method: "DELETE" }); },

  /* A chave de sesmt_perguntas é o código, não um id — por isso não dá para
     usar atualizar() aqui. A escrita já era permitida ao administrador desde
     a migração 03; o que faltava era uma tela. */
  classificarPergunta(codigo, dados) {
    return this.pedir("sesmt_perguntas?codigo=eq." + encodeURIComponent(codigo),
      { method: "PATCH", body: JSON.stringify(dados),
        headers: { Prefer: "return=representation" } });
  },

  departamentos() {
    return this.pedirTudo("sesmt_departamentos?select=codigo,nome,ativo&order=ordem,codigo");
  },

  /* Pergunta nova (10/12/2026). Entra no FIM da lista de cada departamento
     escolhido — o app mostra na ordem de sesmt_pergunta_departamento, e
     encaixá-la no meio renumeraria as outras.

     O código segue o padrão das que vieram da planilha: o começo do texto,
     sem acento, e um sorteio no fim — duas perguntas parecidas não colidem.

     São duas tabelas e o REST não tem transação: se a ligação com o
     departamento falhar, a pergunta recém-criada é apagada, para não ficar
     uma pergunta solta que nenhum inspetor vê. */
  async criarPergunta(dados, departamentos) {
    const base = dados.texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 48)
      .replace(/_+$/, "") || "pergunta";
    const codigo = base + "_" + Math.random().toString(16).slice(2, 8);
    const ultima = await this.pedir("sesmt_perguntas?select=ordem&order=ordem.desc&limit=1");
    await this.criar("sesmt_perguntas", Object.assign({
      codigo, ordem: ((ultima && ultima[0] && ultima[0].ordem) || 0) + 1, ativa: true
    }, dados));
    try {
      for (const dep of departamentos) {
        const u = await this.pedir("sesmt_pergunta_departamento?select=ordem&departamento=eq."
          + encodeURIComponent(dep) + "&order=ordem.desc&limit=1");
        await this.criar("sesmt_pergunta_departamento", {
          departamento: dep, pergunta: codigo, ordem: ((u && u[0] && u[0].ordem) || 0) + 1
        });
      }
    } catch (e) {
      try { await this.pedir("sesmt_perguntas?codigo=eq." + encodeURIComponent(codigo),
                             { method: "DELETE" }); } catch (e2) {}
      throw e;
    }
    return codigo;
  }
};

/* ============================================================
   CADASTROS — o que a aba Ajustes manipula.
   Guarda a forma "rica" (com id e status) e mantém os arrays
   EQUIPES / INSPETORES do modelo sincronizados.
   ============================================================ */
const Cadastros = {
  equipes: [],       // {id, equipe, tipo, supervisor, pontos, ativa}
  inspetores: [],    // {id, inspetor, polo, funcao, meta, ativo}
  acessos: {},       // inspetor -> e-mail de login (só para administrador)
  origem: "embutido",

  /* Dados de data.js, usados enquanto o banco não responde */
  /* Lê a CÓPIA CONGELADA, não as variáveis vivas: aplicarNoModelo() sobrescreve
     EQUIPES e INSPETORES com o que veio do banco, e ler dali fazia a reserva
     desaparecer assim que o banco respondia uma vez. Ver data.js. */
  doArquivo() {
    this.equipes = EQUIPES_ARQUIVO.map((r, i) => ({
      id: "local-e" + i, equipe: r[0], tipo: r[1], supervisor: r[2], pontos: r[3],
      nomes_anteriores: r[4] || [], ativa: true
    }));
    this.inspetores = INSPETORES_ARQUIVO.map((r, i) => ({
      id: "local-i" + i, inspetor: r[0], polo: r[1],
      funcao: r[2], meta: r[3],
      nomes_anteriores: r[4] || [], ativo: true
    }));
    this.origem = "embutido";
  },

  /* Reescreve os arrays que o modelo consome e recalcula tudo */
  aplicarNoModelo() {
    /* A última posição leva os nomes que a linha já teve. É o que
       permite ao modelo achar uma inspeção feita antes do rename —
       ver reconstruirModelo(). Banco antigo, sem a coluna, entra
       como lista vazia e nada muda. */
    EQUIPES = this.equipes.filter(e => e.ativa)
      .map(e => [e.equipe, e.tipo || "", e.supervisor || "", Number(e.pontos) || 0,
                 e.nomes_anteriores || []]);
    INSPETORES = this.inspetores.filter(i => i.ativo)
      .map(i => [i.inspetor, i.polo || i.area || "", i.funcao || "",
                 Number(i.meta) || 0,
                 i.nomes_anteriores || []]);
    reconstruirModelo();
  },

  async carregar() {
    this.doArquivo();
    try {
      const d = await Banco.baixarCadastros();
      /* Cada lista decide por si. Antes bastava UMA delas ter conteúdo para as
         DUAS substituírem a reserva — e o banco devolve [] sem erro quando a
         política nega a leitura (sessão vencida, por exemplo). Bastava isso
         para a tabela de equipes ficar vazia com o painel dizendo que estava
         mostrando os cadastros embutidos. */
      if (d.equipes.length) {
        this.equipes = d.equipes;
        this.origem = "banco";
      }
      if (d.inspetores.length) {
        // "Área" virou "Polo". Enquanto a migração não roda no banco, o valor
        // antigo é aproveitado para o painel não aparecer com o campo vazio.
        this.inspetores = d.inspetores.map(i => {
          if (i.polo === undefined && i.area !== undefined) i.polo = i.area;
          // "Meta dinâmica" virou a meta única, e a estática foi excluída.
          // Mesma ponte: banco ainda sem a migração continua alimentando o painel.
          if (i.meta === undefined && i.meta_dinamica !== undefined) i.meta = i.meta_dinamica;
          return i;
        });
        this.origem = "banco";
      }
    } catch (e) {
      Banco.ligado = false;
      Banco.erro = e.message;
    }
    /* Depois de verificarAdmin(), que roda dentro de baixarCadastros: antes
       dela a função do banco devolveria vazio mesmo para o administrador. */
    this.acessos = await Banco.baixarAcessos();
    this.aplicarNoModelo();
    return this.origem;
  },

  lista(tipo) { return tipo === "equipes" ? this.equipes : this.inspetores; },
  tabela(tipo) { return tipo === "equipes" ? "sesmt_equipes" : "sesmt_inspetores"; },

  async salvar(tipo, registro) {
    const tabela = this.tabela(tipo);
    const novo = !registro.id || String(registro.id).startsWith("local-");
    const corpo = Object.assign({}, registro);
    delete corpo.id; delete corpo.criada_em; delete corpo.atualizada_em;
    // resquício da migração Área→Polo: não mandar a coluna antiga de volta
    delete corpo.area;
    // idem para a meta: colunas antigas não voltam para o banco
    delete corpo.meta_dinamica; delete corpo.meta_estatica;

    if (Banco.podeEditar()) {
      const r = novo ? await Banco.criar(tabela, corpo)
                     : await Banco.atualizar(tabela, registro.id, corpo);
      const salvo = Array.isArray(r) ? r[0] : r;
      const lista = this.lista(tipo);
      const i = lista.findIndex(x => x.id === registro.id);
      if (i >= 0) lista[i] = salvo; else lista.push(salvo);
    } else {
      // sem banco: vale só nesta sessão, para não travar o uso
      const lista = this.lista(tipo);
      const i = lista.findIndex(x => x.id === registro.id);
      if (i >= 0) lista[i] = Object.assign({}, lista[i], registro);
      else lista.push(Object.assign({ id: "local-" + Date.now() }, registro));
    }
    this.aplicarNoModelo();
  },

  async excluir(tipo, id) {
    if (Banco.podeEditar() && !String(id).startsWith("local-"))
      await Banco.excluir(this.tabela(tipo), id);
    const lista = this.lista(tipo);
    const i = lista.findIndex(x => x.id === id);
    if (i >= 0) lista.splice(i, 1);
    this.aplicarNoModelo();
  }
};

Banco.carregarSessao();
