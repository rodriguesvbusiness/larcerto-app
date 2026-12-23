// LARCERTO Digital — base demonstrativa única (compartilhada por admin e cliente)
// Todos os nomes, valores, endereços e imagens são FICTÍCIOS.

export const TODAY = '2026-12-23'; // data-âncora da demonstração

export const STAGES = [
  { key: 'projeto', nome: 'Projeto e documentação', simples: 'Projeto', peso: 5, dur: 20, desc: 'Aprovação dos projetos, licenças e alvará da sua casa.' },
  { key: 'terreno', nome: 'Preparação do terreno', simples: 'Terreno', peso: 5, dur: 10, desc: 'Limpeza, nivelamento e marcação da casa no lote.' },
  { key: 'fundacao', nome: 'Fundação', simples: 'Fundação', peso: 18, dur: 25, desc: 'A base que sustenta toda a casa, feita em concreto e aço.' },
  { key: 'estrutura', nome: 'Estrutura', simples: 'Estrutura', peso: 22, dur: 35, desc: 'Pilares e vigas: o "esqueleto" que dá firmeza à casa.' },
  { key: 'alvenaria', nome: 'Alvenaria', simples: 'Paredes', peso: 20, dur: 30, desc: 'Levantamento das paredes que formam cada cômodo.' },
  { key: 'cobertura', nome: 'Cobertura', simples: 'Telhado', peso: 8, dur: 15, desc: 'Madeiramento e telhas que protegem a casa da chuva e do sol.' },
  { key: 'eletrica', nome: 'Instalações elétricas', simples: 'Elétrica', peso: 4, dur: 12, desc: 'Fiação, tomadas e quadro de energia.' },
  { key: 'hidro', nome: 'Instalações hidrossanitárias', simples: 'Água e esgoto', peso: 4, dur: 12, desc: 'Tubulações de água, esgoto e caixa d’água.' },
  { key: 'revestimentos', nome: 'Revestimentos', simples: 'Reboco e pisos', peso: 5, dur: 20, desc: 'Reboco das paredes, contrapiso, pisos e azulejos.' },
  { key: 'pintura', nome: 'Pintura', simples: 'Pintura', peso: 4, dur: 12, desc: 'Massa, selador e pintura interna e externa.' },
  { key: 'acabamentos', nome: 'Acabamentos', simples: 'Acabamentos', peso: 3, dur: 15, desc: 'Portas, janelas, louças, metais e detalhes finais.' },
  { key: 'vistoria', nome: 'Vistoria final', simples: 'Vistoria', peso: 1, dur: 5, desc: 'Conferência técnica de tudo o que foi combinado.' },
  { key: 'entrega', nome: 'Entrega das chaves', simples: 'Entrega', peso: 1, dur: 3, desc: 'Preparação da entrega e do kit do proprietário.' },
];

const TASKS = {
  projeto: ['Projeto arquitetônico aprovado', 'Projetos complementares', 'Emissão de ART', 'Alvará de construção'],
  terreno: ['Limpeza do lote', 'Nivelamento', 'Locação da obra (gabarito)'],
  fundacao: ['Escavação das sapatas', 'Armação e concretagem das sapatas', 'Vigas baldrame', 'Impermeabilização da fundação'],
  estrutura: ['Armação dos pilares', 'Concretagem dos pilares', 'Formas das vigas', 'Concretagem das vigas', 'Laje / cinta de amarração'],
  alvenaria: ['Marcação da primeira fiada', 'Elevação das paredes externas', 'Elevação das divisórias internas', 'Vergas e contravergas', 'Conferência de vãos', 'Revisão técnica'],
  cobertura: ['Madeiramento', 'Colocação das telhas', 'Cumeeira e rufos'],
  eletrica: ['Eletrodutos embutidos', 'Passagem de fiação', 'Quadro de distribuição'],
  hidro: ['Tubulação de água fria', 'Rede de esgoto', 'Caixa d’água'],
  revestimentos: ['Chapisco e reboco', 'Contrapiso', 'Assentamento de pisos', 'Revestimento de áreas molhadas'],
  pintura: ['Massa corrida', 'Selador', 'Pintura interna', 'Pintura externa'],
  acabamentos: ['Portas e janelas', 'Louças e metais', 'Luminárias e tomadas', 'Limpeza fina'],
  vistoria: ['Vistoria técnica interna', 'Correção de apontamentos'],
  entrega: ['Kit do proprietário preparado', 'Agendamento com o cliente'],
};
// pesos configuráveis por item (demonstrativo)
const TASK_W = { alvenaria: [10, 30, 25, 10, 15, 10], estrutura: [4, 6, 4, 4, 4] };

