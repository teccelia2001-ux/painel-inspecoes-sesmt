/**
 * Roteiro do vídeo tutorial do SESMT. Cada cena tem uma ou mais FALAS; cada
 * fala vira um áudio (public/voz/<cena>-<n>.mp3) e, enquanto ela toca, a câmera
 * vai até o `alvo` da tela (posição medida na captura, em captura/capturar.mjs).
 *
 * `capitulo` marca o início de um capítulo no player do painel, e `pagina` diz
 * a que página do painel ele corresponde (o botão Tutorial abre o vídeo ali).
 *
 * Este arquivo é JS puro (sem JSX): os scripts de voz e de capítulos o leem.
 */
export const ROTEIRO = [
  {
    id: "abertura",
    tipo: "abertura",
    capitulo: "Início",
    falas: [
      { t: "Olá! Este é o tutorial do Painel de Inspeções do SESMT, e do aplicativo de inspeção no celular." },
      { t: "Em poucos minutos, você vai conhecer cada parte do sistema, de um jeito simples." },
    ],
  },
  {
    id: "conceito",
    tipo: "conceito",
    capitulo: "Como funciona",
    falas: [
      { t: "Funciona assim: o inspetor faz a inspeção pelo celular, de campo ou por vídeo, respondendo o checklist da equipe." },
      { t: "A inspeção vai para o sistema, e o painel transforma tudo em números: quantas foram feitas, contra a meta, e o que foi encontrado." },
      { t: "E cada não conformidade encontrada pode ser tratada até ser resolvida, com foto da correção." },
    ],
  },
  {
    id: "login",
    tipo: "tela",
    tela: "login",
    capitulo: "Entrar no painel",
    falas: [
      { t: "Para entrar no painel, abra o endereço no navegador e use o e-mail e a senha que o administrador criou para você.", alvo: "form", cursor: "entrar" },
    ],
  },
  {
    id: "painel",
    tipo: "tela",
    tela: "painel",
    capitulo: "A tela inicial",
    pagina: "painel",
    falas: [
      { t: "Esta é a tela inicial. Do lado esquerdo, cada botão abre uma página do painel.", alvo: "menu" },
      { t: "Do lado direito fica o resumo geral, sem filtros: o progresso contra a meta, o ICIT e os desvios por gravidade.", alvo: "resumo" },
      { t: "Nas pílulas do alto, o mesmo resumo por mês, por polo ou por equipe.", alvo: "pilulas", cursor: "pilulas" },
      { t: "E a barra de baixo leva a qualquer página, em qualquer tela.", alvo: "abas" },
    ],
  },
  {
    id: "filtros",
    tipo: "tela",
    tela: "taxa",
    capitulo: "Os filtros",
    falas: [
      { t: "No alto de cada página ficam os filtros: ano, mês, semana, departamento, polo, inspetor, função e equipe.", alvo: "filtros" },
      { t: "Clique num filtro para escolher. Dá para marcar mais de uma opção.", alvo: "mes", cursor: "mes", zoom: 2.4 },
    ],
  },
  {
    id: "filtros-lista",
    tipo: "tela",
    tela: "taxa-filtro",
    falas: [
      { t: "Os filtros valem para todas as páginas, e o período escolhido aparece no título de cada quadro.", alvo: "lista" },
      { t: "Para ver tudo de novo, é só clicar em Limpar filtros.", alvo: "limpar", cursor: "limpar", zoom: 2.4 },
    ],
  },
  {
    id: "taxa",
    tipo: "tela",
    tela: "taxa",
    capitulo: "Taxa de Contato",
    pagina: "taxa",
    falas: [
      { t: "Na Taxa de Contato, você vê quantas inspeções cada inspetor fez, contra a meta dele.", alvo: "sesmt" },
      { t: "A coluna cinza é a meta, a laranja é o realizado, e a linha azul é a porcentagem já cumprida.", alvo: "sesmt", zoom: 1.6 },
      { t: "A página é dividida em dois blocos: SESMT, os técnicos e engenheiros de segurança, e OPERAÇÃO, os supervisores e coordenadores.", alvo: "oper" },
      { t: "E o quadro Equipes sem inspeção mostra quem ninguém visitou no período, agrupado por supervisor, com a data da última visita.", alvo: "seminsp" },
    ],
  },
  {
    id: "ranking",
    tipo: "tela",
    tela: "ranking",
    capitulo: "Ranking",
    pagina: "ranking",
    falas: [
      { t: "O Ranking ordena os inspetores por quantidade de inspeções, com a meta e a porcentagem atingida de cada um.", alvo: "tabela" },
    ],
  },
  {
    id: "avanco",
    tipo: "tela",
    tela: "avanco",
    capitulo: "Avanço Mensal",
    pagina: "avanco",
    falas: [
      { t: "O Avanço Mensal mostra a evolução mês a mês: a taxa de contato de cada mês.", alvo: "taxa" },
      { t: "E o ICIT, o índice de conformidade: das visitas feitas, quantas não encontraram nenhum problema. Quanto maior, melhor.", alvo: "icit" },
    ],
  },
  {
    id: "icit",
    tipo: "tela",
    tela: "icit",
    capitulo: "ICIT e inconformidades",
    pagina: "icit",
    falas: [
      { t: "Na página ICIT, você vê o que as inspeções encontraram.", alvo: "insp" },
      { t: "As não conformidades por categoria: procedimentos, veículos e equipamentos de proteção.", alvo: "cat" },
      { t: "E os cinco itens do checklist que mais reprovaram. É por onde começar a orientação das equipes.", alvo: "top" },
    ],
  },
  {
    id: "dia",
    tipo: "tela",
    tela: "dia",
    capitulo: "Inspeções por dia",
    pagina: "dia",
    falas: [
      { t: "Inspeções por dia mostra o volume de cada dia, e quantas visitas encontraram não conformidade.", alvo: "grafico" },
    ],
  },
  {
    id: "jornada",
    tipo: "tela",
    tela: "jornada",
    capitulo: "Jornada Segura",
    pagina: "jornada",
    falas: [
      { t: "A Jornada Segura é a pontuação das equipes. Cada equipe começa o mês com cem pontos e perde a cada não conformidade, conforme a gravidade.", alvo: "tabela" },
      { t: "No pódio das melhores, só concorre quem recebeu pelo menos uma inspeção do SESMT no período.", alvo: "podio" },
      { t: "Empatando nos pontos, fica à frente quem teve mais visitas sem nenhuma não conformidade. Passe o mouse em cada equipe para ver a conta.", alvo: "podio", zoom: 1.5 },
      { t: "E o pódio de baixo mostra as equipes que precisam de atenção.", alvo: "piores" },
    ],
  },
  {
    id: "ampliar",
    tipo: "tela",
    tela: "ampliado",
    capitulo: "Ampliar e baixar",
    falas: [
      { t: "Qualquer quadro pode ser ampliado para a tela cheia, no botão do canto. A letra cresce junto.", alvo: "quadro" },
      { t: "E ali, o PNG e o PDF baixam só aquele quadro, já com o período no título, pronto para a reunião ou para o WhatsApp.", alvo: "baixar", cursor: "baixar", zoom: 2.6 },
    ],
  },
  {
    id: "inspecoes",
    tipo: "tela",
    tela: "inspecoes",
    capitulo: "Inspeções",
    pagina: "insp",
    falas: [
      { t: "Em Inspeções, ficam todas as inspeções enviadas, com a data, a modalidade, de campo ou de vídeo, a equipe e o inspetor.", alvo: "tabela" },
      { t: "Dá para ver por inspeção, ou uma linha por não conformidade, que é o jeito certo de filtrar por gravidade e imprimir.", alvo: "modo", cursor: "modo", zoom: 2.2 },
      { t: "Os filtros desta lista recortam por polo, equipe, inspetor, gravidade e departamento. E o botão Baixar PDF imprime o que estiver na tela.", alvo: "filtros" },
    ],
  },
  {
    id: "ficha",
    tipo: "tela",
    tela: "ficha",
    falas: [
      { t: "Clique numa inspeção para abrir a ficha completa: todas as não conformidades, a gravidade de cada uma, o relato do inspetor e as fotos.", alvo: "janela" },
    ],
  },
  {
    id: "tratativas",
    tipo: "tela",
    tela: "tratativas",
    capitulo: "Tratativas",
    pagina: "insp",
    falas: [
      { t: "Na aba Tratativas, cada não conformidade encontrada vira uma pendência a resolver.", alvo: "tabela" },
      { t: "As pílulas do alto separam por categoria e dizem quantas ainda estão pendentes.", alvo: "pilulas" },
    ],
  },
  {
    id: "tratar",
    tipo: "tela",
    tela: "tratar",
    falas: [
      { t: "Abra uma não conformidade, descreva o que foi feito, anexe a foto da correção e marque como resolvida. O sistema registra quem resolveu, e quando.", alvo: "janela" },
    ],
  },
  {
    id: "usuarios",
    tipo: "tela",
    tela: "usuarios",
    capitulo: "Usuários e cadastros",
    pagina: "ajustes",
    falas: [
      { t: "Em Ajustes, o administrador cuida do cadastro: as equipes, as perguntas do checklist e os usuários.", alvo: "abas" },
      { t: "São três níveis de acesso. O administrador edita tudo. O inspetor do app faz inspeções pelo celular e vê o painel. E o visualizador só vê.", alvo: "tabela" },
    ],
  },
  {
    id: "usuario-form",
    tipo: "tela",
    tela: "usuario-form",
    falas: [
      { t: "Do inspetor, também fica ali a função, o polo e a meta de inspeções do mês, que é a base da taxa de contato.", alvo: "janela" },
    ],
  },
  {
    id: "app-inicio",
    tipo: "celular",
    tela: "app-inicio",
    capitulo: "O app no celular",
    titulo: "Inspeção pelo celular",
    selo: "📱 App de inspeção",
    chips: ["Inspeção de campo ou de vídeo", "Funciona sem internet", "Fotos na hora"],
    falas: [
      { t: "Agora, o aplicativo de inspeção, no celular. O inspetor entra com a conta dele." },
      { t: "Logo na primeira tela, ele escolhe se a inspeção é de campo, junto da equipe, ou de vídeo, pelas imagens." },
    ],
  },
  {
    id: "app-equipe",
    tipo: "celular",
    tela: "app-equipe",
    titulo: "Departamento e equipe",
    selo: "📱 App de inspeção",
    chips: ["Só as equipes do departamento", "Busca por nome ou supervisor"],
    falas: [
      { t: "Depois, escolhe o departamento e a equipe. A lista mostra só as equipes daquele departamento, e dá para buscar pelo nome ou pelo supervisor." },
    ],
  },
  {
    id: "app-perguntas",
    tipo: "celular",
    tela: "app-perguntas",
    titulo: "O checklist",
    selo: "📱 App de inspeção",
    chips: ["Conforme, não conforme ou não se aplica", "Relato e fotos", "Gravado a cada toque"],
    falas: [
      { t: "Aí vem o checklist: cada pergunta é conforme, não conforme ou não se aplica." },
      { t: "No fim, ele descreve os desvios e tira as fotos. Tudo é gravado no aparelho a cada toque, então nada se perde." },
    ],
  },
  {
    id: "app-sinal",
    tipo: "celular",
    tela: "app-fim",
    titulo: "Sem sinal? Sem problema",
    selo: "📱 App de inspeção",
    chips: ["Fica guardada no aparelho", "Sobe sozinha quando o sinal volta"],
    falas: [
      { t: "Sem internet, a inspeção fica guardada no celular e sobe sozinha quando o sinal voltar. E aparece no painel na mesma hora." },
    ],
  },
  {
    id: "ajuda",
    tipo: "tela",
    tela: "painel",
    capitulo: "Onde pedir ajuda",
    falas: [
      { t: "Ficou alguma dúvida? Em qualquer página do painel, clique no botão Tutorial.", alvo: "tutorial", cursor: "tutorial", zoom: 2.6 },
      { t: "Ali você faz o passo a passo daquela tela, praticando no próprio painel, ou assiste de novo a este vídeo." },
    ],
  },
  {
    id: "encerramento",
    tipo: "encerramento",
    falas: [{ t: "Pronto! Agora você já conhece o Painel de Inspeções do SESMT. Bom trabalho, e trabalho seguro!" }],
  },
];

export const FPS = 30;
/** Respiro (em quadros) antes da primeira fala e depois da última de cada cena. */
export const RESPIRO_INICIO = 14;
export const RESPIRO_FIM = 18;
/** Pausa entre falas da mesma cena. */
export const PAUSA = 10;

/** Monta a linha do tempo a partir das durações dos áudios (segundos). */
export function linhaDoTempo(duracoes) {
  let quadro = 0;
  return ROTEIRO.map((cena) => {
    let t = RESPIRO_INICIO;
    const falas = cena.falas.map((f, i) => {
      const dur = Math.ceil((duracoes[`${cena.id}-${i}`] ?? 3) * FPS);
      const item = { ...f, inicio: t, duracao: dur, audio: `voz/${cena.id}-${i}.mp3` };
      t += dur + PAUSA;
      return item;
    });
    const duracao = t - PAUSA + RESPIRO_FIM + (cena.tipo === "encerramento" ? 60 : 0);
    const out = { ...cena, falas, inicio: quadro, duracao };
    quadro += duracao;
    return out;
  });
}
