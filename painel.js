/* O painel do assinante (14/11/2026; refeito em 14/11 com o menu de vidro e o Cérebro no lugar do quiz).
   Tudo o que aparece vem da função `robo`, que só devolve a linha DESTE login.
   Nada aqui escolhe "qual cliente": não existe ?cliente= nem slug no navegador. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const inteiro = (v) => Number(v || 0).toLocaleString('pt-BR');
  const dia = (iso) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const nomeMes = (m) => `${MESES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
  const tamanho = (b) => (b >= 1048576 ? (b / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round((b || 0) / 1024)) + ' KB');
  const hojeIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const primeiro = (s) => String(s || '').trim().split(/\s+/)[0] || '';
  /* a faixa da prévia some só nos prints da vitrine (testes/robo-local.ts, /falso/print) */
  if (ROBO.local && !(() => { try { return localStorage.getItem('robo-print'); } catch (_) { return null; } })()) $('faixa-local').hidden = false;
  if (!Sessao.tem()) { location.href = 'entrar.html'; return; }

  /* chamada à função que nunca explode: sem rede vira um erro de verdade na tela */
  const api = (rota, corpo) => Sessao.api(rota, corpo).catch((e) => { if (e && e.message === 'login') throw e; return { erro: 'Sem conexão. Tente de novo.', status: 0 }; });
  const naoExiste = (r) => r && r.status === 404 && /rota desconhecida/i.test(r.erro || '');

  /* ---------- ícones (traço, sem emoji) ---------- */
  const IC = {
    caminhao: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    sino: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    moeda: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16.5" height="11" rx="2.5"/><path d="M16 13.5h.01"/>',
    upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
    doc: '<path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5z"/><path d="M14 3.5V7.5h4M9 12.5h6M9 16h6"/>',
    foto: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-4.8-4.8L7 19.5"/>',
    globo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z"/>',
    texto: '<path d="M5 6.5h14M5 11h14M5 15.5h9"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    alerta: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8h.01"/>',
    lixo: '<path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 12.5h9l1-12.5"/>',
    baixar: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    nuvem: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9a4.75 4.75 0 0 1-.5 9.5z"/>',
    pasta: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    enviar: '<path d="M4.5 12 20 4.5 15 20l-3-6.5z"/><path d="m12 13.5 8-9"/>',
    camera: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    balao: '<path d="M12 4c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1 0-2-.2-2.9-.4L4.5 20l1.2-3.9C4.3 14.8 3.5 13.1 3.5 11.2 3.5 7.2 7.3 4 12 4z"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    pausa: '<path d="M9 5.5v13M15 5.5v13"/>',
    play: '<path d="M7 5v14l11-7z"/>',
    cerebro: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7 18a2.7 2.7 0 0 0 5 1V6.5a2.5 2.5 0 0 0-3-2z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3.2 3.2 0 0 1 17 18a2.7 2.7 0 0 1-5 1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    agenda: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
    casa: '<path d="m3.5 11 8.5-7 8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
    pessoas: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.6 14.4a4.4 4.4 0 0 1 4.9 4.6"/>',
    sair: '<path d="M14.5 4.5h3a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-3"/><path d="M10 8l-4 4 4 4M6 12h9.5"/>',
  };
  const ic = (n, cls) => `<span class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 24 24">${IC[n] || ''}</svg></span>`;
  const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
  const aviso = (tipo, texto, html) => `<p class="aviso ${tipo}">${ic(tipo === 'erro' || tipo === 'atencao' ? 'alerta' : 'info')}<span>${html ? texto : esc(texto)}</span></p>`;

  /* ---------- o que voltou na URL (Stripe, Instagram, Google Drive) vira um aviso; a URL fica limpa ---------- */
  const q = new URLSearchParams(location.search);
  let avisoVolta = null;
  if (q.get('ig') === 'ok') avisoVolta = { tipo: 'info', texto: 'Instagram conectado' + (q.get('u') ? ': @' + q.get('u') : '') + '.' };
  if (q.get('ig') === 'erro') avisoVolta = { tipo: 'erro', texto: 'Não deu para conectar o Instagram. ' + (q.get('motivo') || 'Tente de novo.') };
  if (q.get('ig') === 'cancelou') avisoVolta = { tipo: 'atencao', texto: 'Você cancelou a conexão do Instagram.' };
  /* conectou o Instagram agora: se ele ainda não leu esta conta, já começa a ler sozinho (a pessoa não precisa voltar e apertar) */
  let lerIgAoVoltar = q.get('ig') === 'ok';
  if (q.get('drive') === 'ok') avisoVolta = { tipo: 'info', texto: 'Google Drive conectado. Os arquivos que você manda e os papéis guardados vão sozinhos para uma pasta no seu Drive.' };
  if (q.get('drive') === 'erro') avisoVolta = { tipo: 'erro', texto: 'Não deu para conectar o Google Drive. ' + (q.get('motivo') || 'Tente de novo.') };
  if (q.get('pago') === '1') avisoVolta = { tipo: 'info', texto: 'Pagamento recebido. Pode levar alguns segundos para o plano aparecer aqui.' };
  if (q.get('cancelou') === '1') avisoVolta = { tipo: 'atencao', texto: 'Você saiu do pagamento sem concluir. Nada foi cobrado.' };
  if (q.get('respostas') === '1') avisoVolta = { tipo: 'info', texto: 'Pagamento recebido. As respostas extras entram no seu saldo em alguns segundos (no Pix, assim que o banco confirmar).' };
  const planoPedido = q.get('plano');
  /* o cupom dos chegados: o entrar.html guarda o código; aqui ele vale na conta (uma vez) */
  const cupomGuardado = () => { try { return localStorage.getItem('robo-cupom') || ''; } catch (_) { return ''; } };
  const esqueceCupom = () => { try { localStorage.removeItem('robo-cupom'); } catch (_) { /* sem armazenamento: tudo bem */ } };
  const abaUrl = q.get('aba');
  if (location.search) history.replaceState(null, '', location.pathname + (abaUrl ? '#' + abaUrl : location.hash));

  let EU = null, MENU = null;
  const NOME = () => (EU && EU.nomes && EU.nomes.atendimento) || 'Sol';
  const ASSIST = () => (EU && EU.nomes && EU.nomes.assistente) || 'Dora';
  /* QUEM PREENCHE CADA ABA (16/11, pedido dele: "Notas é a Dora que anota; Pedidos vem do atendimento, do Sol; que a
     pessoa já entenda de cara. Simples e sofisticado"). O nome vem na cor do agente (Sol verde-água, Dora laranja) e
     segue o modo da conta e o plano: sem o Sol (só secretária) ou sem a Dora (só atendimento), some quem não trabalha. */
  function quemFaz() {
    const soSecretaria = !!(EU && EU.plano && Array.isArray(EU.plano.canais) && !EU.plano.canais.length);
    const sol = !(EU && EU.modo === 'assistente') && !soSecretaria, dora = !(EU && EU.modo === 'atendimento');
    const S = [`<b class="sol">${esc(NOME())}</b>`, NOME()], D = [`<b class="dora">${esc(ASSIST())}</b>`, ASSIST()];
    const f = (quem, verbo, ...p) => ({ quem, verbo, html: p.map((x) => (Array.isArray(x) ? x[0] : esc(x))).join(''), txt: p.map((x) => (Array.isArray(x) ? x[1] : x)).join('') });
    return {
      cerebro: sol ? f('sol', 'aprende', S, ' aprende') : null,
      testar: sol ? f('sol', 'responde', S, ' responde') : null,
      dora: dora ? f('dora', 'conversa', D, ' fala com você') : null,
      agenda: sol && dora ? f('ambos', 'marca', D, ' e ', S, ' marcam') : dora ? f('dora', 'marca', D, ' marca') : sol ? f('sol', 'marca', S, ' marca') : null,
      clientes: sol ? f('sol', 'cadastra', S, ' cadastra') : dora ? f('dora', 'cuida', D, ' cuida') : null,
      notas: dora ? f('dora', 'anota', D, ' anota') : null,
      lembretes: dora ? f('dora', 'avisa', D, ' alimenta e avisa') : null,
      pedidos: sol ? f('sol', 'recebe', S, ' recebe') : null,
      arquivos: sol && dora ? f('ambos', '', S, ' lê · ', D, ' guarda') : sol ? f('sol', '', S, ' lê') : dora ? f('dora', '', D, ' guarda') : null,
    };
  }
  /* o selo do topo das abas do dia a dia: "Quem anota: Dora, a sua secretária" */
  function seloQuem(aba) {
    const q = quemFaz()[aba];
    if (!q) return '<p class="rotulo">O seu dia</p>';
    const S = `<b class="sol">${esc(NOME())}</b>`, D = `<b class="dora">${esc(ASSIST())}</b>`;
    const quem = q.quem === 'ambos' ? `${D} e ${S}` : q.quem === 'dora' ? `${D}, a sua secretária` : `${S}, o seu atendimento`;
    return `<p class="quem-faz">${avatares(q.quem)}<span>Quem ${esc(q.verbo)}: ${quem}</span></p>`;
  }
  /* as bolinhas com a inicial de cada agente, na cor dele (o topo das abas e o balão do menu) */
  function avatares(quem) {
    const av = (k) => `<span class="mini-av ${k}" aria-hidden="true">${esc((k === 'sol' ? NOME() : ASSIST()).charAt(0))}</span>`;
    return `<span class="mini-avs">${quem === 'ambos' ? av('dora') + av('sol') : av(quem)}</span>`;
  }
  /* o balão de cada item do menu: "(D) Dora anota" */
  const dicasDoMenu = () => Object.fromEntries(Object.entries(quemFaz()).map(([k, q]) => [k, q && { html: avatares(q.quem) + `<span>${q.html}</span>`, txt: q.txt }]));
  const ABAS = {
    inicio: 'Início', cerebro: 'Cérebro', sol: 'Sol', testar: 'Testar', dora: 'Dora', marketing: 'Marketing', lembretes: 'Lembretes', correios: 'Correios', agenda: 'Agenda', clientes: 'Clientes', notas: 'Notas', pedidos: 'Pedidos',
    arquivos: 'Arquivos', conectar: 'Conectar', plano: 'Plano e uso', estudio: 'Estúdio',
  };
  /* nomes antigos de aba (links de volta do Stripe e do Instagram, favoritos) */
  const APELIDO = { comecar: 'inicio', ensinar: 'cerebro', quiz: 'cerebro', uso: 'plano' };
  const contaNova = () => { const s = (EU && EU.sabe) || {}; return !s.sobre && !(s.servicos || []).length; };
  function abaAtual() {
    let h = location.hash.slice(1); h = APELIDO[h] || h;
    if (h === 'estudio' && !(EU && EU.estudio)) h = '';
    return ABAS[h] ? h : (contaNova() ? 'cerebro' : 'inicio');
  }

  /* ---------- o cérebro: do servidor; se a rota nova ainda não existir, calculado aqui a partir do que ele sabe ---------- */
  const DICAS = {
    quem: { nome: 'Quem você é e o que faz', frase: 'Vou te contar quem eu sou e o que o meu negócio faz: ' },
    vende: { nome: 'O que você vende, com preço', frase: 'Estes são os meus produtos e serviços, com preço: ' },
    funciona: { nome: 'Como funciona o atendimento', frase: 'Como funciona: o meu horário é ..., atendo/entrego em ..., o prazo é ... e aceito ... como pagamento.' },
    perguntas: { nome: 'As perguntas que mais fazem', frase: 'As perguntas que os clientes mais me fazem, com a minha resposta: ' },
    jeito: { nome: 'O seu jeito de falar', frase: `Quero que o Sol fale assim com os meus clientes: ` },
    limites: { nome: 'O que ele nunca faz', frase: 'O agente nunca pode ... e deve passar a conversa para mim quando ... ' },
  };
  function cerebroDe() {
    if (EU && EU.cerebro && Array.isArray(EU.cerebro.itens)) return EU.cerebro;
    const s = (EU && EU.sabe) || {}, serv = s.servicos || [], perg = s.perguntas || [];
    const itens = [
      { id: 'quem', ok: (s.sobre || '').length >= 60, meio: !!s.sobre, peso: 20, nota: s.sobre ? 'ele já sabe o que o negócio faz' : '' },
      { id: 'vende', ok: serv.length >= 1, meio: false, peso: 25, nota: serv.length ? `${serv.length} produto${serv.length > 1 ? 's' : ''} ou serviço${serv.length > 1 ? 's' : ''}` : '' },
      { id: 'funciona', ok: (s.funciona || '').length >= 40, meio: !!s.funciona, peso: 15, nota: s.funciona ? 'horário, entrega e pagamento' : '' },
      { id: 'perguntas', ok: perg.length >= 5, meio: perg.length > 0, peso: 20, nota: perg.length ? `${perg.length} pergunta${perg.length > 1 ? 's' : ''} com resposta` : '' },
      { id: 'jeito', ok: (s.jeito || '').length >= 40, meio: !!s.tom, peso: 10, nota: s.jeito ? 'ele já tem um jeito' : '' },
      { id: 'limites', ok: !!s.nunca && (s.passa || []).length > 0, meio: !!s.nunca || (s.passa || []).length > 0, peso: 10, nota: s.nunca ? 'ele sabe o que não pode' : '' },
    ];
    const nivel = Math.round(itens.reduce((t, i) => t + (i.ok ? i.peso : i.meio ? i.peso / 2 : 0), 0));
    return { nivel, pronto: !!s.sobre && serv.length > 0, itens: itens.map((i) => ({ id: i.id, nome: DICAS[i.id].nome, ok: i.ok, meio: !i.ok && i.meio, nota: i.nota, dica: '' })), local: true };
  }
  const fontes = () => (EU && Array.isArray(EU.fontes) ? EU.fontes : []);
  const drive = () => (EU && EU.drive) || { disponivel: false, ligado: false };

  /* ---------- o menu de vidro ---------- */
  function montaMenu() {
    const c = cerebroDe();
    MENU = criaMenuVidro($('menu'), {
      marca: EU.negocio || 'Seu negócio', subtitulo: 'Estúdio Ti Arts', logo: 'logo.svg', chave: 'robo-painel-menu', ativo: abaAtual() === 'testar' ? 'sol' : abaAtual(), noite: true,
      usuario: { nome: EU.nome || primeiro((EU.email || '').split('@')[0]) || 'Você', email: EU.email || '' },
      menu: [
        { secao: 'Os agentes', itens: [
          { id: 'inicio', rotulo: 'Início', icone: 'casa', href: '#inicio' },
          { id: 'cerebro', rotulo: 'Cérebro', icone: 'cerebro', href: '#cerebro', ponto: !c.pronto },
          /* 30/11: a aba do Sol (as conversas, como no WhatsApp; o Testar mora dentro dela) */
          { id: 'sol', rotulo: (ABAS.sol = NOME()), icone: 'balao', href: '#sol' },
          /* 26/11: a Dora no app (some na conta que está no modo só atendimento) */
          ...(EU.modo === 'atendimento' ? [] : [{ id: 'dora', rotulo: ASSIST(), icone: 'fone', href: '#dora' }]),
          { id: 'marketing', rotulo: 'Marketing', icone: 'megafone', href: '#marketing' },
        ] },
        { secao: 'O seu dia', itens: [
          /* 27/11: os lembretes (o que pede atenção agora: boletos, contas, compromissos de hoje); o número vem de /lembretes */
          { id: 'lembretes', rotulo: 'Lembretes', icone: 'sino', href: '#lembretes' },
          { id: 'agenda', rotulo: 'Agenda', icone: 'agenda', href: '#agenda' },
          { id: 'clientes', rotulo: 'Clientes', icone: 'pessoas', href: '#clientes' },
          { id: 'notas', rotulo: 'Notas', icone: 'nota', href: '#notas' },
          { id: 'pedidos', rotulo: 'Pedidos', icone: 'caixa', href: '#pedidos' },
          /* 27/11: a aba Correios só aparece na conta que contratou (servidor robo/correios.ts) */
          ...((EU.correios || {}).disponivel ? [{ id: 'correios', rotulo: 'Correios', icone: 'caminhao', href: '#correios' }] : []),
          { id: 'arquivos', rotulo: 'Arquivos', icone: 'pasta', href: '#arquivos' },
        ] },
        { secao: 'Conta', itens: [
          { id: 'conectar', rotulo: 'Conectar', icone: 'elo', href: '#conectar' },
          /* 27/11: cliente implantado (mensalidade por Pix) não tem Plano e uso: tem Assinatura */
          { id: 'plano', rotulo: (ABAS.plano = EU.mensalidade ? 'Assinatura' : 'Plano e uso'), icone: 'carteira', href: '#plano' },
          ...(EU.estudio ? [{ id: 'estudio', rotulo: 'Estúdio', icone: 'barras', href: '#estudio' }] : []),
          { id: 'sair', rotulo: 'Sair', icone: 'sair', href: '#' },
        ] },
      ],
      aoEscolher: (id) => {
        if (id === 'sair') { Sessao.sair(); location.href = 'entrar.html?entrar=1'; return; }
        fechaGaveta();
      },
      aoMudarNoite: (liga) => { document.documentElement.dataset.theme = liga ? 'dark' : 'light'; },
      aoUsuario: () => { location.hash = 'plano'; fechaGaveta(); },
    });
    /* barra de baixo do celular: 4 atalhos + o menu */
    /* no celular, o dia a dia: as conversas do Sol, o CRM e a agenda na barra (o Cérebro segue no Menu) */
    $('baixo').innerHTML = [['inicio', 'Início', 'casa'], ['sol', NOME(), 'balao'], ['clientes', 'Clientes', 'pessoas'], ['agenda', 'Agenda', 'agenda']]
      .map(([k, n, i]) => `<a href="#${k}" data-aba="${k}">${svg(i)}<span>${n}</span>${k === 'cerebro' && !c.pronto ? '<i class="ponto" aria-label="falta alimentar"></i>' : ''}</a>`).join('')
      + `<button type="button" id="abre-menu" aria-label="Abrir o menu" aria-expanded="false">${svg('menu')}<span>Menu</span></button>`;
    $('abre-menu').onclick = abreGaveta;
    $('veu').onclick = fechaGaveta;
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('gaveta')) fechaGaveta(); });
  }
  const celular = () => matchMedia('(max-width: 860px)').matches;
  function abreGaveta() {
    document.body.classList.add('gaveta'); $('abre-menu').setAttribute('aria-expanded', 'true');
    if (MENU) MENU.recolher(false, false);
    setTimeout(() => { const a = $('menu').querySelector('.gs-item[aria-current]') || $('menu').querySelector('.gs-item'); if (a) a.focus(); }, 60);
  }
  function fechaGaveta() {
    if (!document.body.classList.contains('gaveta')) return;
    document.body.classList.remove('gaveta'); const b = $('abre-menu'); if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); }
  }
  /* voltou para a tela grande: o menu volta como a pessoa deixou */
  matchMedia('(max-width: 860px)').addEventListener('change', (e) => {
    if (!MENU) return;
    if (!e.matches) { document.body.classList.remove('gaveta'); let r = null; try { r = localStorage.getItem('robo-painel-menu:recolhido'); } catch (_) {} MENU.recolher(r === '1', false); }
    else MENU.recolher(false, false);
  });
  /* 27/11 — o número no item Lembretes do menu: quantas coisas pedem atenção agora (atrasado ou de hoje) */
  let LEM_VISTO = 0;
  function poeSeloLembretes(n) {
    const it = $('menu') && $('menu').querySelector('.gs-item[data-id="lembretes"]');
    if (!it) return;
    const p = it.querySelector('.gs-selo');
    if (p) p.remove();
    if (n > 0) it.insertAdjacentHTML('beforeend', `<span class="gs-selo alerta" aria-label="${n} pedindo atenção">${n > 99 ? '99+' : n}</span>`);
  }
  async function seloLembretes(forca) {
    if (!forca && Date.now() - LEM_VISTO < 60000) return;
    LEM_VISTO = Date.now();
    const x = await api('/lembretes').catch(() => null);
    if (x && !x.erro) poeSeloLembretes(x.n || 0);
  }
  function seloCerebro() {
    const c = cerebroDe();
    const it = $('menu').querySelector('.gs-item[data-id="cerebro"]');
    if (it) { const p = it.querySelector('.gs-selo'); if (!c.pronto && !p) it.insertAdjacentHTML('beforeend', '<span class="gs-selo ponto" aria-label="falta alimentar"></span>'); if (c.pronto && p) p.remove(); }
    const b = $('baixo').querySelector('[data-aba="cerebro"]');
    if (b) { const p = b.querySelector('.ponto'); if (!c.pronto && !p) b.insertAdjacentHTML('beforeend', '<i class="ponto" aria-label="falta alimentar"></i>'); if (c.pronto && p) p.remove(); }
  }

  /* ---------- a barra de cima ---------- */
  function cabecalho() {
    const aba = abaAtual();
    $('neg').textContent = aba === 'inicio' ? (EU.negocio || 'Seu negócio') : ABAS[aba];
    $('barra-sec').textContent = aba === 'inicio' ? 'Painel' : (EU.negocio || 'Painel');
    document.title = `${ABAS[aba]} · Estúdio Ti Arts`;
    const s = $('selo');
    if (EU.robo.ativo) { s.className = 'selo ok robo-estado'; s.textContent = `${NOME()} ligado`; }
    else if (EU.pausado) { s.className = 'selo atencao robo-estado'; s.textContent = 'Pausado'; }
    else { s.className = 'selo desligado robo-estado'; s.textContent = `${NOME()} desligado`; s.title = (EU.robo.falta || []).length ? 'Falta: ' + EU.robo.falta.join(', ') : ''; }
    relogio();
    if (MENU) MENU.ativar(aba);
    $('baixo').querySelectorAll('[data-aba]').forEach((a) => a.dataset.aba === aba ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  }
  /* 17/11 — o saldo do mês (servidor _comum/saldo.js). 25/11: três carteiras (atendimento, Dora, marketing), cada uma
     com o seu aviso; acabou uma, só aquela para. Mostra a mais urgente. Linha antiga (junta): o aviso de 17/11. */
  const NOME_CART = { atendimento: () => 'do atendimento', dora: () => 'da ' + ASSIST(), marketing: () => 'de marketing' };
  const avisoSaldo = () => {
    const sd = EU && EU.saldo;
    if (!sd) return '';
    const cs = sd.carteiras;
    if (!cs || (cs.dora && cs.dora.junta)) {
      if (!sd.limita) return '';
      if (sd.esgotado) return aviso('erro', `<b>Acabaram as respostas do seu plano este mês.</b> O ${esc(NOME())} manda só uma resposta curta e a ${esc(ASSIST())} pausou. <a href="#plano">Comprar mais respostas</a>`, true);
      if (sd.doPlano <= 0 && sd.extra > 0) return aviso('info', `As respostas do plano deste mês acabaram. Agora estão sendo usadas as extras que você comprou: restam ${inteiro(sd.extra)}. <a href="#plano">Ver o saldo</a>`, true);
      if (sd.pct >= 80) return aviso('atencao', `Você já usou ${inteiro(Math.min(sd.pct, 99))}% das respostas do plano este mês. Quando acabar, o atendimento passa a mandar só uma resposta curta. <a href="#plano">Ver o saldo e comprar mais</a>`, true);
      return '';
    }
    const ordem = ['atendimento', 'dora', 'marketing'].filter((t) => cs[t] && cs[t].limita);
    const parado = { atendimento: () => `O ${esc(NOME())} manda só uma resposta curta (quem escrever aparece em Clientes).`, dora: () => `A ${esc(ASSIST())} pausou; o atendimento segue normal.`, marketing: () => 'O agente de marketing pausou; o atendimento segue normal.' };
    const acabou = ordem.find((t) => cs[t].esgotado);
    if (acabou) return aviso('erro', `<b>Acabaram os créditos ${NOME_CART[acabou]()} este mês.</b> ${parado[acabou]()} <a href="#plano">Carregar créditos</a>`, true);
    const quase = ordem.filter((t) => cs[t].doPlano > 0 && cs[t].pct >= 80).sort((x, y) => cs[y].pct - cs[x].pct)[0];
    if (quase) return aviso('atencao', `Os créditos ${NOME_CART[quase]()} estão acabando: já usou ${inteiro(Math.min(cs[quase].pct, 99))}% do plano este mês. <a href="#plano">Ver o saldo e carregar</a>`, true);
    const extra = ordem.find((t) => cs[t].doPlano <= 0 && cs[t].extra > 0);
    if (extra) return aviso('info', `Os créditos ${NOME_CART[extra]()} do plano acabaram; agora estão sendo usados os extras que você comprou: restam ${inteiro(cs[extra].extra)}. <a href="#plano">Ver o saldo</a>`, true);
    return '';
  };
  /* o relógio do teste livre: quanto falta (ou que acabou) */
  function relogio() {
    const r = $('relogio'), t = (EU && EU.teste) || {};
    if (!t.ate || t.pagou) { r.hidden = true; return; }
    const falta = Date.parse(t.ate) - Date.now();
    r.hidden = false;
    if (falta <= 0) { r.className = 'selo atencao'; r.textContent = 'Teste acabou · ver planos'; return; }
    const h = Math.floor(falta / 3600000), m = Math.floor((falta % 3600000) / 60000);
    r.className = 'selo ok'; r.textContent = h >= 48 ? `Teste grátis · ${Math.floor(h / 24)} dias` : `Teste grátis · ${h ? h + 'h' : ''}${String(m).padStart(h ? 2 : 1, '0')}${h ? '' : ' min'}`;
  }
  setInterval(() => { if (EU) { const antes = EU.teste && EU.teste.ligado; relogio(); if (antes && Date.parse(EU.teste.ate) <= Date.now()) carrega(); } }, 30000);

  async function carrega() {
    const r = await api('/eu');
    if (r.codigo === 'comecar') return telaComecarConta(r.nome);
    if (r.erro) { $('conteudo').innerHTML = aviso('erro', r.erro); return; }
    EU = r;
    if (cupomGuardado() && EU.teste && !EU.teste.pagou && !EU.teste.cupom) {
      const c = await api('/cupom', { codigo: cupomGuardado() });
      esqueceCupom();
      if (c && !c.erro && c.teste) { EU = c; avisoVolta = { tipo: 'info', texto: `Cupom aplicado: o seu teste grátis vai até ${hora(c.teste.ate)}.` }; }
      else if (c && c.erro) avisoVolta = { tipo: 'atencao', texto: c.erro };
    }
    if (!MENU) montaMenu();
    if (lerIgAoVoltar) {
      lerIgAoVoltar = false;
      const t = EU.teste || {}, acabou = !t.pagou && t.ate && Date.parse(t.ate) <= Date.now();
      if (EU.instagram && EU.instagram.conectado && !acabou && !fontes().some((f) => f.tipo === 'instagram' && f.estado === 'lido' && f.nome === '@' + (EU.instagram.usuario || 'instagram'))) {
        history.replaceState(null, '', location.pathname + '#cerebro');
        avisoVolta = { tipo: 'info', texto: `Instagram conectado${EU.instagram.usuario ? ': @' + EU.instagram.usuario : ''}. O ${NOME()} já está lendo a sua bio, as legendas e o seu jeito no direct.` };
        mostra(); enfileiraOutro('instagram'); return;
      }
    }
    mostra();
  }
  /* o /eu de novo, sem redesenhar a tela (depois de ensinar ou ler um arquivo) */
  async function atualizaEu() {
    const r = await api('/eu');
    if (r && !r.erro && r.sabe !== undefined) { EU = r; cabecalho(); seloCerebro(); pintaCerebro(); }
  }
  window.addEventListener('hashchange', () => EU && mostra());

  function mostra() {
    /* trocou de aba com a ficha de um cliente aberta: fecha */
    document.querySelectorAll('body > #cl-ficha, body > #cl-fundo, body > #cl-toast').forEach((e) => (e.hidden = true));
    document.body.classList.remove('ficha-aberta');
    cabecalho();
    if (MENU && MENU.dicas) MENU.dicas(dicasDoMenu());
    const aba = abaAtual(), alvo = $('conteudo');
    const topo = (avisoVolta ? aviso(avisoVolta.tipo, avisoVolta.texto) : '') + (aba !== 'plano' ? avisoMensalidade() + avisoSaldo() : '');
    avisoVolta = null;
    alvo.innerHTML = '';
    ({ inicio: telaInicio, cerebro: telaCerebro, agenda: telaAgenda, notas: telaNotas, sol: telaSol, testar: (al, tp) => telaSol(al, tp, 'testar'), dora: telaDora, conectar: telaConectar,
      plano: telaPlano, marketing: telaMarketing, pedidos: telaPedidos, clientes: telaClientes, arquivos: telaArquivos, estudio: telaEstudio, lembretes: telaLembretes, correios: telaCorreios }[aba] || telaInicio)(alvo, topo);
    window.scrollTo(0, 0);
    if (aba !== 'lembretes') seloLembretes();
  }

  /* ---------- quem entrou mas ainda não começou (conta de outro produto da Ti Artes, por exemplo) ---------- */
  function telaComecarConta(nome) {
    $('neg').textContent = 'Bem-vindo';
    $('conteudo').innerHTML = `<section class="aba"><div class="cabeca-aba"><div><p class="rotulo">Falta um passo</p><h1>Qual é o nome do seu negócio?</h1></div></div>
      <form class="cartao" id="f-comecar" style="max-width:560px"><label class="campo">Nome do negócio (ou o seu nome, se for só para você)
      <input id="c-negocio" placeholder="Ateliê Folha Miúda" autocomplete="organization"></label>
      <label class="aceite" style="display:flex;gap:10px;align-items:flex-start;font-weight:400"><input id="c-aceite" type="checkbox" checked style="width:22px;height:22px;min-height:0;margin:1px 0 0;accent-color:var(--teal);flex:none"> Pode me escrever por e-mail sobre o meu teste e o meu agente.</label>
      <div><button class="bt" type="submit">Começar ${svg('seta')}</button></div><p id="c-erro" class="aviso erro" hidden></p></form></section>`;
    $('f-comecar').onsubmit = async (e) => {
      e.preventDefault();
      const r = await api('/comecar', { negocio: $('c-negocio').value.trim(), nome, aceita_contato: $('c-aceite').checked, cupom: cupomGuardado() || undefined });
      if (r.erro) { $('c-erro').textContent = r.erro; $('c-erro').hidden = false; return; }
      if (cupomGuardado()) {
        esqueceCupom();
        avisoVolta = r.aviso_cupom ? { tipo: 'atencao', texto: r.aviso_cupom } : (r.teste && r.teste.cupom ? { tipo: 'info', texto: `Cupom aplicado: o seu teste grátis vai até ${hora(r.teste.ate)}.` } : null);
      }
      EU = r; location.hash = 'cerebro'; if (!MENU) montaMenu(); mostra();
    };
  }

  /* ---------- o teste livre, em uma frase ---------- */
  const hora = (iso) => new Date(iso).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  function quadroTeste() {
    const t = EU.teste || {};
    if (t.pagou || !t.ate) return '';
    if (t.ligado) return aviso('info', `<b>Teste grátis até ${esc(hora(t.ate))}.</b> Nesse tempo você alimenta, ensina e testa à vontade, e com o Instagram conectado o ${esc(NOME())} responde de verdade (até ${t.limite} mensagens; já foram ${t.respostas}). Gostou? <a href="#plano">Escolha um plano</a> e ele não para.`, true);
    return aviso('atencao', `<b>O teste grátis acabou.</b>${t.respostas ? ` O ${esc(NOME())} respondeu ${t.respostas} mensage${t.respostas === 1 ? 'm' : 'ns'}.` : ''} Para ele voltar a atender e você continuar ensinando, <a href="#plano">escolha um plano</a>.${t.apaga_em ? ` Tudo o que você fez fica guardado até ${esc(dia(t.apaga_em))}.` : ''}`, true);
  }
  /* o teste acabou ou chegou no limite: o convite para assinar, no lugar do erro seco */
  const bloqueio = (r) => r && r.status === 402;

  /* ---------- o anel ---------- */
  function anel(n, tam) {
    return `<span class="anel" style="--tam:${tam || 168}px" role="img" aria-label="Cérebro do ${esc(NOME())}: ${n}%">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trilha" cx="60" cy="60" r="52"/><circle class="valor" cx="60" cy="60" r="52" pathLength="100" data-p="${n}"/></svg>
      <span class="anel-txt"><b>${n}%</b><span>cérebro</span></span></span>`;
  }
  /* o anel nasce vazio e enche (o CSS anima); sem movimento, já nasce cheio */
  const enche = (raiz) => requestAnimationFrame(() => requestAnimationFrame(() => (raiz || document).querySelectorAll('.anel .valor').forEach((c) => { c.style.strokeDashoffset = String(100 - (+c.dataset.p || 0)); })));

  /* ---------- Início ---------- */
  function proximoPasso() {
    const c = cerebroDe(), ig = EU.instagram && EU.instagram.conectado;
    let testou = false; try { testou = localStorage.getItem('robo-testou') === '1'; } catch (_) {}
    const pagando = !!(EU.plano && EU.em_dia && !(EU.teste && EU.teste.ligado));
    if (!c.pronto) return { bt: 'Alimentar o cérebro', aba: 'cerebro', frase: `Mande um PDF, uma foto do cardápio ou o seu site: o ${NOME()} lê e aprende sozinho.` };
    if (!testou && !ig) return { bt: `Testar o ${NOME()}`, aba: 'testar', alt: { bt: 'Conectar o Instagram', aba: 'conectar' }, frase: 'Ele já sabe o básico. Veja como ele responde antes de ligar no Instagram.' };
    if (!ig) return { bt: 'Conectar o Instagram', aba: 'conectar', alt: { bt: 'Testar de novo', aba: 'testar' }, frase: 'Conecte o Instagram e ele passa a responder o seu direct.' };
    if (!pagando) return { bt: 'Escolher um plano', aba: 'plano', frase: EU.teste && EU.teste.ligado ? 'O teste está rodando. Escolha um plano para ele não parar quando acabar.' : 'Escolha um plano para ele continuar atendendo.' };
    if (c.nivel < 100) return { bt: `Deixar o ${NOME()} mais esperto`, aba: 'cerebro', frase: 'Quanto mais ele sabe, menos ele passa para você.' };
    return { bt: 'Ver os pedidos', aba: 'pedidos', frase: 'Ele está afiado. Confira o que ele anotou.' };
  }
  function telaInicio(alvo, topo) {
    const c = cerebroDe(), p = proximoPasso(), h = new Date().getHours();
    const oi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const tit = EU.robo.ativo ? `O ${NOME()} está atendendo` : EU.pausado ? `O ${NOME()} está pausado` : `Vamos ligar o ${NOME()}`;
    let testou = false; try { testou = localStorage.getItem('robo-testou') === '1'; } catch (_) {}
    const passos = [
      { feito: c.pronto, nome: 'Alimentar o cérebro', aba: 'cerebro' },
      { feito: testou, nome: 'Testar como cliente', aba: 'testar' },
      { feito: !!(EU.instagram && EU.instagram.conectado), nome: 'Conectar o Instagram', aba: 'conectar' },
      { feito: !!(EU.plano && EU.em_dia && !(EU.teste && EU.teste.ligado)), nome: 'Escolher um plano', aba: 'plano' },
    ];
    const agora = passos.findIndex((x) => !x.feito);
    const faltam = c.itens.filter((i) => !i.ok).slice(0, 3);
    /* 27/11 (pedido dele: "layout foda de dashboard, o olhar geral do app"): a MESA DOS AGENTES. Três estações (Sol,
       Dora, Marketing), cada uma com a luz de ligado, o número do mês e o que está fazendo; só número de verdade
       (EU.saldo, a mesma conta do Plano e uso). O caminho de começo vira uma barra fina e some quando acaba. */
    const cs = (EU.saldo && EU.saldo.carteiras) || {}, casa = !!(EU.saldo && EU.saldo.casa);
    const resta = (c) => (!c ? '' : casa || !c.limita ? 'sem limite' : `${inteiro(c.restante)} sobrando`);
    const ast = EU.assistente || {};
    const mktLivre = casa || !!(cs.marketing && cs.marketing.franquia);
    const estacoes = [
      { k: 'sol', nome: NOME(), papel: 'atende os clientes', luz: EU.robo.ativo ? 'on' : EU.pausado ? 'pausa' : 'off',
        estado: EU.robo.ativo ? 'atendendo agora' : EU.pausado ? 'pausado' : 'desligado',
        n: cs.atendimento ? cs.atendimento.usadas : null, un: 'respostas no mês', resto: resta(cs.atendimento),
        acoes: `<a class="lnk" href="#sol">Conversas</a><a class="lnk" href="#testar">Testar</a>${(EU.em_dia && (EU.robo.ativo || EU.pausado)) ? `<button class="lnk" id="pausar" type="button">${EU.pausado ? 'Religar' : 'Pausar'}</button>` : ''}` },
      { k: 'dora', nome: ASSIST(), papel: 'a sua secretária', luz: ast.ligado ? 'on' : 'off',
        estado: ast.ligado ? 'no seu WhatsApp' : ast.disponivel ? 'falta ligar' : 'chega em breve',
        n: cs.dora && !cs.dora.junta ? cs.dora.usadas : null, un: 'conversas com você', resto: cs.dora && !cs.dora.junta ? resta(cs.dora) : '',
        acoes: `<a class="lnk" href="#dora">Falar com a ${esc(ASSIST())}</a>${ast.disponivel && !ast.ligado ? '<a class="lnk" href="#conectar">Ligar</a>' : ''}` },
      { k: 'mkt', nome: 'Marketing', papel: 'cria os seus posts', luz: mktLivre ? 'on' : 'off',
        estado: mktLivre ? 'pronto para criar' : 'no plano Completo + Marketing',
        n: mktLivre && cs.marketing ? cs.marketing.usadas : null, un: 'créditos usados', resto: mktLivre ? resta(cs.marketing) : '',
        acoes: `<a class="lnk" href="#marketing">${mktLivre ? 'Criar um post' : 'Ver'}</a>` },
    ];
    const feitos = passos.filter((x) => x.feito).length;
    alvo.innerHTML = `<section class="aba inicio">${topo}
      <div class="cartao heroi">
        <div class="heroi-txt"><p class="rotulo">${oi}${EU.nome ? ', ' + esc(primeiro(EU.nome)) : ''}</p>
          <h1>${esc(tit)}</h1>
          <p class="dia-resumo" id="dia-resumo" aria-live="polite"></p>
          <p class="lede">${esc(p.frase)}${!EU.robo.ativo && (EU.robo.falta || []).length ? ` <span class="dica">Falta: ${esc(EU.robo.falta.join(', '))}.</span>` : ''}</p>
          <div class="heroi-acoes"><a class="bt" href="#${p.aba}">${esc(p.bt)} ${svg('seta')}</a>${p.alt ? `<a class="bt fraco" href="#${p.alt.aba}">${esc(p.alt.bt)}</a>` : ''}</div></div>
        <a class="heroi-anel" href="#cerebro" aria-label="Abrir o cérebro do ${esc(NOME())}">${anel(c.nivel, 150)}</a>
      </div>
      ${quadroTeste()}
      ${agora >= 0 ? `<nav class="caminho" aria-label="O caminho até o agente atender: ${feitos} de ${passos.length} feitos">
        <div class="caminho-barra" aria-hidden="true"><i style="width:${Math.round(feitos / passos.length * 100)}%"></i></div>
        <ol>${passos.map((x, i) => `<li class="${x.feito ? 'feito' : ''} ${i === agora ? 'agora' : ''}"><a href="#${x.aba}"${i === agora ? ' aria-current="step"' : ''}>
          <span class="bola">${x.feito ? svg('check').replace('<svg', '<svg style="width:13px;height:13px;stroke-width:2.8;fill:none;stroke:currentColor"') : i + 1}</span><span>${esc(x.nome)}</span></a></li>`).join('')}</ol></nav>` : ''}
      <section class="seu-dia" aria-label="O seu dia">
        <article class="cartao dia-card dia-agenda"><header><h2>${ic('agenda')} Hoje</h2><span class="dia-data">${esc(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))}</span></header>
          <div id="t-hoje"><p class="dica">Carregando…</p></div><a class="lnk" href="#agenda">Abrir a agenda</a></article>
        <article class="cartao dia-card dia-fazer"><header><h2>${ic('sino')} Fazer hoje</h2><span class="dia-n" id="n-fazer"></span></header>
          <div id="t-fazer"><p class="dica">Carregando…</p></div><a class="lnk" href="#lembretes">Todos os lembretes</a></article>
        <article class="cartao dia-card dia-leads"><header><h2>${ic('pessoas')} Clientes que chegaram</h2><span class="dia-n" id="n-leads"></span></header>
          <div id="t-ped"><p class="dica">Carregando…</p></div><a class="lnk" href="#sol">Ver as conversas</a></article>
        <article class="cartao dia-card dia-google"><header><h2>${ic('nuvem')} No seu Google</h2></header>${quadroGoogle()}</article>
        <article class="cartao dia-card dia-cerebro"><header><h2>${ic('cerebro')} O que falta o ${esc(NOME())} saber</h2></header>
          ${faltam.length ? `<ul class="mini-lista">${faltam.map((i) => `<li><span class="quando">${(i.meio || (+i.parcial || 0) > 0) ? 'meio' : 'falta'}</span><span><b>${esc(i.nome || (DICAS[i.id] || {}).nome || '')}</b></span></li>`).join('')}</ul>` : `<p class="dica">Ele sabe tudo o que precisa. Continue mandando novidades.</p>`}
          <a class="lnk" href="#cerebro">Ensinar</a></article>
      </section>
      <h2 class="mesa-titulo">A sua equipe</h2>
      <section class="mesa" aria-label="Os seus agentes">
        ${estacoes.map((e) => `<article class="estacao e-${e.k}">
          <header><span class="luz ${e.luz}" aria-hidden="true"></span><div><h2>${esc(e.nome)}</h2><p>${esc(e.papel)}</p></div></header>
          <p class="estado">${esc(e.estado)}</p>
          <p class="medida">${e.n == null ? '<b class="nada">—</b>' : `<b>${inteiro(e.n)}</b>`}<span>${e.n == null ? '' : esc(e.un)}${e.resto ? ` · ${esc(e.resto)}` : ''}</span></p>
          <footer>${e.acoes}</footer></article>`).join('')}
      </section></section>`;
    enche(alvo);
    const bp = $('pausar');
    if (bp) bp.onclick = async () => { bp.disabled = true; const r = await api('/pausar', { pausado: !EU.pausado }); if (!r.erro) EU = r; mostra(); };
    /* 30/11 — O SEU DIA (pedido dele: "um painel moderno do dia da pessoa… a Dora salva no Drive, o Sol põe na agenda, os
       leads preenchem a ficha… cores de contraste além do verde"). Três pedidos ao servidor, cada quadro chega sozinho;
       a frase do topo junta os números quando os três chegam. Azul = agenda, âmbar = pede você, coral = atrasado. */
    const conta = { agenda: null, fazer: null, novos: null };
    const resumo = () => {
      const el = $('dia-resumo'); if (!el || Object.values(conta).some((v) => v == null)) return;
      const p = [];
      p.push(`<span class="chip-dia c-agenda">${ic('agenda')}${conta.agenda ? `${conta.agenda} compromisso${conta.agenda > 1 ? 's' : ''}` : 'agenda livre'}</span>`);
      if (conta.fazer) p.push(`<span class="chip-dia c-fazer">${ic('sino')}${conta.fazer} para fazer</span>`);
      if (conta.novos) p.push(`<span class="chip-dia c-sol">${ic('pessoas')}${conta.novos} cliente${conta.novos > 1 ? 's' : ''} novo${conta.novos > 1 ? 's' : ''}</span>`);
      el.innerHTML = p.join('');
    };
    api('/agenda').then((r) => {
      const el = $('t-hoje'); if (!el) return;
      const hoje = (r.agenda || []).filter((e) => e.dia === hojeIso()).sort((a, b) => String(a.hora || '00:00').localeCompare(String(b.hora || '00:00')));
      const ped = r.pedidos || [];
      conta.agenda = hoje.length; resumo();
      const agora = new Date().toTimeString().slice(0, 5);
      let marcou = false;
      const linhas = hoje.map((e) => {
        const passou = e.hora && e.hora < agora;
        let marca = '';
        if (!marcou && (!e.hora || e.hora >= agora) && hoje.some((x) => x.hora && x.hora < agora)) { marcou = true; marca = `<li class="tl-agora" aria-label="agora, ${agora}"><span>${agora}</span></li>`; }
        return marca + `<li class="tl-item${passou ? ' passou' : ''}"><span class="tl-hora">${esc(e.hora || 'dia todo')}</span><span class="tl-txt"><b>${esc(e.titulo)}</b>${e.com ? `<span class="dica">com ${esc(e.com)}</span>` : ''}</span></li>`;
      }).join('');
      /* hoje livre: mostra o que vem a seguir, para o quadro nunca ficar morto */
      const prox = (r.agenda || []).filter((e) => e.dia > hojeIso()).sort((x, y) => (x.dia + (x.hora || '')).localeCompare(y.dia + (y.hora || ''))).slice(0, 4);
      const diaCurto = (d) => { const n = diasAte(d); return n === 1 ? 'amanhã' : new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' }).replace('.', ''); };
      el.innerHTML = (hoje.length ? `<ol class="timeline">${linhas}</ol>`
        : `<p class="vazio">Nada marcado para hoje.</p>` + (prox.length ? `<p class="tl-prox">Vem aí</p><ol class="timeline">${prox.map((e) => `<li class="tl-item"><span class="tl-hora">${esc(diaCurto(e.dia))}<small>${esc(e.hora || '')}</small></span><span class="tl-txt"><b>${esc(e.titulo)}</b>${e.com ? `<span class="dica">com ${esc(e.com)}</span>` : ''}</span></li>`).join('')}</ol>`
          : `<p class="dica">Quando um cliente marcar com o ${esc(NOME())}, aparece aqui e no seu Google Agenda.</p>`))
        + (ped.length ? `<p class="aviso atencao" style="margin-top:8px">${ic('relogio')}<span>${ped.length} pedido${ped.length > 1 ? 's' : ''} de horário para confirmar. <a href="#agenda">Confirmar</a></span></p>` : '');
    }).catch(() => { conta.agenda = 0; resumo(); });
    api('/lembretes').then((r) => {
      const el = $('t-fazer'); if (!el) return;
      const A = (r.avisos || []).slice(0, 5);
      conta.fazer = r.n || 0; resumo();
      const n = $('n-fazer'); if (n && r.n) n.textContent = r.n;
      const urg = { atrasado: 'atrasado', hoje: 'hoje', amanha: 'amanhã' };
      el.innerHTML = A.length ? `<ul class="fazer-lista">${A.map((a) => `<li class="fz ${esc(a.urgencia || '')}"><i aria-hidden="true"></i><span><b>${esc(a.titulo)}</b>${a.detalhe ? `<span class="dica">${esc(a.detalhe)}</span>` : ''}</span><em>${esc(urg[a.urgencia] || '')}</em></li>`).join('')}</ul>`
        : `<p class="vazio">Nada pendente. Peça para a ${esc(ASSIST())} lembrar de qualquer coisa: "me lembra de pagar o aluguel dia 5".</p>`;
    }).catch(() => { conta.fazer = 0; resumo(); });
    /* os clientes que chegaram: o Sol anotou a ficha sozinho; toque abre a conversa na aba do Sol */
    api('/clientes').then((r) => {
      const el = $('t-ped'); if (!el) return;
      const todos = (r.fichas || []).filter((f) => !f.teste);
      const ordem = (f) => (precisa(f) === 'novo' ? 0 : precisa(f) ? 1 : 2);
      const l = todos.slice().sort((a, b) => ordem(a) - ordem(b) || String(b.ultimo || '').localeCompare(String(a.ultimo || ''))).slice(0, 5);
      conta.novos = todos.filter((f) => f.situacao === 'novo').length; resumo();
      const n = $('n-leads'); if (n && (r.resumo || {}).precisa) n.textContent = r.resumo.precisa;
      el.innerHTML = l.length ? `<ul class="lead-lista">${l.map((f) => `<li><button type="button" class="lead" data-conversa="${esc(f.id)}">
          <span class="lead-av" aria-hidden="true">${esc((nomeDe(f)[0] || '?').toUpperCase())}</span>
          <span class="lead-txt"><b>${esc(nomeDe(f))}</b><span class="dica">${esc(precisa(f) === 'novo' ? 'novo: ninguém respondeu ainda' : precisa(f) === 'parado' ? 'parado, sem próximo passo' : ((f.pedidos || [])[0] || {}).assunto || ROT_SIT[f.situacao] || '')}</span></span>
          <span class="lead-meta">${canalChip(f.origem)}<span class="quando">${esc(quandoCurto(f.ultimo))}</span></span></button></li>`).join('')}</ul>`
        : `<p class="vazio">Quando alguém escrever no seu WhatsApp ou Instagram, o ${esc(NOME())} responde e a pessoa aparece aqui, já com a ficha.</p>`;
      el.querySelectorAll('[data-conversa]').forEach((b) => b.onclick = () => abreConversa(b.dataset.conversa));
    }).catch(() => { conta.novos = 0; resumo(); });
  }
  const ROT_SIT = { novo: 'Novo', conversando: 'Conversando', fechado: 'Fechado', perdido: 'Perdido' };
  const canalChip = (o) => (o === 'whatsapp' ? '<span class="canal-chip wa">WhatsApp</span>' : o === 'instagram' ? '<span class="canal-chip ig">Instagram</span>' : '');
  /* o que mora no Google da pessoa: o Drive (a Dora guarda arquivos, notas e a planilha dos clientes) e a Agenda */
  function quadroGoogle() {
    const d = drive();
    const linhas = [
      d.ligado ? `<li class="g-ok">${ic('check')}<span><b>Google Drive conectado</b><span class="dica">O que você manda para a ${esc(ASSIST())} no WhatsApp vai sozinho para a pasta, com as notas e a planilha dos clientes.</span></span></li>`
        : `<li>${ic('nuvem')}<span><b>Conecte o seu Drive</b><span class="dica">Mandou foto, PDF ou áudio para a ${esc(ASSIST())}? Vai direto para uma pasta sua, com backup dos clientes.</span></span></li>`,
      `<li>${ic('agenda')}<span><b>Agenda no seu celular</b><span class="dica">Ligue uma vez e tudo o que o ${esc(NOME())} marca aparece no seu Google Agenda.</span></span></li>`,
    ];
    return `<ul class="google-lista">${linhas.join('')}</ul><div class="botoes">${d.ligado && d.pasta_link ? `<a class="bt pequeno fraco" href="${esc(d.pasta_link)}" target="_blank" rel="noopener">${svg('pasta')} Abrir a pasta</a>` : `<a class="bt pequeno fraco" href="#conectar">${svg('nuvem')} Conectar o Drive</a>`}<a class="lnk" href="#agenda">Ligar a agenda</a></div>`;
  }
  /* abrir uma conversa a partir de qualquer tela: a aba do Sol abre já nela */
  function abreConversa(id) {
    try { sessionStorage.setItem('sol-abre', id); } catch (_) {}
    if (abaAtual() === 'sol') mostra(); else location.hash = 'sol';
  }

  /* ---------- a aba do SOL (30/11, pedido dele: "SOL no lugar do Testar e nesse menu vão ficar as conversas como se fosse
     o WhatsApp, os históricos, como é na Milla imobiliária: clientes chegam, os LEADS; deixe moderno"). À esquerda a lista
     (quem chegou, por onde, quando, o selo de novo); à direita a conversa, com Assumir/Devolver e a ficha. Responder daqui
     manda pelo canal da pessoa e o Sol fica quieto com ela por 24 h. O Testar mora na segunda aba. ---------- */
  const abasSol = (modo) => `<nav class="abas-sol" aria-label="O ${esc(NOME())}"><a href="#sol"${modo !== 'testar' ? ' aria-current="page"' : ''}>${svg('balao')} Conversas</a><a href="#testar"${modo === 'testar' ? ' aria-current="page"' : ''}>${svg('play')} Testar o ${esc(NOME())}</a></nav>`;
  let SOL_FILTRO = 'todos';
  async function telaSol(alvo, topo, modo) {
    if (modo === 'testar') return telaTestar(alvo, topo + abasSol('testar'));
    alvo.innerHTML = `<section class="aba sol">${topo}${abasSol('conversas')}
      <div class="cabeca-aba"><div><p class="rotulo">${esc(NOME())} · atendimento</p><h1>Conversas</h1>
        <p class="lede">Quem escreveu no seu WhatsApp e no Instagram, o que o ${esc(NOME())} respondeu e quem precisa de você.</p></div></div>
      <div class="zap" id="zap"><aside class="zap-lista"><div class="zap-busca"><input type="search" id="zap-q" placeholder="Procurar pelo nome" aria-label="Procurar pelo nome"></div>
        <div class="zap-filtros" role="group" aria-label="Mostrar">${[['todos', 'Todos'], ['novos', 'Novos'], ['voce', 'Precisam de você'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram']].map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="${SOL_FILTRO === k}">${n}</button>`).join('')}</div>
        <ul id="zap-itens" class="zap-itens"><li class="dica" style="padding:16px">Carregando…</li></ul></aside>
        <div class="zap-conversa" id="zap-conv"><div class="zap-vazio">${svg('balao')}<p>Escolha uma conversa.</p></div></div></div></section>`;
    enche(alvo);
    const r = await api('/clientes');
    if (abaAtual() !== 'sol') return;
    const todos = (r.fichas || []).filter((f) => !f.teste && f.origem !== 'cadastro')
      .sort((a, b) => String(b.ultimo || '').localeCompare(String(a.ultimo || '')));
    const assumidos = r.assumidos || {};
    let aberta = null; try { aberta = sessionStorage.getItem('sol-abre'); sessionStorage.removeItem('sol-abre'); } catch (_) {}
    const ul = $('zap-itens'), q = $('zap-q');
    const passa = (f) => {
      const t = (q.value || '').trim().toLowerCase();
      if (t && !nomeDe(f).toLowerCase().includes(t)) return false;
      if (SOL_FILTRO === 'novos') return f.situacao === 'novo';
      if (SOL_FILTRO === 'voce') return !!precisa(f) || !!assumidos[f.id];
      if (SOL_FILTRO === 'whatsapp' || SOL_FILTRO === 'instagram') return f.origem === SOL_FILTRO;
      return true;
    };
    const desenha = () => {
      const L = todos.filter(passa);
      ul.innerHTML = L.length ? L.map((f) => `<li><button type="button" class="zap-item${f.id === aberta ? ' ativo' : ''}" data-id="${esc(f.id)}">
          <span class="lead-av" aria-hidden="true">${esc((nomeDe(f)[0] || '?').toUpperCase())}</span>
          <span class="zi-txt"><span class="zi-linha"><b>${esc(nomeDe(f))}</b><span class="quando">${esc(quandoCurto(f.ultimo))}</span></span>
            <span class="zi-linha"><span class="dica">${esc(((f.pedidos || [])[0] || {}).assunto || ROT_SIT[f.situacao] || '')}</span>${f.situacao === 'novo' ? '<span class="zi-novo">novo</span>' : assumidos[f.id] ? '<span class="zi-voce">você</span>' : ''}</span>
            <span class="zi-linha">${canalChip(f.origem)}</span></span></button></li>`).join('')
        : `<li class="zap-nada">${todos.length ? 'Ninguém neste filtro.' : `Ainda não chegou ninguém. Quando um cliente escrever no seu WhatsApp ou Instagram, a conversa aparece aqui. Enquanto isso, <a href="#testar">teste o ${esc(NOME())}</a>.`}</li>`;
      ul.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => { aberta = b.dataset.id; desenha(); abre(aberta); });
    };
    q.oninput = desenha;
    alvo.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { SOL_FILTRO = b.dataset.f; alvo.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); desenha(); });
    const zap = $('zap'), cv = $('zap-conv');
    const abre = async (id) => {
      const f = todos.find((x) => x.id === id); if (!f) return;
      zap.classList.add('com-conversa');
      if (!window.matchMedia('(min-width: 900px)').matches) zap.scrollIntoView({ block: 'start' });
      cv.innerHTML = `<header class="zc-topo"><button type="button" class="bt-ic zc-volta" aria-label="Voltar para a lista">${svg('seta')}</button>
          <span class="lead-av" aria-hidden="true">${esc((nomeDe(f)[0] || '?').toUpperCase())}</span>
          <div class="zc-quem"><b>${esc(nomeDe(f))}</b><span id="zc-estado" class="dica">${canalChip(f.origem)}</span></div>
          <div class="zc-acoes"><button type="button" class="bt pequeno fraco" id="zc-assume" hidden></button><button type="button" class="bt pequeno fraco" id="zc-ficha">Ficha</button></div></header>
        <div class="zc-msgs" id="zc-msgs" role="log" aria-live="polite"><p class="dica" style="margin:auto">Carregando a conversa…</p></div>
        <form class="zc-escrever" id="zc-f"><textarea id="zc-txt" rows="1" placeholder="Escreva a resposta…" aria-label="Escrever a resposta"></textarea><button class="bt" type="submit" aria-label="Enviar">${svg('enviar')}</button></form>
        <p class="zc-dica dica" id="zc-dica">Respondendo por aqui, o ${esc(NOME())} fica quieto com essa pessoa por 24 horas.</p>`;
      cv.querySelector('.zc-volta').onclick = () => { zap.classList.remove('com-conversa'); aberta = null; desenha(); };
      $('zc-ficha').onclick = () => abreFicha(f.id);
      const box = $('zc-msgs');
      const bolha = (m) => `<div class="zm ${m.quem === 'sol' ? 'nos' : 'eles'}"><p>${esc(m.texto)}</p>${m.quando ? `<time>${esc(new Date(m.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}</time>` : ''}</div>`;
      const estado = (st) => {
        const b = $('zc-assume'), e = $('zc-estado'); if (!b || !st) return;
        b.hidden = !st.pode;
        b.textContent = st.assumido ? `Devolver para o ${NOME()}` : 'Assumir a conversa';
        b.onclick = async () => { b.disabled = true; const x = await api('/cliente-assumir', { id: f.id, acao: st.assumido ? 'devolver' : 'assumir' }); b.disabled = false; if (!x.erro) { if (x.assumido) assumidos[f.id] = x.ate || true; else delete assumidos[f.id]; estado({ ...st, assumido: !!x.assumido }); } };
        e.innerHTML = canalChip(f.origem) + `<span class="zc-quem-st ${st.assumido ? 'voce' : 'sol'}">${st.assumido ? 'você está respondendo' : `${esc(NOME())} respondendo`}</span>`;
      };
      const c = await api('/conversa', { id: f.id });
      if (aberta !== id) return;
      if (c.erro) { box.innerHTML = aviso('erro', c.erro); return; }
      box.innerHTML = (c.msgs || []).length ? (c.guardado ? `<p class="zc-aviso">Mostrando as últimas 72 horas desta conversa.</p>` : '') + c.msgs.map(bolha).join('')
        : `<p class="zc-aviso">${c.guardado ? 'As mensagens ficam aqui por 72 horas. Esta conversa já passou disso; o que importa ficou anotado na ficha.' : 'Sem mensagens para mostrar.'}</p>`;
      box.scrollTop = box.scrollHeight;
      estado(c.estado);
      const txt = $('zc-txt');
      txt.oninput = () => { txt.style.height = 'auto'; txt.style.height = Math.min(140, txt.scrollHeight + 2) + 'px'; };
      txt.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); $('zc-f').requestSubmit(); } };
      $('zc-f').onsubmit = async (ev) => {
        ev.preventDefault();
        const t = txt.value.trim(); if (!t) return;
        const bt = $('zc-f').querySelector('button'); bt.disabled = true;
        const x = await api('/conversa', { id: f.id, texto: t });
        bt.disabled = false;
        if (x.erro) { $('zc-dica').innerHTML = `<span style="color:var(--erro)">${esc(x.erro)}</span>`; return; }
        txt.value = ''; txt.oninput();
        box.querySelector('.zc-aviso')?.remove();
        box.insertAdjacentHTML('beforeend', bolha({ quem: 'sol', texto: t, quando: x.enviado }));
        box.scrollTop = box.scrollHeight;
        assumidos[f.id] = true; estado(x.estado || { pode: true, assumido: true });
        $('zc-dica').textContent = `Enviado. O ${NOME()} fica quieto com essa pessoa por 24 horas (ou até você devolver).`;
      };
    };
    desenha();
    if (aberta) abre(aberta);
    else if (window.matchMedia('(min-width: 900px)').matches && todos.length) { aberta = todos[0].id; desenha(); abre(aberta); }
  }

  /* ---------- conversa (serve para treinar e para testar) ---------- */
  function montaChat(alvo, o) {
    alvo.innerHTML = `<div class="chat"><div class="chat-topo"><span class="avatar-robo${o.dora ? ' dora' : ''}" aria-hidden="true">${esc(String(o.avatar || NOME())[0])}</span><div><b>${esc(o.titulo)}</b><span>${esc(o.sub)}</span></div></div>
      <div class="msgs" id="${o.id}-msgs" role="log" aria-live="polite"></div>
      <form class="escrever" id="${o.id}-f"><div class="sugestoes" id="${o.id}-sug"></div>
      <div class="linha"><textarea id="${o.id}-txt" rows="1" placeholder="${esc(o.placeholder)}" aria-label="${esc(o.placeholder)}"></textarea>
      <button class="bt" type="submit" id="${o.id}-env" aria-label="Enviar">${svg('enviar')}</button></div></form></div>`;
    const msgs = $(o.id + '-msgs'), txt = $(o.id + '-txt'), env = $(o.id + '-env');
    const poe = (quem, texto, extra) => {
      const d = document.createElement('div');
      d.className = 'm ' + quem; comLinks(d, texto);
      if (extra && extra.nota) { const n = document.createElement('span'); n.className = 'feito'; n.textContent = extra.nota; d.appendChild(n); }
      if (extra && extra.feito && extra.feito.length) { const f = document.createElement('span'); f.className = 'feito'; f.textContent = 'Gravado: ' + extra.feito.join(', '); d.appendChild(f); }
      if (extra && extra.convite) { const a = document.createElement('a'); a.className = 'bt pequeno convite'; a.href = '#plano'; a.textContent = 'Ver os planos'; d.appendChild(document.createElement('br')); d.appendChild(a); }
      msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
    };
    const pensando = () => {
      const d = document.createElement('div'); d.className = 'm ele pensando';
      d.innerHTML = `<span class="pontos" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(o.pensando)}</span>`;
      msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
    };
    const cresce = () => { txt.style.height = 'auto'; txt.style.height = Math.min(180, txt.scrollHeight + 2) + 'px'; };
    txt.addEventListener('input', cresce);
    const manda = async (texto) => {
      texto = String(texto || '').trim(); if (!texto) return;
      txt.value = ''; cresce(); env.disabled = true;
      poe('eu', texto);
      const p = pensando();
      const r = await o.envia(texto);
      p.remove(); env.disabled = false; txt.focus();
      if (r.erro) return poe('ele', r.erro, { convite: bloqueio(r) });
      /* 17/11: o dono assumiu esta conversa na ficha do cliente: o agente não responde (a mensagem fica só do lado de cá) */
      if (r.assumido) { poe('sistema', `Você assumiu esta conversa na ficha do cliente, então o ${NOME()} não respondeu. Para ele voltar, toque em "Devolver para o ${NOME()}" na ficha.`); return; }
      poe('ele', r.resposta, { feito: r.feito, nota: o.notaDe ? o.notaDe(r) : '' });
      if (o.depois) o.depois(r);
    };
    $(o.id + '-f').onsubmit = (e) => { e.preventDefault(); manda(txt.value); };
    txt.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); manda(txt.value); } });
    const sug = $(o.id + '-sug');
    sug.innerHTML = (o.sugestoes || []).map((s, i) => `<button type="button" data-i="${i}">${esc(s.rotulo)}</button>`).join('');
    sug.querySelectorAll('button').forEach((b) => b.onclick = () => {
      const s = o.sugestoes[+b.dataset.i];
      if (s.manda) manda(s.texto); else { txt.value = s.texto; cresce(); txt.focus(); txt.setSelectionRange(txt.value.length, txt.value.length); }
    });
    return { poe, manda, msgs, escreve: (t) => { txt.value = t; cresce(); txt.focus(); txt.setSelectionRange(t.length, t.length); } };
  }
  /* o texto com os links clicáveis (16/11: o Sol manda link e na conversa de teste ele vinha como texto morto).
     Monta com nós de texto, sem innerHTML: o que vem da IA nunca vira código na página. */
  function comLinks(el, texto) {
    const t = String(texto || ''), re = /https?:\/\/[^\s<>"']+/g;
    let i = 0, m;
    while ((m = re.exec(t))) {
      let url = m[0]; const sobra = (url.match(/[.,;:!?)\]]+$/) || [''])[0];
      if (sobra) url = url.slice(0, -sobra.length);
      el.appendChild(document.createTextNode(t.slice(i, m.index)));
      const a = document.createElement('a'); a.href = url; a.textContent = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.className = 'lnk-msg';
      el.appendChild(a); i = m.index + url.length;
    }
    el.appendChild(document.createTextNode(t.slice(i)));
  }

  function quadroSabe(s) {
    s = s || {};
    const lista = (s.servicos || []).map((x) => `<div><span>${esc(x.nome)}</span><span>${x.preco ? reais(x.preco) + (x.por ? ' / ' + esc(x.por) : '') : 'sob consulta'}</span></div>`).join('');
    const tons = { simp: 'simpático e acolhedor', formal: 'formal e educado', leve: 'leve, com um emoji de vez em quando', direto: 'direto, frases curtas' };
    const passa = { hReclama: 'reclamação', hDesconto: 'pedido de desconto', hGrupo: 'pedido grande', hEspecial: 'pedido especial' };
    const pedir = { nome: 'nome', instagram: '@ do Instagram', email: 'e-mail' };
    const bloco = (t, v) => `<div><h3>${t}</h3>${v || '<p class="vazio">ainda não</p>'}</div>`;
    return `<div class="sabe">
      ${bloco('O negócio', s.sobre ? `<p>${esc(s.sobre)}</p>${s.cidade ? `<p class="dica">${esc(s.cidade)}</p>` : ''}` : '')}
      ${bloco('Serviços e preços', lista ? `<div class="servicos num">${lista}</div>` : '')}
      ${bloco('Como funciona', s.funciona ? `<p>${esc(s.funciona)}</p>` : '')}
      ${bloco('Jeito de falar', `<p>${esc(tons[s.tom] || tons.simp)}</p>${s.jeito ? `<p class="dica">${esc(s.jeito)}</p>` : ''}`)}
      ${bloco('Nunca diz', s.nunca ? `<p>${esc(s.nunca)}</p>` : '')}
      ${bloco('Passa para você', (s.passa || []).length ? `<p>${s.passa.map((k) => esc(passa[k] || k)).join(', ')}</p>` : '')}
      ${bloco('Pede ao cliente', (s.pedir || []).length ? `<p>${s.pedir.map((k) => esc(pedir[k] || k)).join(', ')}</p>` : '')}
      ${bloco('Perguntas frequentes', (s.perguntas || []).length ? `<p>${s.perguntas.length} pergunta${s.perguntas.length > 1 ? 's' : ''} com resposta</p>` : '')}
    </div>`;
  }

  /* =====================================================================
     O CÉREBRO: a pessoa alimenta o agente com o que já tem (arquivo, site, texto) e conversa com o treinador.
     ===================================================================== */
  const ACEITA = { 'application/pdf': 'pdf', 'image/jpeg': 'foto', 'image/png': 'foto', 'image/webp': 'foto', 'text/plain': 'texto', 'text/csv': 'texto' };
  const POR_EXT = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', txt: 'text/plain', csv: 'text/csv' };
  const MAX_MB = 20;
  const mimeDe = (f) => (ACEITA[f.type] ? f.type : POR_EXT[(String(f.name).split('.').pop() || '').toLowerCase()] || f.type || '');
  const tipoIc = (tipo, mime) => {
    if (tipo === 'site') return `<span class="tipo-ic site">${svg('globo')}</span>`;
    if (tipo === 'instagram') return `<span class="tipo-ic insta">${svg('camera')}</span>`;
    if (tipo === 'texto' || /^text\//.test(mime || '')) return `<span class="tipo-ic texto">${svg('texto')}</span>`;
    if (/^image\//.test(mime || '')) return `<span class="tipo-ic foto">${svg('foto')}</span>`;
    if (mime === 'application/pdf' || !mime) return `<span class="tipo-ic pdf">PDF</span>`;
    return `<span class="tipo-ic outro">${svg('doc')}</span>`;
  };

  /* a fila de leitura: um por vez, e continua mesmo se a pessoa trocar de aba */
  const FILA = [];
  let rodando = false;
  function enfileira(lista) {
    for (const f of lista) {
      const it = { id: 'q' + Math.random().toString(36).slice(2, 9), tipo: 'arquivo', file: f, nome: f.name, tamanho: f.size, mime: mimeDe(f), estado: 'na fila', pct: 0 };
      if (!ACEITA[it.mime]) { it.estado = 'erro'; it.erro = 'Esse tipo eu ainda não leio. Mande PDF, foto (JPG, PNG, WebP) ou texto (TXT, CSV). Documento do Word: salve como PDF.'; }
      else if (f.size > MAX_MB * 1048576) { it.estado = 'erro'; it.erro = `Passa de ${MAX_MB} MB. Mande um arquivo menor ou divida o PDF.`; }
      FILA.push(it);
    }
    pintaFila(); roda();
  }
  function enfileiraOutro(tipo, valor) {
    if (tipo === 'instagram' && FILA.some((x) => x.tipo === 'instagram' && x.estado !== 'erro')) return;
    const nome = tipo === 'site' ? valor : tipo === 'instagram' ? (EU.instagram && EU.instagram.usuario ? '@' + EU.instagram.usuario : 'O seu Instagram') : 'Texto colado';
    FILA.push({ id: 'q' + Math.random().toString(36).slice(2, 9), tipo, valor, nome, mime: tipo === 'texto' ? 'text/plain' : '', estado: 'na fila', pct: 0 });
    pintaFila(); roda();
  }
  async function roda() {
    if (rodando) return; rodando = true;
    try { for (let it = FILA.find((x) => x.estado === 'na fila'); it; it = FILA.find((x) => x.estado === 'na fila')) await sobe(it); }
    finally { rodando = false; }
  }
  function falha(it, r) {
    it.estado = 'erro'; it.convite = bloqueio(r);
    it.erro = naoExiste(r) ? 'A leitura de arquivos está sendo ligada agora. Tente de novo daqui a pouco.' : (r && r.erro) || 'Não deu certo. Tente de novo.';
    pintaFila();
  }
  async function sobe(it) {
    if (it.tipo !== 'arquivo') {
      it.estado = 'lendo'; pintaFila();
      const r = await api('/fonte', it.tipo === 'site' ? { tipo: 'site', url: it.valor } : it.tipo === 'instagram' ? { tipo: 'instagram' } : { tipo: 'texto', texto: it.valor, nome: 'Texto colado' });
      if (r.erro) return falha(it, r);
      return pronto(it, r);
    }
    it.estado = 'enviando'; pintaFila();
    const r1 = await api('/fonte', { tipo: 'arquivo', nome: it.nome, mime: it.mime, tamanho: it.tamanho });
    if (r1.erro) return falha(it, r1);
    if (!r1.envio || !r1.envio.url || !r1.fonte) return falha(it, { erro: 'Resposta estranha do servidor. Tente de novo.' });
    try { await envia(r1.envio, it.file, (p) => { it.pct = p; pintaItem(it); }); }
    catch (_) { return falha(it, { erro: 'O envio não foi até o fim. Confira a internet e tente de novo.' }); }
    it.estado = 'lendo'; it.pct = 100; it.fonteId = r1.fonte.id; pintaFila();
    const r2 = await api('/fonte-ler', { id: r1.fonte.id });
    if (r2.erro) { absorve({ fonte: { ...r1.fonte, estado: 'erro', erro: r2.erro } }); return falha(it, r2); }
    pronto(it, r2);
  }
  function pronto(it, r) {
    const i = FILA.indexOf(it); if (i >= 0) FILA.splice(i, 1);
    if (r.fonte) r.fonte._novo = true;
    absorve(r);
    pintaFila();
    brinde(it.nome, r.aprendeu || (r.fonte && r.fonte.aprendeu) || '');
  }
  /* o aviso que aparece embaixo da tela: o que ele aprendeu com aquilo */
  let brindeTempo = 0;
  function brinde(nome, texto) {
    if (!texto) return;
    let b = document.getElementById('brinde');
    if (!b) { b = document.createElement('div'); b.id = 'brinde'; b.className = 'brinde'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = `${svg('check')}<span><b>${esc(nome)}</b><br>${esc(texto)}</span>`;
    void b.offsetWidth;          /* força o desenho antes de mostrar: a transição roda mesmo com a aba em segundo plano */
    b.classList.add('mostra');
    clearTimeout(brindeTempo);
    brindeTempo = setTimeout(() => b.classList.remove('mostra'), 7000);
  }
  /* o que a função devolveu passa a valer na tela: o que ele sabe, o nível e a lista de fontes */
  function absorve(r) {
    if (!EU) return;
    if (r.sabe) EU.sabe = r.sabe;
    if (r.cerebro) EU.cerebro = r.cerebro;
    if (Array.isArray(r.fontes)) EU.fontes = r.fontes;
    if (r.fonte) {
      /* o mesmo site, ou o Instagram, lido de novo substitui a leitura anterior (o servidor faz igual) */
      const repete = (f) => f.tipo === r.fonte.tipo && (r.fonte.tipo === 'instagram' || (r.fonte.tipo === 'site' && f.url && f.url === r.fonte.url));
      const l = fontes().filter((f) => f.id !== r.fonte.id && !repete(f));
      EU.fontes = [{ ...r.fonte, aprendeu: r.fonte.aprendeu || r.aprendeu || ((r.feito || []).length ? r.feito.join(', ') : '') }, ...l];
    }
    seloCerebro(); pintaCerebro();
    /* o nível e o "pronto" oficiais vêm do /eu */
    if (!r.cerebro) atualizaEu();
  }
  function envia(envio, file, aoAndar) {
    return new Promise((ok, nao) => {
      const x = new XMLHttpRequest();
      x.open(envio.metodo || 'PUT', envio.url);
      const cab = { ...(envio.cabecalhos || {}) }, tem = (k) => Object.keys(cab).some((c) => c.toLowerCase() === k);
      if (!tem('content-type')) cab['content-type'] = file.type || mimeDe(file) || 'application/octet-stream';
      if (ROBO.anon && String(envio.url).startsWith(ROBO.auth) && !tem('apikey')) cab.apikey = ROBO.anon;
      for (const [k, v] of Object.entries(cab)) x.setRequestHeader(k, v);
      x.upload.onprogress = (e) => { if (e.lengthComputable) aoAndar(Math.round((e.loaded / e.total) * 100)); };
      x.onload = () => (x.status >= 200 && x.status < 300 ? ok() : nao(new Error('status ' + x.status)));
      x.onerror = () => nao(new Error('rede'));
      x.send(file);
    });
  }
  const textoEstado = (it) => ({ 'na fila': 'na fila', enviando: `enviando ${it.pct || 0}%`, lendo: it.tipo === 'site' ? 'lendo o site e as páginas do menu…' : it.tipo === 'instagram' ? 'lendo a bio, as legendas e o seu jeito no direct…' : 'lendo e aprendendo…' }[it.estado] || '');
  function itemFila(it) {
    return `<li class="item-f ${it.estado === 'erro' ? 'erro' : ''}" data-fila="${it.id}">${tipoIc(it.tipo, it.mime)}
      <div class="meio"><b>${esc(it.nome)}</b>
        ${it.estado === 'erro' ? `<span class="dica" style="color:var(--erro)">${esc(it.erro)}</span>${it.convite ? '<a class="lnk" href="#plano" style="justify-self:start">Ver os planos</a>' : ''}`
        : `<div class="prog ${it.estado === 'lendo' ? 'lendo' : ''}" role="progressbar" aria-label="${esc(textoEstado(it))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${it.pct || 0}"><i style="width:${it.pct || 0}%"></i></div><span class="dica" data-estado>${esc(textoEstado(it))}${it.tamanho ? ' · ' + tamanho(it.tamanho) : ''}</span>`}</div>
      <div class="acoes">${it.estado === 'erro' ? `<button type="button" class="bt-ic" data-tira-fila="${it.id}" aria-label="Tirar da fila">${svg('x')}</button>` : ''}</div></li>`;
  }
  function pintaFila() {
    document.querySelectorAll('[data-fila-lista]').forEach((ul) => {
      ul.innerHTML = FILA.map(itemFila).join('');
      ul.querySelectorAll('[data-tira-fila]').forEach((b) => b.onclick = () => { const i = FILA.findIndex((x) => x.id === b.dataset.tiraFila); if (i >= 0) FILA.splice(i, 1); pintaFila(); });
    });
    pintaInsta();
  }
  function pintaItem(it) {
    document.querySelectorAll(`[data-fila="${it.id}"]`).forEach((li) => {
      const i = li.querySelector('.prog i'), e = li.querySelector('[data-estado]'), p = li.querySelector('.prog');
      if (i) i.style.width = (it.pct || 0) + '%';
      if (p) p.setAttribute('aria-valuenow', it.pct || 0);
      if (e) e.textContent = textoEstado(it) + (it.tamanho ? ' · ' + tamanho(it.tamanho) : '');
    });
  }

  /* a zona de soltar arquivos (serve no Cérebro e em Arquivos) */
  function zonaSoltar(compacta) {
    return `<div class="solta ${compacta ? 'compacta' : ''}" data-solta tabindex="0" role="button" aria-label="Mandar arquivos para o ${esc(NOME())} ler">
      <span class="ic-grande" aria-hidden="true">${svg('upload')}</span>
      <h2>${compacta ? `Mandar para o ${esc(NOME())} ler` : 'Arraste aqui o que você já tem'}</h2>
      ${compacta ? '' : `<p>Cardápio ou tabela de preços em PDF, fotos do portfólio, prints de conversas com clientes. O ${esc(NOME())} lê e aprende sozinho.</p>`}
      <span class="bt" aria-hidden="true">${svg('mais')} Escolher arquivos</span>
      <div class="tipos" aria-hidden="true"><span>PDF</span><span>JPG</span><span>PNG</span><span>WEBP</span><span>TXT</span><span>CSV</span><span>até ${MAX_MB} MB</span></div>
      <input type="file" multiple hidden accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv,application/pdf,image/jpeg,image/png,image/webp,text/plain,text/csv">
    </div><ul class="fila" data-fila-lista aria-label="Arquivos sendo lidos"></ul>`;
  }
  function ligaSoltar(raiz) {
    raiz.querySelectorAll('[data-solta]').forEach((z) => {
      const inp = z.querySelector('input[type=file]');
      z.addEventListener('click', (e) => { if (e.target !== inp) inp.click(); });
      z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
      inp.addEventListener('change', () => { if (inp.files.length) enfileira([...inp.files]); inp.value = ''; });
      let n = 0;
      z.addEventListener('dragenter', (e) => { e.preventDefault(); n++; z.classList.add('em-cima'); });
      z.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
      z.addEventListener('dragleave', () => { n = Math.max(0, n - 1); if (!n) z.classList.remove('em-cima'); });
      z.addEventListener('drop', (e) => { e.preventDefault(); n = 0; z.classList.remove('em-cima'); if (e.dataTransfer.files.length) enfileira([...e.dataTransfer.files]); });
    });
    pintaFila();
  }
  /* soltar um arquivo fora da zona não abre o arquivo no navegador (perderia o painel) */
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => { if (!e.target.closest || !e.target.closest('[data-solta]')) e.preventDefault(); });

  /* uma fonte já lida */
  function itemFonte(f) {
    const meta = [f.tipo === 'site' ? (f.paginas > 1 ? `site · ${f.paginas} páginas` : 'site') : f.tipo === 'texto' ? 'texto colado' : f.tipo === 'instagram' ? 'Instagram' : (f.tamanho ? tamanho(f.tamanho) : ''), f.criado ? dia(f.criado) : '', f.drive ? 'no Drive' : ''].filter(Boolean).join(' · ');
    const est = f.estado === 'lido' ? '<span class="selo ok">lido</span>' : f.estado === 'erro' ? '<span class="selo atencao">não deu</span>' : '<span class="selo desligado">esperando</span>';
    return `<li class="item-f ${f._novo ? 'novo' : ''}" data-fonte="${esc(f.id)}">${tipoIc(f.tipo, f.mime)}
      <div class="meio"><b title="${esc(f.nome)}">${esc(f.nome || 'sem nome')}</b><span class="dica">${est} ${esc(meta)}</span>
        ${f.aprendeu ? `<span class="aprendeu">Aprendi: ${esc(String(f.aprendeu).replace(/^\s*aprendi:?\s*/i, ''))}</span>` : f.erro ? `<span class="dica" style="color:var(--erro)">${esc(f.erro)}</span>` : ''}</div>
      <div class="acoes">
        ${f.estado !== 'lido' && f.tipo === 'arquivo' ? `<button type="button" class="bt-ic" data-reler="${esc(f.id)}" aria-label="Ler de novo">${svg('cerebro')}</button>` : ''}
        ${f.tipo === 'arquivo' ? `<button type="button" class="bt-ic" data-baixar="${esc(f.id)}" aria-label="Baixar ${esc(f.nome)}">${svg('baixar')}</button>` : ''}
        <button type="button" class="bt-ic" data-tirar="${esc(f.id)}" aria-label="Tirar ${esc(f.nome)}">${svg('lixo')}</button></div></li>`;
  }
  function ligaFontes(raiz, aoMudar) {
    raiz.querySelectorAll('[data-baixar]').forEach((b) => b.onclick = async () => {
      const w = window.open('', '_blank');   /* aberta já no clique: depois da espera o navegador bloquearia */
      const r = await api('/arquivo?id=' + encodeURIComponent(b.dataset.baixar));
      if (r.url && w) w.location.href = r.url; else { if (w) w.close(); if (r.url) location.href = r.url; else raiz.insertAdjacentHTML('afterbegin', aviso('erro', r.erro || 'Não consegui abrir o arquivo.')); }
    });
    raiz.querySelectorAll('[data-reler]').forEach((b) => b.onclick = async () => {
      b.disabled = true; const li = b.closest('.item-f'); li.querySelector('.meio').insertAdjacentHTML('beforeend', '<div class="prog lendo"><i></i></div>');
      const r = await api('/fonte-ler', { id: b.dataset.reler });
      if (r.erro) { li.querySelector('.prog').remove(); b.disabled = false; li.querySelector('.meio').insertAdjacentHTML('beforeend', `<span class="dica" style="color:var(--erro)">${esc(r.erro)}</span>`); return; }
      if (r.fonte) r.fonte._novo = true; absorve(r); if (aoMudar) aoMudar();
    });
    raiz.querySelectorAll('[data-tirar]').forEach((b) => b.onclick = async () => {
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.classList.add('certeza'); b.textContent = 'tirar?'; return; }
      b.disabled = true;
      const r = await api('/fonte-apagar', { id: b.dataset.tirar });
      if (r.erro) { b.disabled = false; return raiz.insertAdjacentHTML('afterbegin', aviso('erro', r.erro)); }
      if (Array.isArray(r.fontes)) EU.fontes = r.fontes; else EU.fontes = fontes().filter((f) => f.id !== b.dataset.tirar);
      if (aoMudar) aoMudar();
    });
  }

  /* as partes do Cérebro que mudam sozinhas (depois de ler um arquivo ou de ensinar no chat) */
  let CHAT_TREINO = null;
  /* o cartão "Ler o meu Instagram": conectar, ler, lendo agora ou já lido (com a data e o que aprendeu) */
  function pintaInsta() {
    const box = $('cb-insta'); if (!box || !EU) return;
    const ig = EU.instagram || {}, topo = (t) => `<div class="canal-topo"><span class="canal-ic ig" aria-hidden="true">${svg('camera')}</span><div style="display:grid;gap:4px">${t}</div></div>`;
    if (!ig.conectado) {
      box.innerHTML = topo(`<h2>O seu Instagram</h2><p class="dica">Conecte o Instagram e o ${esc(NOME())} lê sozinho a sua bio, as legendas e o seu jeito no direct.</p>`)
        + `<div><a class="bt fraco" href="#conectar">Conectar o Instagram ${svg('seta')}</a></div>`;
      return;
    }
    const lendo = FILA.some((x) => x.tipo === 'instagram' && x.estado !== 'erro');
    const lido = fontes().find((f) => f.tipo === 'instagram' && f.estado === 'lido');
    const quem = ig.usuario ? ' de <b>@' + esc(ig.usuario) + '</b>' : '';
    const texto = lendo ? `<p class="dica">Lendo a bio${quem}, as legendas dos posts e as mensagens que <b>você</b> mandou no direct…</p>`
      : lido ? `<p class="dica">Lido em ${esc(dia(lido.criado))}${lido.aprendeu ? ': ' + esc(lido.aprendeu) : ''}. Postou coisa nova ou mudou o jeito de responder? Leia de novo.</p>`
      : `<p class="dica">Ele lê a bio${quem}, as legendas dos posts e as mensagens que <b>você</b> mandou no direct, para falar do seu jeito. As mensagens dos seus clientes ele não guarda.</p>`;
    box.innerHTML = topo(`<h2>Ler o meu Instagram ${lido && !lendo ? '<span class="selo ok">lido</span>' : ''}</h2>${texto}`)
      + `<div><button class="bt${lido ? ' fraco' : ''}" type="button" id="cb-ler-ig" ${lendo ? 'disabled' : ''}>${svg('camera')} ${lendo ? 'Lendo…' : lido ? 'Ler de novo' : 'Ler o meu Instagram'}</button></div>`;
    $('cb-ler-ig').onclick = () => { enfileiraOutro('instagram'); const l = document.querySelector('[data-fila-lista]'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  }
  function pintaCerebro() {
    pintaInsta();
    const c = cerebroDe();
    const a = $('cb-anel'); if (a) { a.innerHTML = anel(c.nivel, 132); enche(a); }
    const n = $('cb-nivel'); if (n) n.textContent = c.nivel >= 85 ? `O ${NOME()} está afiado.` : c.pronto ? `O ${NOME()} já atende. Dá para deixar ele mais esperto.` : `Falta o básico para o ${NOME()} atender.`;
    const ck = $('cb-check');
    if (ck) {
      ck.innerHTML = c.itens.map((i) => { const d = DICAS[i.id] || { nome: i.nome, frase: '' }; const meio = !i.ok && (i.meio || (+i.parcial || 0) > 0);
        return `<li class="ck ${i.ok ? 'ok' : meio ? 'meio' : ''}"><span class="marca">${i.ok ? svg('check') : meio ? '½' : ''}</span>
          <div class="meio-t"><b>${esc(i.nome || d.nome)}</b><span>${esc(i.ok ? (i.nota || 'pronto') : (i.dica || i.nota || (meio ? 'tem um pouco; dá para completar' : 'ainda não sabe')))}</span></div>
          ${i.ok ? '' : `<button type="button" class="bt pequeno fraco" data-contar="${esc(i.id)}">Contar</button>`}</li>`; }).join('');
      ck.querySelectorAll('[data-contar]').forEach((b) => b.onclick = () => {
        if (!CHAT_TREINO) return;
        const i = c.itens.find((x) => x.id === b.dataset.contar) || {}, d = DICAS[b.dataset.contar] || {};
        CHAT_TREINO.escreve(i.pede || String(d.frase || '').replace('o Sol', 'o ' + NOME()));
        $('cb-chat').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    const fl = $('cb-fontes');
    if (fl) {
      const l = fontes();
      fl.innerHTML = l.length ? `<ul class="fontes">${l.map(itemFonte).join('')}</ul>` : `<p class="vazio">Nada lido ainda. O primeiro arquivo que você mandar aparece aqui, com o que ele aprendeu.</p>`;
      ligaFontes(fl, pintaCerebro);
      l.forEach((f) => { delete f._novo; });
    }
    const sb = $('cb-sabe'); if (sb) sb.innerHTML = quadroSabe(EU.sabe);
    const bv = $('cb-boas'); if (bv) bv.hidden = !contaNova();
  }

  async function telaCerebro(alvo, topo) {
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba com-anel"><div><p class="rotulo">Cérebro do ${esc(NOME())}</p><h1>O que ele sabe do seu negócio</h1>
        <p class="lede" id="cb-nivel"></p></div><div id="cb-anel"></div></div>
      ${quadroTeste()}
      <div class="cerebro">
        <div class="cerebro-col">
          <div class="cartao boas-vindas" id="cb-boas" ${contaNova() ? '' : 'hidden'}><h2>Alimente o seu agente em 3 minutos</h2>
            <p class="lede">Nada de formulário: mande o que você já tem e converse do seu jeito. Ele lê, organiza e grava sozinho.</p>
            <ol class="tres"><li><span class="n">1</span><b>Mande um arquivo</b><span class="dica">o cardápio, a tabela de preços, a apresentação</span></li>
              <li><span class="n">2</span><b>Cole o seu site</b><span class="dica">ou cole um texto, uma conversa com cliente</span></li>
              <li><span class="n">3</span><b>Converse com o treinador</b><span class="dica">ele pergunta só o que faltou</span></li></ol></div>
          ${zonaSoltar(false)}
          <div class="grade">
            <form class="cartao leve" id="cb-site"><h2>${ic('globo')} Tem site?</h2>
              <label class="campo">Cole o link do seu site ou cardápio online<span class="linha-campo"><input class="entrada" id="cb-url" inputmode="url" autocomplete="url" placeholder="www.seunegocio.com.br"><button class="bt" type="submit">Ler</button></span></label>
              <p class="dica">Ele lê a página e as páginas do menu (até 16) e guarda o que serve: serviços, preços, horário. O Instagram ele lê sozinho quando você conecta a conta.</p></form>
            <form class="cartao leve" id="cb-texto"><h2>${ic('texto')} Colar texto ou conversa</h2>
              <label class="campo">Cole uma conversa boa com cliente, um texto seu, as regras da casa<textarea class="entrada" id="cb-txt" rows="3" placeholder="Cliente: Oi, faz entrega?&#10;Eu: Faço sim! No Batel e Água Verde a entrega é grátis…"></textarea></label>
              <div><button class="bt fraco" type="submit">Mandar para ele ler</button></div></form>
          </div>
          <div class="cartao leve insta-c" id="cb-insta"></div>
          <div class="cartao"><h2>${ic('cerebro')} O que ele precisa saber</h2><p class="dica">Os seis pontos que deixam o agente bom de verdade. Toque em "Contar" e fale do seu jeito no chat.</p>
            <ul class="checklist" id="cb-check"></ul></div>
          <div class="cartao"><h2>${ic('doc')} O que ele já leu</h2><div id="cb-fontes"></div></div>
          <div class="cartao"><h2>${ic('balao')} O jeito de falar</h2><p class="dica">Toque no jeito que combina com você. Dá para trocar quando quiser.</p><div id="cb-pers"></div></div>
          <details class="cartao dobra"><summary>Ver tudo o que o ${esc(NOME())} sabe</summary><div id="cb-sabe"></div></details>
        </div>
        <div class="cerebro-lado" id="cb-chat"></div>
      </div></section>`;
    pintaCerebro();
    ligaSoltar(alvo);
    $('cb-site').onsubmit = (e) => {
      e.preventDefault();
      let u = $('cb-url').value.trim(); if (!u) return $('cb-url').focus();
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      try { new URL(u); } catch (_) { return $('cb-site').insertAdjacentHTML('beforeend', aviso('erro', 'Esse link não parece certo. Confira e tente de novo.')); }
      $('cb-url').value = ''; enfileiraOutro('site', u);
      document.querySelector('[data-fila-lista]').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('cb-texto').onsubmit = (e) => {
      e.preventDefault();
      const t = $('cb-txt').value.trim(); if (t.length < 20) return $('cb-txt').focus();
      $('cb-txt').value = ''; enfileiraOutro('texto', t);
      document.querySelector('[data-fila-lista]').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    cartoesPersonalidade($('cb-pers'), EU.estilo, async (escolha) => {
      const novo = await api('/personalidade', escolha);
      if (novo.erro) return $('cb-pers').insertAdjacentHTML('afterbegin', aviso('erro', novo.erro));
      EU = novo; cartoesPersonalidade($('cb-pers'), EU.estilo, null, true); seloCerebro(); pintaCerebro();
    });
    CHAT_TREINO = montaChat($('cb-chat'), {
      id: 'treino', titulo: `Treinador do ${NOME()}`, sub: 'Ele grava na hora o que você contar',
      placeholder: 'Escreva do seu jeito…', pensando: 'anotando',
      envia: (texto) => api('/ensinar', { texto }),
      depois: (res) => { absorve({ sabe: res.sabe, cerebro: res.cerebro }); },
      sugestoes: [
        { rotulo: 'Colar a tabela de preços', texto: 'Esta é a minha tabela de preços:\n' },
        { rotulo: 'Meu horário e entrega', texto: 'Atendo de segunda a sexta, das 9h às 18h. Entrego em ' },
        { rotulo: 'Nunca dá desconto', texto: 'O agente nunca pode dar desconto nem prometer prazo. Isso é comigo.', manda: true },
        { rotulo: 'Reclamação vem para mim', texto: 'Quando for reclamação ou pedido de desconto, passa para mim.', manda: true },
        { rotulo: 'Pedir nome e @', texto: 'Para orçamento, pede o nome e o @ do Instagram da pessoa.', manda: true },
      ],
    });
    const r = await api('/ensinar');
    if (!$('treino-msgs')) return;   /* trocou de aba no meio */
    for (const m of (r.conversa || [])) CHAT_TREINO.poe(m.role === 'user' ? 'eu' : 'ele', m.content);
    if (r.sabe && !EU.sabe) { EU.sabe = r.sabe; pintaCerebro(); }
  }

  /* ---------- as personalidades: cartões de tocar, com um exemplo de resposta (sem gastar IA) ---------- */
  function cartoesPersonalidade(alvo, atual, aoEscolher, soPintar) {
    if (soPintar && alvo.dataset.feito) {
      alvo.querySelectorAll('[data-estilo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.estilo === atual)));
      return;
    }
    alvo.dataset.feito = '1';
    alvo.innerHTML = `<div class="pers">${(EU.personalidades || []).map((p) => `<button type="button" class="per" data-estilo="${esc(p.id)}" aria-pressed="${p.id === atual}">
        <b>${esc(p.nome)}</b><span class="bolha-ex">${esc(p.exemplo)}</span></button>`).join('')}
      <button type="button" class="per" data-estilo="meu" aria-pressed="${atual === 'meu'}"><b>Do meu jeito</b><span class="bolha-ex vazia">Escreva como você quer que ele fale.</span></button></div>
      <div class="meu-jeito" hidden><textarea class="entrada" rows="3" aria-label="Como você quer que ele fale" placeholder="Ex.: fala como eu, bem mineira, chama todo mundo pelo nome e nunca usa gíria."></textarea>
      <div><button class="bt pequeno" type="button">Usar este jeito</button></div></div>`;
    const caixa = alvo.querySelector('.meu-jeito');
    alvo.querySelectorAll('[data-estilo]').forEach((b) => b.onclick = () => {
      alvo.querySelectorAll('[data-estilo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (b.dataset.estilo === 'meu') { caixa.hidden = false; caixa.querySelector('textarea').focus(); return; }
      caixa.hidden = true;
      if (aoEscolher) aoEscolher({ estilo: b.dataset.estilo });
    });
    caixa.querySelector('button').onclick = () => { const j = caixa.querySelector('textarea').value.trim(); if (j && aoEscolher) aoEscolher({ jeito: j }); };
  }

  /* ---------- Testar ---------- */
  function telaTestar(alvo, topo) {
    const c = cerebroDe();
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba"><div><p class="rotulo">Teste</p><h1>Escreva como se fosse um cliente</h1>
      <p class="lede">É o mesmo ${esc(NOME())} que vai responder no Instagram, com tudo o que você ensinou. Este teste não conta no seu plano.</p></div></div>
      ${(EU.sabe && (EU.sabe.servicos || []).length) ? '' : aviso('atencao', `Ele ainda não conhece os seus serviços. <a href="#cerebro">Alimente o cérebro</a> antes de testar.`, true)}
      <div class="conversa"><div id="chat-testar"></div>
      <aside class="cartao"><h2>${ic('info')} Dicas</h2>
        <p>Pergunte o que os seus clientes perguntam de verdade. Se ele errar, vá no <a href="#cerebro">Cérebro</a> e conte o certo: ele aprende na hora.</p>
        <div style="display:flex;align-items:center;gap:14px">${anel(c.nivel, 84)}<p class="dica">Quanto mais cheio o cérebro, menos ele passa para você.</p></div>
        <div><button class="bt fraco pequeno" id="limpar" type="button">Começar a conversa de novo</button></div></aside></div></section>`;
    enche(alvo);
    const chat = montaChat($('chat-testar'), {
      id: 'teste', titulo: EU.instagram && EU.instagram.usuario ? '@' + EU.instagram.usuario : (EU.negocio || 'Seu negócio'), sub: `${NOME()} · conversa de teste`,
      placeholder: 'Escreva como um cliente escreveria…', pensando: 'digitando',
      envia: (texto) => { try { localStorage.setItem('robo-testou', '1'); } catch (_) {} return api('/testar', { texto }); },
      notaDe: (r) => (r.anotou ? 'Anotado em Pedidos e em Clientes (como cliente de teste)' : ''),
      sugestoes: [
        { rotulo: 'Oi, quanto custa?', texto: 'Oi! Quanto custa?', manda: true },
        { rotulo: 'Vocês entregam?', texto: 'Vocês entregam? Eu moro longe.', manda: true },
        { rotulo: 'Quero um desconto', texto: 'Consegue fazer um desconto pra mim?', manda: true },
        { rotulo: 'Quero marcar um horário', texto: 'Queria marcar para sábado de manhã, pode ser?', manda: true },
        { rotulo: 'Falar com alguém', texto: 'Queria falar com uma pessoa de verdade.', manda: true },
        { rotulo: 'Em inglês', texto: 'Hi! Do you ship abroad?', manda: true },
      ],
    });
    $('limpar').onclick = async () => { await api('/testar', { limpar: true }); telaTestar(alvo, abasSol('testar')); };
    /* a conversa que já aconteceu volta para a tela (o servidor guarda 72 h); o que foi escrito enquanto carregava fica no fim */
    api('/testar', { historico: true }).then((r) => {
      if (!r || !Array.isArray(r.msgs) || !r.msgs.length || !$('chat-testar')) return;
      const ja = [...chat.msgs.children];
      r.msgs.forEach((m) => chat.poe(m.quem === 'robo' ? 'ele' : 'eu', m.texto));
      ja.forEach((n) => chat.msgs.appendChild(n));
      chat.msgs.scrollTop = chat.msgs.scrollHeight;
    }).catch(() => null);
  }

  /* ---------- a Dora no app (26/11, pedido dele: "faz o teste também da Dora, onde ela ficaria? no app, pois depois será a
     linha telefônica"). É a mesma secretária do WhatsApp dela, num chat aqui dentro: o que ela marca, anota e cadastra
     aparece nas outras abas na hora. Os avisos sozinhos continuam só no WhatsApp. ---------- */
  function telaDora(alvo, topo) {
    const a = EU.assistente || {}, D = ASSIST(), S = NOME();
    if (EU.modo === 'atendimento') {
      alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div><p class="rotulo">Secretária</p><h1>A ${esc(D)} está desligada nesta conta</h1>
        <p class="lede">Esta conta está no modo só atendimento. Para ligar a ${esc(D)} de novo, vá em <a href="#conectar">Conectar</a>.</p></div></div></section>`;
      return;
    }
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba"><div><p class="rotulo">Secretária</p><h1>Fale com a ${esc(D)}</h1>
      <p class="lede">Escreva como escreveria para uma secretária. Ela marca na Agenda, anota nas Notas e cuida dos seus Clientes, e tudo aparece aqui no app na hora.</p></div></div>
      <div class="conversa"><div id="chat-dora"></div>
      <aside class="cartao da-dora"><h2>${ic('info')} O que pedir</h2>
        <p>"Marca reunião com o João sexta às 14h." "Anota: ligar para o contador." "Fechei com a Marina, R$ 400." "Me lembra do Caio daqui a 30 dias." "Escreve uma mensagem para a Ana confirmando amanhã."</p>
        <p class="dica">${a.whatsapp ? `Ela também atende você no WhatsApp da ${esc(D)}, e é por lá que chegam o resumo da manhã e os lembretes.`
          : `O resumo da manhã e o lembrete antes do compromisso chegam pelo WhatsApp da ${esc(D)}, quando ele estiver ligado em <a href="#conectar">Conectar</a>. Aqui no app ela responde quando você escreve.`}</p>
        <p class="dica">Para ver como o ${esc(S)} responde os seus clientes, use a aba <a href="#testar">Testar</a>.</p>
        <div><button class="bt fraco pequeno" id="dora-limpar" type="button">Começar a conversa de novo</button></div></aside></div></section>`;
    enche(alvo);
    const chat = montaChat($('chat-dora'), {
      id: 'dora', dora: true, avatar: D, titulo: D, sub: 'a sua secretária', placeholder: `Peça algo para a ${D}…`, pensando: 'escrevendo',
      envia: async (texto) => { const r = await api('/dora', { texto }); return naoExiste(r) ? { erro: `A conversa com a ${D} aqui no app está sendo ligada. Tente de novo daqui a pouco.` } : r; },
      notaDe: (r) => (r.escreveu ? 'Gravado no app' : ''),
      sugestoes: [
        { rotulo: 'O que eu tenho hoje?', texto: 'O que eu tenho pra hoje?', manda: true },
        { rotulo: 'Marcar um compromisso', texto: 'Marca pra amanhã às 10h: ' },
        { rotulo: 'Anotar', texto: 'Anota: ' },
        { rotulo: 'Fechei uma venda', texto: 'Fechei com ' },
        { rotulo: 'Meus clientes', texto: 'Quem eu tenho na carteira de clientes?', manda: true },
        { rotulo: 'Mensagem para um cliente', texto: 'Escreve uma mensagem para ' },
      ],
    });
    $('dora-limpar').onclick = async () => { await api('/dora', { limpar: true }); telaDora(alvo, ''); };
    api('/dora', { historico: true }).then((r) => {
      if (!r || !Array.isArray(r.msgs) || !r.msgs.length || !$('chat-dora')) return;
      const ja = [...chat.msgs.children];
      r.msgs.forEach((m) => chat.poe(m.quem === 'dora' ? 'ele' : 'eu', m.texto));
      ja.forEach((n) => chat.msgs.appendChild(n));
      chat.msgs.scrollTop = chat.msgs.scrollHeight;
    }).catch(() => null);
  }

  /* ---------- Conectar ---------- */
  function cartaoDrive(curto) {
    const d = drive();
    if (!d.disponivel) return `<article class="cartao drive"><span class="canal-ic dr" aria-hidden="true">${svg('nuvem')}</span><div style="display:grid;gap:10px">
      <h2>Google Drive <span class="selo breve">em breve</span></h2><p>Tudo o que você mandar aqui vai sozinho para uma pasta no seu Drive. Estamos ligando essa conexão.</p>
      <div class="acoes"><button class="bt fraco" type="button" disabled>Conectar Google Drive</button></div></div></article>`;
    if (!d.ligado) return `<article class="cartao drive"><span class="canal-ic dr" aria-hidden="true">${svg('nuvem')}</span><div style="display:grid;gap:10px">
      <h2>Google Drive</h2><p>O que o ${esc(NOME())} lê e o que a ${esc(ASSIST())} guarda vão sozinhos para uma pasta no seu Drive.${curto ? '' : ' A Ti Artes só mexe na pasta que o agente criar: o resto do seu Drive fica fechado.'}</p>
      <div class="acoes"><button class="bt" type="button" id="drive-ligar">${svg('nuvem')} Conectar Google Drive</button></div></div></article>`;
    return `<article class="cartao drive"><span class="canal-ic dr" aria-hidden="true">${svg('nuvem')}</span><div style="display:grid;gap:10px">
      <h2>Google Drive <span class="selo ok">conectado</span></h2><p>${d.email ? `Conta <b>${esc(d.email)}</b>. ` : ''}O que o ${esc(NOME())} lê e o que a ${esc(ASSIST())} guarda vão sozinhos para uma pasta no seu Drive.</p>
      <div class="acoes">${d.pasta_link ? `<a class="bt" href="${esc(d.pasta_link)}" target="_blank" rel="noopener">${svg('pasta')} Abrir a pasta</a>` : ''}<button class="bt fraco" type="button" id="drive-desligar">Desconectar</button></div></div></article>`;
  }
  function ligaDrive(alvo) {
    const l = $('drive-ligar');
    if (l) l.onclick = async () => { l.disabled = true; const r = await api('/drive', {}); if (r.url) location.href = r.url; else { l.disabled = false; alvo.insertAdjacentHTML('afterbegin', aviso('erro', naoExiste(r) ? 'A conexão com o Google Drive ainda está sendo ligada.' : (r.erro || 'Não deu certo.'))); } };
    const d = $('drive-desligar');
    if (d) d.onclick = async () => {
      if (d.dataset.certeza !== '1') { d.dataset.certeza = '1'; d.textContent = 'Tem certeza? Toque de novo'; return; }
      d.disabled = true; const r = await api('/drive-desligar', {}); if (!r.erro) EU = r; mostra();
    };
  }
  /* ---------- Conectar (16/11, pedido dele: "começa com a Dora e o Sol; dentro do Sol, Instagram e WhatsApp; dentro da
     Dora, o WhatsApp; deixa bem claro"). Skill ui-ux-pro-max: agrupar por quem faz o quê, cada conexão numa linha com a
     situação escrita (não só a cor) e UMA ação principal; o resto fica em "Mais opções". ---------- */
  function linhaCanal(o) {
    return `<li class="canal-linha"><span class="canal-ic ${o.ic}" aria-hidden="true">${svg(o.icone)}</span>
      <div class="canal-txt"><b>${o.nome}</b><span>${o.sub}</span>${o.extra || ''}</div>
      ${o.semPill ? '' : `<span class="pill ${o.estado}">${o.estado === 'ok' ? svg('check') : ''}${esc(o.rotulo)}</span>`}
      <div class="canal-acao">${o.acao || ''}</div></li>`;
  }
  function telaConectar(alvo, topo) {
    const ig = EU.instagram, wa = EU.whatsapp, a = EU.assistente || {};
    const vence = ig.vence ? Math.round((Date.parse(ig.vence) - Date.now()) / 86400000) : null;
    const modo = EU.modo || 'ambos', soSecretaria = EU.plano && Array.isArray(EU.plano.canais) && !EU.plano.canais.length;
    /* o Sol: Instagram e WhatsApp do negócio */
    const linhaIg = ig.atende === false && !ig.conectado ? { ic: 'ig', icone: 'camera', nome: 'Instagram', sub: 'O atendimento no Instagram entra nos planos Instagram e Completo.', estado: 'fora', rotulo: 'Fora do seu plano', acao: '<button class="bt pequeno" type="button" data-sugere="instagram">Incluir no plano</button>' }
      : ig.conectado ? { ic: 'ig', icone: 'camera', nome: 'Instagram', sub: `@${esc(ig.usuario)}${ig.atende === false ? ' · no seu plano, o Instagram não responde clientes' : ''}`, estado: vence != null && vence < 15 ? 'atencao' : 'ok', rotulo: vence != null && vence < 15 ? `Renovar em ${vence} dia(s)` : 'Conectado',
          acao: vence != null && vence < 15 ? '<button class="bt pequeno" id="ig-renovar" type="button">Renovar</button>' : `<details class="mais"><summary>Mais opções</summary><div class="botoes"><button class="bt pequeno fraco" id="ig-renovar" type="button">Conectar de novo</button><button class="bt pequeno fraco" id="ig-desligar" type="button">Desconectar</button></div></details>` }
      : { ic: 'ig', icone: 'camera', nome: 'Instagram', sub: 'O direct da sua conta profissional (Empresa ou Criador).', estado: 'nao', rotulo: 'Não conectado', acao: '<button class="bt pequeno" id="ig-conectar" type="button">Conectar</button>',
          extra: '<span class="dica">Abre o login oficial do Instagram. Ninguém vê a sua senha.</span>' };
    const linhaWa = wa.conectado ? { ic: 'wa', icone: 'balao', nome: 'WhatsApp do negócio', sub: `O ${esc(NOME())} responde no seu número. Se você digitar no celular, ele se cala naquela conversa.`, estado: 'ok', rotulo: 'Conectado', acao: '' }
      : wa.liberado ? { ic: 'wa', icone: 'balao', nome: 'WhatsApp do negócio', sub: 'O número que você já usa no WhatsApp Business, ou uma linha nova.', estado: 'nao', rotulo: 'Não conectado', acao: '<button class="bt pequeno" id="wa-conectar" type="button">Conectar</button>',
          extra: `<details class="mais"><summary>Prefere uma linha nova?</summary><p class="dica">A Ti Artes liga uma linha só para o atendimento, com as mensagens da Meta dentro da mensalidade. No seu número, a Meta libera para todos com previsão para o começo de dezembro e cobra as mensagens na conta Meta da sua empresa.</p><a class="lnk" href="mailto:contato@eugeniofim.com?subject=${encodeURIComponent('Linha nova para o atendimento · ' + (EU.negocio || ''))}">Pedir a linha nova</a></details>` }
      : { ic: 'wa', icone: 'balao', nome: 'WhatsApp do negócio', sub: 'O atendimento no WhatsApp entra nos planos WhatsApp e Completo.', estado: 'fora', rotulo: 'Fora do seu plano', acao: '<button class="bt pequeno" type="button" data-sugere="whatsapp">Incluir no plano</button>' };
    const solLigado = !!(EU.robo && EU.robo.ativo), solPausado = modo === 'assistente' || soSecretaria;
    /* a Dora: o WhatsApp dela (da Ti Artes) */
    let linhaDora;
    if (!a.disponivel || !a.otto_wa) linhaDora = { ic: 'dora', icone: 'balao', nome: `WhatsApp da ${esc(ASSIST())}`, sub: 'Um número da Ti Artes, só para você falar com ela.', estado: 'breve', rotulo: 'Chega em breve', acao: '' };
    else if (modo === 'atendimento') linhaDora = { ic: 'dora', icone: 'balao', nome: `WhatsApp da ${esc(ASSIST())}`, sub: 'Desligada: você escolheu "só atendimento" em Quem trabalha nesta conta, aqui embaixo.', estado: 'nao', rotulo: 'Desligada', acao: '' };
    else if (a.whatsapp) linhaDora = { ic: 'dora', icone: 'balao', nome: `WhatsApp da ${esc(ASSIST())}`, sub: `<span class="num">${esc(foneBonito(a.otto_wa))}</span> · ela já reconhece o seu celular`, estado: 'ok', rotulo: 'Ligada',
      acao: `<a class="bt pequeno" href="https://wa.me/${esc(a.otto_wa)}" target="_blank" rel="noopener">${svg('balao')} Abrir</a>`,
      extra: '<details class="mais"><summary>Mais opções</summary><div class="botoes"><button class="bt pequeno fraco" id="assist-desligar" type="button">Desligar o meu celular</button></div></details>' };
    else linhaDora = { ic: 'dora', icone: 'balao', nome: `WhatsApp da ${esc(ASSIST())}`, sub: `<span class="num">${esc(foneBonito(a.otto_wa))}</span> · toque em Ligar: o WhatsApp abre com um código. É só enviar.`, estado: 'nao', rotulo: 'Falta ligar',
      acao: `<button class="bt pequeno" id="assist-wa" type="button">${svg('balao')} Ligar</button>`, extra: '<div id="assist-mostra" hidden></div>' };
    const doraEstado = linhaDora.estado === 'ok' ? ['ok', 'Ligada'] : linhaDora.estado === 'breve' ? ['breve', 'Em breve'] : ['nao', linhaDora.rotulo];
    alvo.innerHTML = `<section class="aba conectar">${topo}
      <div class="cabeca-aba"><div><p class="rotulo">Contas</p><h1>Conectar</h1>
      <p class="lede">Os seus dois agentes, cada um no seu lugar: o ${esc(NOME())} atende os seus clientes, e a ${esc(ASSIST())} fala só com você. Tudo pelo login oficial; a Ti Artes nunca vê a sua senha.</p></div></div>
      <div class="agentes-con">
        <article class="cartao agente-con sol">
          <header class="ag-topo"><span class="ag-av sol" aria-hidden="true">${esc(NOME()[0])}</span><div><h2>${esc(NOME())}</h2><p>Atendimento · responde os seus clientes</p></div>
            <span class="pill ${solPausado ? 'nao' : solLigado ? 'ok' : 'nao'}">${solPausado ? 'Pausado' : solLigado ? svg('check') + 'Atendendo' : 'Desligado'}</span></header>
          <p class="ag-papel">Responde quem escreve para o seu negócio, 24 horas, com os seus preços e o seu jeito. ${solPausado ? 'Agora ele está pausado: nesta conta só a secretária trabalha.' : 'Aqui é só atendimento, até quando quem escreve é você.'}</p>
          <ul class="canais-lista">${linhaCanal(linhaIg)}${linhaCanal(linhaWa)}</ul>
        </article>
        <article class="cartao agente-con dora da-dora">
          <header class="ag-topo"><span class="ag-av dora" aria-hidden="true">${esc(ASSIST()[0])}</span><div><h2>${esc(ASSIST())}</h2><p>Secretária · fala só com você</p></div>
            <span class="pill ${doraEstado[0]}">${doraEstado[0] === 'ok' ? svg('check') : ''}${esc(doraEstado[1])}</span></header>
          <p class="ag-papel">Mora num WhatsApp da Ti Artes. Marca, anota, avisa você de manhã e antes dos compromissos, cuida dos seus clientes no CRM e guarda os seus papéis no Drive.</p>
          <ul class="canais-lista">${linhaCanal({ ...linhaDora, semPill: true })}</ul>
          ${EU.modo === 'atendimento' ? '' : `<p class="dica">Enquanto o WhatsApp dela não está ligado, dá para falar com a ${esc(ASSIST())} aqui mesmo. <a class="lnk" href="#dora">Abrir a conversa com a ${esc(ASSIST())}</a></p>`}
          ${linhaDora.estado === 'ok' ? avisosDora(a.avisos) : ''}
        </article>
      </div>
      ${cartaoPlanoVigente()}
      <p class="rotulo sec-conectar">Arquivos e cópia de segurança</p>
      ${cartaoDrive(true)}</section>`;
    ligaAssistente(alvo);
    ligaModo(alvo);
    ligaPlanoVigente(alvo);
    const vai = async (rota, bt) => { bt.disabled = true; const r = await api(rota, {}); if (r.url) location.href = r.url; else { bt.disabled = false; alvo.insertAdjacentHTML('afterbegin', aviso('erro', r.erro || 'Não deu certo.')); } };
    if ($('ig-conectar')) $('ig-conectar').onclick = (e) => vai('/instagram', e.currentTarget);
    if ($('ig-renovar')) $('ig-renovar').onclick = (e) => vai('/instagram', e.currentTarget);
    if ($('wa-conectar')) $('wa-conectar').onclick = (e) => vai('/whatsapp', e.currentTarget);
    const bd = $('ig-desligar');
    if (bd) bd.onclick = async () => {
      if (bd.dataset.certeza !== '1') { bd.dataset.certeza = '1'; bd.textContent = 'Tem certeza? Toque de novo'; return; }
      bd.disabled = true; const r = await api('/instagram-desligar', {}); if (!r.erro) EU = r; mostra();
    };
    ligaDrive(alvo);
  }

  /* +55 41 96349-3440 a partir dos dígitos */
  const foneBonito = (d) => { const x = String(d || '').replace(/\D/g, ''); return /^55\d{10,11}$/.test(x) ? `+55 ${x.slice(2, 4)} ${x.slice(4, -4)}-${x.slice(-4)}` : '+' + x; };

  /* ---------- o modo da conta: os dois agentes, só o atendimento ou só o assistente ---------- */
  const MODOS = [
    { id: 'ambos', nome: 'Os dois', txt: 'Os clientes falam com o agente de atendimento, e você fala com a Dora, a sua secretária.' },
    { id: 'atendimento', nome: 'Só atendimento', txt: 'O agente responde os clientes. A Dora fica desligada.' },
    { id: 'assistente', nome: 'Só secretária', txt: 'Os clientes não recebem resposta automática. Você usa só a Dora para a agenda, as notas e os arquivos.' },
  ];
  function cartaoModo() {
    if (!(EU.assistente || {}).disponivel) return '';
    if (EU.plano && Array.isArray(EU.plano.canais) && !EU.plano.canais.length)
      return `<article class="cartao modos"><h2>Plano Secretária</h2><p>Só a ${esc(ASSIST())} trabalha, e só com você: os clientes não recebem resposta automática. Para ligar o atendimento, escolha um plano com Instagram ou WhatsApp.</p><div><a class="bt fraco pequeno" href="#plano">Ver planos</a></div></article>`;
    const atual = EU.modo || 'ambos';
    return `<article class="cartao modos"><h2>Quem trabalha nesta conta</h2>
      <div class="modos-opcoes" role="radiogroup" aria-label="Como os agentes trabalham">${MODOS.map((x) => `<button type="button" role="radio" class="modo ${atual === x.id ? 'on' : ''}" aria-checked="${atual === x.id}" data-modo="${x.id}"><b>${esc(x.nome)}</b><span>${esc(x.txt)}</span></button>`).join('')}</div>
      <p class="dica">Troque quando quiser, sem mudar o preço.</p></article>`;
  }
  function ligaModo(alvo) {
    alvo.querySelectorAll('[data-modo]').forEach((b) => b.onclick = async () => {
      if (b.classList.contains('on')) return;
      alvo.querySelectorAll('[data-modo]').forEach((x) => { x.disabled = true; });
      const r = await api('/modo', { modo: b.dataset.modo });
      if (r.erro) { alvo.insertAdjacentHTML('afterbegin', aviso('erro', r.erro)); alvo.querySelectorAll('[data-modo]').forEach((x) => { x.disabled = false; }); return; }
      EU = r;
      avisoVolta = { tipo: 'info', texto: r.modo === 'assistente' ? `Pronto: agora só você recebe resposta, da ${ASSIST()}. Os clientes não recebem resposta automática.`
        : r.modo === 'atendimento' ? 'Pronto: o agente responde os clientes e a secretária fica desligada.' : 'Pronto: os dois agentes estão valendo.' };
      mostra();
    });
  }

  /* ---------- o agente assistente: o dono manda um código do perfil pessoal e passa a falar com o assistente ---------- */
  function cartaoAssistente() {
    const a = EU.assistente || {}, ig = EU.instagram || {};
    const topo = `<div class="canal-topo"><span class="canal-ic" aria-hidden="true">${svg('relogio')}</span><h2>Secretária <small style="font-weight:400;color:var(--grafite)">· ${esc(ASSIST())}</small></h2></div>`;
    if (!a.disponivel) return `<article class="cartao da-dora" id="assist">${topo}<p>A ${esc(ASSIST())} vai morar num WhatsApp da Ti Artes, que fala só com você: marca, anota, avisa e cuida do seu CRM. <span class="selo breve">chega em breve</span></p></article>`;
    if (EU.modo === 'atendimento') return `<article class="cartao da-dora" id="assist">${topo}<p>Desligado: você escolheu <b>só atendimento</b>. Para usar a ${esc(ASSIST())}, escolha "Os dois" ou "Só secretária" aqui em cima.</p></article>`;
    /* o Otto central: um WhatsApp da Ti Artes, o mesmo para todos; o dono liga mandando o código de um toque */
    if (a.otto_wa) {
      const num = foneBonito(a.otto_wa);
      if (a.whatsapp) return `<article class="cartao da-dora" id="assist">${topo}<p><span class="selo ok">ligado no WhatsApp</span></p>
        <p>Fale com a ${esc(ASSIST())} pelo WhatsApp <b class="num">${esc(num)}</b>, do seu celular: texto, áudio, foto ou PDF. Ela marca na sua agenda, anota, confirma os horários que os clientes pediram e guarda nota fiscal e comprovante no seu Drive.</p>
        ${avisosDora(a.avisos)}
        <div class="botoes"><a class="bt pequeno" href="https://wa.me/${esc(a.otto_wa)}" target="_blank" rel="noopener">${svg('balao')} Abrir o WhatsApp da ${esc(ASSIST())}</a><button class="bt pequeno fraco" id="assist-desligar" type="button">Desligar</button></div></article>`;
      return `<article class="cartao da-dora" id="assist">${topo}
        <p>A ${esc(ASSIST())} é a sua secretária: um número de WhatsApp da Ti Artes que fala só com você. Salve o número nos contatos; você manda texto, áudio, foto ou PDF, e ela marca na agenda, anota, confirma os horários que os clientes pediram, cuida dos seus clientes no CRM, avisa você de manhã e antes dos compromissos e guarda o que você pedir no seu Drive.</p>
        <ol class="passinhos"><li>Toque em <b>Falar com a ${esc(ASSIST())}</b>: o WhatsApp abre com o seu código já escrito.</li><li>Envie. Pronto: ela reconhece você pelo seu número.</li></ol>
        <div class="botoes"><button class="bt pequeno" id="assist-wa" type="button">${svg('balao')} Falar com a ${esc(ASSIST())} no WhatsApp</button></div>
        <div id="assist-mostra" hidden></div></article>`;
    }
    /* 16/11, decisão dele: a Dora mora SÓ no WhatsApp da Ti Artes; no Instagram é só o atendimento. Sem o número no ar: em breve */
    return `<article class="cartao da-dora" id="assist">${topo}<p><span class="selo breve">chega em breve</span></p>
      <p>A ${esc(ASSIST())} vai morar num número de WhatsApp da Ti Artes, que fala só com você: marca, anota, avisa, cuida dos seus clientes no CRM e guarda os seus papéis. Assim que o número estiver no ar, aparece aqui o botão <b>Falar com a ${esc(ASSIST())}</b>.</p>
      <p class="dica">No Instagram, quem atende os seus clientes é só o ${esc(NOME())}.</p></article>`;
  }
  /* os avisos que a Dora manda sozinha (robo/avisos-dora.ts): resumo da manhã, aviso antes do compromisso, contas.
     Salva a cada mudança; ela também muda conversando ("me manda o resumo às 6h30") */
  const MIN_ANTES = [[15, '15 min antes'], [30, '30 min antes'], [60, '1 hora antes'], [120, '2 horas antes'], [180, '3 horas antes'], [1440, '1 dia antes']];
  function avisosDora(av) {
    av = av || { manha: '07:00', antes: 60, contas: true };
    return `<div class="avisos-dora"><h3>O que ela manda sozinha</h3>
      <label class="av-linha"><input type="checkbox" id="av-manha" ${av.manha ? 'checked' : ''}> <span>Resumo do dia às</span> <input type="time" id="av-hora" value="${esc(av.manha || '07:00')}" step="900" aria-label="Hora do resumo"></label>
      <label class="av-linha"><input type="checkbox" id="av-antes" ${av.antes ? 'checked' : ''}> <span>Aviso antes do compromisso:</span> <select id="av-min" aria-label="Quanto tempo antes">${MIN_ANTES.map(([v, t]) => `<option value="${v}" ${(av.antes || 60) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="av-linha"><input type="checkbox" id="av-contas" ${av.contas ? 'checked' : ''}> <span>Lembrete das contas, no dia anterior e no dia</span></label>
      <p class="dica">Também dá para pedir a ela: "me manda o resumo às 6h30" ou "não precisa me avisar antes".</p>
      <p class="dica" id="av-msg" role="status"></p></div>`;
  }
  function ligaAvisosDora() {
    const ids = ['av-manha', 'av-hora', 'av-antes', 'av-min', 'av-contas'];
    if (!$('av-manha')) return;
    const salva = async () => {
      const corpo = { manha: $('av-manha').checked ? $('av-hora').value : '', antes: $('av-antes').checked ? +$('av-min').value : 0, contas: $('av-contas').checked };
      const m = $('av-msg'); m.textContent = 'Salvando…';
      const r = await api('/dora-avisos', corpo);
      if (r.erro || !r.avisos) { m.textContent = r.erro || 'Não deu para salvar. Tente de novo.'; return; }
      if (EU.assistente) EU.assistente.avisos = r.avisos;
      m.textContent = 'Salvo.';
    };
    for (const id of ids) $(id).addEventListener('change', salva);
  }
  function ligaAssistente(alvo) {
    ligaAvisosDora();
    const bw = $('assist-wa');
    if (bw) bw.onclick = async () => {
      bw.disabled = true;
      const r = await api('/dono-codigo', {});
      bw.disabled = false;
      const m = $('assist-mostra'); m.hidden = false;
      if (r.erro || !r.codigo || !r.otto_wa) { m.innerHTML = aviso('erro', r.erro || 'Não deu para gerar o código.'); return; }
      const link = `https://wa.me/${r.otto_wa}?text=${encodeURIComponent(r.codigo)}`;
      m.innerHTML = `<p class="dica">Se o WhatsApp não abriu, mande este código para <b class="num">${esc(foneBonito(r.otto_wa))}</b>: <b class="num">${esc(r.codigo)}</b> (vale ${r.minutos} minutos).</p>
        <div class="botoes"><a class="bt pequeno fraco" href="${esc(link)}" target="_blank" rel="noopener">Abrir de novo</a><button class="bt pequeno fraco" id="assist-ja" type="button">Já mandei</button></div>`;
      $('assist-ja').onclick = () => carrega();
      window.open(link, '_blank', 'noopener');
    };
    const bc = $('assist-codigo');
    if (bc) bc.onclick = async () => {
      bc.disabled = true;
      const r = await api('/dono-codigo', {});
      bc.disabled = false;
      const m = $('assist-mostra'); m.hidden = false;
      if (r.erro || !r.codigo) { m.innerHTML = aviso('erro', r.erro || 'Não deu para gerar o código.'); return; }
      m.innerHTML = `<p class="codigo-dono num" aria-label="Código">${esc(r.codigo.slice(0, 3))} ${esc(r.codigo.slice(3))}</p>
        <p class="dica">Vale por ${r.minutos} minutos e uma vez só. Mande só os 6 números para <b>@${esc(r.conta || 'o seu negócio')}</b>, do seu perfil pessoal. Ele responde confirmando.</p>
        <div class="botoes"><button class="bt pequeno fraco" id="assist-ja" type="button">Já mandei</button></div>`;
      $('assist-ja').onclick = () => carrega();
    };
    const bd = $('assist-desligar');
    if (bd) bd.onclick = async () => {
      if (bd.dataset.certeza !== '1') { bd.dataset.certeza = '1'; bd.textContent = 'Tem certeza? Toque de novo'; return; }
      bd.disabled = true; const r = await api('/dono-desligar', {}); if (!r.erro) EU = r; mostra();
    };
  }

  /* ---------- os arquivos que o dono mandou ao assistente (foto, comprovante, nota fiscal) ---------- */
  /* ---------- Arquivos em dois blocos (16/11, ele perguntou "o que seria mandar arquivos?": a tela misturava o que se
     manda para o Sol aprender com os papéis que a Dora guarda). Cada um no bloco do seu agente, como no Conectar. ---------- */
  function blocoDoraArquivos() {
    const G = EU.guardados || { itens: [] }, d = drive(), a = EU.assistente || {};
    const pastas = {};
    for (const g of G.itens || []) (pastas[g.pasta || 'Guardados'] = pastas[g.pasta || 'Guardados'] || []).push(g);
    const n = (G.itens || []).length;
    const onde = (g) => g.drive === 'ok' ? `<span class="selo ok">no Drive</span>` : (g.drive === 'sem' || !d.ligado) ? '<span class="selo">só aqui</span>' : g.drive === 'erro' ? '<span class="selo atencao">tenta de novo</span>' : '<span class="selo">indo pro Drive</span>';
    return `<article class="cartao agente-con dora da-dora guardados">
      <header class="ag-topo"><span class="ag-av dora" aria-hidden="true">${esc(ASSIST().charAt(0))}</span><div><h2>O que a ${esc(ASSIST())} guardou</h2><p>Os seus papéis, organizados</p></div>
        ${n ? `<span class="pill ok">${svg('check')}${n} guardado${n === 1 ? '' : 's'}</span>` : !a.otto_wa ? '<span class="pill breve">Em breve</span>' : ''}</header>
      <p class="ag-papel">Comprovante, nota fiscal, contrato, foto: mande para ela no WhatsApp e diga “guarda”. Ela dá um nome que diz o que é e põe na pasta certa${d.ligado ? ' do seu Google Drive' : ''}.${a.otto_wa ? '' : ` O WhatsApp da ${esc(ASSIST())} chega em breve.`}</p>
      ${Object.keys(pastas).length ? Object.entries(pastas).map(([p, l]) => `<h3 class="pasta-nome">${ic('pasta')} ${esc(p)}</h3><ul class="fontes">${l.map((g) => `<li class="fonte"><div><b>${esc(g.nome)}</b><span class="dica">${esc(dia(g.guardado || g.quando))} ${onde(g)}</span></div>
        <div class="botoes"><button class="bt pequeno fraco" type="button" data-abrir-g="${esc(g.id)}">Abrir</button><button class="bt pequeno fraco" type="button" data-apagar-g="${esc(g.id)}">Apagar</button></div></li>`).join('')}</ul>`).join('')
        : `<p class="vazio">Nada guardado ainda.</p>`}
      <p class="dica num">${(+G.usados_mb || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB de ${inteiro(G.limite_mb || 0)} MB no app${G.recebidos ? ` · ${G.recebidos} arquivo${G.recebidos === 1 ? '' : 's'} esperando você dizer onde guardar (some${G.recebidos === 1 ? '' : 'm'} em 3 dias)` : ''}. O que já está no Drive sai do app em ${G.dias_no_app || 30} dias e fica no Drive.</p></article>`;
  }
  function ligaGuardados(alvo, pinta) {
    alvo.querySelectorAll('[data-abrir-g]').forEach((b) => b.onclick = async () => {
      const g = ((EU.guardados || {}).itens || []).find((x) => x.id === b.dataset.abrirG);
      if (g && g.drive_link && !g.no_app) { window.open(g.drive_link, '_blank', 'noopener'); return; }
      b.disabled = true; const r = await api('/guardado?id=' + encodeURIComponent(b.dataset.abrirG)); b.disabled = false;
      if (r.url) window.open(r.url, '_blank', 'noopener'); else alvo.insertAdjacentHTML('afterbegin', aviso('erro', r.erro || 'Não abriu.'));
    });
    alvo.querySelectorAll('[data-apagar-g]').forEach((b) => b.onclick = async () => {
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Apagar do app?'; return; }
      b.disabled = true; const r = await api('/guardado-apagar', { id: b.dataset.apagarG }); if (!r.erro) { EU = r; pinta(); }
    });
  }

  /* ---------- Arquivos ---------- */
  function telaArquivos(alvo, topo) {
    const pinta = () => {
      const l = fontes().filter((f) => f.tipo === 'arquivo'), u = EU.arquivos;
      const pct = u && u.limite_mb ? Math.round((u.usados_mb / u.limite_mb) * 100) : 0;
      const q = (quemFaz().arquivos || { quem: 'sol' }).quem;
      const sol = q !== 'dora', dora = q !== 'sol' && (!!(EU.assistente || {}).disponivel || !sol);
      const blocoSol = `<article class="cartao agente-con sol">
          <header class="ag-topo"><span class="ag-av sol" aria-hidden="true">${esc(NOME().charAt(0))}</span><div><h2>O que o ${esc(NOME())} leu</h2><p>Para ele aprender sobre o seu negócio</p></div>
            <span class="pill ${l.length ? 'ok' : 'nao'}">${l.length ? svg('check') : ''}${l.length} arquivo${l.length === 1 ? '' : 's'}</span></header>
          <p class="ag-papel">O cardápio, a tabela de preços, fotos do seu trabalho. Ele lê, guarda no Cérebro o que serve e responde os seus clientes com isso.</p>
          ${l.length ? `<ul class="fontes" id="arq-lista">${l.map(itemFonte).join('')}</ul>` : ''}
          ${zonaSoltar(true)}
          ${u ? `<div class="espaco"><div class="medidor ${pct >= 80 ? 'alto' : ''}" role="progressbar" aria-label="Espaço usado" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, pct)}%"></i></div>
            <p class="dica num">${(+u.usados_mb || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB de ${inteiro(u.limite_mb)} MB usados</p></div>` : ''}
        </article>`;
      alvo.innerHTML = `<section class="aba">${topo}
        <div class="cabeca-aba"><div><p class="rotulo">Arquivos</p><h1>Os seus arquivos</h1>
        <p class="lede">${sol && dora ? `O que você manda para o ${esc(NOME())} aprender e os papéis que a ${esc(ASSIST())} guarda para você.`
          : sol ? `O que você mandou para o ${esc(NOME())} ler fica aqui. Ele aprende com cada um.` : `Os papéis que a ${esc(ASSIST())} guarda para você.`}</p></div></div>
        <div class="agentes-con${sol && dora ? '' : ' um'}">${sol ? blocoSol : ''}${dora ? blocoDoraArquivos() : ''}</div>
        <p class="rotulo sec-conectar">Onde fica tudo</p>
        ${cartaoDrive(false)}</section>`;
      const lista = $('arq-lista'); if (lista) ligaFontes(lista, pinta);
      ligaSoltar(alvo); ligaDrive(alvo); ligaGuardados(alvo, pinta);
    };
    pinta();
  }

  /* ---------- o plano: o que entra em cada um e o botão de assinar (a aba Plano e o cartão do Conectar usam os dois) ---------- */
  const itensDoPlano = (x) => (x.canais.length ? [
    `Atendimento no ${x.canais.map((c) => (c === 'whatsapp' ? 'WhatsApp' : 'Instagram')).join(' e no ')}`,
    `${inteiro(x.respostas)} respostas por mês, somando o atendimento e a ${ASSIST()}`,
    `${ASSIST()}, a sua secretária no WhatsApp`, 'CRM, agenda, notas e arquivos',
    ...(x.canais.includes('whatsapp') ? ['WhatsApp numa linha nova, ou no seu número quando a Meta liberar (começo de dezembro)'] : []),
  ] : [`${ASSIST()}, a sua secretária no WhatsApp`, ...(x.dora ? [`${inteiro(x.dora)} respostas da ${ASSIST()} por mês`] : []), 'CRM, agenda, notas e arquivos', 'Para se organizar, com ou sem empresa', 'Sem atendimento de clientes']);
  function ligaAssinar(alvo) {
    alvo.querySelectorAll('[data-plano]').forEach((b) => b.onclick = async () => {
      b.disabled = true;
      const r = await api('/assinar', { plano: b.dataset.plano, forma: b.dataset.forma, ...(b.dataset.umreal ? { um_real: true } : {}) });
      if (r.url) location.href = r.url; else { b.disabled = false; alvo.insertAdjacentHTML('afterbegin', aviso('erro', r.erro || 'Não deu certo.')); }
    });
    alvo.querySelectorAll('[data-portal]').forEach((b) => b.onclick = async () => {
      b.disabled = true; const r = await api('/portal', {});
      if (r.url) location.href = r.url; else { b.disabled = false; alvo.insertAdjacentHTML('afterbegin', aviso('erro', r.erro || 'Não deu certo.')); }
    });
  }

  /* ---------- O PLANO EM VIGÊNCIA no Conectar (16/11, pedido dele: "aqui não seria o plano em vigência? Quando a pessoa
     aperta o botão, aparece o plano sugerido em destaque para ela assinar: joga o cliente para a assinatura com elegância").
     Mostra o plano (ou o teste), o que ele tem e o que falta; o botão abre UM plano sugerido, já com o assinar.
     O "quem trabalha nesta conta" (pausar um agente) foi para uma linha que abre, no fim do cartão. ---------- */
  /* qual plano sugerir: o mais barato que tem o que a pessoa usa + o canal que ela tocou */
  function planoSugerido(extra) {
    const planos = EU.planos || [], p = EU.plano;
    const tem = new Set(p ? p.canais : []);
    if (!p) { if (EU.instagram && EU.instagram.conectado) tem.add('instagram'); if (EU.whatsapp && EU.whatsapp.conectado) tem.add('whatsapp'); }
    if (extra) tem.add(extra);
    let id = tem.has('instagram') && tem.has('whatsapp') ? 'completo' : tem.has('whatsapp') ? 'whatsapp' : 'instagram';
    /* quem já paga e só quer "o próximo": sobe um degrau */
    if (p && id === p.id) id = p.id === 'completo' ? '' : p.id === 'otto' ? 'instagram' : 'completo';
    return planos.find((x) => x.id === id) || null;
  }
  function porqueSugerido(x) {
    const p = EU.plano, canal = (c) => (c === 'whatsapp' ? 'WhatsApp' : 'Instagram');
    if (p) {
      const novos = x.canais.filter((c) => !p.canais.includes(c));
      return novos.length ? `Fica com tudo o que você já tem e põe o ${NOME()} para atender no ${novos.map(canal).join(' e no ')}.` : `Mais mensagens por mês, com tudo o que você já tem.`;
    }
    const testando = EU.instagram && EU.instagram.conectado && x.id === 'instagram';
    return testando ? `É o que você está testando: o ${NOME()} no Instagram, a ${ASSIST()} e o app. Assinando, ele não para quando o teste acabar.`
      : `O ${NOME()} atendendo no ${x.canais.map(canal).join(' e no ')}, a ${ASSIST()} e o app com CRM e agenda.`;
  }
  function quadroSugerido(x) {
    if (!x) return '';
    const botoes = EU.cartao
      ? `<button class="bt" type="button" data-portal="1">Trocar para o ${esc(x.nome)}</button><p class="dica">Abre a página segura do Stripe. A troca fica na mesma assinatura: você não paga duas vezes.</p>`
      : `<button class="bt" type="button" data-plano="${esc(x.id)}" data-forma="cartao">${EU.status === 'novo' && EU.teste_dias ? `Assinar: ${EU.teste_dias} dias grátis no cartão` : 'Assinar no cartão'}</button>
         <button class="bt fraco" type="button" data-plano="${esc(x.id)}" data-forma="pix">Pagar 1 mês no Pix</button>`;
    return `<div class="sugerido" tabindex="-1">
      <span class="selo-sug">Sugerido para você</span>
      <div class="sug-topo"><h3>${esc(x.nome)}</h3><p class="preco">${esc(x.preco)}<small> por mês</small></p></div>
      <p class="sug-porque">${esc(porqueSugerido(x))}</p>
      <ul>${itensDoPlano(x).map((t) => `<li>${svg('check')}<span>${esc(t)}</span></li>`).join('')}</ul>
      <div class="botoes">${botoes}</div>
      <p class="dica">${EU.cartao ? '' : 'No cartão renova todo mês e você cancela quando quiser. '}<a href="#plano">Ver todos os planos</a></p></div>`;
  }
  function cartaoPlanoVigente() {
    const p = EU.plano, t = EU.teste || {}, a = EU.assistente || {};
    const ST = { ativa: EU.casa ? 'Conta da casa: tudo liberado' : EU.cancela_no_fim ? `Pago até ${dia(EU.pago_ate)}` : `Renova em ${dia(EU.pago_ate)}`, teste: `Grátis no cartão até ${dia(EU.pago_ate)}`,
      atrasada: 'Pagamento não passou', cancelada: `Responde até ${dia(EU.pago_ate)}`, vencida: 'Venceu' };
    let nome, preco = '', pill, texto;
    if (p) {
      nome = `Plano ${p.nome}`; preco = (EU.planos || []).find((x) => x.id === p.id)?.preco || '';
      const ok = EU.em_dia && !['atrasada', 'vencida'].includes(EU.status);
      pill = `<span class="pill ${ok ? 'ok' : 'atencao'}">${ok ? svg('check') : ''}${esc(ok ? (EU.status === 'teste' ? 'Em teste' : 'Ativo') : (ST[EU.status] || 'Atenção'))}</span>`;
      texto = ok ? (ST[EU.status] ? ST[EU.status] + '.' : '') : 'Resolva em Plano e uso para os agentes não pararem.';
    } else if (t.ate && !t.pagou && t.ligado) {
      const dias = Math.max(0, Math.ceil((Date.parse(t.ate) - Date.now()) / 86400000));
      nome = 'Teste grátis'; pill = `<span class="pill breve">${dias > 1 ? `Faltam ${dias} dias` : 'Termina hoje'}</span>`;
      texto = `Vai até ${esc(hora(t.ate))}. Escolha o plano antes para o ${esc(NOME())} não parar.`;
    } else {
      nome = t.ate ? 'O teste grátis acabou' : 'Sem plano ainda';
      pill = `<span class="pill nao">${t.ate ? 'Parado' : 'Escolha um plano'}</span>`;
      texto = t.ate ? `O ${esc(NOME())} parou de responder os clientes. Assine para ele voltar.` : 'Escolha um plano para os agentes trabalharem.';
    }
    /* o que este plano tem (e o que falta, com o sinal de +) */
    const canais = p ? p.canais : ['instagram'];
    const tem = [
      [`${NOME()} no Instagram`, canais.includes('instagram')], [`${NOME()} no WhatsApp`, canais.includes('whatsapp')],
      [`${ASSIST()}, a secretária`, true], ['CRM e agenda', true],
    ];
    const sug = planoSugerido();
    const modoNome = ({ ambos: 'Os dois', atendimento: `Só o ${NOME()}`, assistente: `Só a ${ASSIST()}` })[EU.modo || 'ambos'];
    const soSecretaria = p && Array.isArray(p.canais) && !p.canais.length;
    const modos = (a.disponivel && !soSecretaria) ? `<details class="mais pv-modos"><summary>Quem trabalha nesta conta: <b>${esc(modoNome)}</b></summary>
      ${cartaoModo().replace(/^<article class="cartao modos"><h2>[^<]*<\/h2>/, '').replace(/<\/article>$/, '')}</details>` : '';
    return `<article class="cartao plano-vig" id="plano-vig">
      <header class="pv-topo"><div><p class="rotulo">O seu plano</p><h2>${esc(nome)}${preco ? ` <small>${esc(preco)} por mês</small>` : ''}</h2></div>${pill}</header>
      ${texto ? `<p class="pv-texto">${texto}</p>` : ''}
      <ul class="pv-tem" aria-label="O que o plano tem">${tem.map(([n, sim]) => `<li class="${sim ? 'sim' : 'nao'}">${svg(sim ? 'check' : 'mais')}<span>${esc(n)}${sim ? '' : ' <i>não está no plano</i>'}</span></li>`).join('')}</ul>
      ${sug ? `<div class="pv-acoes"><button class="bt" type="button" id="pv-sugere" aria-expanded="false" aria-controls="pv-sugerido">${p ? 'Ver o plano sugerido' : 'Escolher o meu plano'}</button><a class="lnk" href="#plano">Plano e uso</a></div>`
        : `<div class="pv-acoes"><a class="bt fraco" href="#plano">Plano e uso</a></div>`}
      <div id="pv-sugerido" hidden></div>
      ${modos}
    </article>`;
  }
  function ligaPlanoVigente(alvo) {
    const caixa = $('pv-sugerido'), bt = $('pv-sugere');
    const abre = (extra) => {
      const x = planoSugerido(extra); if (!caixa || !x) return;
      caixa.innerHTML = quadroSugerido(x); caixa.hidden = false; ligaAssinar(caixa);
      if (bt) bt.setAttribute('aria-expanded', 'true');
      const s = caixa.querySelector('.sugerido');
      s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      s.focus({ preventScroll: true });
    };
    if (bt) bt.onclick = () => { if (!caixa.hidden && bt.getAttribute('aria-expanded') === 'true') { caixa.hidden = true; bt.setAttribute('aria-expanded', 'false'); return; } abre(); };
    /* o "Incluir no plano" da linha do Instagram ou do WhatsApp abre o sugerido com aquele canal */
    alvo.querySelectorAll('[data-sugere]').forEach((b) => b.onclick = () => abre(b.dataset.sugere));
  }

  /* ---------- Plano e uso ---------- */
  /* ---------- 27/11/2026 — A ASSINATURA (pedido dele, para a Palmilhas ESE: "deixe igual tem no app da Milla o lugar do
     pagamento mensal, com QR code e Pix da Ti Artes, todo dia 1 de cada mês começando por janeiro"; "no caso dele não
     precisa mais ter ali Plano e uso"). Cliente implantado paga a mensalidade por Pix, direto para o estúdio: a
     combinação vem em EU.mensalidade (servidor robo/mensalidade.ts). As contas (vencimentos, situação, o BR Code do
     Pix) são as da "Sua assinatura" da Milla e das Mensalidades do TI ARTES OS. O app não cobra nem corta sozinho:
     ele paga, aperta "Já paguei" e o estúdio dá a baixa. Os créditos de IA continuam aqui embaixo. ---------- */
  const MS_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MS_MES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const msD = (t) => { const [y, m, d] = String(t).split('-').map(Number); return new Date(y, m - 1, d); };
  const msIso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const msHoje = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const msMais = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const msDias = (t, hoje) => Math.round((msD(t) - hoje) / 86400000);
  const msFmt = (t) => { const d = msD(t); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  const msFmtAno = (t) => msFmt(t) + '/' + msD(t).getFullYear();
  const msReal = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  function msVencs(a, ate) {
    const b = msD(a.inicio), dia = Number(a.dia) || b.getDate(), L = [];
    for (let k = 0; k < 240; k++) { const y = b.getFullYear(), mo = b.getMonth() + k, ult = new Date(y, mo + 1, 0).getDate(), d = new Date(y, mo, Math.min(dia, ult)); if (d > ate) break; if (d >= b) L.push(msIso(d)); }
    return L;
  }
  const msPago = (a, v) => !!(a && a.pagos && a.pagos[v]);
  function msSituacao(a, hoje = msHoje()) {
    if (a.status === 'pausado') return { t: 'pausado' };
    if (a.status === 'encerrado') return { t: 'encerrado' };
    const primeira = msVencs(a, msMais(msD(a.inicio), 40))[0] || a.inicio;
    if (msD(primeira) > hoje && !msPago(a, primeira)) return { t: 'carencia', v: primeira, n: msDias(primeira, hoje) };
    const abertos = msVencs(a, hoje).filter((v) => !msPago(a, v));
    const atr = abertos.filter((v) => msDias(v, hoje) < 0);
    if (atr.length) return { t: 'atrasado', v: atr[0], n: atr.length, dias: -msDias(atr[0], hoje) };
    if (abertos.some((v) => msDias(v, hoje) === 0)) return { t: 'hoje', v: msIso(hoje) };
    const prox = msVencs(a, msMais(hoje, 400)).find((v) => msDias(v, hoje) > 0 && !msPago(a, v));
    if (!prox) return { t: 'emdia' };
    const n = msDias(prox, hoje);
    return { t: n <= 5 ? 'logo' : 'emdia', v: prox, n };
  }
  const msAvisou = (a, v) => { const q = a && a.avisos && v ? a.avisos[v] : ''; return q && !msPago(a, v) ? q : ''; };
  const msQuando = (t) => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  function msTexto(s) {
    const pl = (n, um, mais) => n + ' ' + (n === 1 ? um : mais);
    switch (s.t) {
      case 'carencia': return { txt: 'Primeira mensalidade em ' + msFmtAno(s.v), sub: 'faltam ' + pl(s.n, 'dia', 'dias'), cor: 'azul' };
      case 'atrasado': return { txt: 'Em aberto desde ' + msFmt(s.v), sub: pl(s.dias, 'dia', 'dias') + (s.n > 1 ? ' · ' + s.n + ' meses' : ''), cor: 'verm' };
      case 'hoje': return { txt: 'Vence hoje', sub: msFmt(s.v), cor: 'ambar' };
      case 'logo': return { txt: 'Vence em ' + pl(s.n, 'dia', 'dias'), sub: msFmt(s.v), cor: 'ambar' };
      case 'emdia': return { txt: 'Em dia', sub: s.v ? 'próxima em ' + msFmt(s.v) : '', cor: 'verde' };
      case 'pausado': return { txt: 'Assinatura pausada', sub: '', cor: 'cinza' };
      default: return { txt: 'Encerrada', sub: '', cor: 'cinza' };
    }
  }
  /* Pix: o BR Code do Banco Central (o mesmo pixPayload do OS e da Milla) */
  const msPixLimpo = (t, max) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').toUpperCase().trim().slice(0, max);
  function msPixChave(k) {
    k = String(k || '').trim();
    if (/^[\d.\-\/\s]+$/.test(k)) { const d = k.replace(/\D/g, ''); if (d.length === 11 || d.length === 14) return d; }
    if (/^\+?[\d\s()\-]{10,}$/.test(k) && !/[.\/]/.test(k)) { const d = k.replace(/\D/g, ''); return '+' + (d.startsWith('55') ? d : '55' + d); }
    return k.includes('@') ? k.toLowerCase() : k;
  }
  function msPixCRC(t) { let c = 0xFFFF; for (let i = 0; i < t.length; i++) { c ^= t.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) : (c << 1); c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
  function msPixPayload({ chave, valor, nome, cidade, txid }) {
    const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
    let p = f('00', '01') + f('26', f('00', 'br.gov.bcb.pix') + f('01', msPixChave(chave))) + f('52', '0000') + f('53', '986');
    if (valor > 0) p += f('54', Number(valor).toFixed(2));
    p += f('58', 'BR') + f('59', msPixLimpo(nome || 'TI ARTES', 25) || 'TI ARTES') + f('60', msPixLimpo(cidade || 'CURITIBA', 15) || 'CURITIBA');
    p += f('62', f('05', String(txid || '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
    return p + msPixCRC(p);
  }
  const msPix = (a, v) => (a.pix && a.pix.chave ? msPixPayload({ chave: a.pix.chave, valor: Number(a.valor) || 0, nome: a.pix.nome, cidade: a.pix.cidade, txid: 'TIARTES' + String(v || '').replace(/\D/g, '').slice(0, 6) + (a.ref || '') }) : '');
  function msQr(txt, px) {
    if (typeof qrcode !== 'function' || !txt) return null;
    const q = qrcode(0, 'M'); q.addData(txt); q.make();
    const n = q.getModuleCount(), m = 4, t = Math.max(4, Math.floor((px || 280) / (n + m * 2))), W = (n + m * 2) * t;
    const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); g.fillStyle = '#0B1514';
    for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) if (q.isDark(r, cc)) g.fillRect((cc + m) * t, (r + m) * t, t, t);
    return c;
  }
  /* a faixa no alto das outras abas, só quando a mensalidade pede atenção e ele ainda não avisou que pagou */
  function avisoMensalidade() {
    const a = EU && EU.mensalidade; if (!a) return '';
    const s = msSituacao(a);
    if (!['logo', 'hoje', 'atrasado'].includes(s.t) || msAvisou(a, s.v)) return '';
    const msg = s.t === 'atrasado' ? `A mensalidade de ${msFmt(s.v)} está em aberto.` : s.t === 'hoje' ? 'A mensalidade vence hoje.' : `A mensalidade vence em ${s.n} ${s.n === 1 ? 'dia' : 'dias'} (${msFmt(s.v)}).`;
    return aviso(s.t === 'atrasado' ? 'erro' : 'atencao', `${esc(msg)} <a href="#plano">Ver e pagar pelo Pix</a>`);
  }
  async function telaAssinatura(alvo, topo) {
    const a = EU.mensalidade, hoje = msHoje(), s = msSituacao(a, hoje), x = msTexto(s);
    const alvoV = s.v || msVencs(a, msMais(hoje, 400)).find((v) => !msPago(a, v)) || a.inicio, av = msAvisou(a, alvoV);
    const pagavel = ['carencia', 'atrasado', 'hoje', 'logo', 'emdia'].includes(s.t) && !msPago(a, alvoV);
    const longe = pagavel && msDias(alvoV, hoje) > 10;
    const pix = pagavel ? msPix(a, alvoV) : '';
    const meses = msVencs(a, msMais(hoje, 62)).slice(-6);
    alvo.innerHTML = `<section class="aba assinatura">${topo}
      <div class="cabeca-aba"><div><p class="rotulo">Conta</p><h1>Assinatura</h1>
        <p class="lede">A sua mensalidade com o ${esc(a.estudio || 'studio Ti Artes')}. Você paga pelo Pix aqui mesmo e avisa; assim que o estúdio conferir, fica em dia.</p></div></div>
      <div class="cartao as-cartao">
        <span class="as-pill as-${av ? 'azul' : x.cor}"><i></i>${esc(av ? 'Você avisou que pagou a de ' + msFmt(alvoV) : x.txt)}${!av && x.sub ? ` <small>${esc(x.sub)}</small>` : ''}</span>
        <p class="as-valor num">${a.cheio ? `<s>${esc(msReal(a.cheio))}</s> ` : ''}${esc(msReal(a.valor))}<small> por mês</small></p>
        <dl class="as-linhas">
          <div><dt>Plano</dt><dd>${esc(a.plano)}${a.cheio ? ` · com ${esc(msReal(a.cheio - a.valor))} de desconto` : ''}</dd></div>
          <div><dt>Vence</dt><dd>todo dia ${esc(String(a.dia))}</dd></div>
          ${alvoV && pagavel ? `<div><dt>${s.t === 'atrasado' ? 'Em aberto' : 'Próxima'}</dt><dd>${esc(msFmtAno(alvoV))}</dd></div>` : ''}
          <div><dt>Paga para</dt><dd>${esc(a.estudio || 'studio Ti Artes')}</dd></div>
          <div><dt>Créditos de IA</dt><dd>por sua conta, carregados aqui embaixo</dd></div>
        </dl>
        ${meses.length ? `<div class="as-meses" aria-label="Meses">${meses.map((v) => { const p = msPago(a, v), atr = !p && msDias(v, hoje) < 0, avi = msAvisou(a, v);
          return `<span class="as-mes ${p ? 'ok' : avi ? 'avisado' : atr ? 'atr' : v === alvoV ? 'prox' : ''}" title="${p ? 'Pago' : avi ? 'Você avisou que pagou' : atr ? 'Em aberto' : 'A vencer'}">${MS_MES[msD(v).getMonth()]}<small>${p ? 'pago' : avi ? 'avisado' : atr ? 'aberto' : 'dia ' + msFmt(v).slice(0, 2)}</small></span>`; }).join('')}</div>` : ''}
      </div>
      ${pagavel ? `<div class="cartao as-pagar"><h2>${ic('moeda')} Pagar a de ${esc(MS_MES_LONGO[msD(alvoV).getMonth()])}</h2>
        ${pix ? `<details class="as-det" ${longe ? '' : 'open'}><summary class="bt pequeno ${longe ? 'fraco' : ''}">${longe ? 'Pagar adiantado pelo Pix' : 'Pix: QR code e copia e cola'}</summary>
          <div class="as-pix"><div class="as-qr" id="as-qr" aria-label="QR code do Pix"></div>
            <div class="as-pix-tx"><p class="dica">Abra o app do banco, escolha Pix e leia o QR code, ou use o copia e cola. O valor (${esc(msReal(a.valor))}) e o mês já vão no código.</p>
              <textarea id="as-cod" rows="4" readonly aria-label="Pix copia e cola">${esc(pix)}</textarea>
              <div class="botoes"><button type="button" class="bt pequeno" id="as-copiar">Copiar o código Pix</button></div></div></div></details>`
          : `<p class="dica">O Pix ainda não está pronto aqui. Fale com o estúdio para pagar esta mensalidade.</p>`}
        <div class="as-ja">${av ? `<p class="dica">Você avisou em ${esc(msQuando(av))}. Assim que o estúdio conferir, a mensalidade fica em dia.</p>`
          : `<button type="button" class="bt pequeno fraco" id="as-avisar">Já paguei a de ${esc(msFmt(alvoV))}</button><span class="dica">Avisa o estúdio, que confere o extrato e dá a baixa.</span>`}</div></div>` : ''}
      <div class="cartao" id="uso"><h2>${ic('relogio')} Créditos de IA</h2><p class="dica">Carregando…</p></div>
      ${(EU.em_dia && (EU.robo.ativo || EU.pausado)) ? `<div class="cartao"><h2>${ic(EU.pausado ? 'play' : 'pausa')} Ligar e desligar</h2>
        <p class="dica">${EU.pausado ? 'Pausado, ele não responde ninguém. Religue quando quiser.' : 'Pausado, ele para de responder em todas as conversas, na hora.'}</p>
        <div><button class="bt ${EU.pausado ? '' : 'fraco'}" id="pausar" type="button">${EU.pausado ? 'Religar o agente' : 'Pausar o agente'}</button></div></div>` : ''}
      <p class="toast" id="as-toast" role="status" hidden></p></section>`;
    const toast = (t) => { const m = $('as-toast'); if (!m) return; m.textContent = t; m.hidden = false; clearTimeout(m._t); m._t = setTimeout(() => (m.hidden = true), 3200); };
    const box = $('as-qr'), cod = $('as-cod');
    if (box && cod) { const c = msQr(cod.value, 260); if (c) box.appendChild(c); else box.textContent = 'Use o copia e cola ao lado.'; }
    if ($('as-copiar')) $('as-copiar').onclick = async () => { try { await navigator.clipboard.writeText(cod.value); toast('Código Pix copiado: cole no app do banco, em Pix copia e cola.'); } catch (_) { cod.focus(); cod.select(); toast('Selecionei o código: copie com Ctrl+C.'); } };
    if ($('as-avisar')) $('as-avisar').onclick = async (e) => {
      e.currentTarget.disabled = true;
      const r = await api('/mensalidade', { acao: 'paguei', venc: alvoV });
      if (r.erro || !r.mensalidade) { e.currentTarget.disabled = false; return toast(r.erro || 'Não consegui avisar agora. Tente de novo.'); }
      EU.mensalidade = r.mensalidade; await telaAssinatura(alvo, ''); const m = $('as-toast'); if (m) { m.textContent = 'Pronto: o estúdio recebeu o aviso. Assim que conferir, fica em dia.'; m.hidden = false; setTimeout(() => (m.hidden = true), 3600); }
    };
    const bp = $('pausar');
    if (bp) bp.onclick = async () => { bp.disabled = true; const r = await api('/pausar', { pausado: !EU.pausado }); if (!r.erro) EU = r; mostra(); };
    usoDoMes();
  }

  async function telaPlano(alvo, topo) {
    if (EU.mensalidade) return telaAssinatura(alvo, topo);
    const p = EU.plano;
    const ST = { teste: `Em teste grátis até ${dia(EU.pago_ate)}. O cartão só é cobrado depois.`, ativa: EU.cancela_no_fim ? `Pago até ${dia(EU.pago_ate)}.` : `Ativa. Renova sozinha em ${dia(EU.pago_ate)}.`,
      atrasada: 'O último pagamento não passou. Atualize o cartão para o agente não parar.', cancelada: `Cancelada. O agente responde até ${dia(EU.pago_ate)}.`, vencida: 'O plano venceu e o agente parou.', novo: '' };
    /* o plano Secretária vive no WhatsApp do Otto: sem o número no ar, o cartão aparece, mas não vende */
    const semOtto = !(EU.assistente && EU.assistente.otto_wa);
    const itens = itensDoPlano;
    const cartoes = EU.planos.map((x) => `<article class="plano ${x.id === 'otto' ? 'da-dora' : ''} ${(planoPedido === x.id || (p && p.id === x.id)) ? 'escolhido' : ''}">
      <h2>${esc(x.nome)}</h2><p class="preco">${esc(x.preco)}<small> por mês</small></p>
      <ul>${itens(x).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${x.id === 'otto' && semOtto ? `<p class="dica">Abre assim que o WhatsApp da ${esc(ASSIST())} estiver no ar.</p>` : `<div class="botoes"><button class="bt pequeno" type="button" data-plano="${x.id}" data-forma="cartao">${EU.status === 'novo' && EU.teste_dias ? `Cartão: ${EU.teste_dias} dias grátis` : 'Assinar no cartão'}</button>
      <button class="bt pequeno fraco" type="button" data-plano="${x.id}" data-forma="pix">Pagar 1 mês no Pix</button></div>`}</article>`).join('');
    const pagando = p && EU.em_dia;
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba"><div><p class="rotulo">Conta</p><h1>Plano e uso</h1></div></div>
      ${quadroTeste()}
      ${(EU.teste && !EU.teste.pagou && !EU.teste.cupom && !EU.plano) ? `<form class="cartao leve cupom" id="f-cupom"><label class="campo">Tem um cupom?
        <span class="linha-cupom"><input id="cupom" autocomplete="off" autocapitalize="characters" placeholder="Código do cupom"><button class="bt pequeno fraco" type="submit">Usar</button></span></label>
        <p id="cupom-msg" class="dica" hidden></p></form>` : ''}
      ${EU.teste_pagamento ? aviso('atencao', 'Modo de teste: nada é cobrado de verdade. No cartão, use 4242 4242 4242 4242, qualquer data futura e qualquer código.') : ''}
      ${EU.casa && p ? `<div class="cartao"><h2>${esc(p.nome)} <span class="selo ok">conta da casa</span></h2>
        <p>Tudo liberado: ${esc(NOME())}, ${esc(ASSIST())}, o app (CRM, agenda) e o marketing, sem limite de créditos e sem cobrança.</p></div>`
      : pagando ? `<div class="cartao"><h2>${esc(p.nome)} <span class="selo ok">${esc(EU.status)}</span></h2><p>${esc(ST[EU.status] || '')}</p>
        <div class="botoes"><button class="bt pequeno" id="portal" type="button">Trocar cartão ou cancelar</button></div>
        <p class="dica">Abre a página segura do Stripe, que guarda o seu cartão. A Ti Artes não vê o número do cartão.</p></div>`
        : (EU.status !== 'novo' && ST[EU.status] ? aviso('atencao', ST[EU.status]) : '')}
      <div class="cartao" id="uso"><h2>${ic('relogio')} Uso do mês</h2><p class="dica">Carregando…</p></div>
      ${(EU.em_dia && (EU.robo.ativo || EU.pausado)) ? `<div class="cartao"><h2>${ic(EU.pausado ? 'play' : 'pausa')} Ligar e desligar</h2>
        <p class="dica">${EU.pausado ? 'Pausado, ele não responde ninguém. Religue quando quiser.' : 'Pausado, ele para de responder em todas as conversas, na hora.'}</p>
        <div><button class="bt ${EU.pausado ? '' : 'fraco'}" id="pausar" type="button">${EU.pausado ? 'Religar o agente' : 'Pausar o agente'}</button></div></div>` : ''}
      ${EU.casa ? '' : EU.cartao ? '<p class="dica">Para trocar de plano, use "Trocar cartão ou cancelar": a troca fica na mesma assinatura e você não paga duas vezes.</p>'
        : `<h2 style="font-size:24px">${pagando ? 'Pagar mais um mês' : 'Escolha o plano'}</h2>
      <div class="planos">${cartoes}</div>
      <p class="dica">No Pix, você paga um mês por vez (o Pix não renova sozinho). No cartão, renova todo mês e você cancela quando quiser. Na primeira assinatura, você tem 7 dias para desistir e receber o dinheiro de volta (<a href="termos.html" target="_blank" rel="noopener">termos de uso</a>).</p>`}
      ${EU.estudio && !EU.teste_pagamento ? `<div class="cartao leve"><h2>Teste de R$ 1 <span class="selo">só o estúdio</span></h2>
        <p class="dica">Paga R$ 1 no Pix de verdade, para provar que a cobrança libera a conta e cai nas Mensalidades. Conta como um mês do plano Instagram nesta conta.</p>
        <div><button class="bt pequeno fraco" type="button" data-plano="instagram" data-forma="pix" data-umreal="1">Pagar R$ 1 no Pix</button></div></div>` : ''}</section>`;
    ligaAssinar(alvo);
    const fc = $('f-cupom');
    if (fc) fc.onsubmit = async (e) => {
      e.preventDefault();
      const cod = $('cupom').value.trim(); if (!cod) return;
      const r = await api('/cupom', { codigo: cod });
      if (r.erro) { $('cupom-msg').textContent = r.erro; $('cupom-msg').hidden = false; return; }
      EU = r; avisoVolta = { tipo: 'info', texto: `Cupom aplicado: o seu teste grátis vai até ${hora(r.teste.ate)}.` }; mostra();
    };
    if ($('portal')) $('portal').onclick = async (e) => { e.currentTarget.disabled = true; const r = await api('/portal', {}); if (r.url) location.href = r.url; else alvo.insertAdjacentHTML('afterbegin', aviso('erro', r.erro || 'Não deu certo.')); };
    const bp = $('pausar');
    if (bp) bp.onclick = async () => { bp.disabled = true; const r = await api('/pausar', { pausado: !EU.pausado }); if (!r.erro) EU = r; mostra(); };
    usoDoMes();
  }
  async function usoDoMes(mes) {
    const el = $('uso'); if (!el) return;
    const r = await api('/uso' + (mes ? '?mes=' + mes : ''));
    if (!$('uso')) return;
    if (r.erro || !r.franquia) { el.innerHTML = `<h2>${ic('relogio')} Uso do mês</h2>${aviso('erro', r.erro || 'Não consegui ler o uso agora.')}`; return; }
    const pct = r.franquia.pct || 0;
    const anterior = (() => { const d = new Date(r.mes + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); })();
    const canais = r.mensagens && r.mensagens.por_canal ? Object.entries(r.mensagens.por_canal) : [];
    /* 25/11: três carteiras → três cartões, cada um com o saldo, o aviso e os pacotes DELE */
    const cs = r.saldo && r.saldo.carteiras && !(r.saldo.carteiras.dora && r.saldo.carteiras.dora.junta) ? r.saldo.carteiras : null;
    /* 25/11: a conta da casa (o estúdio, servidor app.ts liberaCasa): tudo liberado, sem limite; só mostra quanto usou */
    if (cs && r.saldo.casa) {
      const linhaCasa = (t, titulo, icone, unid) => `<div class="carteira" data-carteira="${t}"><h3>${ic(icone)} ${titulo}</h3>
        <p class="num saldo-grande"><b>Sem limite</b></p><p class="dica num">${inteiro((cs[t] && cs[t].usadas) || 0)} ${unid} este mês</p></div>`;
      el.innerHTML = `<h2>${ic('relogio')} Uso de ${esc(nomeMes(r.mes))}</h2>
        <p class="dica">Conta da casa: tudo liberado, nada trava e nenhum aviso de saldo. O uso fica contado aqui para a gente medir o custo.</p>
        <div class="carteiras">${linhaCasa('atendimento', `Atendimento · ${esc(NOME())}`, 'balao', 'respostas')}${linhaCasa('dora', `Assistente · ${esc(ASSIST())}`, 'agenda', 'respostas')}${linhaCasa('marketing', 'Marketing', 'camera', 'créditos usados')}</div>
        <div class="numeros"><div><b>${inteiro(r.respostas)}</b><span>respostas escritas pela IA</span></div>
          <div><b>${r.ultima ? dia(r.ultima) : '—'}</b><span>última resposta</span></div></div>`;
      return;
    }
    if (cs && ['atendimento', 'dora', 'marketing'].some((t) => cs[t] && cs[t].limita)) {
      if (EU.saldo) EU.saldo = r.saldo;
      const pk = r.pacotes || EU.pacotes || [], podeComprar = !!(EU.plano && EU.em_dia);
      const CART = {
        atendimento: { titulo: `Atendimento · ${esc(NOME())}`, icone: 'balao', unid: ['resposta', 'respostas'],
          conta: `Cada resposta do ${esc(NOME())} aos seus clientes, no Instagram e no WhatsApp.`,
          acabou: `Acabou. O ${esc(NOME())} manda só uma resposta curta (quem escrever aparece em Clientes). A ${esc(ASSIST())} e o marketing seguem normais.` },
        dora: { titulo: `Assistente · ${esc(ASSIST())}`, icone: 'agenda', unid: ['resposta', 'respostas'],
          conta: `Cada resposta da ${esc(ASSIST())} para você. Os avisos automáticos dela (resumo da manhã, lembretes) não contam.`,
          acabou: `Acabou. A ${esc(ASSIST())} pausou até você carregar ou o mês virar. O atendimento aos clientes segue normal.` },
        marketing: { titulo: 'Marketing', icone: 'camera', unid: ['crédito', 'créditos'],
          conta: 'Um post ou story com arte gasta 3 créditos, um carrossel de 4 artes 8, o plano do mês e o relatório 2, e só a legenda 1.',
          acabou: 'Acabou. O agente de marketing pausou até você carregar ou o mês virar. O atendimento segue normal.' },
      };
      const cartao = (t) => {
        const c = cs[t], k = CART[t];
        if (!c || !c.limita) return t === 'marketing' ? `<div class="carteira leve"><h3>${ic(k.icone)} ${k.titulo}</h3>
          <p class="dica">O agente de marketing cria posts, carrosséis e relatórios. Ele vem no plano <b>Completo + Marketing</b>.</p></div>` : '';
        const meus = pk.filter((x) => (x.tipo || 'atendimento') === t);
        const estado = c.esgotado ? k.acabou
          : c.doPlano <= 0 ? `Os do plano acabaram; agora estão sendo usados os extras que você comprou.`
          : c.pct >= 80 ? `Tá acabando: já usou ${inteiro(c.pct)}% do plano.${c.extra ? '' : ' Carregue para não parar.'}`
          : k.conta + ' Todo mês o plano começa de novo.';
        return `<div class="carteira ${c.esgotado ? 'acabou' : c.pct >= 80 ? 'alto' : ''}" data-carteira="${t}">
          <h3>${ic(k.icone)} ${k.titulo}</h3>
          <p class="num saldo-grande ${c.esgotado ? 'acabou' : ''}"><b>${inteiro(c.restante)}</b> ${c.restante === 1 ? k.unid[0] : k.unid[1]} sobrando</p>
          <div class="medidor ${c.pct >= 80 ? 'alto' : ''}" role="progressbar" aria-label="${k.titulo}: plano usado" aria-valuenow="${Math.min(100, c.pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, c.pct)}%"></i></div>
          <p class="dica num">${inteiro(Math.min(c.usadas, c.franquia))} de ${inteiro(c.franquia)} do plano usadas${c.extra ? ` · ${inteiro(c.extra)} extras` : ''}</p>
          <p class="${c.esgotado ? 'aviso erro' : c.pct >= 80 ? 'aviso atencao' : 'dica'}">${estado}</p>
          ${podeComprar && meus.length ? `<details class="carregar" ${c.esgotado || c.pct >= 80 ? 'open' : ''}><summary class="bt pequeno ${c.esgotado ? '' : 'fraco'}">${ic('mais')} Carregar créditos</summary>
            <div class="pacotes">${meus.map((x) => `<div class="pacote"><b>${esc(x.nome)}</b><span class="dica">${esc(x.preco)} · não vencem</span>
              <div class="botoes"><button class="bt pequeno" type="button" data-pacote="${esc(x.id)}" data-forma="cartao">Cartão</button><button class="bt pequeno fraco" type="button" data-pacote="${esc(x.id)}" data-forma="pix">Pix</button></div></div>`).join('')}</div></details>` : ''}
        </div>`;
      };
      el.innerHTML = `<h2>${ic('relogio')} Créditos de ${esc(nomeMes(r.mes))}</h2>
        <p class="dica">Cada parte tem o seu saldo. Se uma acabar, só ela para: as outras seguem.</p>
        <div class="carteiras">${['atendimento', 'dora', 'marketing'].map(cartao).join('')}</div>
        ${podeComprar ? '<p class="dica">Os extras só são usados depois que os do plano acabam, e não vencem. Pagamento avulso: não vira assinatura.</p>' : '<p class="dica">Os pacotes de créditos extras aparecem aqui quando você tiver um plano.</p>'}
        <div class="numeros">
          <div><b>${inteiro(r.respostas)}</b><span>respostas escritas pela IA</span></div>
          ${canais.length ? canais.map(([c, n]) => `<div><b>${inteiro(n)}</b><span>no ${esc(c === 'whatsapp' ? 'WhatsApp' : c === 'instagram' ? 'Instagram' : c)}</span></div>`).join('') : '<div><b>0</b><span>por canal</span></div>'}
          <div><b>${r.ultima ? dia(r.ultima) : '—'}</b><span>última resposta</span></div>
        </div>
        <div><button class="bt fraco pequeno" id="mes-anterior" type="button">Ver ${esc(nomeMes(anterior))}</button></div>`;
      $('mes-anterior').onclick = () => usoDoMes(anterior);
      el.querySelectorAll('[data-pacote]').forEach((b) => b.onclick = async () => {
        el.querySelectorAll('[data-pacote]').forEach((x) => (x.disabled = true));
        const c = await api('/comprar-respostas', { pacote: b.dataset.pacote, forma: b.dataset.forma });
        if (c.url) { location.href = c.url; return; }
        el.querySelectorAll('[data-pacote]').forEach((x) => (x.disabled = false));
        b.closest('.carteira').insertAdjacentHTML('beforeend', aviso('erro', c.erro || 'Não deu certo. Tente de novo.'));
      });
      return;
    }
    /* 17/11: o mês de agora com saldo (franquia + extras comprados) → o quadro novo, com os pacotes */
    const sd = r.saldo && r.saldo.limita ? r.saldo : null;
    if (sd) {
      if (EU.saldo) EU.saldo = sd;
      const pk = r.pacotes || EU.pacotes || [], podeComprar = !!(EU.plano && EU.em_dia);
      const estadoTxt = sd.esgotado ? `Acabou. O ${esc(NOME())} manda só uma resposta curta (quem escrever aparece em Clientes) e a ${esc(ASSIST())} pausou. Compre mais para voltar agora, ou espere o mês virar.`
        : sd.doPlano <= 0 ? `As do plano acabaram; agora estão sendo usadas as extras que você comprou.`
        : sd.pct >= 80 ? `Já usou ${inteiro(sd.pct)}% do plano. Quando acabar, entram as extras${sd.extra ? '' : ' (se você comprar)'}; sem nenhuma, o atendimento passa a mandar só uma resposta curta.`
        : `Conta cada resposta do atendimento e da ${esc(ASSIST())}. Os testes do painel e os avisos automáticos da ${esc(ASSIST())} não contam. Todo mês o plano começa de novo.`;
      el.innerHTML = `<h2>${ic('relogio')} Respostas de ${esc(nomeMes(r.mes))}</h2>
        <p class="num saldo-grande ${sd.esgotado ? 'acabou' : ''}"><b>${inteiro(sd.restante)}</b> ${sd.restante === 1 ? 'resposta sobrando' : 'respostas sobrando'}</p>
        <div class="medidor ${pct >= 80 ? 'alto' : ''}" role="progressbar" aria-label="Respostas do plano usadas" aria-valuenow="${Math.min(100, sd.pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, sd.pct)}%"></i></div>
        <p class="dica num">${inteiro(Math.min(sd.usadas, sd.franquia))} de ${inteiro(sd.franquia)} do plano usadas${sd.extra ? ` · ${inteiro(sd.extra)} extras compradas` : ''}</p>
        <p class="${sd.esgotado ? 'aviso erro' : 'dica'}">${estadoTxt}</p>
        <div class="pacotes" id="pacotes">${podeComprar ? pk.map((x) => `<div class="pacote"><b>${esc(x.nome)}</b><span class="dica">${esc(x.preco)} · não vencem</span>
            <div class="botoes"><button class="bt pequeno ${sd.esgotado ? '' : 'fraco'}" type="button" data-pacote="${esc(x.id)}" data-forma="cartao">Cartão</button><button class="bt pequeno fraco" type="button" data-pacote="${esc(x.id)}" data-forma="pix">Pix</button></div></div>`).join('')
          : '<p class="dica">Os pacotes de respostas extras aparecem aqui quando você tiver um plano.</p>'}</div>
        ${podeComprar ? '<p class="dica">As extras só são usadas depois que as do plano acabam, e não vencem. Pagamento avulso: não vira assinatura.</p>' : ''}
        <div class="numeros">
          <div><b>${inteiro(r.respostas)}</b><span>respostas escritas pela IA</span></div>
          ${canais.length ? canais.map(([c, n]) => `<div><b>${inteiro(n)}</b><span>no ${esc(c === 'whatsapp' ? 'WhatsApp' : c === 'instagram' ? 'Instagram' : c)}</span></div>`).join('') : '<div><b>0</b><span>por canal</span></div>'}
          <div><b>${r.ultima ? dia(r.ultima) : '—'}</b><span>última resposta</span></div>
        </div>
        <div><button class="bt fraco pequeno" id="mes-anterior" type="button">Ver ${esc(nomeMes(anterior))}</button></div>`;
      $('mes-anterior').onclick = () => usoDoMes(anterior);
      el.querySelectorAll('[data-pacote]').forEach((b) => b.onclick = async () => {
        el.querySelectorAll('[data-pacote]').forEach((x) => (x.disabled = true));
        const c = await api('/comprar-respostas', { pacote: b.dataset.pacote, forma: b.dataset.forma });
        if (c.url) { location.href = c.url; return; }
        el.querySelectorAll('[data-pacote]').forEach((x) => (x.disabled = false));
        $('pacotes').insertAdjacentHTML('beforebegin', aviso('erro', c.erro || 'Não deu certo. Tente de novo.'));
      });
      return;
    }
    el.innerHTML = `<h2>${ic('relogio')} Uso de ${esc(nomeMes(r.mes))}</h2>
      <p class="num"><b style="font:700 34px var(--serif)">${inteiro(r.franquia.usadas)}</b> de ${inteiro(r.franquia.incluidas)} mensagens incluídas no seu plano</p>
      <div class="medidor ${pct >= 80 ? 'alto' : ''}" role="progressbar" aria-label="Mensagens usadas" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, pct)}%"></i></div>
      <p class="dica">${pct >= 100 ? 'Passou do limite do plano. O agente continua respondendo.' : pct >= 80 ? 'Já usou mais de 80%. O agente continua respondendo normalmente.' : 'Conta cada mensagem que o agente envia (texto e foto). Os testes do painel não entram.'}</p>
      <div class="numeros">
        <div><b>${inteiro(r.respostas)}</b><span>respostas escritas pelo agente</span></div>
        ${canais.length ? canais.map(([c, n]) => `<div><b>${inteiro(n)}</b><span>no ${esc(c === 'whatsapp' ? 'WhatsApp' : c === 'instagram' ? 'Instagram' : c)}</span></div>`).join('') : '<div><b>0</b><span>por canal</span></div>'}
        <div><b>${r.ultima ? dia(r.ultima) : '—'}</b><span>última resposta</span></div>
      </div>
      <div><button class="bt fraco pequeno" id="mes-anterior" type="button">Ver ${esc(nomeMes(anterior))}</button></div>`;
    $('mes-anterior').onclick = () => usoDoMes(anterior);
  }

  /* ---------- o mini app: Agenda ---------- */
  const diaLongo = (iso) => { const t = new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };
  /* ---------- os horários de atendimento e a resposta aos pedidos (16/11) ---------- */
  let AG_RESULTADO = null;
  const DIAS_H = [['seg', 'Segunda'], ['ter', 'Terça'], ['qua', 'Quarta'], ['qui', 'Quinta'], ['sex', 'Sexta'], ['sab', 'Sábado'], ['dom', 'Domingo']];
  const DURS_H = [[15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 h'], [90, '1h30'], [120, '2 h']];
  const durTxt = (m) => (DURS_H.find((x) => x[0] === m) || [0, m + ' min'])[1];
  const ATALHOS_H = [
    ['Seg a sex, 9h às 18h', ['seg', 'ter', 'qua', 'qui', 'sex'], [['09:00', '18:00']]],
    ['Seg a sex, com almoço', ['seg', 'ter', 'qua', 'qui', 'sex'], [['09:00', '12:00'], ['14:00', '18:00']]],
    ['Seg a sáb, 9h às 18h', ['seg', 'ter', 'qua', 'qui', 'sex', 'sab'], [['09:00', '18:00']]],
  ];
  const canalTxt = (c) => ({ whatsapp: 'no WhatsApp', instagram: 'no Instagram', teste: 'no Testar' }[c] || '');
  function resultadoPedido(x, acao, com) {
    const c = x.cliente || {}, quem = com || 'a pessoa';
    const fez = acao === 'recusar' ? 'O pedido saiu da lista.' : 'Marcado na agenda.';
    if (c.enviado) return { tipo: 'info', html: `<b>${fez}</b> O ${esc(NOME())} avisou ${esc(quem)} ${esc(canalTxt(c.canal))}: “${esc(c.texto)}”${c.canal === 'teste' ? ' <a href="#testar">Ver no Testar</a>' : ''}` };
    const porque = c.motivo === 'janela' ? `O WhatsApp e o Instagram só deixam o ${esc(NOME())} escrever até 24 horas depois da última mensagem da pessoa, e já passou.` : c.motivo === 'conversa_acabou' ? 'A conversa de teste já foi apagada.' : `O ${esc(NOME())} não tem como escrever para ${esc(quem)} por aqui.`;
    return { tipo: 'atencao', html: `<b>${fez}</b> ${porque} Avise você, com o texto pronto: “${esc(c.texto || '')}”${c.link ? ` <a href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">Mandar do meu celular</a>` : ''}` };
  }
  function cartaoHorarios(h, resumo) {
    const tem = !!resumo;
    return `<div class="cartao horarios" id="ag-horarios"><div class="hz-topo"><div><h2>${ic('relogio')} Seus horários de atendimento</h2>
        <p class="dica" id="hz-resumo">${tem ? `${esc(resumo)} · cada atendimento ${esc(durTxt(h.duracao))}. O ${esc(NOME())} só oferece horário livre dentro disso, e você confirma antes.` : `Quando você atende? Preencha uma vez: o ${esc(NOME())} passa a oferecer ao cliente só horário livre dentro disso, e você confirma antes de valer.`}</p></div>
        ${tem ? `<button class="bt pequeno fraco" type="button" id="hz-abre" aria-expanded="false" aria-controls="hz-editor">Mudar</button>` : ''}</div>
      <div class="hz-editor" id="hz-editor"${tem ? ' hidden' : ''}>
        <div class="hz-atalhos"><span class="dica">Começar com:</span>${ATALHOS_H.map((a, k) => `<button type="button" class="chip-f" data-atalho-h="${k}">${esc(a[0])}</button>`).join('')}</div>
        <ul class="hz-dias" id="hz-dias"></ul>
        <button type="button" class="lnk hz-copia" id="hz-copia">Repetir o horário do primeiro dia em todos os dias ligados</button>
        <div class="hz-dur" role="radiogroup" aria-label="Quanto dura cada atendimento"><span>Cada atendimento dura</span>${DURS_H.map(([m, t]) => `<button type="button" class="chip-f" role="radio" data-dur="${m}">${t}</button>`).join('')}</div>
        <div class="botoes"><button class="bt" type="button" id="hz-salva">Salvar horários</button>${tem ? '<button class="bt fraco" type="button" id="hz-cancela">Cancelar</button>' : ''}</div>
        <p class="aviso erro" id="hz-erro" hidden></p></div></div>`;
  }
  function ligaHorarios(h0, aoSalvar) {
    const H = { dias: JSON.parse(JSON.stringify((h0 && h0.dias) || {})), duracao: (h0 && h0.duracao) || 60 };
    const box = $('hz-dias'); if (!box) return;
    const desenha = () => {
      box.innerHTML = DIAS_H.map(([d, nome]) => { const f = H.dias[d] || [], on = f.length > 0;
        return `<li class="hz-dia ${on ? 'on' : ''}" data-dia="${d}"><button type="button" class="hz-chave" role="switch" aria-checked="${on}" aria-label="Atende na ${nome.toLowerCase()}"><span class="gs-chave"><i></i></span><b>${nome}</b></button>
          ${on ? `<div class="hz-faixas">${f.map((p, k) => `<span class="hz-faixa"><input type="time" step="900" value="${esc(p.de)}" data-k="${k}" data-ponta="de" aria-label="${nome}: começa"><span class="dica">às</span><input type="time" step="900" value="${esc(p.ate)}" data-k="${k}" data-ponta="ate" aria-label="${nome}: termina">${f.length > 1 ? `<button type="button" class="bt-ic hz-tira" data-tira="${k}" aria-label="Tirar este intervalo">${svg('x')}</button>` : ''}</span>`).join('')}
            ${f.length < 3 ? `<button type="button" class="lnk hz-mais" data-mais="1">+ outro horário no dia</button>` : ''}</div>` : '<span class="dica hz-fechado">Não atende</span>'}</li>`; }).join('');
      document.querySelectorAll('[data-dur]').forEach((b) => { const on = +b.dataset.dur === H.duracao; b.classList.toggle('ativo', on); b.setAttribute('aria-checked', String(on)); });
    };
    box.onclick = (e) => {
      const li = e.target.closest('.hz-dia'); if (!li) return; const d = li.dataset.dia;
      if (e.target.closest('.hz-chave')) {
        if ((H.dias[d] || []).length) delete H.dias[d];
        else { const modelo = DIAS_H.map((x) => H.dias[x[0]]).find((f) => f && f.length); H.dias[d] = modelo ? JSON.parse(JSON.stringify(modelo)) : [{ de: '09:00', ate: '18:00' }]; }
        desenha(); const ch = box.querySelector(`[data-dia="${d}"] .hz-chave`); if (ch) ch.focus();
      } else if (e.target.closest('[data-mais]')) {
        const f = H.dias[d], u = f[f.length - 1]; const h = Math.min(+u.ate.slice(0, 2) + 1, 22);
        f.push({ de: String(h).padStart(2, '0') + ':00', ate: String(Math.min(h + 3, 23)).padStart(2, '0') + ':00' }); desenha();
      } else if (e.target.closest('[data-tira]')) { H.dias[d].splice(+e.target.closest('[data-tira]').dataset.tira, 1); desenha(); }
    };
    box.oninput = (e) => { const i = e.target; if (!i.dataset.ponta) return; const d = i.closest('.hz-dia').dataset.dia; H.dias[d][+i.dataset.k][i.dataset.ponta] = i.value; };
    document.querySelectorAll('[data-atalho-h]').forEach((b) => b.onclick = () => {
      const [, dias, faixas] = ATALHOS_H[+b.dataset.atalhoH]; H.dias = {};
      dias.forEach((d) => (H.dias[d] = faixas.map(([de, ate]) => ({ de, ate })))); desenha();
    });
    document.querySelectorAll('[data-dur]').forEach((b) => b.onclick = () => { H.duracao = +b.dataset.dur; desenha(); });
    $('hz-copia').onclick = () => { const p = DIAS_H.map((x) => H.dias[x[0]]).find((f) => f && f.length); if (!p) return;
      Object.keys(H.dias).forEach((d) => (H.dias[d] = JSON.parse(JSON.stringify(p)))); desenha(); };
    const abre = $('hz-abre'), ed = $('hz-editor');
    if (abre) abre.onclick = () => { ed.hidden = !ed.hidden; abre.setAttribute('aria-expanded', String(!ed.hidden)); abre.hidden = !ed.hidden; };
    const cancela = $('hz-cancela'); if (cancela) cancela.onclick = () => { ed.hidden = true; abre.hidden = false; abre.setAttribute('aria-expanded', 'false'); };
    $('hz-salva').onclick = async () => {
      const ruim = Object.entries(H.dias).find(([, f]) => f.some((p) => !p.de || !p.ate || p.de >= p.ate));
      if (ruim) { $('hz-erro').textContent = `${(DIAS_H.find((x) => x[0] === ruim[0]) || [])[1]}: o horário de terminar precisa ser depois do de começar.`; $('hz-erro').hidden = false; return; }
      $('hz-salva').disabled = true;
      const x = await api('/horarios', { dias: H.dias, duracao: H.duracao });
      $('hz-salva').disabled = false;
      if (x.erro) { $('hz-erro').textContent = x.erro; $('hz-erro').hidden = false; return; }
      aoSalvar(x);
    };
    desenha();
  }

  async function telaAgenda(alvo, topo) {
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div>${seloQuem('agenda')}<h1>Agenda</h1></div></div><p class="dica">Carregando…</p></section>`;
    const r = await api('/agenda');
    if (abaAtual() !== 'agenda') return;
    const resultado = AG_RESULTADO; AG_RESULTADO = null;   /* aparece uma vez, logo depois da resposta */
    const hoje = hojeIso();
    const vem = (r.agenda || []).filter((e) => e.dia >= hoje), foi = (r.agenda || []).filter((e) => e.dia < hoje);
    const porDia = {}; vem.forEach((e) => (porDia[e.dia] = porDia[e.dia] || []).push(e));
    const fichaDo = (e) => { const n = String(e.nota || ''); const c = n.match(/cliente:([a-z0-9]+)/); if (c) return c[1]; const p = n.match(/pedido:([a-z0-9]+)/); return p ? 'rid:' + p[1] : ''; };
    const notaLimpa = (n) => String(n || '').replace(/(cliente|pedido):[a-z0-9]+/g, '').trim();
    const item = (e) => `<li class="ev"><span class="ev-hora num ${e.hora ? '' : 'dia-todo'}">${esc(e.hora || 'dia todo')}</span><div class="ev-txt"><b>${esc(e.titulo)}</b>${e.com ? `<span>com ${fichaDo(e) ? `<button type="button" class="lnk-ficha" data-abre-ficha="${esc(fichaDo(e))}">${esc(e.com)}</button>` : esc(e.com)}</span>` : ''}${notaLimpa(e.nota) ? `<span class="dica">${esc(notaLimpa(e.nota))}</span>` : ''}${e.tipo === 'conta' ? `<span class="selo conta">conta${e.valor ? ' · ' + esc(e.valor) : ''}</span>` : ''}${e.tipo === 'folga' ? '<span class="selo-fora folga">folga</span>' : ''}</div>
      ${e.origem === 'robo' ? `<span class="selo ok">do ${esc(NOME())}</span>` : '<span></span>'}<button type="button" class="bt-ic" data-apaga="${esc(e.id)}" aria-label="Apagar ${esc(e.titulo)}">${svg('x')}</button></li>`;
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba"><div>${seloQuem('agenda')}<h1>Agenda</h1><p class="lede">${({ ambos: `Os seus compromissos, que a ${esc(ASSIST())} marca para você, e os horários que o ${esc(NOME())} combinou com os clientes.`, dora: `Os seus compromissos, que a ${esc(ASSIST())} marca para você.` })[(quemFaz().agenda || {}).quem] || `Os seus compromissos e os horários que o ${esc(NOME())} combinou com os clientes.`}</p></div>
        <button class="bt fraco" id="ag-google" type="button">${svg('agenda')} Ver no Google Agenda</button></div>
      ${r.erro ? aviso('erro', r.erro) : ''}
      <div id="ag-link"></div>
      ${resultado ? `<div role="status" id="ag-resultado">${aviso(resultado.tipo, resultado.html, true)}</div>` : ''}
      ${(r.pedidos || []).length ? `<div class="cartao pedido-h"><h2>${ic('relogio')} Pedidos de horário para confirmar</h2><p class="dica">Quando você responde, o ${esc(NOME())} avisa a pessoa na conversa dela.</p><ul class="linha-tempo">${r.pedidos.map((p) => `<li class="ev ped"><span class="ev-hora num duas">${esc(dia(p.dia + 'T12:00:00').slice(0, 5))}${p.hora ? `<small>${esc(p.hora)}</small>` : ''}</span>
        <div class="ev-txt"><b>${esc(p.titulo)}</b><span>${esc([p.com, canalTxt(p.canal)].filter(Boolean).join(' · '))}</span>${p.fora ? '<span class="selo-fora">fora do seu horário</span>' : ''}</div>
        <div class="ped-bts"><button class="bt pequeno" type="button" data-responde="confirmar" data-id="${esc(p.id)}">Confirmar</button><button class="bt pequeno fraco" type="button" data-responde="recusar" data-id="${esc(p.id)}">Não posso nesse</button></div></li>`).join('')}</ul></div>` : ''}
      ${cartaoHorarios(r.horarios, r.horarios_resumo)}
      <form class="cartao marcar" id="ag-form"><h2>${ic('mais')} Marcar</h2><div class="linha-form">
        <label>Dia<input type="date" id="ag-dia" value="${hoje}" required></label><label>Hora<input type="time" id="ag-hora"></label>
        <label class="largo">O quê<input id="ag-tit" placeholder="Visita da Marina ao ateliê" required></label><label class="largo">Com quem<input id="ag-com" placeholder="Marina (opcional)" list="ag-clientes" autocomplete="off"><datalist id="ag-clientes"></datalist></label>
        <button class="bt" type="submit">Marcar</button></div>
        <label class="ag-folga"><input type="checkbox" id="ag-folga"> Folga: não atendo neste dia (o ${esc(NOME())} não oferece horário)</label><p class="aviso erro" id="ag-erro" hidden></p></form>
      ${Object.keys(porDia).length ? Object.entries(porDia).map(([d, l]) => `<div class="cartao"><h2 class="dia-tit">${esc(diaLongo(d))}${d === hoje ? ' <span class="selo ok">hoje</span>' : ''}</h2><ul class="linha-tempo">${l.map(item).join('')}</ul></div>`).join('')
        : `<div class="cartao"><p class="vazio">Nada marcado daqui para a frente. Marque o primeiro compromisso aqui em cima, ou confirme um pedido que o ${esc(NOME())} anotou.</p></div>`}
      ${foi.length ? `<details class="cartao dobra"><summary>Já passou (${foi.length})</summary><ul class="linha-tempo">${foi.slice(-30).reverse().map(item).join('')}</ul></details>` : ''}
    </section>`;
    const salva = async (corpo) => { const x = await api('/agenda', corpo); if (x.erro) { $('ag-erro').textContent = x.erro; $('ag-erro').hidden = false; return false; } telaAgenda(alvo, ''); return true; };
    /* o "Com quem" conhece os clientes do CRM: escolher um liga o compromisso à ficha dele */
    let FICHAS_AG = [];
    api('/clientes').then((x) => { FICHAS_AG = x.fichas || []; const dl = $('ag-clientes'); if (dl) dl.innerHTML = FICHAS_AG.filter((f) => f.nome).slice(0, 400).map((f) => `<option value="${esc(f.nome)}"></option>`).join(''); });
    $('ag-folga').onchange = () => { const on = $('ag-folga').checked; $('ag-hora').disabled = on; if (on) $('ag-hora').value = ''; $('ag-tit').required = !on; $('ag-tit').placeholder = on ? 'Folga' : 'Visita da Marina ao ateliê'; };
    $('ag-form').onsubmit = (e) => {
      e.preventDefault();
      AG_RESULTADO = null;
      if ($('ag-folga').checked) return salva({ acao: 'criar', item: { dia: $('ag-dia').value, hora: '', titulo: $('ag-tit').value.trim() || 'Folga', tipo: 'folga' } });
      const com = $('ag-com').value.trim(), f = com && FICHAS_AG.find((x) => String(x.nome || '').trim().toLowerCase() === com.toLowerCase());
      salva({ acao: 'criar', item: { dia: $('ag-dia').value, hora: $('ag-hora').value, titulo: $('ag-tit').value, com, ...(f ? { nota: 'cliente:' + f.id } : {}) } });
    };
    ligaHorarios(r.horarios, (x) => { AG_RESULTADO = { tipo: 'info', html: `<b>Horários salvos.</b> O ${esc(NOME())} já oferece só horário livre dentro deles: ${esc(x.resumo || '')}.` }; telaAgenda(alvo, topo); });
    alvo.querySelectorAll('[data-abre-ficha]').forEach((b) => b.onclick = () => abreFicha(b.dataset.abreFicha));
    /* responder um pedido: vira compromisso (ou sai) e o Sol avisa a pessoa. "Não posso" pede certeza: manda mensagem a ela */
    alvo.querySelectorAll('[data-responde]').forEach((b) => b.onclick = async () => {
      const acao = b.dataset.responde, p = r.pedidos.find((x) => x.id === b.dataset.id);
      if (acao === 'recusar' && b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.classList.add('certeza'); b.textContent = 'Avisar que não dá?'; return; }
      b.closest('.ped-bts').querySelectorAll('button').forEach((x) => (x.disabled = true));
      const x = await api('/pedido-horario', { id: p.id, acao });
      if (x.erro) { AG_RESULTADO = { tipo: 'erro', html: esc(x.erro) }; return telaAgenda(alvo, topo); }
      AG_RESULTADO = resultadoPedido(x, acao, p.com);
      telaAgenda(alvo, topo);
    });
    alvo.querySelectorAll('[data-apaga]').forEach((b) => b.onclick = () => {
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'apagar?'; b.classList.add('certeza'); return; }
      salva({ acao: 'apagar', item: { id: b.dataset.apaga } });
    });
    $('ag-google').onclick = async () => {
      const x = await api('/agenda-link', {});
      if (!x.url) return;
      $('ag-link').innerHTML = `<div class="cartao"><h2>A sua agenda no Google Agenda</h2>
        <p>No Google Agenda do computador: <b>Outras agendas → + → Do URL</b>, cole o link e confirme. Ela aparece lá e se atualiza sozinha (o Google leva algumas horas).</p>
        <div class="copia"><input readonly value="${esc(x.url)}" id="ag-url" aria-label="Link da agenda"><button class="bt pequeno" type="button" id="ag-copia">Copiar</button></div>
        <p class="dica">O link é só seu: quem tiver ele vê os seus compromissos. Por enquanto vai só daqui para o Google.</p></div>`;
      $('ag-copia').onclick = async () => { try { await navigator.clipboard.writeText(x.url); $('ag-copia').textContent = 'Copiado'; } catch (_) { $('ag-url').select(); } };
    };
  }

  /* ---------- o mini app: Notas ---------- */
  async function telaNotas(alvo, topo) {
    const r = await api('/notas');
    if (abaAtual() !== 'notas') return;
    const l = r.notas || [];
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba"><div>${seloQuem('notas')}<h1>Notas</h1>
        <p class="lede">${!quemFaz().notas ? 'O que você não pode esquecer.'
          : (EU.assistente || {}).otto_wa ? `O que você não pode esquecer. Mande para a ${esc(ASSIST())} no WhatsApp dela, como “${esc(ASSIST())}, anota: ligar para o fornecedor”, ou escreva aqui.`
          : `O que você não pode esquecer. Escreva aqui. Quando o WhatsApp da ${esc(ASSIST())} chegar, é só mandar para ela: “${esc(ASSIST())}, anota: ligar para o fornecedor”.`}</p></div></div>
      ${r.erro ? aviso('erro', r.erro) : ''}
      <form class="cartao compor" id="nt-form"><label class="campo">Nova nota<textarea id="nt-txt" rows="3" placeholder="Anote o que não pode esquecer: ligar para o fornecedor, ideia de promoção…"></textarea></label>
        <div class="linha"><span class="dica">⌘ + Enter também anota</span><button class="bt" type="submit">${svg('mais')} Anotar</button></div><p class="aviso erro" id="nt-erro" hidden></p></form>
      ${l.length ? `<ul class="notas">${l.map((n) => `<li class="nota ${n.feita ? 'feita' : ''}"><label><input type="checkbox" data-feita="${esc(n.id)}" ${n.feita ? 'checked' : ''}><span class="txt">${esc(n.texto)}</span></label>
        <div class="rodape"><span class="dica num">${esc(dia(n.criado))}</span><button type="button" class="bt-ic" data-apaga="${esc(n.id)}" aria-label="Apagar a nota">${svg('lixo')}</button></div></li>`).join('')}</ul>`
        : '<div class="cartao"><p class="vazio">Nenhuma nota ainda. Escreva a primeira aqui em cima.</p></div>'}</section>`;
    const salva = async (corpo) => { const x = await api('/notas', corpo); if (x.erro) { $('nt-erro').textContent = x.erro; $('nt-erro').hidden = false; return; } telaNotas(alvo, ''); };
    $('nt-form').onsubmit = (e) => { e.preventDefault(); const t = $('nt-txt').value.trim(); if (t) salva({ acao: 'criar', item: { texto: t } }); };
    $('nt-txt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('nt-form').requestSubmit(); });
    alvo.querySelectorAll('[data-feita]').forEach((c) => c.onchange = () => salva({ acao: 'mudar', item: { id: c.dataset.feita, feita: c.checked } }));
    alvo.querySelectorAll('[data-apaga]').forEach((b) => b.onclick = () => {
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'apagar?'; b.classList.add('certeza'); return; }
      salva({ acao: 'apagar', item: { id: b.dataset.apaga } });
    });
  }

  /* ---------- Marketing (25/11/2026, pedido dele: "competir e ganhar do mLabs… criativos melhores… qualidade de Canva e
     Predis"). A regra do benchmark de 01/10: UM PEDIDO → A PEÇA PRONTA → UM BOTÃO. Servidor: robo/marketing.ts, que
     cobra dos créditos de marketing antes e devolve se falhar. Nada é postado sozinho: ele baixa e copia. ---------- */
  const MKT_FORMATOS = [
    { id: 'post', nome: 'Post', dica: 'uma arte para o feed' },
    { id: 'carrossel', nome: 'Carrossel', dica: '4 artes que contam uma história' },
    { id: 'story', nome: 'Story', dica: 'uma arte em pé' },
    { id: 'legenda', nome: 'Só a legenda', dica: '3 opções de texto, sem arte' },
  ];
  let MKT_FORMATO = 'post', MKT_PEDIDO = '';
  const creditos = (n) => `${n} ${n === 1 ? 'crédito' : 'créditos'}`;
  async function telaMarketing(alvo, topo) {
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div><p class="rotulo">Crescer</p><h1>Marketing</h1></div></div><p class="dica">Carregando…</p></section>`;
    const r = await api('/marketing');
    if (abaAtual() !== 'marketing') return;
    if (r.erro) { alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div><p class="rotulo">Crescer</p><h1>Marketing</h1></div></div>${aviso('erro', r.erro)}</section>`; return; }
    const C = r.custos || {}, sd = r.saldo || {};
    const saldoTxt = r.casa ? 'Sem limite (conta da casa)' : `${inteiro(sd.restante || 0)} ${sd.restante === 1 ? 'crédito' : 'créditos'} de marketing`;
    const cabeca = `<div class="cabeca-aba"><div><p class="rotulo">Crescer</p><h1>Marketing</h1>
      <p class="lede">Diga o que você quer divulgar. O agente escreve, desenha a arte com o seu negócio e entrega pronto para postar.</p></div></div>`;
    if (!r.liberado) {
      alvo.innerHTML = `<section class="aba">${topo}${cabeca}<div class="cartao"><h2>${ic('camera')} O agente de marketing</h2>
        <p>Posts, carrosséis e stories com arte e legenda prontos, o plano do mês e o relatório do que deu certo, tudo a partir do que o ${esc(NOME())} já sabe do seu negócio.</p>
        <p class="dica">Ele vem no plano <b>Completo + Marketing</b>.</p><div><a class="bt" href="#plano">Ver os planos</a></div></div></section>`;
      return;
    }
    const formatos = MKT_FORMATOS.map((f) => `<button type="button" class="per mkt-fmt" data-fmt="${f.id}" aria-pressed="${f.id === MKT_FORMATO}"><b>${esc(f.nome)}</b><span class="dica">${esc(f.dica)} · ${creditos(C[f.id] || 0)}</span></button>`).join('');
    alvo.innerHTML = `<section class="aba">${topo}${cabeca}
      ${EU.estudio ? `<section class="cartao estudio" id="est" aria-label="Estúdio de criação">
        <div class="mkt-topo"><h2>${ic('camera')} Estúdio de criação</h2><span class="selo ${r.casa || (sd.restante || 0) > 0 ? 'ok' : 'atencao'}">${esc(saldoTxt)}</span></div>
        <p class="dica">Peça como pediria a um designer: “flyer da promoção de Natal com a foto da vitrine”, “carrossel explicando como funciona”, “agora em story”. Anexe fotos do produto, do lugar ou do logo. A arte nasce do zero, com o que o ${esc(NOME())} sabe do seu negócio. Cada criação usa ${creditos(3)}.</p>
        <div class="est-msgs" id="est-msgs" role="log" aria-live="polite"></div>
        <div class="est-guardadas" id="est-guardadas" hidden></div>
        <div class="est-anexos" id="est-anexos"></div>
        <form class="est-escrever" id="est-f">
          <label class="est-clipe" title="Anexar fotos" aria-label="Anexar fotos">${ic('foto')}<input type="file" id="est-arq" accept="image/*" multiple hidden></label>
          <textarea id="est-txt" rows="2" maxlength="2000" placeholder="O que você quer criar?" aria-label="O que você quer criar"></textarea>
          <button class="bt" id="est-env" type="submit">Criar</button>
        </form>
        <p id="est-erro" class="aviso erro" hidden></p>
        <div class="est-acoes"><button class="lnk" type="button" id="est-fotos">Usar uma foto guardada</button><button class="lnk" type="button" id="est-nova">Começar outra criação</button></div>
      </section>` : ''}
      <details class="mkt-rapido" ${EU.estudio ? '' : 'open'}><summary>Criação rápida (um toque, sem conversa)</summary>
      <form class="cartao compor mkt-criar" id="mk-form">
        <div class="mkt-topo"><h2>${ic('mais')} Criar</h2></div>
        <label class="campo">O que você quer postar?<textarea id="mk-pedido" rows="3" maxlength="600" placeholder="Ex.: o bolo de pote de morango que voltou, só esta semana. Ou deixe em branco e o agente escolhe o assunto.">${esc(MKT_PEDIDO)}</textarea></label>
        <div class="pers mkt-fmts" role="group" aria-label="Formato">${formatos}</div>
        <p id="mk-erro" class="aviso erro" hidden></p>
        <div class="botoes"><button class="bt" id="mk-criar" type="submit">${ic('mais')} Criar ${esc((MKT_FORMATOS.find((f) => f.id === MKT_FORMATO) || {}).nome || '').toLowerCase()}</button></div>
        <p class="dica">Nada é postado sozinho: você vê a peça, baixa a arte e copia a legenda. Se der erro, os créditos voltam.</p>
      </form></details>
      <div class="mkt-extras">
        <div class="cartao leve"><h2>${ic('agenda')} Plano do mês</h2><p class="dica">12 publicações, 3 por semana, com o gancho de cada uma. ${creditos(C.calendario || 0)}.</p>
          <div><button class="bt pequeno fraco" type="button" data-mk-extra="calendario">Montar o plano</button></div></div>
        <div class="cartao leve"><h2>${ic('relogio')} Relatório do mês</h2><p class="dica">O que deu certo, o que precisa de atenção e 3 ações, com os números do atendimento e dos clientes. ${creditos(C.relatorio || 0)}.</p>
          <div><button class="bt pequeno fraco" type="button" data-mk-extra="relatorio">Fazer o relatório</button></div></div>
      </div>
      <h2 class="mkt-titulo">Suas peças</h2>
      <div class="mkt-pecas">${(r.pecas || []).length ? r.pecas.map(pecaHtml).join('') : '<div class="cartao"><p class="vazio">Nenhuma peça ainda. Escreva o que quer divulgar aqui em cima.</p></div>'}</div>
    </section>`;
    const erro = (t, comprar) => { const e = $('mk-erro'); e.innerHTML = t ? esc(t) + (comprar ? ' <a href="#plano">Carregar créditos</a>' : '') : ''; e.hidden = !t; };
    alvo.querySelectorAll('[data-fmt]').forEach((b) => b.onclick = () => {
      MKT_FORMATO = b.dataset.fmt; MKT_PEDIDO = $('mk-pedido').value;
      alvo.querySelectorAll('[data-fmt]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $('mk-criar').innerHTML = `${ic('mais')} Criar ${esc((MKT_FORMATOS.find((f) => f.id === MKT_FORMATO) || {}).nome || '').toLowerCase()}`;
    });
    const cria = async (tipo, botao) => {
      erro('');
      const pedido = $('mk-pedido').value.trim(); MKT_PEDIDO = pedido;
      const antes = botao.innerHTML; botao.disabled = true;
      botao.innerHTML = tipo === 'legenda' || tipo === 'calendario' || tipo === 'relatorio' ? 'Escrevendo…' : tipo === 'carrossel' ? 'Escrevendo e desenhando as 4 artes… (até 2 min)' : 'Escrevendo e desenhando… (até 1 min)';
      alvo.querySelectorAll('button').forEach((b) => b.disabled = true);
      const x = await api('/marketing/criar', { tipo, pedido });
      if (abaAtual() !== 'marketing') return;
      if (x.erro) { alvo.querySelectorAll('button').forEach((b) => b.disabled = false); botao.innerHTML = antes; erro(x.erro, x.codigo === 'sem_saldo'); return; }
      if (tipo !== 'calendario' && tipo !== 'relatorio') MKT_PEDIDO = '';
      telaMarketing(alvo, '');
    };
    $('mk-form').onsubmit = (e) => { e.preventDefault(); cria(MKT_FORMATO, $('mk-criar')); };
    alvo.querySelectorAll('[data-mk-extra]').forEach((b) => b.onclick = () => cria(b.dataset.mkExtra, b));
    ligaPecas(alvo);
    if ($('est')) ligaEstudio(alvo, r);
  }

  /* ---------- 30/11: O ESTÚDIO DE CRIAÇÃO (servidor robo/estudio.ts). A IA escreve a peça como uma página; o navegador
     a fotografa num quadro isolado (sem acesso ao painel), a IA olha a foto e corrige, e a imagem fica nas peças. ---------- */
  const HTML2IMG = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
  /* as fotos entram na peça já embutidas (o quadro isolado não busca nada sozinho, só as letras do Google Fonts) */
  const viraDado = (u) => fetch(u).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('foto ' + r.status)))).then((b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }));
  async function embuteFotos(html) {
    const urls = [...new Set([...html.matchAll(/(?:src=["']|url\(["']?)(https?:\/\/[^"')\s]+)/g)].map((m) => m[1]).filter((u) => !/fonts\.(googleapis|gstatic)\.com/.test(u)))];
    const dados = await Promise.all(urls.map((u) => viraDado(u).catch(() => null)));
    urls.forEach((u, i) => { if (dados[i]) html = html.split(u).join(dados[i]); });
    return html;
  }
  async function fotografa(html, w, h) {
    html = await embuteFotos(html);
    return new Promise((ok, falha) => {
      const id = 'f' + Math.random().toString(36).slice(2);
      const q = document.createElement('iframe');
      q.setAttribute('sandbox', 'allow-scripts');
      q.setAttribute('aria-hidden', 'true');
      q.style.cssText = `position:fixed;left:-${w + 200}px;top:0;width:${w}px;height:${h}px;border:0;opacity:0;pointer-events:none`;
      const tira = `<script src="${HTML2IMG}"><\/script><script>(async()=>{try{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));await new Promise(r=>setTimeout(r,400));const d=await htmlToImage.toJpeg(document.documentElement,{width:${w},height:${h},quality:.93,pixelRatio:1,cacheBust:true});parent.postMessage({fotoId:'${id}',d},'*')}catch(e){parent.postMessage({fotoId:'${id}',erro:String(e&&e.message||e)},'*')}})()<\/script>`;
      const doc = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, tira + '</body>') : html + tira;
      let t;
      const fim = (ev) => { if (!ev.data || ev.data.fotoId !== id) return; window.removeEventListener('message', fim); clearTimeout(t); q.remove(); ev.data.d ? ok(ev.data.d) : falha(new Error(ev.data.erro || 'não fotografou')); };
      window.addEventListener('message', fim);
      t = setTimeout(() => { window.removeEventListener('message', fim); q.remove(); falha(new Error('demorou demais')); }, 60000);
      q.srcdoc = doc; document.body.appendChild(q);
    });
  }
  /* a foto do celular entra menor (até 1600 px, JPEG): sobe rápido e a IA enxerga do mesmo jeito */
  const reduz = (arq) => new Promise((ok, falha) => {
    const img = new Image(), url = URL.createObjectURL(arq);
    img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .88)); };
    img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('foto')); };
    img.src = url;
  });
  let EST_ANEXOS = [];   /* [{ url, previa }] já guardadas no servidor */
  function ligaEstudio(alvo, r) {
    const msgs = $('est-msgs'), txt = $('est-txt'), env = $('est-env'), anex = $('est-anexos');
    const erro = (t, comprar) => { const e = $('est-erro'); e.innerHTML = t ? esc(t) + (comprar ? ' <a href="#plano">Carregar créditos</a>' : '') : ''; e.hidden = !t; };
    const pecasPorId = Object.fromEntries((r.pecas || []).filter((p) => p.tipo === 'estudio').map((p) => [p.id, p]));
    const rolar = () => { msgs.scrollTop = msgs.scrollHeight; };
    const balaoEu = (t) => `<div class="est-m eu">${(t.fotos || []).length ? `<div class="est-mini">${t.fotos.map((u) => `<img src="${esc(u)}" alt="foto anexada">`).join('')}</div>` : ''}${t.pedido ? `<p>${esc(t.pedido)}</p>` : ''}</div>`;
    const resultado = (o) => `<div class="est-m ela"><p>${esc(o.fala || '')}</p>
      ${(o.imagens || []).length ? `<div class="est-artes ${o.formato === 'story' ? 'em-pe' : ''}">${o.imagens.map((u, i) => `<img src="${esc(u)}" alt="Peça ${i + 1}">`).join('')}</div>
      ${o.imagens.length > 1 ? `<p class="dica">${o.imagens.length} lâminas · role para o lado</p>` : ''}
      ${o.legenda ? `<p class="mkt-legenda">${esc(o.legenda)}${(o.hashtags || []).length ? `<span class="mkt-tags">${esc(o.hashtags.join(' '))}</span>` : ''}</p>` : ''}
      <div class="botoes">${o.legenda ? `<button class="bt pequeno" type="button" data-mk-copia="${esc([o.legenda, (o.hashtags || []).join(' ')].filter(Boolean).join('\n\n'))}">Copiar a legenda</button>` : ''}
        ${o.imagens.map((u, i) => `<a class="bt pequeno fraco" href="${esc(u)}" download="criacao-${i + 1}.jpg" target="_blank" rel="noopener">${ic('baixar')} ${o.imagens.length > 1 ? 'Lâmina ' + (i + 1) : 'Baixar'}</a>`).join('')}</div>` : ''}</div>`;
    const ligaCopia = (raiz) => raiz.querySelectorAll('[data-mk-copia]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.mkCopia); const t = b.textContent; b.textContent = 'Copiado'; setTimeout(() => (b.textContent = t), 1600); } catch (_) {} });
    const mostraAnexos = () => {
      anex.innerHTML = EST_ANEXOS.map((f, i) => `<span class="est-anexo"><img src="${esc(f.previa || f.url)}" alt="foto anexada"><button type="button" class="bt-ic" data-tira="${i}" aria-label="Tirar esta foto">${svg('x')}</button></span>`).join('');
      anex.querySelectorAll('[data-tira]').forEach((b) => b.onclick = () => { EST_ANEXOS.splice(+b.dataset.tira, 1); mostraAnexos(); });
    };
    /* o que já foi conversado */
    api('/marketing/estudio').then((x) => {
      if (!$('est-msgs')) return;
      const conv = x.conversa || [];
      msgs.innerHTML = conv.length ? conv.map((t) => balaoEu(t) + resultado({ ...t, ...(pecasPorId[t.id] || {}) })).join('')
        : '<div class="est-m ela"><p>Oi! Me diga o que você quer criar e, se tiver, anexe fotos. Eu crio a peça do zero, no jeito da sua marca.</p></div>';
      ligaCopia(msgs); rolar();
      const g = $('est-guardadas'); const fotos = x.fotos || [];
      $('est-fotos').hidden = !fotos.length;
      $('est-fotos').onclick = () => { g.hidden = !g.hidden; };
      g.innerHTML = fotos.map((f) => `<button type="button" class="est-guardada" data-url="${esc(f.url)}" aria-label="Usar ${esc(f.nome || 'esta foto')}"><img src="${esc(f.url)}" alt=""></button>`).join('');
      g.querySelectorAll('[data-url]').forEach((b) => b.onclick = () => { if (!EST_ANEXOS.some((f) => f.url === b.dataset.url)) EST_ANEXOS.push({ url: b.dataset.url }); mostraAnexos(); g.hidden = true; });
    });
    mostraAnexos();
    $('est-arq').onchange = async (e) => {
      erro('');
      for (const arq of [...e.target.files].slice(0, 6)) {
        try { const d = await reduz(arq); const up = await api('/marketing/estudio/foto', { imagem: d, nome: arq.name });
          if (up.erro) { erro(up.erro); continue; } EST_ANEXOS.push({ url: up.foto.url, previa: d }); mostraAnexos(); } catch (_) { erro('Não consegui ler essa foto.'); }
      }
      e.target.value = '';
    };
    $('est-nova').onclick = async () => { await api('/marketing/estudio/nova', {}); EST_ANEXOS = []; telaMarketing(alvo, ''); };
    txt.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('est-f').requestSubmit(); });
    $('est-f').onsubmit = async (e) => {
      e.preventDefault(); erro('');
      const pedido = txt.value.trim(), fotos = EST_ANEXOS.map((f) => f.url);
      if (!pedido && !fotos.length) { txt.focus(); return; }
      if (msgs.querySelector('.est-m.ela:only-child')) msgs.innerHTML = '';
      msgs.insertAdjacentHTML('beforeend', balaoEu({ pedido, fotos }) + '<div class="est-m ela est-andando"><p class="est-passo">Pensando a ideia e desenhando… <span class="dica">(de 1 a 3 minutos)</span></p></div>');
      rolar(); env.disabled = true; txt.value = ''; EST_ANEXOS = []; mostraAnexos();
      const passo = (t) => { const p = msgs.querySelector('.est-andando .est-passo'); if (p) p.innerHTML = t; };
      const acaba = (html) => { const b = msgs.querySelector('.est-andando'); if (b) b.outerHTML = html; ligaCopia(msgs); rolar(); env.disabled = false; };
      const x = await api('/marketing/estudio/criar', { texto: pedido, fotos });
      if (x.erro) { acaba(''); erro(x.erro, x.codigo === 'sem_saldo'); return; }
      const { w, h } = x.tamanho || { w: 1080, h: 1350 };
      try {
        passo('Desenhando…');
        let imgs = await Promise.all(x.pecas.map((html) => fotografa(html, w, h)));
        /* 03/12: o diretor de arte olha a foto e corrige; se corrigiu, olha de novo (o servidor para em 2 voltas) */
        for (let volta = 1; volta <= 2; volta++) {
          passo(volta === 1 ? 'Conferindo a arte…' : 'Conferindo de novo…');
          const rev = await api('/marketing/estudio/revisar', { id: x.id, imagens: imgs });
          for (const c of (rev.correcoes || [])) { imgs[c.indice] = await fotografa(c.html, w, h); }
          if (rev.fim !== false || !(rev.correcoes || []).length) break;
        }
        passo('Guardando…');
        const gu = await api('/marketing/estudio/guardar', { id: x.id, imagens: imgs });
        acaba(resultado({ ...x, imagens: gu.peca ? gu.peca.imagens : imgs }));
      } catch (err) {
        acaba(''); erro('A peça foi criada, mas o navegador não conseguiu transformar em imagem. Tente de novo; se repetir, me avise.');
      }
    };
  }
  const fmtNome = { estudio: 'Estúdio de criação', post: 'Post', carrossel: 'Carrossel', story: 'Story', legenda: 'Legendas', calendario: 'Plano do mês', relatorio: 'Relatório do mês' };
  function pecaHtml(p) {
    const quando = new Date(p.criado).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const cab = `<div class="mkt-cab"><b>${esc(fmtNome[p.tipo] || p.tipo)}</b><span class="dica">${esc(quando)}${p.pedido ? ' · ' + esc(p.pedido) : ''}</span>
      <button class="bt-ic" type="button" data-mk-apaga="${esc(p.id)}" aria-label="Apagar esta peça">${ic('lixo')}</button></div>`;
    const tags = (p.hashtags || []).join(' ');
    if (p.imagens) {
      const legenda = [p.legenda, tags].filter(Boolean).join('\n\n');
      return `<article class="cartao mkt-peca" data-peca="${esc(p.id)}">${cab}
        <div class="mkt-artes ${p.tipo === 'story' ? 'em-pe' : ''}" tabindex="0" aria-label="${p.imagens.length > 1 ? `Carrossel com ${p.imagens.length} artes: role para o lado` : 'A arte'}">${p.imagens.map((u, i) => `<img src="${esc(u)}" alt="${esc((p.slides || [])[i] ? p.slides[i].chamada : 'arte')}" loading="lazy">`).join('')}</div>
        ${p.imagens.length > 1 ? `<p class="dica mkt-conta">${p.imagens.length} artes · role para o lado</p>` : ''}
        <p class="mkt-legenda">${esc(p.legenda || '')}${tags ? `<span class="mkt-tags">${esc(tags)}</span>` : ''}</p>
        ${p.hora ? `<p class="dica">${ic('relogio')} ${esc(p.hora)}</p>` : ''}
        <div class="botoes"><button class="bt pequeno" type="button" data-mk-copia="${esc(legenda)}">Copiar a legenda</button>
          ${p.imagens.map((u, i) => `<a class="bt pequeno fraco" href="${esc(u)}" download target="_blank" rel="noopener">${ic('baixar')} ${p.imagens.length > 1 ? 'Arte ' + (i + 1) : 'Baixar a arte'}</a>`).join('')}</div>
      </article>`;
    }
    if (p.tipo === 'legenda') return `<article class="cartao mkt-peca">${cab}${(p.opcoes || []).map((o, i) => `<div class="mkt-opcao"><p class="mkt-legenda">${esc(o)}</p>
      <button class="bt pequeno fraco" type="button" data-mk-copia="${esc([o, tags].filter(Boolean).join('\n\n'))}">Copiar a opção ${i + 1}</button></div>`).join('')}
      ${tags ? `<p class="mkt-tags">${esc(tags)}</p>` : ''}${p.hora ? `<p class="dica">${ic('relogio')} ${esc(p.hora)}</p>` : ''}</article>`;
    if (p.tipo === 'calendario') {
      const sem = [...new Set((p.dias || []).map((d) => d.semana))].sort((a, b) => a - b);
      return `<article class="cartao mkt-peca">${cab}<p>${esc(p.resumo || '')}</p>
        ${sem.map((n) => `<div class="mkt-semana"><h3>Semana ${n}</h3>${(p.dias || []).filter((d) => d.semana === n).map((d) => `<div class="mkt-dia">
          <span class="dica">${esc(d.dia)} · ${esc(d.formato)}</span><p><b>${esc(d.gancho)}</b><br>${esc(d.ideia)}</p>
          ${['post', 'carrossel', 'story'].includes(d.formato) ? `<button class="bt pequeno fraco" type="button" data-mk-usar="${esc(d.formato)}" data-mk-texto="${esc(d.ideia + ' Gancho: ' + d.gancho)}">Criar esta</button>` : ''}</div>`).join('')}</div>`).join('')}</article>`;
    }
    const lista = (t, l) => (l && l.length ? `<h3>${t}</h3><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    return `<article class="cartao mkt-peca">${cab}<p class="mkt-frase">${esc(p.frase || '')}</p>${lista('O que foi bem', p.bom)}${lista('Atenção', p.atencao)}${lista('Para o próximo mês', p.fazer)}</article>`;
  }
  function ligaPecas(alvo) {
    alvo.querySelectorAll('[data-mk-copia]').forEach((b) => b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.mkCopia); const t = b.textContent; b.textContent = 'Copiado'; setTimeout(() => (b.textContent = t), 1600); } catch (_) { b.textContent = 'Não consegui copiar'; }
    });
    alvo.querySelectorAll('[data-mk-usar]').forEach((b) => b.onclick = () => {
      MKT_FORMATO = b.dataset.mkUsar; MKT_PEDIDO = b.dataset.mkTexto;
      telaMarketing(alvo, '');
    });
    alvo.querySelectorAll('[data-mk-apaga]').forEach((b) => b.onclick = async () => {
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.innerHTML = 'apagar?'; b.classList.add('certeza'); return; }
      await api('/marketing/apagar', { id: b.dataset.mkApaga });
      telaMarketing(alvo, '');
    });
  }

  /* ---------- Pedidos ---------- */
  /* ---------- Clientes: o CRM (15/11/2026, pedido dele: "o app é um CRM e uma agenda: faz as duas conversarem, deixa
     tudo fluido"). Cada pessoa que fala com o atendimento vira uma ficha sozinha (_comum/fichas.js); o dono completa,
     move no funil e marca o PRÓXIMO PASSO, que vira compromisso na agenda (e a Dora avisa). Lista ou funil, busca,
     planilha. A ficha abre de onde a pessoa estiver: Clientes, Pedidos, Agenda ou o Início. ---------- */
  const SIT = { novo: 'Novo', conversando: 'Conversando', fechado: 'Fechado', perdido: 'Perdido' };
  let FICHA_ABRIR = '';          /* 'id' ou 'rid:<recado>': a ficha que abre quando a aba Clientes carrega */
  let CRM_VISTA = (() => { try { return localStorage.getItem('robo-crm-vista') || 'lista'; } catch (_) { return 'lista'; } })();
  const abreFicha = (chave) => { FICHA_ABRIR = chave; if (abaAtual() === 'clientes') mostra(); else location.hash = '#clientes'; };
  /* o cliente de teste (16/11) mostra o nome que a pessoa disse no Testar; sem nome, quando foi o teste */
  const quandoTeste = (f) => new Date(f.criado || f.primeiro || Date.now()).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const nomeDe = (f) => f.nome || (f.whatsapp ? foneBonito(f.whatsapp) : '') || f.instagram || f.email || (f.teste ? 'Teste de ' + quandoTeste(f) : 'Sem nome');
  const iniciais = (f) => (f.nome ? f.nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('') : f.teste ? 'T' : '?').toUpperCase();
  const quandoCurto = (iso) => { if (!iso) return ''; const d = new Date(iso), h = new Date(); const dias = Math.round((h - d) / 86400000);
    return dias <= 0 ? 'hoje' : dias === 1 ? 'ontem' : dias < 7 ? `há ${dias} dias` : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const precisa = (f) => (f.situacao === 'novo' ? 'novo' : f.situacao === 'conversando' && !f.proximo && Date.now() - Date.parse(f.ultimo || f.criado) > 3 * 86400000 ? 'parado' : '');
  const proxTxt = (p) => (p ? `${p.texto}${p.dia ? ' · ' + new Date(p.dia + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + (p.hora ? ' ' + p.hora : '') : ''}` : '');
  const waLink = (f, texto) => `https://wa.me/${esc(f.whatsapp || f.telefone)}${texto ? '?text=' + encodeURIComponent(texto) : ''}`;

  /* 27/11/2026 — A FICHA COMPLETA (pedido dele: "colocar endereço, CEP, endereço completo, CPF, RG, data de nascimento
     e um bloco de notas para falar sobre quem é o cliente"). Tudo opcional. O servidor confere (CPF pelos dígitos, data
     que existe, CEP com 8 números) e devolve limpo; aqui é só o jeito de mostrar e de digitar. */
  const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  const cpfBonito = (d) => (/^\d{11}$/.test(String(d || '')) ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : '');
  const cepBonito = (d) => (/^\d{8}$/.test(String(d || '')) ? `${d.slice(0, 5)}-${d.slice(5)}` : '');
  const nascBonito = (iso) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return '';
    const [a, m, d] = iso.split('-').map(Number), h = new Date();
    const anos = h.getFullYear() - a - (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d) ? 1 : 0);
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}${anos >= 0 && anos < 130 ? ` · ${anos} ${anos === 1 ? 'ano' : 'anos'}` : ''}`;
  };
  const enderecoLinha = (f) => [[f.endereco, f.complemento].filter(Boolean).join(', '), f.bairro, [f.cidade, f.uf].filter(Boolean).join(' / '), cepBonito(f.cep) ? 'CEP ' + cepBonito(f.cep) : ''].filter(Boolean).join(' · ');
  const mascCpf = (v) => String(v).replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  const mascCep = (v) => String(v).replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2');
  /* os campos de documentos e endereço (o mesmo desenho no cadastro e na ficha aberta) */
  const camposPessoais = (f) => `<div class="linha-form">
      <label>CPF<input name="cpf" inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" value="${esc(cpfBonito(f.cpf))}"></label>
      <label>RG<input name="rg" autocomplete="off" placeholder="00.000.000-0" value="${esc(f.rg || '')}"></label>
      <label class="largo">Data de nascimento<input name="nascimento" type="date" max="${hojeIso()}" value="${esc(f.nascimento || '')}"></label></div>
    <h3 class="form-sec">${ic('casa')} Endereço</h3>
    <div class="linha-form">
      <label>CEP<input name="cep" inputmode="numeric" autocomplete="off" placeholder="00000-000" value="${esc(cepBonito(f.cep))}"></label>
      <label>Bairro<input name="bairro" autocomplete="off" value="${esc(f.bairro || '')}"></label>
      <label class="largo">Endereço (rua e número)<input name="endereco" autocomplete="off" placeholder="Rua das Flores, 120" value="${esc(f.endereco || '')}"></label>
      <label class="largo">Complemento<input name="complemento" autocomplete="off" placeholder="apto 32, bloco B, fundos…" value="${esc(f.complemento || '')}"></label>
      <label>Cidade<input name="cidade" autocomplete="off" value="${esc(f.cidade || '')}"></label>
      <label>Estado<select name="uf"><option value="">—</option>${UFS.map((u) => `<option${f.uf === u ? ' selected' : ''}>${u}</option>`).join('')}</select></label></div>`;
  const ligaMascaras = (raiz) => {
    const c = raiz.querySelector('[name=cpf]'), z = raiz.querySelector('[name=cep]');
    if (c) c.oninput = () => { c.value = mascCpf(c.value); };
    if (z) z.oninput = () => { z.value = mascCep(z.value); };
  };

  /* 27/11/2026 — BOLETOS E LEMBRETES (pedidos dele: "notificações de boletos" e "põe a aba LEMBRETES / notificações no app
     também; a Dora alimenta e avisa"). O boleto a receber mora na ficha do cliente (ele emite no banco dele e cadastra
     aqui); a conta que ele paga mora na agenda (tipo conta). O app só acompanha e avisa O DONO; a cobrança sai do
     WhatsApp dele, com a mensagem pronta. Servidor: /lembretes, /boleto, /agenda (guia-cofre _comum/fichas.js). */
  const reaisC = (c) => 'R$ ' + (Math.round(Number(c) || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dataBr = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || '')) ? iso.split('-').reverse().join('/') : '');
  const diasAte = (iso) => Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(hojeIso() + 'T12:00:00Z')) / 86400000);
  const sitBoleto = (b) => (b.pago ? 'pago' : b.vence < hojeIso() ? 'atrasado' : b.vence === hojeIso() ? 'hoje' : 'aberto');
  const rotuloBoleto = (b) => { const s = sitBoleto(b), d = diasAte(b.vence);
    return s === 'pago' ? 'pago em ' + dataBr(b.pago) : s === 'hoje' ? 'vence hoje' : s === 'atrasado' ? (d === -1 ? 'venceu ontem' : `atrasado há ${-d} dias`) : d === 1 ? 'vence amanhã' : `vence em ${d} dias`; };
  const seloBoleto = (b) => `<span class="selo-bol ${sitBoleto(b)}">${esc(rotuloBoleto(b))}</span>`;
  const linkBoleto = (b) => (/^https?:\/\//i.test(b.link || '') ? `<a class="lnk" href="${esc(b.link)}" target="_blank" rel="noopener">Abrir o boleto</a>` : b.link ? `<span class="dica linha-dig" title="Linha digitável">${esc(b.link)}</span>` : '');
  const textoCobranca = (nome, b) => {
    const s = sitBoleto(b), prim = nome ? ', ' + nome.split(' ')[0] : '';
    return `Oi${prim}! Passando para lembrar do boleto de ${reaisC(b.valor)} ${s === 'atrasado' ? 'que venceu em' : 'com vencimento em'} ${dataBr(b.vence)}${b.descricao ? ' (' + b.descricao + ')' : ''}.`
      + (b.link ? (/^https?:\/\//i.test(b.link) ? ' O link é este: ' : ' A linha digitável é esta: ') + b.link : '') + ' Qualquer dúvida, é só me chamar.';
  };
  const certezaBt = (b, rotulo) => { if (b.dataset.certeza === '1') return true; b.dataset.certeza = '1'; b.classList.add('certeza'); const antes = b.innerHTML; b.textContent = rotulo;
    clearTimeout(b._t); b._t = setTimeout(() => { b.dataset.certeza = ''; b.classList.remove('certeza'); b.innerHTML = antes; }, 4000); return false; };

  async function telaLembretes(alvo, topo) {
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div>${seloQuem('lembretes')}<h1>Lembretes</h1></div></div><p class="dica">Carregando…</p></section>`;
    const r = await api('/lembretes');
    if (abaAtual() !== 'lembretes') return;
    const A = r.avisos || [], R = r.receber || [], P = r.pagar || [], rr = (r.resumo || {}).receber || {}, rp = (r.resumo || {}).pagar || {};
    LEM_VISTO = Date.now(); poeSeloLembretes(r.n || 0);
    const D = quemFaz().lembretes ? ASSIST() : '';
    const icone = { receber: 'moeda', pagar: 'moeda', compromisso: 'agenda', folga: 'agenda', cliente: 'pessoas', pedido: 'agenda' };
    const urg = { atrasado: 'atrasado', hoje: 'hoje', amanha: 'amanhã' };
    const acaoAviso = (a) => a.tipo === 'receber' ? `<button type="button" class="bt pequeno" data-recebi="${esc(a.id)}" data-cliente="${esc(a.ficha)}">${svg('check')} Recebi</button><button type="button" class="bt pequeno fraco" data-abre-ficha="${esc(a.ficha)}">Abrir ficha</button>`
      : a.tipo === 'pagar' ? `<button type="button" class="bt pequeno" data-paguei="${esc(a.id)}">${svg('check')} Paguei</button>`
      : a.tipo === 'cliente' ? `<button type="button" class="bt pequeno fraco" data-abre-ficha="${esc(a.ficha)}">Abrir ficha</button>`
      : `<a class="bt pequeno fraco" href="#agenda">Ver na agenda</a>`;
    const aviso1 = (a) => `<li class="lem ${a.urgencia}">${ic(icone[a.tipo] || 'sino')}<div class="lem-txt"><b>${esc(a.titulo)}</b><span class="dica">${esc(a.detalhe || '')}</span></div>
      <span class="selo-bol ${a.urgencia === 'amanha' ? 'aberto' : a.urgencia}">${urg[a.urgencia] || ''}</span><div class="botoes">${acaoAviso(a)}</div></li>`;
    const receber1 = (b) => `<li class="bol ${b.situacao}"><div class="lem-txt"><b><button type="button" class="lnk-ficha" data-abre-ficha="${esc(b.cliente.id)}">${esc(b.cliente.nome || 'Cliente sem nome')}</button> · ${esc(reaisC(b.valor))}</b>
        <span class="dica">vence ${esc(dataBr(b.vence))}${b.descricao ? ' · ' + esc(b.descricao) : ''}</span>${linkBoleto(b)}</div>${seloBoleto(b)}
      <div class="botoes">${b.pago ? `<button type="button" class="bt pequeno fraco" data-reabre="${esc(b.id)}" data-cliente="${esc(b.cliente.id)}">Reabrir</button>`
        : `<button type="button" class="bt pequeno" data-recebi="${esc(b.id)}" data-cliente="${esc(b.cliente.id)}">${svg('check')} Recebi</button>${b.cliente.whatsapp ? `<a class="bt pequeno fraco" href="${waLink({ whatsapp: b.cliente.whatsapp }, textoCobranca(b.cliente.nome, b))}" target="_blank" rel="noopener">${svg('balao')} Cobrar</a>` : ''}`}</div></li>`;
    const pagar1 = (c) => `<li class="bol ${c.situacao}"><div class="lem-txt"><b>${esc(c.titulo)}${c.valor ? ' · ' + esc(reaisC(c.valor)) : c.valor_txt ? ' · ' + esc(c.valor_txt) : ''}</b><span class="dica">vence ${esc(dataBr(c.vence))}</span></div>${seloBoleto(c)}
      <div class="botoes">${c.pago ? `<button type="button" class="bt pequeno fraco" data-despaguei="${esc(c.id)}">Reabrir</button>` : `<button type="button" class="bt pequeno" data-paguei="${esc(c.id)}">${svg('check')} Paguei</button>`}
        <button type="button" class="bt-ic" data-apaga-conta="${esc(c.id)}" aria-label="Apagar ${esc(c.titulo)}">${svg('lixo')}</button></div></li>`;
    const abertos = (L) => L.filter((b) => b.situacao !== 'pago'), pagos = (L) => L.filter((b) => b.situacao === 'pago').slice(0, 20);
    alvo.innerHTML = `<section class="aba lembretes">${topo}
      <div class="cabeca-aba"><div>${seloQuem('lembretes')}<h1>Lembretes</h1>
        <p class="lede">O que pede a sua atenção, num lugar só: os boletos dos clientes, as suas contas, os compromissos de hoje e quem está esperando resposta.${D ? ` A ${esc(D)} alimenta esta lista: é só pedir para ela lembrar.` : ''}</p></div></div>
      ${r.erro ? aviso('erro', r.erro) : ''}
      <div class="crm-numeros"><div><b class="num">${inteiro(r.n || 0)}</b><span>${(r.n || 0) === 1 ? 'pede atenção agora' : 'pedem atenção agora'}</span></div>
        <div><b class="num">${esc(reaisC(rr.atrasado_centavos))}</b><span>a receber, atrasado${rr.atrasados ? ` (${rr.atrasados})` : ''}</span></div>
        <div><b class="num">${esc(reaisC(rr.aberto_centavos))}</b><span>a receber, no total</span></div>
        <div><b class="num">${esc(reaisC(rp.aberto_centavos))}</b><span>a pagar, no total</span></div></div>
      <div class="cartao"><h2 class="dia-tit">${ic('sino')} Agora</h2>
        ${A.length ? `<ul class="lem-lista">${A.map(aviso1).join('')}</ul>` : '<p class="vazio">Nada pendente agora. Quando um boleto vencer, uma conta chegar ou um cliente ficar esperando, aparece aqui.</p>'}</div>
      <div class="cartao"><h2 class="dia-tit">${ic('moeda')} Boletos a receber</h2>
        <p class="dica">O boleto você emite no seu banco, como já faz. Aqui ele fica na ficha do cliente, e o app avisa você perto do vencimento e quando atrasa.</p>
        ${abertos(R).length ? `<ul class="lem-lista">${abertos(R).map(receber1).join('')}</ul>` : '<p class="vazio">Nenhum boleto em aberto.</p>'}
        ${pagos(R).length ? `<details class="editar-ct"><summary>Pagos (${pagos(R).length})</summary><ul class="lem-lista">${pagos(R).map(receber1).join('')}</ul></details>` : ''}
        <div class="botoes"><a class="bt pequeno fraco" href="#clientes">${svg('mais')} Registrar boleto na ficha de um cliente</a></div></div>
      <div class="cartao"><h2 class="dia-tit">${ic('moeda')} Contas a pagar</h2>
        ${abertos(P).length ? `<ul class="lem-lista">${abertos(P).map(pagar1).join('')}</ul>` : '<p class="vazio">Nenhuma conta em aberto.</p>'}
        ${pagos(P).length ? `<details class="editar-ct"><summary>Pagas (${pagos(P).length})</summary><ul class="lem-lista">${pagos(P).map(pagar1).join('')}</ul></details>` : ''}
        <form id="lem-conta" class="linha-conta"><label>O quê<input name="titulo" placeholder="Fornecedor de borracha" required></label><label>Valor<input name="valor" inputmode="decimal" placeholder="R$ 320,00"></label>
          <label>Vencimento<input name="dia" type="date" required></label><button class="bt pequeno" type="submit">${svg('mais')} Pôr conta</button></form></div>
      ${D ? `<div class="cartao"><h2 class="dia-tit">${ic('balao')} Peça para a ${esc(D)}</h2>
        <p class="dica">“Boleto do Renato, R$ 800, vence dia 10.” · “O Renato pagou.” · “Conta de luz, R$ 180, vence sexta.” · “Me lembra de ligar para o fornecedor amanhã às 9h.” · “O que eu tenho pendente?”</p>
        <p class="dica">Tudo o que ela anota cai aqui. O resumo da manhã e o aviso antes do compromisso chegam pelo WhatsApp dela, quando ele estiver ligado em <a class="lnk" href="#conectar">Conectar</a>.</p>
        <div class="botoes"><a class="bt pequeno" href="#dora">${svg('balao')} Falar com a ${esc(D)}</a></div></div>` : ''}
      <p class="toast" id="lem-toast" role="status" hidden></p></section>`;
    const toast = (t) => { const m = $('lem-toast'); if (!m) return; m.textContent = t; m.hidden = false; clearTimeout(m._t); m._t = setTimeout(() => (m.hidden = true), 2600); };
    const refaz = async (x, ok) => { if (x && x.erro) return toast(x.erro); await telaLembretes(alvo, ''); if (ok) { const m = $('lem-toast'); if (m) { m.textContent = ok; m.hidden = false; setTimeout(() => (m.hidden = true), 2600); } } };
    alvo.querySelectorAll('[data-abre-ficha]').forEach((b) => b.onclick = () => abreFicha(b.dataset.abreFicha));
    alvo.querySelectorAll('[data-recebi]').forEach((b) => b.onclick = async () => { b.disabled = true; refaz(await api('/boleto', { cliente: b.dataset.cliente, acao: 'pagar', id: b.dataset.recebi }), 'Boleto marcado como recebido.'); });
    alvo.querySelectorAll('[data-reabre]').forEach((b) => b.onclick = async () => { b.disabled = true; refaz(await api('/boleto', { cliente: b.dataset.cliente, acao: 'reabrir', id: b.dataset.reabre }), 'Boleto reaberto.'); });
    alvo.querySelectorAll('[data-paguei]').forEach((b) => b.onclick = async () => { b.disabled = true; refaz(await api('/agenda', { acao: 'mudar', item: { id: b.dataset.paguei, pago: true } }), 'Conta marcada como paga.'); });
    alvo.querySelectorAll('[data-despaguei]').forEach((b) => b.onclick = async () => { b.disabled = true; refaz(await api('/agenda', { acao: 'mudar', item: { id: b.dataset.despaguei, pago: false } }), 'Conta reaberta.'); });
    alvo.querySelectorAll('[data-apaga-conta]').forEach((b) => b.onclick = async () => { if (!certezaBt(b, 'apagar?')) return; b.disabled = true; refaz(await api('/agenda', { acao: 'apagar', item: { id: b.dataset.apagaConta } }), 'Conta apagada.'); });
    $('lem-conta').onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
      refaz(await api('/agenda', { acao: 'criar', item: { dia: d.dia, titulo: d.titulo, valor: d.valor, tipo: 'conta' } }), 'Conta anotada.'); };
  }

  /* ---------- 27/11/2026 — A ABA CORREIOS (pedido dele, para a Palmilhas ESE: "pode pôr a aba Correios já"). A conta liga
     o contrato dela (usuário do Meu Correios, código de acesso e cartão de postagem), diz as embalagens e calcula o
     frete e o prazo pelo CEP. O código de acesso vai uma vez para o servidor e NUNCA volta para a tela.
     Servidor: robo/correios.ts. ---------- */
  async function telaCorreios(alvo, topo) {
    if (!(EU.correios || {}).disponivel) return telaInicio(alvo, topo);
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div><h1>Correios</h1></div></div><p class="dica">Carregando…</p></section>`;
    let E = await api('/correios');
    if (abaAtual() !== 'correios') return;
    let FRETE = null, trocando = false;
    const cepB = (d) => (/^\d{8}$/.test(String(d || '')) ? `${d.slice(0, 5)}-${d.slice(5)}` : String(d || ''));
    const linhaTeste = (rot, v) => `<li class="co-t ${v === 'ok' ? 'ok' : v === 'não testado' ? '' : 'falta'}">${ic(v === 'ok' ? 'check' : 'alerta')}<div><b>${rot}</b><span class="dica">${v === 'ok' ? 'funcionando' : esc(v)}</span></div></li>`;
    const formLigar = () => `<form id="co-liga" class="co-form">
        <label class="campo">Usuário do Meu Correios<input name="usuario" autocomplete="off" placeholder="o login da empresa" required></label>
        <label class="campo">Código de acesso<input name="codigo" type="password" autocomplete="off" placeholder="cole o código gerado no portal dos Correios" required></label>
        <label class="campo">Cartão de postagem<input name="cartao" inputmode="numeric" autocomplete="off" placeholder="10 números" required></label>
        <label class="campo">CEP de onde sai o envio<input name="cep" inputmode="numeric" autocomplete="off" placeholder="00000-000" value="${esc(cepB(E.cep))}" required></label>
        <div class="botoes"><button class="bt" type="submit">${svg('elo')} Ligar e testar</button>${trocando ? '<button class="bt fraco" type="button" id="co-cancela">Cancelar</button>' : ''}</div>
        <p class="dica">O código de acesso fica guardado só no servidor. Ele não aparece mais na tela, nem para o estúdio.</p><p class="aviso erro" id="co-erro" hidden></p></form>`;
    const pacoteLinha = (p) => `<div class="co-pac"><label>Até<input name="ate" inputmode="numeric" value="${esc(p.ate || '')}" placeholder="4"></label><label>Peso (g)<input name="peso" inputmode="numeric" value="${esc(p.peso || '')}" placeholder="500"></label>
        <label>Compr. (cm)<input name="c" inputmode="numeric" value="${esc(p.c || '')}" placeholder="25"></label><label>Larg. (cm)<input name="l" inputmode="numeric" value="${esc(p.l || '')}" placeholder="18"></label><label>Alt. (cm)<input name="a" inputmode="numeric" value="${esc(p.a || '')}" placeholder="6"></label>
        <button type="button" class="bt-ic" data-tira-pac aria-label="Tirar esta embalagem">${svg('x')}</button></div>`;
    const resultado = (f) => !f ? '' : f.erro ? aviso('erro', f.erro) : `<div class="co-res">
        <p class="dica">Para ${f.quantidade} ${f.quantidade === 1 ? 'unidade' : 'unidades'}, até o CEP ${esc(cepB(f.cep))}, na embalagem de ${inteiro(f.pacote.peso)} g (${f.pacote.c} × ${f.pacote.l} × ${f.pacote.a} cm).${f.padrao ? ' <b>Sem a tabela de embalagens, usei uma caixa padrão: preencha a sua para o valor sair certo.</b>' : ''}${f.acima ? ' <b>A quantidade passa da sua maior embalagem: confira o peso antes de fechar.</b>' : ''}</p>
        <ul class="lem-lista">${f.opcoes.map((o) => `<li class="bol"><div class="lem-txt"><b>${esc(o.nome)}${o.centavos ? ' · ' + esc(reaisC(o.centavos)) : ''}</b>
          <span class="dica">${o.dias != null ? `chega em ${o.dias} ${o.dias === 1 ? 'dia útil' : 'dias úteis'}${o.ate ? ' (até ' + esc(dataBr(o.ate)) + ')' : ''}` : esc(o.erro_prazo || '')}${o.erro_preco ? ' · ' + esc(o.erro_preco) : ''}</span></div>
          <span></span><div class="botoes">${o.centavos ? `<button type="button" class="bt pequeno fraco" data-copia="${esc(`${o.nome}: ${reaisC(o.centavos)}${o.dias != null ? `, chega em ${o.dias} ${o.dias === 1 ? 'dia útil' : 'dias úteis'}` : ''} (CEP ${cepB(f.cep)}).`)}">Copiar</button>` : ''}</div></li>`).join('')}</ul></div>`;
    const desenha = () => {
      const t = E.teste || {};
      alvo.innerHTML = `<section class="aba correios">${topo}
        <div class="cabeca-aba"><div><h1>Correios</h1>
          <p class="lede">Frete e prazo pelo CEP, com os preços do contrato da sua empresa nos Correios.</p></div></div>
        ${E.erro ? aviso('erro', E.erro) : ''}
        ${E.ligado && !trocando ? `<div class="cartao"><h2 class="dia-tit">${ic('elo')} Contrato ligado <span class="selo ok">ligado</span></h2>
            <p class="dica">Usuário ${esc(E.usuario)} · cartão de postagem com final ${esc(E.cartao_fim)} · envios saindo do CEP ${esc(cepB(E.cep))}.</p>
            <ul class="co-testes">${linhaTeste('A ligação com os Correios', t.token || 'não testado')}${linhaTeste('Preço do frete', t.preco || 'não testado')}${linhaTeste('Prazo de entrega', t.prazo || 'não testado')}</ul>
            ${t.token === 'ok' && (t.preco !== 'ok' || t.prazo !== 'ok') ? aviso('atencao', 'A ligação abriu, mas falta liberar no contrato. Peça ao seu gerente dos Correios para vincular ao contrato e ao cartão de postagem os serviços <b>38202 (API Preços)</b> e <b>38210 (API Prazos)</b>, e teste de novo.') : ''}
            <div class="botoes"><button class="bt pequeno" type="button" id="co-testa">Testar de novo</button><button class="bt pequeno fraco" type="button" id="co-troca">Trocar o código</button><button class="bt pequeno perigo" type="button" id="co-desliga">Desligar</button></div></div>`
          : `<div class="cartao"><h2 class="dia-tit">${ic('elo')} ${trocando ? 'Trocar a ligação' : 'Ligar o contrato'}</h2>
            <ol class="co-passos"><li>Peça ao seu gerente dos Correios para vincular ao contrato e ao cartão de postagem os serviços <b>38202 (API Preços)</b> e <b>38210 (API Prazos)</b>.</li>
              <li>Entre em <b>cws.correios.com.br</b> com o login da empresa no Meu Correios, abra <b>Gestão de acesso a API's</b> e gere o código de acesso. Se outro sistema seu já usa um código, use o mesmo: gerar outro derruba o antigo.</li>
              <li>Preencha aqui embaixo e toque em Ligar e testar.</li></ol>${formLigar()}</div>`}
        ${E.ligado ? `<div class="cartao"><h2 class="dia-tit">${ic('caixa')} Embalagens</h2>
            <p class="dica">Diga quanto pesa e quanto mede a caixa para cada quantidade. Exemplo: até 4 unidades, 500 g, 25 × 18 × 6 cm. O app escolhe a caixa pela quantidade do pedido.</p>
            <form id="co-pacs"><div id="co-pac-lista">${(E.pacotes.length ? E.pacotes : [{}]).map(pacoteLinha).join('')}</div>
              <div class="botoes"><button class="bt pequeno fraco" type="button" id="co-mais-pac">${svg('mais')} Outra embalagem</button><button class="bt pequeno" type="submit">Salvar embalagens</button></div></form></div>
          <div class="cartao"><h2 class="dia-tit">${ic('caminhao')} Calcular o frete</h2>
            <form id="co-frete" class="co-calc"><label>CEP do cliente<input name="cep" inputmode="numeric" placeholder="00000-000" required></label><label>Quantidade<input name="quantidade" inputmode="numeric" value="1" required></label>
              <button class="bt pequeno" type="submit">Calcular</button></form>
            <div id="co-res">${resultado(FRETE)}</div></div>` : ''}
        <p class="toast" id="co-toast" role="status" hidden></p></section>`;
      liga();
    };
    const toast = (t) => { const m = $('co-toast'); if (!m) return; m.textContent = t; m.hidden = false; clearTimeout(m._t); m._t = setTimeout(() => (m.hidden = true), 2800); };
    const liga = () => {
      const fl = $('co-liga');
      if (fl) {
        const cz = fl.querySelector('[name=cep]'); cz.oninput = () => { cz.value = mascCep(cz.value); };
        fl.onsubmit = async (e) => {
          e.preventDefault(); const b = fl.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'Ligando e testando…';
          const x = await api('/correios', Object.fromEntries(new FormData(fl)));
          fl.querySelector('[name=codigo]').value = '';
          if (x.erro) { b.disabled = false; b.innerHTML = `${svg('elo')} Ligar e testar`; $('co-erro').textContent = x.erro; $('co-erro').hidden = false; return; }
          E = x; trocando = false; EU.correios = { disponivel: true, ligado: !!x.ligado }; desenha();
        };
      }
      const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
      on('co-cancela', () => { trocando = false; desenha(); });
      on('co-troca', () => { trocando = true; desenha(); });
      on('co-testa', async (e) => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Testando…'; const x = await api('/correios/testar', {}); if (!x.erro) E = x; desenha(); if (x.erro) toast(x.erro); });
      on('co-desliga', async (e) => { if (!certezaBt(e.currentTarget, 'Desligar mesmo?')) return; const x = await api('/correios/desligar', {}); if (!x.erro) { E = x; FRETE = null; EU.correios = { disponivel: true, ligado: false }; } desenha(); });
      on('co-mais-pac', () => { $('co-pac-lista').insertAdjacentHTML('beforeend', pacoteLinha({})); tiraPac(); });
      const tiraPac = () => alvo.querySelectorAll('[data-tira-pac]').forEach((b) => b.onclick = () => { if (alvo.querySelectorAll('.co-pac').length > 1) b.closest('.co-pac').remove(); else b.closest('.co-pac').querySelectorAll('input').forEach((i) => (i.value = '')); });
      tiraPac();
      const fp = $('co-pacs');
      if (fp) fp.onsubmit = async (e) => {
        e.preventDefault();
        const pacotes = [...fp.querySelectorAll('.co-pac')].map((d) => Object.fromEntries([...d.querySelectorAll('input')].map((i) => [i.name, i.value])));
        const x = await api('/correios/pacotes', { pacotes });
        if (x.erro) return toast(x.erro);
        E = x; desenha(); toast(x.pacotes.length ? 'Embalagens salvas.' : 'Nenhuma embalagem completa: preencha todos os campos da linha.');
      };
      const ff = $('co-frete');
      if (ff) {
        const cz = ff.querySelector('[name=cep]'); cz.oninput = () => { cz.value = mascCep(cz.value); };
        ff.onsubmit = async (e) => {
          e.preventDefault(); const b = ff.querySelector('button'); b.disabled = true; b.textContent = 'Calculando…';
          const d = Object.fromEntries(new FormData(ff));
          FRETE = await api('/correios/frete', d);
          $('co-res').innerHTML = resultado(FRETE); b.disabled = false; b.textContent = 'Calcular';
          $('co-res').querySelectorAll('[data-copia]').forEach((c) => c.onclick = async () => { try { await navigator.clipboard.writeText(c.dataset.copia); toast('Copiado: cole na conversa com o cliente.'); } catch (_) { toast(c.dataset.copia); } });
        };
      }
    };
    desenha();
  }

  async function telaClientes(alvo, topo) {
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div>${seloQuem('clientes')}<h1>Clientes</h1></div></div><p class="dica">Carregando…</p></section>`;
    const r = await api('/clientes');
    if (abaAtual() !== 'clientes') return;
    let L = r.fichas || [];
    let ASSUMIDOS = r.assumidos || {};   /* 17/11: { id da ficha: até quando } — o Sol está quieto com essa pessoa */
    let filtro = 'todos', busca = '';
    const conta = () => {
      const c = { todos: L.length, precisa: 0, novo: 0, conversando: 0, fechado: 0, perdido: 0 };
      L.forEach((f) => { c[f.situacao] = (c[f.situacao] || 0) + 1; if (precisa(f)) c.precisa++; });
      return c;
    };
    const casa = (f) => {
      if (filtro === 'precisa' && !precisa(f)) return false;
      if (SIT[filtro] && f.situacao !== filtro) return false;
      if (!busca) return true;
      const b = busca.toLowerCase(), bd = b.replace(/\D/g, '');
      const tudo = [f.nome, f.instagram, f.email, f.nota, f.cidade, f.bairro, f.endereco, ...(f.pedidos || []).map((p) => p.assunto)].join(' ').toLowerCase();
      return tudo.includes(b) || (bd.length >= 4 && [f.whatsapp, f.telefone, f.cpf, f.cep].some((t) => String(t || '').includes(bd)));
    };
    const cartaoCliente = (f, compacto) => {
      const p = precisa(f), ult = (f.pedidos || [])[0];
      return `<li class="cliente ${compacto ? 'compacto' : ''}" data-ficha="${esc(f.id)}" draggable="${compacto ? 'true' : 'false'}" tabindex="0" role="button" aria-label="Abrir a ficha de ${esc(nomeDe(f))}">
        <span class="avatar-cl" aria-hidden="true">${esc(iniciais(f))}</span>
        <div class="cl-txt"><b>${esc(nomeDe(f))}${f.teste ? ' <span class="selo-teste">teste</span>' : ''}</b>
          <span class="dica">${esc(ult ? (ult.assunto || ult.resumo || 'pedido') : f.nota ? f.nota.slice(0, 60) : 'cadastrado por você')}</span>
          ${f.proximo ? `<span class="cl-prox">${ic('agenda')} ${esc(proxTxt(f.proximo))}</span>` : ''}</div>
        <div class="cl-lado">${compacto ? '' : `<span class="sit sit-${esc(f.situacao)}">${esc(SIT[f.situacao] || f.situacao)}</span>`}
          ${p ? `<span class="selo-precisa">${p === 'novo' ? 'responder' : 'parado'}</span>` : ''}${ASSUMIDOS[f.id] ? `<span class="selo-assumido" title="O ${esc(NOME())} está quieto com essa pessoa: você assumiu a conversa">você assumiu</span>` : ''}<span class="dica num">${esc(quandoCurto(f.ultimo))}</span>
          ${f.teste ? `<button type="button" class="cl-apaga" data-apaga="${esc(f.id)}" draggable="false" title="Apagar este cliente de teste" aria-label="Apagar o cliente de teste ${esc(nomeDe(f))}">${svg('lixo')}<span>Apagar</span></button>` : ''}</div></li>`;
    };
    const desenha = () => {
      const c = conta(), V = L.filter(casa);
      /* os números de cima acompanham cada mudança (sem recarregar) */
      const mes = hojeIso().slice(0, 7), fechMes = L.filter((f) => f.situacao === 'fechado' && String(f.ultimo).slice(0, 7) === mes).length;
      $('cl-numeros').innerHTML = `<div><b class="num">${inteiro(c.precisa)}</b><span>precisam de você</span></div><div><b class="num">${inteiro(c.conversando)}</b><span>em conversa</span></div>
        <div><b class="num">${inteiro(fechMes)}</b><span>fechados no mês</span></div><div><b class="num">${inteiro(L.length)}</b><span>na carteira</span></div>`;
      const chip = (id, rot) => `<button type="button" class="chip-f ${filtro === id ? 'ativo' : ''} ${id === 'precisa' && c.precisa ? 'quente' : ''}" data-filtro="${id}" aria-pressed="${filtro === id}">${rot} <span class="num">${c[id] || 0}</span></button>`;
      $('cl-chips').innerHTML = chip('precisa', 'Precisa de você') + chip('novo', 'Novos') + chip('conversando', 'Conversando') + chip('fechado', 'Fechados') + chip('perdido', 'Perdidos') + chip('todos', 'Todos');
      const box = $('cl-lista');
      if (!L.length) {
        box.innerHTML = `<div class="cartao vazio-crm"><h2>${ic('balao')} A sua carteira de clientes começa aqui</h2>
          <p>Quando alguém pedir orçamento, horário ou falar com você pelo Instagram ou pelo WhatsApp, o ${esc(NOME())} anota e a ficha aparece aqui sozinha. Você também pode cadastrar, ou pedir para a ${esc(ASSIST())}: "cadastra a Dona Lúcia, 41 99999-0000".</p>
          <div class="botoes"><button class="bt pequeno" type="button" data-novo="1">${svg('mais')} Cadastrar o primeiro</button></div></div>`;
      } else if (CRM_VISTA === 'funil' && !busca) {
        box.innerHTML = `<div class="funil">${Object.keys(SIT).map((s) => { const l = L.filter((f) => f.situacao === s && (filtro !== 'precisa' || precisa(f)));
          return `<section class="coluna" data-coluna="${s}" aria-label="${SIT[s]}"><h3><span class="sit sit-${s}">${SIT[s]}</span> <span class="num dica">${l.length}</span></h3>
            <ul class="cl-lista">${l.slice(0, 80).map((f) => cartaoCliente(f, true)).join('') || '<li class="coluna-vazia dica">Arraste um cliente para cá</li>'}</ul></section>`; }).join('')}</div>`;
      } else {
        box.innerHTML = V.length ? `<ul class="cl-lista cartao">${V.slice(0, 300).map((f) => cartaoCliente(f, false)).join('')}</ul>${V.length > 300 ? `<p class="dica">Mostrando 300 de ${V.length}. Use a busca.</p>` : ''}`
          : `<div class="cartao"><p class="vazio">Ninguém aqui${busca ? ' com "' + esc(busca) + '"' : ''}.</p></div>`;
      }
      box.querySelectorAll('[data-ficha]').forEach((el) => {
        el.onclick = () => abre(el.dataset.ficha);
        el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(el.dataset.ficha); } };
        el.ondragstart = (e) => { e.dataTransfer.setData('text/plain', el.dataset.ficha); el.classList.add('arrastando'); };
        el.ondragend = () => el.classList.remove('arrastando');
      });
      box.querySelectorAll('[data-coluna]').forEach((col) => {
        col.ondragover = (e) => { e.preventDefault(); col.classList.add('alvo'); };
        col.ondragleave = () => col.classList.remove('alvo');
        col.ondrop = (e) => { e.preventDefault(); col.classList.remove('alvo'); const id = e.dataTransfer.getData('text/plain'); if (id) muda(id, { situacao: col.dataset.coluna }); };
      });
      box.querySelectorAll('[data-apaga]').forEach((b) => {
        b.onclick = (e) => { e.stopPropagation(); apagaTeste(b); };
        b.onkeydown = (e) => e.stopPropagation();          /* Enter no botão apaga, não abre a ficha */
        b.ondragstart = (e) => { e.preventDefault(); e.stopPropagation(); };
      });
      const nT = L.filter((f) => f.teste).length, ft = $('cl-testes');
      ft.hidden = !nT;
      ft.innerHTML = nT ? `<div class="faixa-teste">${ic('info')}<span class="ft-txt">${nT === 1 ? 'Você tem <b>1 cliente de teste</b>' : `Você tem <b>${nT} clientes de teste</b>`}, das suas conversas no Testar. ${nT === 1 ? 'Ele fica' : 'Eles ficam'} aqui até você apagar.</span>
        <button type="button" class="bt pequeno fraco" id="cl-apaga-testes">${svg('lixo')} ${nT === 1 ? 'Apagar o teste' : `Apagar os ${nT} testes`}</button></div>` : '';
      const bt = $('cl-apaga-testes'); if (bt) bt.onclick = () => apagaTestes(bt);
      const bn = box.querySelector('[data-novo]'); if (bn) bn.onclick = () => abre('');
      alvo.querySelectorAll('[data-filtro]').forEach((b) => b.onclick = () => { filtro = b.dataset.filtro; desenha(); });
      alvo.querySelectorAll('[data-vista]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.vista === CRM_VISTA)); });
    };
    /* gravar uma mudança e redesenhar sem perder o lugar */
    const muda = async (id, campos) => {
      const x = await api('/cliente', { id, ...campos });
      if (x.erro || !x.ficha) { toast(x.erro || 'Não deu para salvar.'); return null; }
      const i = L.findIndex((f) => f.id === x.ficha.id), velho = i >= 0 ? L[i] : {};
      const nova = { ...x.ficha, compromissos: velho.compromissos || [] };
      if (i >= 0) L[i] = nova; else L.unshift(nova);
      desenha();
      return nova;
    };
    const certeza = (b, rotulo, volta) => {
      if (b.dataset.certeza === '1') return true;
      b.dataset.certeza = '1'; b.classList.add('certeza'); const t = b.querySelector('span') || b; const antes = t === b ? b.innerHTML : t.textContent;
      if (t === b) b.innerHTML = `${svg('lixo')} ${rotulo}`; else t.textContent = rotulo;
      if (b.hasAttribute('aria-label')) b.setAttribute('aria-label', rotulo);
      clearTimeout(b._t); b._t = setTimeout(() => { b.dataset.certeza = ''; b.classList.remove('certeza'); if (t === b) b.innerHTML = antes; else t.textContent = antes; if (volta) b.setAttribute('aria-label', volta); }, 4000);
      return false;
    };
    const apagaTeste = async (b) => {
      if (!certeza(b, 'Apagar mesmo?', b.getAttribute('aria-label'))) return;
      clearTimeout(b._t); b.disabled = true;
      const x = await api('/cliente-apagar', { id: b.dataset.apaga });
      if (x.erro) { b.disabled = false; return toast(x.erro); }
      L = L.filter((y) => y.id !== b.dataset.apaga); desenha(); toast('Cliente de teste apagado.');
    };
    const apagaTestes = async (b) => {
      const ids = L.filter((f) => f.teste).map((f) => f.id);
      if (!certeza(b, ids.length === 1 ? 'Apagar mesmo?' : `Apagar os ${ids.length} mesmo?`)) return;
      clearTimeout(b._t); b.disabled = true;
      const foram = [];
      for (const id of ids) { const x = await api('/cliente-apagar', { id }); if (!x.erro) foram.push(id); }
      L = L.filter((y) => !foram.includes(y.id)); desenha();
      toast(foram.length === ids.length ? (ids.length === 1 ? 'Cliente de teste apagado.' : 'Clientes de teste apagados.') : 'Não deu para apagar todos. Tente de novo.');
    };
    const toast = (t) => { const m = $('cl-toast'); m.textContent = t; m.hidden = false; clearTimeout(m._t); m._t = setTimeout(() => (m.hidden = true), 2600); };

    /* 17/11 — ASSUMIR A CONVERSA (pedido dele: "aonde aparece no cliente a opção de assumir a conversa com ele no whats?").
       O Sol fica quieto SÓ com essa pessoa por 24 h e o dono responde do celular; "Devolver" religa na hora. Servidor:
       /cliente-assumir (guia-cofre _comum/assumir.js). Quem nunca conversou com o Sol não tem o bloco. */
    const temConversa = (f) => (f.teste ? !!f.teste_de : !!(f.whatsapp || f.telefone || f.ig_id));
    const ateTxt = (iso) => {
      const d = new Date(iso), um = 86400000, mesmo = (x) => x.toDateString() === d.toDateString();
      const dia = mesmo(new Date()) ? 'hoje' : mesmo(new Date(Date.now() + um)) ? 'amanhã' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      return dia + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };
    const blocoConversa = (f, st) => {
      const prim = f.nome ? f.nome.split(' ')[0] : 'essa pessoa', N = esc(NOME());
      const wa = f.whatsapp || (!f.ig_id ? f.telefone : '');
      const forte = st.assumido ? '' : 'fraco';
      const responder = f.teste ? `<a class="bt pequeno ${forte}" href="#testar">${svg('balao')} Abrir o Testar</a>`
        : wa ? `<a class="bt pequeno ${forte}" href="${waLink({ whatsapp: wa })}" target="_blank" rel="noopener">${svg('balao')} Responder no WhatsApp</a>`
        : f.instagram ? `<a class="bt pequeno ${forte}" href="https://ig.me/m/${encodeURIComponent(f.instagram.replace('@', ''))}" target="_blank" rel="noopener">${svg('balao')} Responder no Instagram</a>` : '';
      if (st.assumido) return `<h3>${ic('balao')} Você assumiu a conversa</h3>
        <p>O ${N} não responde ${esc(prim)} ${st.ate ? 'até ' + esc(ateTxt(st.ate)) : 'por 12 horas, porque você respondeu pelo celular'}. Converse você mesmo${f.teste ? ' no Testar' : ''}.</p>
        <div class="botoes">${responder}<button type="button" class="bt pequeno fraco" id="fi-devolver">${svg('play')} Devolver para o ${N}</button></div>`;
      return `<h3>${ic('balao')} Conversa</h3>
        <p>O ${N} está respondendo ${esc(prim)}${f.teste ? ' no Testar' : ''}. Quer conversar você mesmo? Assuma a conversa: ele fica quieto só com essa pessoa por 24 horas.</p>
        <div class="botoes"><button type="button" class="bt pequeno" id="fi-assumir">${svg('pausa')} Assumir a conversa</button>${responder}</div>`;
    };

    /* a ficha: um painel ao lado (no celular, a tela inteira) */
    const abre = (id) => {
      const f = id ? L.find((x) => x.id === id) : null;
      const g = $('cl-ficha'), fundo = $('cl-fundo');
      if (!f) {
        g.innerHTML = `<div class="ficha-topo"><h2>Novo cliente</h2><button type="button" class="bt-ic" data-fecha aria-label="Fechar">${svg('x')}</button></div>
          <form id="cl-form-novo" class="ficha-form"><label class="campo">Nome<input name="nome" autocomplete="off" placeholder="Marina Souza"></label>
          <label class="campo">WhatsApp<input name="whatsapp" inputmode="tel" placeholder="41 99999-0000"></label>
          <label class="campo">Instagram<input name="instagram" placeholder="@marina"></label>
          <label class="campo">E-mail<input name="email" type="email" placeholder="marina@email.com"></label>
          <h3 class="form-sec">${ic('doc')} Documentos</h3>
          ${camposPessoais({})}
          <h3 class="form-sec">${ic('texto')} Sobre o cliente</h3>
          <label class="campo">Bloco de notas<textarea name="nota" rows="4" placeholder="Quem é, do que gosta, como prefere ser atendido, o que já comprou…"></textarea></label>
          <div class="botoes"><button class="bt" type="submit">Cadastrar</button></div><p class="dica">Só o nome ou um contato já basta: o resto você completa quando quiser. Se o contato já estiver numa ficha, ela é completada em vez de nascer outra.</p></form>`;
        ligaMascaras(g);
        g.querySelector('#cl-form-novo').onsubmit = async (e) => {
          e.preventDefault();
          /* só vai o que foi preenchido: campo em branco no cadastro não apaga nada de uma ficha que já existe */
          const d = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => String(v).trim() !== ''));
          const x = await muda('', d); if (x) { abre(x.id); g.scrollTop = 0; }   /* a ficha nova abre do começo, não de onde o cadastro parou */
        };
      } else {
        const sitBt = Object.keys(SIT).map((s) => `<button type="button" class="seg sit-${s} ${f.situacao === s ? 'ativo' : ''}" data-sit="${s}" aria-pressed="${f.situacao === s}">${SIT[s]}</button>`).join('');
        const hist = [...(f.compromissos || []).map((e) => ({ q: e.dia + 'T' + (e.hora || '00:00'), html: `${ic('agenda')}<div><b>${esc(e.titulo)}</b><span class="dica">${esc(diaLongo(e.dia))}${e.hora ? ' às ' + esc(e.hora) : ''}${e.dia >= hojeIso() ? ' · na agenda' : ''}</span></div>` })),
          ...(f.pedidos || []).map((p) => ({ q: p.quando, html: `${ic('balao')}<div><b>${esc(p.assunto || 'Pedido')}</b>${p.resumo && p.resumo !== p.assunto ? `<span>${esc(p.resumo)}</span>` : ''}<span class="dica">${esc(dia(p.quando))} · pelo ${esc(p.canal === 'whatsapp' ? 'WhatsApp' : p.canal === 'instagram' ? 'Instagram' : p.canal)}${p.quando_quer ? ' · quer ' + esc(p.quando_quer) : ''}</span></div>` }))]
          .sort((a, b) => String(b.q).localeCompare(String(a.q)));
        const contato = (rot, val, link, extra) => `<div class="ct"><span class="dica">${rot}</span><b>${esc(val)}</b>${link ? `<a class="lnk" href="${link}" target="_blank" rel="noopener">${extra}</a>` : ''}</div>`;
        g.innerHTML = `<div class="ficha-topo"><span class="avatar-cl grande" aria-hidden="true">${esc(iniciais(f))}</span>
            <input class="ficha-nome" id="fi-nome" value="${esc(f.nome)}" placeholder="Nome do cliente" aria-label="Nome do cliente">
            <button type="button" class="bt-ic" data-fecha aria-label="Fechar">${svg('x')}</button></div>
          ${f.teste ? `<div class="aviso-teste">${ic('info')}<div><p>Este cliente veio de uma conversa sua no Testar, para você ver o caminho completo. Quando não precisar mais, apague.</p>
            <button type="button" class="bt pequeno perigo" id="fi-apaga-teste">${svg('lixo')} Apagar este teste</button></div></div>` : ''}
          ${temConversa(f) ? `<div class="ficha-bloco conversa-bloco ${ASSUMIDOS[f.id] ? 'assumido' : ''}" id="fi-conversa" aria-live="polite"></div>` : ''}
          <div class="segmento" role="group" aria-label="Situação">${sitBt}</div>
          ${f.situacao === 'perdido' ? `<label class="campo">Por que perdeu?<input id="fi-motivo" value="${esc(f.motivo || '')}" placeholder="achou caro, fechou com outro…"></label>` : ''}
          <div class="ficha-bloco contatos">
            ${f.whatsapp ? contato('WhatsApp', foneBonito(f.whatsapp), waLink(f, `Oi${f.nome ? ', ' + f.nome.split(' ')[0] : ''}!`), 'Mandar mensagem') : ''}
            ${f.telefone ? contato('Telefone', foneBonito(f.telefone), 'tel:+' + esc(f.telefone), 'Ligar') : ''}
            ${f.instagram ? contato('Instagram', f.instagram, 'https://instagram.com/' + encodeURIComponent(f.instagram.replace('@', '')), 'Abrir') : ''}
            ${f.email ? contato('E-mail', f.email, 'mailto:' + esc(f.email), 'Escrever') : ''}
            <details class="editar-ct"><summary>${f.whatsapp || f.telefone || f.instagram || f.email ? 'Mudar contatos' : 'Pôr contato'}</summary>
              <div class="linha-form"><label>WhatsApp<input id="fi-wa" value="${esc(f.whatsapp ? foneBonito(f.whatsapp) : '')}" inputmode="tel"></label><label>Instagram<input id="fi-ig" value="${esc(f.instagram)}"></label>
              <label class="largo">E-mail<input id="fi-em" value="${esc(f.email)}" type="email"></label><button class="bt pequeno fraco" type="button" id="fi-ct-salva">Salvar contatos</button></div></details>
          </div>
          <div class="ficha-bloco contatos" id="fi-dados"><h3>${ic('doc')} Documentos e endereço</h3>
            ${f.cpf ? contato('CPF', cpfBonito(f.cpf)) : ''}
            ${f.rg ? contato('RG', f.rg) : ''}
            ${f.nascimento ? contato('Nascimento', nascBonito(f.nascimento)) : ''}
            ${enderecoLinha(f) ? contato('Endereço', enderecoLinha(f), 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(enderecoLinha(f).replace(/ · /g, ', ')), 'Ver no mapa') : ''}
            <details class="editar-ct"><summary>${f.cpf || f.rg || f.nascimento || enderecoLinha(f) ? 'Mudar documentos e endereço' : 'Pôr CPF, RG, nascimento e endereço'}</summary>
              <form id="fi-pes" class="form-pes">${camposPessoais(f)}<div class="botoes"><button class="bt pequeno fraco" type="submit">Salvar dados</button></div></form></details>
          </div>
          <div class="ficha-bloco proximo ${f.proximo ? 'tem' : ''}"><h3>${ic('agenda')} Próximo passo</h3>
            ${f.proximo ? `<p class="prox-atual"><b>${esc(f.proximo.texto)}</b>${f.proximo.dia ? `<span class="dica">${esc(diaLongo(f.proximo.dia))}${f.proximo.hora ? ' às ' + esc(f.proximo.hora) : ''} · está na agenda${(EU.assistente || {}).ligado ? ` e a ${esc(ASSIST())} avisa` : ''}</span>` : '<span class="dica">sem dia</span>'}</p>
              <div class="botoes"><button class="bt pequeno" type="button" id="fi-feito">${svg('check')} Feito</button><button class="bt pequeno fraco" type="button" id="fi-troca">Mudar</button></div>` : ''}
            <form id="fi-prox" class="linha-form" ${f.proximo ? 'hidden' : ''}><label class="largo">O quê<input id="fi-px-t" placeholder="Ligar para fechar o orçamento" required></label>
              <label>Dia<input type="date" id="fi-px-d" value="${esc(f.proximo ? f.proximo.dia : '')}"></label><label>Hora<input type="time" id="fi-px-h" value="${esc(f.proximo ? f.proximo.hora : '')}"></label>
              <button class="bt pequeno" type="submit">Marcar na agenda</button></form>
            <div class="atalhos">${['Ligar', 'Mandar orçamento', 'Confirmar o horário', 'Cobrar'].map((t) => `<button type="button" class="chip-f" data-atalho="${t}">${t}</button>`).join('')}</div>
          </div>
          ${f.teste ? '' : `<div class="ficha-bloco" id="fi-boletos"><h3>${ic('moeda')} Boletos</h3>
            ${(f.boletos || []).length ? `<ul class="lem-lista na-ficha">${(f.boletos || []).map((b) => `<li class="bol ${sitBoleto(b)}"><div class="lem-txt"><b>${esc(reaisC(b.valor))}</b><span class="dica">vence ${esc(dataBr(b.vence))}${b.descricao ? ' · ' + esc(b.descricao) : ''}</span>${linkBoleto(b)}</div>${seloBoleto(b)}
              <div class="botoes">${b.pago ? `<button type="button" class="bt pequeno fraco" data-bol="reabrir" data-id="${esc(b.id)}">Reabrir</button>`
                : `<button type="button" class="bt pequeno" data-bol="pagar" data-id="${esc(b.id)}">${svg('check')} Recebi</button>${f.whatsapp || f.telefone ? `<a class="bt pequeno fraco" href="${waLink(f, textoCobranca(f.nome, b))}" target="_blank" rel="noopener">${svg('balao')} Cobrar</a>` : ''}`}
                <button type="button" class="bt-ic" data-bol="apagar" data-id="${esc(b.id)}" aria-label="Apagar o boleto de ${esc(reaisC(b.valor))}">${svg('lixo')}</button></div></li>`).join('')}</ul>`
              : '<p class="dica">Nenhum boleto. Registre aqui o que esta pessoa tem a pagar: o app avisa você perto do vencimento e quando atrasa.</p>'}
            <details class="editar-ct" ${(f.boletos || []).length ? '' : 'open'}><summary>Registrar boleto</summary>
              <form id="fi-bol" class="linha-form"><label>Valor<input name="valor" inputmode="decimal" placeholder="R$ 800,00" required></label><label>Vencimento<input name="vence" type="date" required></label>
                <label class="largo">Do que é<input name="descricao" placeholder="pedido de 8 palmilhas, parcela 1 de 2"></label>
                <label class="largo">Link do boleto ou linha digitável<input name="link" placeholder="cole aqui, se tiver"></label>
                <button class="bt pequeno" type="submit">Registrar boleto</button></form></details></div>`}
          <div class="ficha-bloco"><label class="campo">Valor do negócio<input id="fi-valor" value="${esc(f.valor || '')}" placeholder="R$ 380"></label>
            <label class="campo">Bloco de notas: quem é o cliente<textarea id="fi-nota" rows="5" placeholder="Quem é, do que gosta, como prefere ser atendido. Ex.: prefere falar à tarde; já comprou o arranjo de mesa.">${esc(f.nota || '')}</textarea></label></div>
          <div class="ficha-bloco"><h3>${ic('relogio')} Histórico</h3>${hist.length ? `<ul class="historico">${hist.map((h) => `<li>${h.html}</li>`).join('')}</ul>` : '<p class="dica">Ainda nada. Os pedidos do atendimento e os compromissos com essa pessoa aparecem aqui.</p>'}
            <p class="dica">Primeiro contato ${esc(dia(f.primeiro))} · pelo ${esc(f.origem === 'whatsapp' ? 'WhatsApp' : f.origem === 'instagram' ? 'Instagram' : f.origem === 'teste' ? 'Testar (conversa de teste)' : 'cadastro')}</p></div>
          <div class="ficha-pe"><button type="button" class="bt pequeno perigo" id="fi-apaga">${svg('lixo')} Apagar ficha</button></div>`;
        const conv = $('fi-conversa');
        const poeConversa = (st) => {
          if (!conv || !conv.isConnected) return;
          conv.classList.toggle('assumido', !!st.assumido); conv.innerHTML = blocoConversa(f, st);
          const age = async (b, acao) => {
            b.disabled = true;
            const x = await api('/cliente-assumir', { id: f.id, acao });
            if (x.erro) { b.disabled = false; return toast(x.erro); }
            if (x.assumido) ASSUMIDOS[f.id] = x.ate; else delete ASSUMIDOS[f.id];
            poeConversa(x); desenha();
            toast(x.assumido ? `Pronto: o ${NOME()} ficou quieto com ${f.nome ? f.nome.split(' ')[0] : 'essa pessoa'}.` : `O ${NOME()} voltou a responder.`);
          };
          const ba = $('fi-assumir'), bd = $('fi-devolver');
          if (ba) ba.onclick = () => age(ba, 'assumir');
          if (bd) bd.onclick = () => age(bd, 'devolver');
        };
        if (conv) {
          poeConversa({ assumido: !!ASSUMIDOS[f.id], ate: ASSUMIDOS[f.id] || null });
          /* o estado de verdade: inclui quando o dono respondeu pelo celular (o Sol se cala 12 h sozinho) */
          api('/cliente-assumir', { id: f.id, acao: 'ver' }).then((x) => { if (x && !x.erro && x.pode) poeConversa(x); });
        }
        const salva = (campos) => muda(f.id, campos).then((n) => n && abre(n.id));
        g.querySelectorAll('[data-sit]').forEach((b) => b.onclick = () => salva({ situacao: b.dataset.sit }));
        const nome = $('fi-nome'); nome.onchange = () => nome.value.trim() && muda(f.id, { nome: nome.value.trim() });
        const mot = $('fi-motivo'); if (mot) mot.onchange = () => muda(f.id, { motivo: mot.value });
        $('fi-valor').onchange = (e) => muda(f.id, { valor: e.target.value });
        $('fi-nota').onchange = (e) => muda(f.id, { nota: e.target.value }).then((n) => n && toast('Anotação salva.'));
        $('fi-ct-salva').onclick = () => salva({ whatsapp: $('fi-wa').value, instagram: $('fi-ig').value, email: $('fi-em').value });
        ligaMascaras(g);
        /* os boletos desta ficha */
        const mexeBoleto = async (corpo, ok) => {
          const x = await api('/boleto', { cliente: f.id, ...corpo });
          if (x.erro || !x.ficha) return toast(x.erro || 'Não deu para salvar.');
          const i = L.findIndex((y) => y.id === f.id); if (i >= 0) L[i] = { ...x.ficha, compromissos: f.compromissos || [] };
          desenha(); abre(f.id); toast(ok); seloLembretes(true);
        };
        const fb = $('fi-bol'); if (fb) fb.onsubmit = (e) => { e.preventDefault(); mexeBoleto({ acao: 'criar', ...Object.fromEntries(new FormData(e.target)) }, 'Boleto registrado.'); };
        g.querySelectorAll('[data-bol]').forEach((b) => b.onclick = () => {
          if (b.dataset.bol === 'apagar' && !certezaBt(b, 'apagar?')) return;
          mexeBoleto({ acao: b.dataset.bol, id: b.dataset.id }, b.dataset.bol === 'pagar' ? 'Boleto marcado como recebido.' : b.dataset.bol === 'reabrir' ? 'Boleto reaberto.' : 'Boleto apagado.');
        });
        $('fi-pes').onsubmit = (e) => { e.preventDefault(); muda(f.id, Object.fromEntries(new FormData(e.target))).then((n) => { if (n) { abre(n.id); toast('Dados salvos.'); } }); };
        const px = $('fi-prox');
        px.onsubmit = async (e) => {
          e.preventDefault();
          const x = await api('/cliente-proximo', { id: f.id, texto: $('fi-px-t').value, dia: $('fi-px-d').value, hora: $('fi-px-h').value });
          if (x.erro) { toast(x.erro); return; }
          const i = L.findIndex((y) => y.id === f.id); L[i] = { ...x.ficha, compromissos: f.compromissos || [] };
          toast(x.ficha.proximo && x.ficha.proximo.dia ? 'Marcado na agenda.' : 'Próximo passo anotado.');
          recarrega(f.id);
        };
        g.querySelectorAll('[data-atalho]').forEach((b) => b.onclick = () => { px.hidden = false; $('fi-px-t').value = b.dataset.atalho + (f.nome ? ' ' + (b.dataset.atalho === 'Ligar' ? 'para ' : 'para ') + f.nome.split(' ')[0] : ''); if (!$('fi-px-d').value) $('fi-px-d').value = hojeIso(); $('fi-px-t').focus(); });
        const feito = $('fi-feito'); if (feito) feito.onclick = async () => { const x = await api('/cliente-proximo', { id: f.id, feito: true }); if (x.erro) return toast(x.erro); recarrega(f.id); };
        const troca = $('fi-troca'); if (troca) troca.onclick = () => { px.hidden = false; $('fi-px-t').value = f.proximo.texto; $('fi-px-t').focus(); };
        const bat = $('fi-apaga-teste'); if (bat) bat.onclick = (e) => $('fi-apaga').onclick(e);
        $('fi-apaga').onclick = async (e) => {
          const b = e.currentTarget;
          if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.innerHTML = `${svg('lixo')} Apagar mesmo? Não tem volta`; return; }
          const x = await api('/cliente-apagar', { id: f.id });
          if (x.erro) return toast(x.erro);
          L = L.filter((y) => y.id !== f.id); fecha(); desenha(); toast('Ficha apagada.');
        };
      }
      g.hidden = false; fundo.hidden = false; document.body.classList.add('ficha-aberta');
      g.querySelectorAll('[data-fecha]').forEach((b) => b.onclick = fecha);
      const foco = g.querySelector('input,button'); if (foco && !id) foco.focus();
    };
    const fecha = () => { $('cl-ficha').hidden = true; $('cl-fundo').hidden = true; document.body.classList.remove('ficha-aberta'); };
    /* depois do próximo passo: relê (o compromisso novo entra no histórico) e reabre a mesma ficha */
    const recarrega = async (id) => { const x = await api('/clientes'); if (x.fichas) { L = x.fichas; ASSUMIDOS = x.assumidos || {}; } desenha(); abre(id); };

    alvo.innerHTML = `<section class="aba crm">${topo}
      <div class="cabeca-aba"><div>${seloQuem('clientes')}<h1>Clientes</h1>
        <p class="lede">Cada pessoa que fala com o ${esc(NOME())} vira uma ficha aqui, sozinha. Você move no funil e marca o próximo passo, que vai para a agenda${(EU.assistente || {}).disponivel ? ` e a ${esc(ASSIST())} lembra você` : ''}.</p></div>
        <div class="botoes"><button class="bt pequeno" type="button" id="cl-novo">${svg('mais')} Novo cliente</button><button class="bt pequeno fraco" type="button" id="cl-planilha">${svg('baixar')} Planilha</button></div></div>
      ${r.erro ? aviso('erro', r.erro) : ''}
      <div class="crm-numeros" id="cl-numeros"></div>
      <div class="crm-barra"><div class="chips-f" id="cl-chips"></div>
        <div class="crm-busca"><input type="search" id="cl-busca" placeholder="Buscar nome, telefone, @ ou pedido" aria-label="Buscar cliente">
        <div class="vista" role="group" aria-label="Ver como"><button type="button" data-vista="lista">Lista</button><button type="button" data-vista="funil">Funil</button></div></div></div>
      <div id="cl-testes" hidden></div>
      <div id="cl-lista"></div>
      <div class="ficha-fundo" id="cl-fundo" hidden></div><aside class="ficha cartao" id="cl-ficha" hidden aria-label="Ficha do cliente"></aside>
      <p class="toast" id="cl-toast" role="status" hidden></p>
    </section>`;
    /* a ficha, o fundo e o aviso moram no <body>: dentro da aba, a barra do celular ficava por cima */
    ['cl-fundo', 'cl-ficha', 'cl-toast'].forEach((id) => { document.querySelectorAll('body > #' + id).forEach((e) => e.remove()); const el = alvo.querySelector('#' + id); if (el) document.body.appendChild(el); });
    $('cl-busca').oninput = (e) => { busca = e.target.value.trim(); desenha(); };
    alvo.querySelectorAll('[data-vista]').forEach((b) => b.onclick = () => { CRM_VISTA = b.dataset.vista; try { localStorage.setItem('robo-crm-vista', CRM_VISTA); } catch (_) {} desenha(); });
    $('cl-novo').onclick = () => abre('');
    $('cl-fundo').onclick = fecha;
    document.addEventListener('keydown', function esc1(e) { if (e.key === 'Escape') { fecha(); } if (abaAtual() !== 'clientes') document.removeEventListener('keydown', esc1); });
    $('cl-planilha').onclick = async () => {
      const x = await api('/clientes-planilha');
      if (!x.csv) return toast(x.erro || 'Não deu para gerar a planilha.');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([x.csv], { type: 'text/csv;charset=utf-8' }));
      a.download = (x.nome || 'Clientes') + '.csv'; document.body.appendChild(a); a.click(); a.remove();
    };
    desenha();
    /* veio de Pedidos, da Agenda ou do Início: abre a ficha certa */
    if (FICHA_ABRIR) {
      const k = FICHA_ABRIR; FICHA_ABRIR = '';
      const f = k.startsWith('rid:') ? L.find((x) => (x.pedidos || []).some((p) => p.rid === k.slice(4))) : L.find((x) => x.id === k);
      if (f) abre(f.id);
    }
  }

  async function telaPedidos(alvo, topo) {
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div>${seloQuem('pedidos')}<h1>Pedidos dos clientes</h1></div></div><p class="dica">Carregando…</p></section>`;
    const r = await api('/recados');
    if (abaAtual() !== 'pedidos') return;
    const l = r.recados || [];
    const canal = (c) => ({ instagram: 'Instagram', whatsapp: 'WhatsApp', teste: 'teste do painel', sistema: 'aviso do sistema' }[c] || c);
    alvo.innerHTML = `<section class="aba">${topo}
      <div class="cabeca-aba"><div>${seloQuem('pedidos')}<h1>Pedidos dos clientes</h1>
      <p class="lede">Quando um cliente pede orçamento, visita ou fala com uma pessoa, o ${esc(NOME())} anota aqui e avisa você.</p></div></div>
      ${r.erro ? aviso('erro', r.erro) : ''}
      ${l.length ? `<ul class="pedidos">${l.map((x) => `<li class="pedido"><div class="topo"><b>${esc(x.nome || 'Alguém')}</b><span class="selo ${x.canal === 'teste' ? 'desligado' : 'ok'}">${esc(canal(x.canal))}</span></div>
          <p>${esc(x.assunto || x.resumo || '')}</p>${x.quando_quer ? `<p class="dica">${ic('relogio')} ${esc(x.quando_quer)}</p>` : ''}
          <p class="contato">${esc([x.contato || (x.canal === 'whatsapp' && x.de ? foneBonito(x.de) : ''), x.instagram ? (String(x.instagram).startsWith('@') ? x.instagram : '@' + x.instagram) : '', x.email].filter(Boolean).join(' · ') || 'sem contato')}</p>
          <div class="pedido-pe"><span class="dica num">${esc(dia(x.quando))}</span>${x.canal !== 'sistema' ? `<button class="bt pequeno fraco" type="button" data-ficha-rid="${esc(x.id)}">${svg('pessoas')} Ver ficha</button>` : ''}</div></li>`).join('')}</ul>`
        : `<div class="cartao"><p class="vazio">Ainda nenhum pedido. Quando o ${esc(NOME())} anotar o primeiro, ele aparece aqui.</p><div><a class="bt fraco pequeno" href="#testar">Fazer um pedido de teste</a></div></div>`}</section>`;
    alvo.querySelectorAll('[data-ficha-rid]').forEach((b) => b.onclick = () => abreFicha('rid:' + b.dataset.fichaRid));
  }

  /* ---------- Estúdio (só a Ti Artes) ---------- */
  async function telaEstudio(alvo, topo) {
    if (!EU.estudio) return telaInicio(alvo, topo);
    alvo.innerHTML = `<section class="aba">${topo}<h1>Estúdio</h1><p class="dica">Carregando…</p></section>`;
    const r = await api('/estudio');
    if (abaAtual() !== 'estudio') return;
    if (r.erro) { alvo.innerHTML = aviso('erro', r.erro); return; }
    const t = r.total, l = r.assinantes || [];
    /* 27/11: as contas que pagam por Pix (robo/mensalidade.ts): quem avisou que pagou e o Recebi */
    const pintaMensalidades = (contas) => {
      const el = $('es-mens'); if (!el) return;
      if (!contas || !contas.length) { el.hidden = true; return; }
      el.hidden = false;
      el.innerHTML = `<h2>${ic('moeda')} Mensalidades por Pix</h2><p class="dica">Clientes implantados pagam por Pix dentro do app e avisam. Confira o extrato e dê o Recebi.</p>
        <ul class="lem-lista">${contas.map((c) => `<li class="bol"><div class="lem-txt"><b>${esc(c.negocio)} · ${reais(c.valor)}</b><span class="dica">${esc(c.plano)} · todo dia ${esc(String(c.dia))} · começa em ${esc(dataBr(c.inicio))}</span></div>
          <span class="selo-bol ${c.meses.some((m) => m.atrasado) ? 'atrasado' : 'pago'}">${c.meses.some((m) => m.atrasado) ? 'em aberto' : c.meses.length ? 'em dia' : 'na carência'}</span>
          <div class="botoes">${c.meses.filter((m) => !m.pago).map((m) => `<button type="button" class="bt pequeno ${m.avisou ? '' : 'fraco'}" data-recebi-mens="${esc(c.slug)}" data-venc="${esc(m.venc)}" title="${m.avisou ? 'Avisou que pagou em ' + esc(hora(m.avisou)) : 'Ainda não avisou'}">${svg('check')} Recebi ${esc(dataBr(m.venc).slice(0, 5))}${m.avisou ? ' · avisou' : ''}</button>`).join('')}
            ${c.meses.filter((m) => m.pago).slice(-1).map((m) => `<button type="button" class="bt pequeno fraco" data-desfaz-mens="${esc(c.slug)}" data-venc="${esc(m.venc)}">Desfazer ${esc(dataBr(m.venc).slice(0, 5))}</button>`).join('')}</div></li>`).join('')}</ul>`;
      const age = (b, acao) => b.onclick = async () => { b.disabled = true; const x = await api('/estudio/mensalidade', { slug: b.dataset.recebiMens || b.dataset.desfazMens, venc: b.dataset.venc, acao }); if (x.erro) { b.disabled = false; b.insertAdjacentHTML('afterend', `<span class="dica">${esc(x.erro)}</span>`); return; } pintaMensalidades(x.contas); };
      el.querySelectorAll('[data-recebi-mens]').forEach((b) => age(b, 'recebi'));
      el.querySelectorAll('[data-desfaz-mens]').forEach((b) => age(b, 'desfazer'));
    };
    api('/estudio/mensalidades').then((x) => { if (x && !x.erro) pintaMensalidades(x.contas); });
    const nomePlano = { otto: 'Secretária', instagram: 'Instagram', whatsapp: 'WhatsApp', completo: 'Completo' };
    alvo.innerHTML = `<section class="aba">${topo}<div class="cabeca-aba"><div><p class="rotulo">Só a Ti Artes</p><h1>Estúdio · ${esc(nomeMes(r.mes))}</h1>
      <p class="lede">O que cada assinante paga e quanto a IA dele custou de verdade neste mês (medido em cada resposta). IA em reais a R$ 6,50 por dólar.</p></div></div>
      <div class="numeros"><div><b>${reais(t.receita)}</b><span>entra no mês</span></div><div><b>${reais(t.ia)}</b><span>IA de todos</span></div><div><b>${reais(t.lucro)}</b><span>sobra, depois de IA, taxa, imposto e casa</span></div></div>
      <div class="cartao" id="es-mens" hidden></div>
      <div class="cartao rolagem"><table><thead><tr><th>Negócio</th><th>Plano</th><th>Situação</th><th class="n">Mensagens</th><th class="n">IA (US$)</th><th class="n">Paga</th><th class="n">Custo</th><th class="n">Sobra</th><th class="n">Margem</th></tr></thead><tbody>
      ${l.map((x) => `<tr><td><b>${esc(x.negocio)}</b><br><span class="dica">${esc(x.email)}${x.instagram ? ' · @' + esc(x.instagram) : ''}</span></td><td>${esc(nomePlano[x.plano] || '—')}</td>
        <td><span class="selo ${x.ativo ? 'ok' : 'desligado'}">${esc(x.status)}</span></td><td class="n">${inteiro(x.mensagens)}</td><td class="n">${x.ia_usd.toFixed(4)}</td>
        <td class="n">${reais(x.conta.receita)}</td><td class="n">${reais(x.conta.custo)}</td><td class="n">${reais(x.conta.lucro)}</td><td class="n">${x.conta.receita ? x.conta.margem + '%' : '—'}</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="5">Total (${l.length} assinante${l.length === 1 ? '' : 's'})</td><td class="n">${reais(t.receita)}</td><td class="n">${reais(t.custo)}</td><td class="n">${reais(t.lucro)}</td><td></td></tr></tfoot></table></div>
      <p class="dica">Custo = IA + Stripe (cartão 3,99% + 0,7% + R$ 0,39; Pix 1,19%) + imposto (6%, suposição) + R$ 5 de casa (Supabase). Quem está em teste grátis entra com R$ 0.</p></section>`;
  }

  carrega().catch((e) => { if (e.message !== 'login') $('conteudo').innerHTML = aviso('erro', 'Não consegui carregar o painel. Recarregue a página.'); });
})();