const OBRAS_SEED = [
  { id: 'LC-001', nome: 'Residencial Horizonte', lote: 'Quadra B · Lote 14', clienteIds: ['CL-01'], endereco: 'Rua das Acácias, 214 — Loteamento Horizonte, Arapiraca/AL', engenheiro: 'Rafael Tenório', crea: 'CREA-AL 0000-D (demo)', mestre: 'Josué Ferreira', inicio: '2026-07-06', previsao: '2027-05-28', orcamento: 198400, modelo: 'Casa Certa 2Q', area: 52.4, quartos: 2, banheiros: 1, cur: 4, curDone: 5, delay: 2, status: 'Em construção', empreendimento: 'Residencial Horizonte' },
  { id: 'LC-002', nome: 'Residencial Jardim', lote: 'Quadra D · Lote 03', clienteIds: ['CL-02'], endereco: 'Rua Jasmim, 88 — Loteamento Jardim, Arapiraca/AL', engenheiro: 'Beatriz Amorim', crea: 'CREA-AL 0000-D (demo)', mestre: 'Cícero Lopes', inicio: '2026-09-01', previsao: '2027-08-27', orcamento: 212900, modelo: 'Casa Certa 3Q', area: 61.8, quartos: 3, banheiros: 1, cur: 3, curDone: 1, delay: 12, status: 'Em atraso', empreendimento: 'Residencial Jardim' },
  { id: 'LC-003', nome: 'Residencial Reserva', lote: 'Quadra A · Lote 07', clienteIds: ['CL-03'], endereco: 'Av. das Palmeiras, 1.020 — Reserva, Arapiraca/AL', engenheiro: 'Rafael Tenório', crea: 'CREA-AL 0000-D (demo)', mestre: 'Josué Ferreira', inicio: '2026-02-02', previsao: '2027-01-29', orcamento: 205600, modelo: 'Casa Certa 2Q Plus', area: 56.1, quartos: 2, banheiros: 2, cur: 9, curDone: 1, delay: 4, status: 'Em construção', empreendimento: 'Residencial Reserva' },
  { id: 'LC-004', nome: 'Residencial Essência', lote: 'Quadra C · Lote 21', clienteIds: ['CL-01'], endereco: 'Rua Sálvia, 45 — Essência, Arapiraca/AL', engenheiro: 'Beatriz Amorim', crea: 'CREA-AL 0000-D (demo)', mestre: 'Cícero Lopes', inicio: '2025-11-03', previsao: '2026-11-27', orcamento: 189300, modelo: 'Casa Certa 2Q', area: 52.4, quartos: 2, banheiros: 1, cur: 13, curDone: 0, delay: 8, status: 'Concluída', empreendimento: 'Residencial Essência', entrega: { confirmada: true, data: '2027-01-15', hora: '09:30', habite: 'Emitido', registro: 'Em andamento no cartório', termo: 'Aguardando assinatura' } },
];

export const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
export const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + Math.round(n)); return iso(d); };
export const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

const PEOPLE = ['Josué Ferreira', 'Cícero Lopes', 'Rafael Tenório', 'Beatriz Amorim', 'Equipe elétrica', 'Equipe hidráulica'];

function buildEtapas(o) {
  const total = diffDays(o.inicio, o.previsao);
  const sumDur = STAGES.reduce((a, s) => a + s.dur, 0);
  let acc = 0;
  return STAGES.map((s, i) => {
    const ini = addDays(o.inicio, (acc / sumDur) * total);
    acc += s.dur;
    const fim = addDays(o.inicio, (acc / sumDur) * total);
    const names = TASKS[s.key];
    const w = TASK_W[s.key] || names.map(() => 1);
    let doneN = i < o.cur ? names.length : i === o.cur ? o.curDone : 0;
    if (o.cur >= STAGES.length) doneN = names.length;
    const lag = o.delay * (i / STAGES.length) * 1.4;
    const tasks = names.map((t, k) => {
      const done = k < doneN;
      const active = i === o.cur && k === doneN;
      const prazo = addDays(ini, ((k + 1) / names.length) * diffDays(ini, fim));
      return {
        id: `${o.id}-${s.key}-${k}`, titulo: t, desc: `${t} conforme projeto executivo e normas técnicas aplicáveis.`,
        resp: s.key === 'eletrica' ? 'Equipe elétrica' : s.key === 'hidro' ? 'Equipe hidráulica' : s.key === 'projeto' ? o.engenheiro : o.mestre,
        prazo, peso: w[k], status: done ? 'Concluído' : active ? (s.key === 'alvenaria' ? 'Aguardando conferência' : 'Em andamento') : 'Pendente',
        foto: done || active, obs: done && k === 0 ? 'Conferido em campo, sem apontamentos.' : '',
        concluidoEm: done ? (addDays(prazo, lag) > TODAY ? addDays(TODAY, -(names.length - k) * 2) : addDays(prazo, lag)) : null, publicado: true,
      };
    });
    const isDone = i < o.cur || o.cur >= STAGES.length;
    const started = i <= o.cur;
    return {
      key: s.key, nome: s.nome, inicioPrev: ini, fimPrev: fim,
      inicioReal: started ? (addDays(ini, lag * 0.8) > TODAY ? addDays(TODAY, -2) : addDays(ini, lag * 0.8)) : null,
      fimReal: isDone ? (addDays(fim, lag) > TODAY ? addDays(TODAY, -3) : addDays(fim, lag)) : null,
      responsavel: s.key === 'projeto' ? o.engenheiro : s.key === 'eletrica' ? 'Equipe elétrica' : s.key === 'hidro' ? 'Equipe hidráulica' : o.mestre,
      deps: i === 0 ? [] : s.key === 'eletrica' || s.key === 'hidro' ? ['alvenaria'] : s.key === 'revestimentos' ? ['eletrica', 'hidro'] : [STAGES[i - 1].key],
      obs: i === o.cur ? 'Etapa em execução. Frente de serviço com equipe completa.' : '',
      tasks,
    };
  });
}

const CATS = ['Materiais', 'Mão de obra', 'Serviços', 'Equipamentos'];
const FORN = { Materiais: ['Casa do Construtor Agreste (demo)', 'Cimentos Nordeste (demo)', 'Aço Forte AL (demo)', 'Cerâmica Arapiraca (demo)'], 'Mão de obra': ['Equipe própria LARCERTO', 'Empreiteira Ferreira (demo)'], Serviços: ['Topografia Agreste (demo)', 'Laboratório Concreto+ (demo)'], Equipamentos: ['Loc Máquinas AL (demo)'] };

function buildFin(o, etapas) {
  const mov = [];
  let n = 1;
  etapas.forEach((e, i) => {
    const s = STAGES[i];
    const prog = stageProgress(e);
    if (prog <= 0 && i > 0 && !(etapas[i - 1] && stageProgress(etapas[i - 1]) > 50)) return;
    const budget = o.orcamento * s.peso / 100;
    const factor = prog === 0 ? 0.08 : (prog / 100) * (0.94 + rnd() * 0.16);
    const spend = budget * factor;
    const parts = [0.55, 0.3, 0.1, 0.05];
    CATS.forEach((c, k) => {
      const v = Math.round(spend * parts[k] / 10) * 10;
      if (v < 200) return;
      const date = e.fimReal || e.inicioReal || e.inicioPrev;
      const venc = prog < 100 ? addDays(TODAY, 3 + k * 6) : date;
      mov.push({ id: `${o.id}-M${n++}`, data: prog < 100 && k < 2 ? venc : date, desc: `${c} — ${s.nome}`, categoria: c, etapa: s.key, fornecedor: pick(FORN[c]), valor: v, status: prog < 100 && k < 2 ? 'A vencer' : 'Pago' });
    });
  });
  return mov;
}