/* =====================================================================
   MENU LATERAL DE VIDRO (skill menu-lateral-vidro). Igual ao da skill, com três acréscimos:
   ícones da Ti Artes, `noite` (o tema nasce escuro) e `aoUsuario`; `recolher(sim, guarda)` aceita não guardar
   (a gaveta do celular abre o menu sem mudar o que a pessoa escolheu no computador).
   ===================================================================== */
function criaMenuVidro(raiz, o) {
  'use strict';
  const IC = {
    lupa: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
    grade: '<circle cx="7.5" cy="7.5" r="3.5"/><circle cx="16.5" cy="7.5" r="3.5"/><circle cx="7.5" cy="16.5" r="3.5"/><circle cx="16.5" cy="16.5" r="3.5"/>',
    carteira: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16.5" height="11" rx="2.5"/><path d="M16 13.5h.01"/>',
    caminhao: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    sino: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    agenda: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
    balao: '<path d="M12 4c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1 0-2-.2-2.9-.4L4.5 20l1.2-3.9C4.3 14.8 3.5 13.1 3.5 11.2 3.5 7.2 7.3 4 12 4z"/>',
    barras: '<path d="M4 20h16M7 16v-5M12 16V6M17 16V9"/>',
    megafone: '<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    fone: '<path d="M4.5 13v-1.5a7.5 7.5 0 0 1 15 0V13"/><rect x="3" y="12.5" width="4" height="6.5" rx="1.7"/><rect x="17" y="12.5" width="4" height="6.5" rx="1.7"/><path d="M19 19v.2a2.8 2.8 0 0 1-2.8 2.8H13.5"/>',
    casa: '<path d="m3.5 11 8.5-7 8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
    pessoas: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.6 14.4a4.4 4.4 0 0 1 4.9 4.6"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
    cerebro: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7 18a2.7 2.7 0 0 0 5 1V6.5a2.5 2.5 0 0 0-3-2z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3.2 3.2 0 0 1 17 18a2.7 2.7 0 0 1-5 1"/>',
    nota: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M14.5 3.5V7.5h4M9 12h6M9 15.5h4"/>',
    caixa: '<path d="M3.5 13.5 6 5.5h12l2.5 8V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5h5l1 2.5h5l1-2.5h5"/>',
    pasta: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    elo: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    sair: '<path d="M14.5 4.5h3a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-3"/><path d="M10 8l-4 4 4 4M6 12h9.5"/>',
    seta: '<path d="m6 15 6-6 6 6"/>', esquerda: '<path d="m15 5-7 7 7 7"/>', sobe: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
  };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (n, cls) => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${IC[n] || IC.grade}</svg>`;
  const iniciais = s => String(s || '').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase();
  const CHAVE = o.chave || 'menu-vidro';
  const le = k => { try { return localStorage.getItem(CHAVE + ':' + k); } catch (e) { return null; } };
  const grava = (k, v) => { try { localStorage.setItem(CHAVE + ':' + k, v); } catch (e) { /* sem armazenamento: só não lembra */ } };

  let ativo = o.ativo || (o.menu[0] && o.menu[0].itens[0] && o.menu[0].itens[0].id) || '';
  const selo = it => it.selo != null ? `<span class="gs-selo${it.alerta ? ' alerta' : ''}">${esc(it.selo)}</span>` : (it.ponto ? '<span class="gs-selo ponto" aria-label="falta alimentar"></span>' : '');
  /* dica (HTML de quem chama, 16/11) = o balão que aparece com o mouse em cima, sem poluir o menu; dicaTexto = a mesma
     coisa sem marcação, para a busca ("dora" acha Notas) */
  const DICAS = new Map();
  const item = it => { if (it.dica) DICAS.set(it.id, it.dica);
    return `<div class="gs-grupo" data-busca="${esc(it.rotulo + ' ' + (it.dicaTexto || ''))}"><a class="gs-item" href="${esc(it.href || '#')}" data-id="${esc(it.id)}" data-rotulo="${esc(it.rotulo)}">${svg(it.icone)}<span class="gs-rot">${esc(it.rotulo)}</span>${selo(it)}</a></div>`; };
  const u = o.usuario || {};
  raiz.innerHTML = `
    <div class="gs-topo"><span class="gs-logo">${o.logo ? `<img src="${esc(o.logo)}" alt="">` : esc(iniciais(o.marca).slice(0, 1))}</span>
      <span class="gs-marca"><b>${esc(o.marca)}</b><small>${esc(o.subtitulo || '')}</small></span></div>
    <button type="button" class="gs-recolher">${svg('esquerda')}</button>
    <div class="gs-busca"><button type="button" class="gs-busca-ic" aria-label="Buscar">${svg('lupa')}</button><input type="search" placeholder="Buscar no painel" aria-label="Buscar no painel"><kbd>⌘K</kbd></div>
    <nav class="gs-nav" aria-label="Seções do painel"><span class="gs-rastro"></span><span class="gs-pilula"></span>
      ${o.menu.map(s => `<div class="gs-bloco">${s.secao ? `<span class="gs-secao">${esc(s.secao)}</span>` : ''}${s.itens.map(item).join('')}</div>`).join('')}</nav>
    <button type="button" class="gs-noite" role="switch" aria-checked="false" aria-label="Modo noite" data-rotulo="Modo noite">${svg('sol')}<span class="gs-rot">Modo noite</span><span class="gs-chave"><i></i></span></button>
    ${u.nome ? `<button type="button" class="gs-usuario" data-rotulo="${esc(u.nome)}" aria-label="Conta de ${esc(u.nome)}"><span class="gs-avatar">${esc(iniciais(u.nome))}</span><span class="gs-quem"><b>${esc(u.nome)}</b><small>${esc(u.email || '')}</small></span>${svg('sobe', 'gs-seta')}</button>` : ''}`;

  const $ = s => raiz.querySelector(s), $$ = s => [...raiz.querySelectorAll(s)];
  const nav = $('.gs-nav'), pilula = $('.gs-pilula'), rastro = $('.gs-rastro'), busca = $('.gs-busca input'), recolher = $('.gs-recolher'), noite = $('.gs-noite');
  const dica = document.createElement('div'); dica.className = 'gs-dica'; dica.setAttribute('role', 'tooltip'); document.body.appendChild(dica);

  function poe(alvo, el) {
    if (!el || !el.offsetParent) { alvo.style.opacity = 0; return; }
    const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
    alvo.style.width = r.width + 'px'; alvo.style.height = r.height + 'px';
    alvo.style.transform = `translate(${r.left - n.left + nav.scrollLeft}px, ${r.top - n.top + nav.scrollTop}px)`;
    alvo.style.opacity = 1;
  }
  const itemAtivo = () => $$('.gs-item').find(x => x.dataset.id === ativo);
  function mover(el) { poe(pilula, el); poe(rastro, el); }
  const repoe = () => mover(itemAtivo());
  function marca() { $$('.gs-item').forEach(x => { if (x.dataset.id === ativo) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); }
  function recolhe(sim, guarda = true) {
    raiz.dataset.recolhido = sim ? '1' : '0';
    recolher.setAttribute('aria-expanded', String(!sim));
    recolher.setAttribute('aria-label', sim ? 'Abrir o menu' : 'Recolher o menu');
    if (guarda) grava('recolhido', sim ? '1' : '0');
    tiraDica();
  }
  const fechado = () => raiz.dataset.recolhido === '1';
  /* O BALÃO (16/11, pedido dele: "ao passar o mouse mostra um pequeno balão dizendo que é a Sol ou a Dora"): aberto, só
     a dica de quem cuida daquela aba; recolhido, o nome da aba e a dica. Espera um instante antes de abrir (o mouse que
     só passa não acende nada); de um item para o outro, troca na hora. Toque no celular não abre balão: lá a aba diz
     no topo quem cuida dela. */
  let espera = 0, dicaDe = null, pendente = null;
  function mostraDica(el, jaAberto) {
    clearTimeout(espera); pendente = null;
    const quem = el.dataset.id ? DICAS.get(el.dataset.id) : '';
    const rot = fechado() ? el.dataset.rotulo : '';
    if (!quem && !rot) { tiraDica(); return; }
    if (!jaAberto && !dica.classList.contains('on')) { pendente = el; espera = setTimeout(() => mostraDica(el, true), 280); return; }
    dicaDe = el;
    dica.innerHTML = (rot ? `<b class="gs-dica-rot">${esc(rot)}</b>` : '') + (quem ? `<span class="gs-dica-quem">${quem}</span>` : '');
    const r = el.getBoundingClientRect(), p = raiz.getBoundingClientRect();
    dica.style.left = (p.right + 12) + 'px'; dica.style.top = (r.top + r.height / 2 - dica.offsetHeight / 2) + 'px';
    dica.classList.add('on');
  }
  function tiraDica() { clearTimeout(espera); dicaDe = pendente = null; dica.classList.remove('on'); }
  const doMouse = e => e.pointerType !== 'touch';

  /* a pílula fica na aba aberta e só desliza quando a aba muda; o mouse em cima só clareia o item (CSS) */
  nav.addEventListener('pointerover', e => { const el = e.target.closest('.gs-item'); if (el && doMouse(e) && el !== dicaDe && el !== pendente) mostraDica(el); });
  nav.addEventListener('focusin', e => { const el = e.target.closest('.gs-item'); if (el && el.matches(':focus-visible')) mostraDica(el, true); });
  nav.addEventListener('pointerleave', tiraDica);
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) tiraDica(); });
  nav.addEventListener('scroll', () => { tiraDica(); repoe(); }, { passive: true });
  [noite, $('.gs-usuario')].filter(Boolean).forEach(el => { el.addEventListener('pointerenter', e => { if (doMouse(e)) mostraDica(el); }); el.addEventListener('pointerleave', tiraDica); el.addEventListener('focus', () => mostraDica(el, true)); el.addEventListener('blur', tiraDica); });

  nav.addEventListener('click', e => {
    const el = e.target.closest('.gs-item'); if (!el) return;
    if (el.getAttribute('href') === '#') e.preventDefault();
    if (el.dataset.id !== 'sair') { ativo = el.dataset.id; marca(); mover(el); }
    tiraDica();
    if (o.aoEscolher) o.aoEscolher(el.dataset.id);
  });
  recolher.addEventListener('click', () => recolhe(!fechado()));
  noite.addEventListener('click', () => {
    const liga = noite.getAttribute('aria-checked') !== 'true';
    noite.setAttribute('aria-checked', String(liga)); raiz.dataset.noite = liga ? '1' : '0'; grava('noite', liga ? '1' : '0');
    if (o.aoMudarNoite) o.aoMudarNoite(liga);
  });
  const us = $('.gs-usuario'); if (us && o.aoUsuario) us.addEventListener('click', o.aoUsuario);

  const focaBusca = () => { if (fechado()) recolhe(false); setTimeout(() => busca.focus(), 40); };
  $('.gs-busca-ic').addEventListener('click', focaBusca);
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); focaBusca(); } });
  const sem = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  busca.addEventListener('input', () => {
    const q = sem(busca.value.trim());
    $$('.gs-grupo').forEach(g => { g.hidden = !!q && !sem(g.dataset.busca).includes(q); });
    $$('.gs-bloco').forEach(b => { b.hidden = !b.querySelector('.gs-grupo:not([hidden])'); });
    repoe();
  });
  /* Enter na busca abre o primeiro que sobrou */
  busca.addEventListener('keydown', e => { if (e.key === 'Enter') { const el = $$('.gs-grupo:not([hidden]) .gs-item')[0]; if (el) el.click(); } });

  if (window.ResizeObserver) new ResizeObserver(repoe).observe(nav);
  raiz.addEventListener('transitionend', e => { if (e.target === raiz) repoe(); });

  const salvo = le('recolhido');
  const celular = matchMedia('(max-width: 860px)').matches;
  recolhe(celular ? false : (salvo != null ? salvo === '1' : !!o.recolhido), false);
  const noiteSalva = le('noite');
  if (noiteSalva === '1' || (noiteSalva == null && o.noite)) { noite.setAttribute('aria-checked', 'true'); raiz.dataset.noite = '1'; }
  /* a primeira vez a pílula nasce no lugar (sem vir deslizando do topo); depois das letras chegarem, mede de novo */
  marca();
  pilula.style.transition = rastro.style.transition = 'none'; repoe(); void pilula.offsetWidth; pilula.style.transition = rastro.style.transition = '';
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(repoe);
  return { recolher: recolhe, ativar(id) { ativo = id; marca(); repoe(); },
    /* troca o balão de cada item: { id: { html, txt } | null } (null tira o balão) */
    dicas(mapa) {
      $$('.gs-item').forEach(x => {
        if (!Object.hasOwn(mapa, x.dataset.id)) return;
        const m = mapa[x.dataset.id];
        if (m) DICAS.set(x.dataset.id, m.html); else DICAS.delete(x.dataset.id);
        x.parentElement.dataset.busca = (x.dataset.rotulo || '') + ' ' + (m ? m.txt : '');
      });
      if (dicaDe) mostraDica(dicaDe, true);
    } };
}