export const stageProgress = (e, eq = false) => {
  if (!e.tasks.length) return e.progresso || 0;
  const w = (t) => (eq ? 1 : Number(t.peso || 1));
  const tw = e.tasks.reduce((a, t) => a + w(t), 0);
  const dw = e.tasks.filter((t) => t.status === 'Concluído').reduce((a, t) => a + w(t), 0);
  return Math.round((dw / tw) * 1000) / 10;
};
export const obraProgress = (o) => {
  const v = o.etapas.reduce((a, e, i) => a + (STAGES[i]?.peso ?? 0) * stageProgress(e, o.pesosIguais) / 100, 0);
  return Math.round(v);
};
export const currentStageIdx = (o) => {
  const i = o.etapas.findIndex((e) => stageProgress(e, o.pesosIguais) < 100);
  return i === -1 ? o.etapas.length - 1 : i;
};
export const stageState = (o, i) => {
  const p = stageProgress(o.etapas[i], o.pesosIguais);
  if (p >= 100) return 'Concluída';
  const anyActive = o.etapas[i].tasks.some((t) => t.status !== 'Pendente');
  if (p > 0 || anyActive) return 'Em andamento';
  const prevDone = i === 0 || stageProgress(o.etapas[i - 1], o.pesosIguais) >= 100;
  return prevDone ? 'Próxima' : 'Futura';
};

function buildDiario(o) {
  const cur = Math.min(o.cur, 12);
  const out = [];
  const climas = ['Ensolarado', 'Parcialmente nublado', 'Ensolarado', 'Nublado', 'Chuva leve pela manhã'];
  let d = o.cur >= 13 ? '2026-12-05' : TODAY;
  const count = o.id === 'LC-001' ? 9 : 6;
  for (let k = 0; k < count; k++) {
    const si = Math.max(0, cur - Math.floor(k / 3));
    const s = STAGES[si];
    out.push({
      id: `${o.id}-D${k}`, data: d, clima: pick(climas), equipe: [o.mestre, 'Pedreiros (4)', 'Serventes (3)'].concat(si >= 6 ? ['Eletricista (1)'] : []),
      atividades: k === 0 && o.id === 'LC-001' ? 'Conferência dos vãos de portas e janelas. Elevação concluída nas paredes divisórias dos quartos.' : `Serviços de ${s.nome.toLowerCase()}: ${TASKS[s.key][k % TASKS[s.key].length].toLowerCase()}.`,
      materiais: k % 2 === 0 ? pick(['Blocos cerâmicos 9x19x29 (2.000 un.)', 'Cimento CP-II (40 sacos)', 'Aço CA-50 10mm (300 kg)', 'Areia média (6 m³)', 'Telhas cerâmicas (1.200 un.)']) : '—',
      ocorrencias: k === 3 ? 'Atraso de 1 dia na entrega de areia. Reprogramado sem impacto no cronograma.' : 'Sem ocorrências.',
      fotos: 2 + (k % 3), phase: si, resp: k % 3 === 0 ? o.engenheiro : o.mestre, visivelCliente: k !== 3,
    });
    d = addDays(d, -(3 + (k % 3)));
  }
  return out;
}

function buildFotos(o) {
  const out = [];
  const lastIdx = Math.min(o.cur, 12);
  for (let i = 1; i <= lastIdx; i++) {
    const e = o.etapas[i];
    const base = e.fimReal || TODAY;
    const n = i === lastIdx ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const data = addDays(base, -k * 4);
      out.push({ id: `${o.id}-F${i}-${k}`, data, etapa: STAGES[i].key, phase: i, f: i === lastIdx && o.cur < 13 ? Math.max(0.2, stageProgress(e) / 100) : 1, variant: ['frente', 'lateral', 'geral'][k % 3], autorizado: !(i === lastIdx && k === 2), legenda: `${STAGES[i].nome} — registro ${k + 1}` });
    }
  }
  if (o.cur >= 13) out.push({ id: `${o.id}-FX`, data: '2026-12-06', etapa: 'entrega', phase: 13, f: 1, variant: 'frente', autorizado: true, legenda: 'Casa concluída — fachada' });
  return out.sort((a, b) => (a.data < b.data ? 1 : -1));
}

const DOC_CATS = ['Contratos', 'Projetos arquitetônicos', 'Projetos técnicos', 'ART/RRT', 'Licenças e alvarás', 'Documentação do terreno', 'Documentos do cliente', 'Comprovantes', 'Termos de vistoria', 'Garantias', 'Manual do proprietário'];
export { DOC_CATS };
export const CLIENT_DOC_GROUP = { Contratos: 'Contrato', 'Projetos arquitetônicos': 'Projeto do imóvel', 'Projetos técnicos': 'Projeto do imóvel', 'ART/RRT': 'Documentação', 'Licenças e alvarás': 'Documentação', 'Documentação do terreno': 'Documentação', 'Documentos do cliente': 'Documentação', Comprovantes: 'Comprovantes', 'Termos de vistoria': 'Vistorias', Garantias: 'Garantias', 'Manual do proprietário': 'Manual do proprietário' };

function buildDocs(o) {
  const done = o.cur >= 13;
  const L = [
    ['Contrato de compra e venda', 'Contratos', 'v2', 'Assinado', 'cliente', o.inicio],
    ['Planta baixa — ' + o.modelo, 'Projetos arquitetônicos', 'v3', 'Aprovado', 'cliente', addDays(o.inicio, -20)],
    ['Projeto estrutural', 'Projetos técnicos', 'v2', 'Aprovado', 'interno', addDays(o.inicio, -15)],
    ['Projeto elétrico e hidrossanitário', 'Projetos técnicos', 'v1', 'Aprovado', 'interno', addDays(o.inicio, -12)],
    ['ART de execução', 'ART/RRT', 'v1', 'Válido', 'cliente', addDays(o.inicio, -8)],
    ['Alvará de construção', 'Licenças e alvarás', 'v1', 'Válido', 'cliente', addDays(o.inicio, -5)],
    ['Matrícula do lote', 'Documentação do terreno', 'v1', 'Válido', 'cliente', addDays(o.inicio, -40)],
    ['Documentos pessoais do comprador', 'Documentos do cliente', 'v1', o.id === 'LC-002' ? 'Pendente' : 'Conferido', 'cliente', addDays(o.inicio, -30)],
    ['Comprovante de sinal', 'Comprovantes', 'v1', 'Conferido', 'cliente', addDays(o.inicio, -25)],
    ['Cotações de fornecedores', 'Comprovantes', 'v4', 'Em análise', 'interno', addDays(TODAY, -6)],
  ];
  if (o.cur >= 9) L.push(['Termo de vistoria parcial', 'Termos de vistoria', 'v1', 'Aprovado', 'cliente', addDays(TODAY, -10)]);
  if (done) {
    L.push(['Termo de vistoria final', 'Termos de vistoria', 'v1', 'Aprovado', 'cliente', '2026-12-08']);
    L.push(['Certificado de garantia', 'Garantias', 'v1', 'Emitido', 'cliente', '2026-12-09']);
    L.push(['Manual do proprietário', 'Manual do proprietário', 'v1', 'Emitido', 'cliente', '2026-12-09']);
    L.push(['Termo de recebimento do imóvel', 'Termos de vistoria', 'v1', 'Aguardando assinatura', 'cliente', '2026-12-10']);
  } else {
    L.push(['Manual do proprietário', 'Manual do proprietário', 'v0', 'Em elaboração', 'interno', addDays(TODAY, -2)]);
  }
  return L.map((d, k) => ({ id: `${o.id}-DOC${k}`, nome: d[0], categoria: d[1], versao: d[2], status: d[3], visibilidade: d[4], data: d[5], resp: k < 7 ? o.engenheiro : 'Atendimento', obraId: o.id, tamanho: `${(0.4 + ((k * 37) % 23) / 10).toFixed(1)} MB` }));
}

function buildCams(o) {
  const base = [
    { nome: 'Fachada frontal', variant: 'frente' },
    { nome: 'Vista lateral', variant: 'lateral' },
    { nome: 'Visão geral do lote', variant: 'geral' },
  ];
  const n = o.cur >= 13 ? 1 : o.id === 'LC-002' ? 3 : 2;
  return base.slice(0, n).map((c, k) => ({
    id: `${o.id}-CAM${k + 1}`, obraId: o.id, nome: c.nome, variant: c.variant,
    online: !(o.id === 'LC-002' && k === 2) && !(o.cur >= 13),
    ultima: o.cur >= 13 ? '2026-12-06T17:40' : o.id === 'LC-002' && k === 2 ? '2026-12-17T16:12' : null,
    disponibilidade: o.id === 'LC-002' && k === 2 ? 91.4 : 99.2 - k * 0.6,
  }));
}

export function buildBaseDB() {
  seed = 7;
  const obras = OBRAS_SEED.map((o) => {
    const etapas = buildEtapas(o);
    const ob = { ...o, etapas };
    ob.fin = buildFin(o, etapas);
    ob.diario = buildDiario(o);
    ob.fotos = buildFotos(ob);
    ob.docs = buildDocs(o);
    ob.cams = buildCams(o);
    delete ob.cur; delete ob.curDone;
    return ob;
  });
  return {
    v: 1,
    obras,
    clientes: [
      { id: 'CL-01', nome: 'Mariana Albuquerque', email: 'mariana@cliente.demo', tel: '(82) 90000-0101', cpf: '000.000.000-01', obras: ['LC-001', 'LC-004'], contrato: 'Ativo', portal: true, convite: '2026-07-01', historico: [{ data: '2026-12-11', canal: 'Portal', assunto: 'Dúvida sobre cores da fachada', status: 'Respondido' }, { data: '2026-11-20', canal: 'WhatsApp', assunto: 'Visita à obra agendada', status: 'Concluído' }] },
      { id: 'CL-02', nome: 'Carlos Eduardo Nunes', email: 'carlos@cliente.demo', tel: '(82) 90000-0202', cpf: '000.000.000-02', obras: ['LC-002'], contrato: 'Ativo', portal: true, convite: '2026-08-25', historico: [{ data: '2026-12-15', canal: 'Telefone', assunto: 'Questionou atraso na estrutura', status: 'Em andamento' }] },
      { id: 'CL-03', nome: 'Joana e Pedro Lima', email: 'joana@cliente.demo', tel: '(82) 90000-0303', cpf: '000.000.000-03', obras: ['LC-003'], contrato: 'Ativo', portal: true, convite: '2026-01-28', historico: [{ data: '2026-12-02', canal: 'Portal', assunto: 'Escolha do revestimento da cozinha', status: 'Concluído' }] },
      { id: 'CL-04', nome: 'Renata Vasconcelos', email: 'renata@cliente.demo', tel: '(82) 90000-0404', cpf: '000.000.000-04', obras: [], contrato: 'Em assinatura', portal: false, convite: null, historico: [{ data: '2026-12-16', canal: 'Presencial', assunto: 'Apresentação do Residencial Jardim', status: 'Concluído' }] },
    ],
    equipe: [
      { id: 'U1', nome: 'Helena Rocha', papel: 'Administrador', email: 'helena@larcerto.demo', obras: 'Todas', ativo: true },
      { id: 'U2', nome: 'Marcos Vieira', papel: 'Gestor de obras', email: 'marcos@larcerto.demo', obras: 'Todas', ativo: true },
      { id: 'U3', nome: 'Rafael Tenório', papel: 'Engenheiro', email: 'rafael@larcerto.demo', obras: 'LC-001, LC-003', ativo: true },
      { id: 'U4', nome: 'Beatriz Amorim', papel: 'Engenheiro', email: 'beatriz@larcerto.demo', obras: 'LC-002, LC-004', ativo: true },
      { id: 'U5', nome: 'Josué Ferreira', papel: 'Colaborador operacional', email: 'josue@larcerto.demo', obras: 'LC-001, LC-003', ativo: true },
      { id: 'U6', nome: 'Cícero Lopes', papel: 'Colaborador operacional', email: 'cicero@larcerto.demo', obras: 'LC-002, LC-004', ativo: true },
      { id: 'U7', nome: 'Larissa Melo', papel: 'Atendimento', email: 'larissa@larcerto.demo', obras: 'Todas', ativo: true },
    ],
    notifs: [
      { id: 'N1', obraId: 'LC-001', data: '2026-12-17', tipo: 'foto', titulo: 'Novas fotografias foram disponibilizadas', texto: 'A equipe publicou 3 novos registros da etapa de paredes.', lida: false },
      { id: 'N2', obraId: 'LC-001', data: '2026-12-12', tipo: 'crono', titulo: 'Seu cronograma recebeu uma atualização', texto: 'A etapa de paredes avançou para 90%. A previsão de entrega segue mantida.', lida: false },
      { id: 'N3', obraId: 'LC-001', data: '2026-11-21', tipo: 'etapa', titulo: 'A estrutura da sua casa foi concluída', texto: 'Pilares e vigas prontos. Agora começam as paredes.', lida: true },
      { id: 'N4', obraId: 'LC-004', data: '2026-12-10', tipo: 'doc', titulo: 'Um novo documento está disponível', texto: 'O termo de recebimento do imóvel já pode ser consultado.', lida: false },
      { id: 'N5', obraId: 'LC-004', data: '2026-12-09', tipo: 'vistoria', titulo: 'A entrega do seu imóvel foi agendada', texto: 'Entrega das chaves em 15/01/2027, às 9h30.', lida: true },
      { id: 'N6', obraId: 'LC-001', data: '2026-09-30', tipo: 'etapa', titulo: 'A fundação da sua casa foi concluída', texto: 'A base da sua casa está pronta e foi conferida pelo engenheiro.', lida: true },
      { id: 'N7', obraId: 'LC-002', data: '2026-12-14', tipo: 'etapa', titulo: 'A fundação da sua casa foi concluída', texto: 'Iniciamos a estrutura.', lida: false },
      { id: 'N8', obraId: 'LC-003', data: '2026-12-16', tipo: 'crono', titulo: 'Seu cronograma recebeu uma atualização', texto: 'Pintura iniciada.', lida: false },
    ],
    tickets: [
      { id: 'AT-1042', clienteId: 'CL-01', obraId: 'LC-001', assunto: 'Personalização', titulo: 'Posso trocar o piso da sala?', data: '2026-12-11', status: 'Respondido', msgs: [{ de: 'cliente', txt: 'Gostaria de saber se ainda dá tempo de trocar o piso da sala por um porcelanato mais claro.', data: '2026-12-11 10:12' }, { de: 'equipe', txt: 'Olá, Mariana! Dá sim: os pisos entram na etapa de revestimentos, prevista para fevereiro. Vamos enviar as opções até sexta.', data: '2026-12-11 15:40' }] },
      { id: 'AT-1031', clienteId: 'CL-01', obraId: 'LC-004', assunto: 'Entrega das chaves', titulo: 'Posso levar a família na entrega?', data: '2026-12-09', status: 'Concluído', msgs: [{ de: 'cliente', txt: 'Posso levar minha mãe e meus filhos no dia da entrega?', data: '2026-12-09 09:01' }, { de: 'equipe', txt: 'Claro! Esse momento é de vocês. Reservamos uma hora inteira para a vistoria e a entrega.', data: '2026-12-09 11:20' }] },
    ],
    activity: [
      { t: '2026-12-18 09:14', txt: 'Josué Ferreira concluiu "Conferência de vãos"', obraId: 'LC-001' },
      { t: '2026-12-17 17:02', txt: 'Beatriz Amorim publicou registro no diário', obraId: 'LC-002' },
      { t: '2026-12-17 11:45', txt: 'Rafael Tenório atualizou o cronograma de pintura', obraId: 'LC-003' },
      { t: '2026-12-16 15:30', txt: 'Larissa Melo respondeu atendimento AT-1042', obraId: 'LC-001' },
      { t: '2026-12-15 08:20', txt: 'Câmera "Visão geral do lote" ficou offline', obraId: 'LC-002' },
    ],
  };
}

export const ROLES = ['Administrador', 'Gestor de obras', 'Engenheiro', 'Colaborador operacional', 'Atendimento', 'Comercial', 'Financeiro', 'Corretor', 'Cliente'];
export const STAFF_ROLES = ROLES.filter((r) => r !== 'Corretor' && r !== 'Cliente');
export const PERMS = [
  ['Dashboard executivo', [1, 1, 1, 0, 1, 1, 1, 0, 0]],
  ['Obras — visualizar', [1, 1, 1, 1, 1, 0, 1, 0, 'Próprias']],
  ['Obras — cadastrar e editar', [1, 1, 1, 0, 0, 0, 0, 0, 0]],
  ['Cronograma e checklist', [1, 1, 1, 1, 0, 0, 0, 0, 'Leitura']],
  ['Câmeras', [1, 1, 1, 1, 1, 0, 0, 0, 'Próprias']],
  ['CRM — pipeline consolidado', [1, 0, 0, 0, 1, 1, 0, 0, 0]],
  ['CRM — pipeline individual', [1, 0, 0, 0, 0, 1, 0, 'Próprio', 0]],
  ['Imóveis — cadastro', [1, 0, 0, 0, 0, 1, 0, 0, 0]],
  ['Catálogo e reservas', [1, 0, 0, 0, 1, 1, 0, 'Solicitar', 0]],
  ['Aprovar reserva e venda', [1, 0, 0, 0, 0, 1, 0, 0, 0]],
  ['Financeiro gerencial', [1, 0, 0, 0, 0, 0, 1, 0, 0]],
  ['Comissões', [1, 0, 0, 0, 0, 1, 1, 'Próprias', 0]],
  ['Financeiro individual do comprador', [1, 0, 0, 0, 1, 0, 1, 0, 'Próprio']],
  ['Documentos técnicos', [1, 1, 1, 0, 0, 0, 0, 0, 0]],
  ['Documentos financeiros', [1, 0, 0, 0, 0, 0, 1, 0, 0]],
  ['Documentos pessoais de clientes', [1, 0, 0, 0, 1, 1, 0, 'Próprios leads', 'Próprios']],
  ['Clientes e convites', [1, 1, 0, 0, 1, 1, 0, 0, 0]],
  ['Corretores e regras de comissão', [1, 0, 0, 0, 0, 1, 1, 0, 0]],
  ['Equipe e configurações', [1, 0, 0, 0, 0, 0, 0, 0, 0]],
];
export const NAV_ACCESS = {
  Administrador: ['dash', 'obras', 'cams', 'crm', 'fin', 'docs', 'clientes', 'equipe'],
  'Gestor de obras': ['dash', 'obras', 'cams', 'docs', 'clientes'],
  Engenheiro: ['dash', 'obras', 'cams', 'docs'],
  'Colaborador operacional': ['obras', 'cams'],
  Atendimento: ['dash', 'obras', 'crm', 'docs', 'clientes'],
  Comercial: ['dash', 'crm', 'docs', 'clientes'],
  Financeiro: ['dash', 'obras', 'fin', 'docs'],
};

// progresso previsto (cronograma) e realizado numa data — usado nos gráficos
export function plannedAt(o, date) {
  return Math.round(o.etapas.reduce((a, e, i) => {
    const t = diffDays(e.inicioPrev, date) / Math.max(1, diffDays(e.inicioPrev, e.fimPrev));
    return a + STAGES[i].peso * Math.max(0, Math.min(1, t));
  }, 0));
}
export function realAt(o, date) {
  if (date >= TODAY) return obraProgress(o);
  return Math.round(o.etapas.reduce((a, e, i) => {
    if (!e.inicioReal || date < e.inicioReal) return a;
    const prog = stageProgress(e, o.pesosIguais) / 100;
    const end = e.fimReal || TODAY;
    const t = Math.min(1, diffDays(e.inicioReal, date) / Math.max(1, diffDays(e.inicioReal, end)));
    return a + STAGES[i].peso * prog * t;
  }, 0));
}
export const isLate = (o, i) => { const e = o.etapas[i]; return !e.fimReal && e.fimPrev < TODAY && stageProgress(e, o.pesosIguais) < 100; };

export function newObra(f, n) {
  const o = { ...f, id: `LC-${String(n).padStart(3, '0')}`, cur: 0, curDone: 0, delay: 0, status: 'Planejamento', crea: 'CREA-AL 0000-D (demo)', mestre: 'A definir', banheiros: 1 };
  const etapas = buildEtapas(o);
  etapas.forEach((e) => { e.inicioReal = null; e.fimReal = null; e.obs = ''; e.tasks.forEach((t) => { t.status = 'Pendente'; t.concluidoEm = null; t.foto = false; t.obs = ''; }); });
  delete o.cur; delete o.curDone;
  return { ...o, etapas, fin: [], diario: [], fotos: [], docs: [], cams: [] };
}

export function finSummary(o) {
  const pago = o.fin.filter((m) => m.status === 'Pago').reduce((a, m) => a + m.valor, 0);
  const aVencer = o.fin.filter((m) => m.status === 'A vencer').reduce((a, m) => a + m.valor, 0);
  const earned = (o.orcamento * obraProgress(o)) / 100;
  const desvio = earned ? ((pago + aVencer - earned) / earned) * 100 : 0;
  return { orc: o.orcamento, pago, aVencer, saldo: o.orcamento - pago - aVencer, earned, desvio };
}
