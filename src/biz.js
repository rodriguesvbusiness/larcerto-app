// LARCERTO Digital — base comercial, financeira e documental (demonstrativa)
// Uma única base compartilhada por Administração, Corretor e Cliente.
// Todas as regras abaixo rodam no navegador: em produção devem ser validadas no servidor.
import { buildBaseDB, TODAY, addDays, diffDays, pd, iso, obraProgress, finSummary, newObra } from './data.js';

export const DB_VERSION = 2;

// ---------------- CRM ----------------
export const CRM_STAGES = ['Novo lead', 'Contato realizado', 'Qualificação', 'Simulação de financiamento', 'Análise de crédito', 'Proposta e negociação', 'Documentação', 'Venda concluída'];
export const BROKER_STAGES = ['Novo lead', 'Primeiro contato', 'Qualificação', 'Simulação', 'Análise de crédito', 'Negociação', 'Documentação', 'Venda concluída'];
export const ORIGENS = ['Instagram', 'Indicação', 'Site', 'WhatsApp', 'Plantão de vendas', 'Feirão'];
export const RESERVA_MIN_STAGE = 5; // a partir de "Proposta e negociação"
export const OPP_DOC_TYPES = ['Documento de identidade (RG/CPF)', 'Comprovante de renda', 'Comprovante de residência', 'Aprovação de crédito'];

// ---------------- Documentos ----------------
export const DOC_GROUPS = ['Documentos comerciais', 'Contratos', 'Documentação técnica', 'Projetos arquitetônicos', 'Regularização de imóveis', 'Documentos financeiros', 'Documentos pessoais dos clientes', 'Vistorias, entrega e garantias'];
export const DOC_STATUS = ['Pendente', 'Recebido', 'Em análise', 'Aprovado'];
export const DOC_TONE = { Pendente: 'bad', Recebido: 'info', 'Em análise': 'warn', Aprovado: 'ok' };
export const DOC_PROFILES = ['Administrador', 'Gestor de obras', 'Engenheiro', 'Atendimento', 'Comercial', 'Financeiro', 'Corretor'];
export const GROUP_PERFIS = {
  'Documentos comerciais': ['Administrador', 'Comercial', 'Atendimento', 'Corretor'],
  Contratos: ['Administrador', 'Comercial', 'Financeiro', 'Atendimento'],
  'Documentação técnica': ['Administrador', 'Gestor de obras', 'Engenheiro'],
  'Projetos arquitetônicos': ['Administrador', 'Gestor de obras', 'Engenheiro', 'Comercial', 'Atendimento', 'Corretor'],
  'Regularização de imóveis': ['Administrador', 'Gestor de obras', 'Atendimento'],
  'Documentos financeiros': ['Administrador', 'Financeiro'],
  'Documentos pessoais dos clientes': ['Administrador', 'Comercial', 'Atendimento'],
  'Vistorias, entrega e garantias': ['Administrador', 'Gestor de obras', 'Engenheiro', 'Atendimento'],
};
const CAT2GROUP = {
  Contratos: 'Contratos', 'Projetos arquitetônicos': 'Projetos arquitetônicos', 'Projetos técnicos': 'Documentação técnica', 'ART/RRT': 'Documentação técnica',
  'Licenças e alvarás': 'Regularização de imóveis', 'Documentação do terreno': 'Regularização de imóveis', 'Documentos do cliente': 'Documentos pessoais dos clientes',
  Comprovantes: 'Documentos financeiros', 'Termos de vistoria': 'Vistorias, entrega e garantias', Garantias: 'Vistorias, entrega e garantias', 'Manual do proprietário': 'Vistorias, entrega e garantias',
};
const ST4 = (s) => (DOC_STATUS.includes(s) ? s : s === 'Conferido' ? 'Recebido' : ['Em análise', 'Aguardando assinatura', 'Em elaboração'].includes(s) ? 'Em análise' : 'Aprovado');
export const docLabel = (d) => d.nota || d.status;
export const isDocPending = (d) => d.status === 'Pendente' || d.nota === 'Aguardando assinatura';

export function normalizeDoc(d, extra = {}) {
  if (d.grupo && d.versoes) return { ...d, ...extra };
  const grupo = d.grupo || CAT2GROUP[d.categoria] || 'Documentos comerciais';
  const status = ST4(d.status);
  return {
    ...d, ...extra, grupo, status, nota: d.status !== status ? d.status : d.nota || '',
    perfis: d.perfis || GROUP_PERFIS[grupo], visibilidade: d.visibilidade || 'interno',
    versoes: [{ v: d.versao || 'v1', data: d.data, autor: d.resp, nota: 'Versão inicial' }],
    historico: [{ data: d.data, autor: d.resp, acao: 'Documento incluído' }],
  };
}

// ---------------- Financeiro ----------------
export const FIN_CATS = { receita: ['Venda — sinal', 'Venda — entrada', 'Venda — repasse do financiamento', 'Outras receitas'], despesa: ['Materiais', 'Mão de obra', 'Serviços', 'Equipamentos', 'Documentação', 'Comissões', 'Administrativo', 'Marketing'] };
export const finStatus = (l) => (l.status === 'Cancelado' ? 'Cancelado' : l.pagamento ? (l.tipo === 'receita' ? 'Recebido' : 'Pago') : l.vencimento < TODAY ? 'Atrasado' : 'Previsto');

// ---------------- Seeds ----------------
const CORRETORES = [
  { id: 'CR-01', nome: 'André Lacerda', creci: 'CRECI-AL 00001 (demo)', imobiliaria: 'Agreste Prime Imóveis (demo)', tel: '(82) 90000-1101', email: 'andre@parceiro.demo', pct: 3, ativo: true, desde: '2025-06-01', meta: 3 },
  { id: 'CR-02', nome: 'Paula Menezes', creci: 'CRECI-AL 00002 (demo)', imobiliaria: 'Autônoma', tel: '(82) 90000-1102', email: 'paula@parceiro.demo', pct: 3, ativo: true, desde: '2025-09-15', meta: 3 },
  { id: 'CR-03', nome: 'Diego Farias', creci: 'CRECI-AL 00003 (demo)', imobiliaria: 'Casa & Cia Imóveis (demo)', tel: '(82) 90000-1103', email: 'diego@parceiro.demo', pct: 2.5, ativo: true, desde: '2026-02-01', meta: 2 },
  { id: 'CR-04', nome: 'Lívia Barros', creci: 'CRECI-AL 00004 (demo)', imobiliaria: 'Autônoma', tel: '(82) 90000-1104', email: 'livia@parceiro.demo', pct: 3, ativo: true, desde: '2026-08-10', meta: 2 },
  { id: 'CR-05', nome: 'Marcos Tavares', creci: 'CRECI-AL 00005 (demo)', imobiliaria: 'Lar Feliz Imóveis (demo)', tel: '(82) 90000-1105', email: 'marcos@parceiro.demo', pct: 2.5, ativo: false, desde: '2025-04-01', meta: 2 },
];

const FEAT = {
  'Casa Certa 2Q': ['2 quartos', 'Sala integrada', 'Cozinha americana', 'Área de serviço', 'Vaga para 1 carro', 'Quintal'],
  'Casa Certa 2Q Plus': ['2 quartos (1 suíte)', 'Sala integrada', 'Cozinha americana', 'Área de serviço coberta', 'Vaga para 1 carro', 'Quintal'],
  'Casa Certa 3Q': ['3 quartos', 'Sala ampla', 'Cozinha', 'Área de serviço', 'Vaga para 2 carros', 'Quintal'],
};
const UNITS = [
  ['UN-101', 'Residencial Horizonte', 'Quadra B · Lote 14', 'Rua das Acácias, 214', 239000, 52.4, 2, 1, 'Casa Certa 2Q', 'Vendido', 'CR-01', 'LC-001'],
  ['UN-102', 'Residencial Horizonte', 'Quadra B · Lote 15', 'Rua das Acácias, 228', 241000, 52.4, 2, 1, 'Casa Certa 2Q', 'Reservado', 'CR-02', null],
  ['UN-103', 'Residencial Horizonte', 'Quadra B · Lote 16', 'Rua das Acácias, 242', 246000, 56.1, 2, 2, 'Casa Certa 2Q Plus', 'Disponível', null, null],
  ['UN-104', 'Residencial Horizonte', 'Quadra B · Lote 17', 'Rua das Acácias, 256', 246000, 56.1, 2, 2, 'Casa Certa 2Q Plus', 'Disponível', null, null],
  ['UN-201', 'Residencial Jardim', 'Quadra D · Lote 03', 'Rua Jasmim, 88', 259000, 61.8, 3, 1, 'Casa Certa 3Q', 'Vendido', 'CR-03', 'LC-002'],
  ['UN-202', 'Residencial Jardim', 'Quadra D · Lote 04', 'Rua Jasmim, 102', 262000, 61.8, 3, 1, 'Casa Certa 3Q', 'Disponível', null, null],
  ['UN-203', 'Residencial Jardim', 'Quadra D · Lote 05', 'Rua Jasmim, 116', 236000, 52.4, 2, 1, 'Casa Certa 2Q', 'Disponível', null, null],
  ['UN-204', 'Residencial Jardim', 'Quadra D · Lote 06', 'Rua Jasmim, 130', 265000, 61.8, 3, 1, 'Casa Certa 3Q', 'Disponível', null, null],
  ['UN-301', 'Residencial Reserva', 'Quadra A · Lote 07', 'Av. das Palmeiras, 1.020', 249000, 56.1, 2, 2, 'Casa Certa 2Q Plus', 'Vendido', 'CR-02', 'LC-003'],
  ['UN-302', 'Residencial Reserva', 'Quadra A · Lote 08', 'Av. das Palmeiras, 1.034', 252000, 56.1, 2, 2, 'Casa Certa 2Q Plus', 'Disponível', null, null],
  ['UN-401', 'Residencial Essência', 'Quadra C · Lote 21', 'Rua Sálvia, 45', 229000, 52.4, 2, 1, 'Casa Certa 2Q', 'Vendido', 'CR-01', 'LC-004'],
  ['UN-402', 'Residencial Essência', 'Quadra C · Lote 22', 'Rua Sálvia, 59', 233000, 52.4, 2, 1, 'Casa Certa 2Q', 'Disponível', null, null],
];

const P = (nome, tel, renda) => ({ nome, tel, email: nome.toLowerCase().split(' ')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '@lead.demo', renda, cpf: '000.000.000-00' });
const act = (data, tipo, txt, autor) => ({ data, tipo, txt, autor });
// [id, pessoa, imovel, corretor, origem, criado, etapa, status, ultima, proxima(txt,data), extras]
const OPPS = [
  ['OP-001', P('Mariana Albuquerque', '(82) 90000-0101', 6200), 'UN-101', 'CR-01', 'Instagram', '2026-05-10', 7, 'Ganha', '2026-06-20', null, { venda: '2026-06-20', clienteId: 'CL-01' }],
  ['OP-002', P('Carlos Eduardo Nunes', '(82) 90000-0202', 7100), 'UN-201', 'CR-03', 'Indicação', '2026-07-02', 7, 'Ganha', '2026-08-12', null, { venda: '2026-08-12', clienteId: 'CL-02' }],
  ['OP-003', P('Joana e Pedro Lima', '(82) 90000-0303', 8400), 'UN-301', 'CR-02', 'Plantão de vendas', '2025-11-20', 7, 'Ganha', '2026-01-15', null, { venda: '2026-01-15', clienteId: 'CL-03' }],
  ['OP-004', P('Mariana Albuquerque', '(82) 90000-0101', 6200), 'UN-401', 'CR-01', 'Indicação', '2025-08-15', 7, 'Ganha', '2025-10-10', null, { venda: '2025-10-10', clienteId: 'CL-01' }],
  ['OP-005', P('Fábio Rocha', '(82) 90000-2005', 5400), 'UN-103', 'CR-01', 'Instagram', '2026-12-21', 0, 'Ativa', '2026-12-21', ['Primeira ligação de apresentação', '2026-12-23'], {}],
  ['OP-006', P('Juliana Prado', '(82) 90000-2006', 4800), null, 'CR-02', 'Site', '2026-12-19', 0, 'Ativa', '2026-12-19', ['Responder formulário do site', '2026-12-23'], {}],
  ['OP-007', P('Rodrigo Alves', '(82) 90000-2007', 7600), 'UN-202', 'CR-03', 'WhatsApp', '2026-12-12', 1, 'Ativa', '2026-12-18', ['Agendar visita ao decorado', '2026-12-27'], {}],
  ['OP-008', P('Tatiane Costa', '(82) 90000-2008', 6900), 'UN-104', 'CR-01', 'Feirão', '2026-12-05', 2, 'Ativa', '2026-12-17', ['Enviar tabela e condições', '2026-12-24'], {}],
  ['OP-009', P('Wesley Santos', '(82) 90000-2009', 5200), 'UN-203', 'CR-04', 'Indicação', '2026-11-28', 3, 'Ativa', '2026-12-16', ['Apresentar simulação Caixa', '2026-12-26'], {}],
  ['OP-010', P('Camila Duarte', '(82) 90000-2010', 8800), 'UN-302', 'CR-02', 'Instagram', '2026-11-10', 4, 'Ativa', '2026-12-15', ['Aguardar retorno da análise de crédito', '2026-12-28'], {}],
  ['OP-011', P('Henrique Matos', '(82) 90000-2011', 9500), 'UN-204', 'CR-01', 'Site', '2026-10-30', 5, 'Ativa', '2026-12-20', ['Aguardar aprovação da reserva', '2026-12-23'], { reserva: { status: 'Solicitada', data: '2026-12-20', por: 'André Lacerda' } }],
  ['OP-012', P('Larissa e Bruno Teixeira', '(82) 90000-2012', 9100), 'UN-102', 'CR-02', 'Plantão de vendas', '2026-10-02', 6, 'Ativa', '2026-12-19', ['Validar documentação e confirmar venda', '2026-12-23'], { reserva: { status: 'Aprovada', data: '2026-12-02', por: 'Helena Rocha' } }],
  ['OP-013', P('Renata Vasconcelos', '(82) 90000-0404', 7800), 'UN-402', 'CR-03', 'Plantão de vendas', '2026-11-18', 5, 'Ativa', '2026-12-16', ['Revisar proposta com contraproposta', '2026-12-29'], { clienteId: 'CL-04' }],
  ['OP-014', P('Sérgio Lima', '(82) 90000-2014', 4300), null, 'CR-04', 'WhatsApp', '2026-12-01', 2, 'Ativa', '2026-12-10', ['Retomar contato (sem resposta)', '2026-12-22'], {}],
  ['OP-015', P('Patrícia Gomes', '(82) 90000-2015', 3900), null, 'CR-03', 'Instagram', '2026-08-20', 4, 'Perdida', '2026-09-28', null, { motivo: 'Crédito não aprovado', etapaMax: 4 }],
  ['OP-016', P('Marcelo Pinto', '(82) 90000-2016', 5600), null, 'CR-01', 'Feirão', '2026-10-15', 1, 'Perdida', '2026-11-05', null, { motivo: 'Optou por imóvel em outra cidade', etapaMax: 1 }],
];

function buildCommercial(base) {
  const imoveis = UNITS.map(([id, emp, unidade, end, valor, area, quartos, banheiros, modelo, status, corretorId, obraId]) => ({
    id, empreendimento: emp, unidade, endereco: `${end} — ${emp}, Arapiraca/AL`, valor, area, quartos, banheiros, modelo, status, corretorId, obraId,
    caracteristicas: FEAT[modelo], disponibilidade: obraId ? 'Em construção / entregue' : 'Construção sob encomenda após a venda · prazo estimado de 12 meses',
    fotos: [{ variant: 'frente' }, { variant: 'lateral' }, { variant: 'geral' }], destaque: ['UN-103', 'UN-202'].includes(id),
  }));
  const corretorNome = Object.fromEntries(CORRETORES.map((c) => [c.id, c.nome]));
  const opps = OPPS.map(([id, pessoa, imovelId, corretorId, origem, criado, etapa, status, ultima, prox, ex]) => {
    const im = imoveis.find((u) => u.id === imovelId);
    const autor = corretorNome[corretorId];
    const ativ = [act(criado, 'Lead', `Lead cadastrado via ${origem}`, autor)];
    if (etapa >= 1) ativ.unshift(act(addDays(criado, 2), 'Ligação', 'Primeiro contato realizado. Interesse confirmado.', autor));
    if (etapa >= 2) ativ.unshift(act(addDays(criado, 6), 'Visita', 'Visita ao empreendimento com a família.', autor));
    if (etapa >= 3) ativ.unshift(act(addDays(criado, 12), 'Simulação', 'Simulação de financiamento apresentada (programa habitacional).', autor));
    if (etapa >= 5) ativ.unshift(act(addDays(criado, 25), 'Proposta', 'Proposta formal enviada com tabela vigente.', autor));
    if (ex.reserva) ativ.unshift(act(ex.reserva.data, 'Reserva', `Reserva ${ex.reserva.status.toLowerCase()}`, ex.reserva.por));
    if (status === 'Ganha') ativ.unshift(act(ex.venda, 'Venda', 'Venda confirmada pela administração.', 'Helena Rocha'));
    if (status === 'Perdida') ativ.unshift(act(ultima, 'Perda', ex.motivo, autor));
    return {
      id, cliente: pessoa, imovelId, valor: im ? im.valor : 240000, corretorId, criadoPor: corretorId, origem, criadoEm: criado, etapa, etapaMax: ex.etapaMax ?? etapa, status,
      ultimaInteracao: ultima, proxima: prox ? { txt: prox[0], data: prox[1] } : null, atividades: ativ,
      obs: status === 'Ganha' ? 'Cliente acompanha a obra pelo portal.' : etapa >= 5 ? 'Cliente prioriza entrega até o fim de 2027.' : '',
      reserva: ex.reserva || (status === 'Ganha' ? { status: 'Aprovada', data: addDays(ex.venda, -10), por: 'Helena Rocha' } : null),
      docsValidados: status === 'Ganha', venda: ex.venda || null, clienteId: ex.clienteId || null, motivo: ex.motivo || '',
    };
  });

  // documentos vinculados às oportunidades e materiais comerciais (fora das obras)
  const docs = [];
  const addDoc = (o) => docs.push(normalizeDoc({ versao: 'v1', tamanho: '0,6 MB', visibilidade: 'interno', ...o }));
  const docStatusFor = { 'OP-011': ['Recebido', 'Pendente', 'Pendente', 'Pendente'], 'OP-012': ['Aprovado', 'Aprovado', 'Recebido', 'Em análise'], 'OP-013': ['Recebido', 'Recebido', 'Pendente', 'Pendente'], 'OP-010': ['Recebido', 'Recebido', 'Pendente', 'Em análise'] };
  Object.entries(docStatusFor).forEach(([oppId, sts]) => {
    const op = opps.find((x) => x.id === oppId);
    OPP_DOC_TYPES.forEach((t, k) => addDoc({ id: `${oppId}-DOC${k}`, nome: `${t} — ${op.cliente.nome}`, grupo: 'Documentos pessoais dos clientes', categoria: 'Documentos do cliente', status: sts[k], data: addDays(op.criadoEm, 14 + k), resp: corretorNome[op.corretorId], oppId, clienteId: op.clienteId, imovelId: op.imovelId, tipoOpp: t, autorCorretorId: op.corretorId, perfis: [...GROUP_PERFIS['Documentos pessoais dos clientes'], 'Corretor'] }));
    if (op.reserva) addDoc({ id: `${oppId}-RES`, nome: `Ficha de reserva — ${op.imovelId}`, grupo: 'Documentos comerciais', categoria: 'Contratos', status: op.reserva.status === 'Aprovada' ? 'Aprovado' : 'Em análise', data: op.reserva.data, resp: corretorNome[op.corretorId], oppId, imovelId: op.imovelId, autorCorretorId: op.corretorId });
  });
  addDoc({ id: 'COM-01', nome: 'Tabela de preços — dezembro/2026', grupo: 'Documentos comerciais', categoria: 'Comercial', status: 'Aprovado', data: '2026-12-01', resp: 'Comercial LARCERTO', versao: 'v3' });
  addDoc({ id: 'COM-02', nome: 'Modelo de proposta comercial', grupo: 'Documentos comerciais', categoria: 'Comercial', status: 'Aprovado', data: '2026-09-10', resp: 'Comercial LARCERTO' });
  addDoc({ id: 'COM-03', nome: 'Política de comissionamento de parceiros', grupo: 'Documentos comerciais', categoria: 'Comercial', status: 'Aprovado', data: '2026-06-01', resp: 'Diretoria' });
  addDoc({ id: 'FIN-01', nome: 'Fluxo de caixa consolidado — novembro/2026', grupo: 'Documentos financeiros', categoria: 'Comprovantes', status: 'Aprovado', data: '2026-12-05', resp: 'Financeiro' });
  addDoc({ id: 'FIN-02', nome: 'Relatório de comissões — 4º trimestre', grupo: 'Documentos financeiros', categoria: 'Comprovantes', status: 'Em análise', data: '2026-12-15', resp: 'Financeiro' });

  // comissões
  const pctOf = Object.fromEntries(CORRETORES.map((c) => [c.id, c.pct]));
  const comStatus = { 'OP-004': ['Paga', '2025-11-20'], 'OP-003': ['Paga', '2026-02-20'], 'OP-001': ['Aprovada', null], 'OP-002': ['Em aprovação', null] };
  const comissoes = Object.entries(comStatus).map(([oppId, [st, pago]], k) => {
    const op = opps.find((x) => x.id === oppId);
    return { id: `CM-${k + 1}`, oppId, corretorId: op.corretorId, base: op.valor, pct: pctOf[op.corretorId], valor: Math.round(op.valor * pctOf[op.corretorId] / 100), status: st, previsao: pago || (st === 'Aprovada' ? '2026-12-28' : '2027-01-10'), pagoEm: pago, criadaEm: op.venda };
  });

  // lançamentos financeiros (sem duplicar os custos já registrados nas obras)
  const lanc = [];
  let n = 1;
  const L = (o) => lanc.push({ id: `LF-${String(n++).padStart(3, '0')}`, pagamento: null, status: 'Ativo', ...o });
  opps.filter((o) => o.status === 'Ganha').forEach((op) => {
    const im = imoveis.find((u) => u.id === op.imovelId);
    const ob = base.obras.find((o) => o.id === im.obraId);
    salePlan(op, im, ob).forEach((p) => L(p));
  });
  // parcela em atraso (demonstra contas a receber vencidas)
  const late = lanc.find((l) => l.oppId === 'OP-002' && l.categoria === 'Venda — entrada' && l.vencimento >= '2026-12-01' && l.vencimento < TODAY);
  if (late) late.pagamento = null;
  const months = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03'];
  const adm = [['Aluguel do escritório', 'Administrativo', 4800, '05', 'Imobiliária Centro (demo)'], ['Folha administrativa', 'Administrativo', 18500, '05', 'Equipe interna'], ['Marketing e mídia', 'Marketing', 6200, '15', 'Agência Parceira (demo)'], ['Contabilidade', 'Administrativo', 2300, '10', 'Contábil Agreste (demo)']];
  months.forEach((m) => adm.forEach(([d, cat, v, day, f]) => {
    const venc = `${m}-${day}`;
    L({ tipo: 'despesa', categoria: cat, centro: cat === 'Marketing' ? 'Marketing' : 'Administrativo', descricao: `${d} — ${m.slice(5)}/${m.slice(0, 4)}`, valor: v, vencimento: venc, pagamento: venc < '2026-12-15' ? venc : null, fornecedor: f, obraId: null });
  }));
  base.obras.forEach((o) => {
    L({ tipo: 'despesa', categoria: 'Documentação', centro: `Obra ${o.id}`, descricao: `Alvará, taxas e cartório — ${o.id}`, valor: 3400, vencimento: addDays(o.inicio, -10), pagamento: addDays(o.inicio, -10), fornecedor: 'Prefeitura e cartório', obraId: o.id });
  });
  L({ tipo: 'despesa', categoria: 'Documentação', centro: 'Obra LC-004', descricao: 'Habite-se e averbação — LC-004', valor: 2100, vencimento: '2027-01-08', fornecedor: 'Prefeitura e cartório', obraId: 'LC-004' });
  L({ tipo: 'despesa', categoria: 'Serviços', centro: 'Obra LC-002', descricao: 'Sondagem complementar — LC-002', valor: 2850, vencimento: '2026-12-12', fornecedor: 'Topografia Agreste (demo)', obraId: 'LC-002' });
  comissoes.forEach((c) => L(commissionEntry(c, opps, imoveis)));

  const fornecedores = [
    ['Casa do Construtor Agreste (demo)', 'Materiais'], ['Cimentos Nordeste (demo)', 'Materiais'], ['Aço Forte AL (demo)', 'Materiais'], ['Cerâmica Arapiraca (demo)', 'Materiais'],
    ['Empreiteira Ferreira (demo)', 'Mão de obra'], ['Equipe própria LARCERTO', 'Mão de obra'], ['Topografia Agreste (demo)', 'Serviços'], ['Laboratório Concreto+ (demo)', 'Serviços'],
    ['Loc Máquinas AL (demo)', 'Equipamentos'], ['Prefeitura e cartório', 'Documentação'], ['Agência Parceira (demo)', 'Marketing'], ['Contábil Agreste (demo)', 'Administrativo'], ['Imobiliária Centro (demo)', 'Administrativo'],
  ].map(([nome, cat], k) => ({ id: `FO-${k + 1}`, nome, categoria: cat, cnpj: `00.000.000/0001-${String(k + 10).padStart(2, '0')}`, contato: `(82) 90000-3${String(k + 10).padStart(3, '0')}`, ativo: true }));

  return {
    corretores: CORRETORES, imoveis, opps, docs, comissoes, lancamentos: lanc, fornecedores,
    config: { saldoInicial: 900000, saldoData: '2025-10-01', comissaoPadrao: 3, metaAnual: 1200000, ano: '2026' },
    materiais: [
      { id: 'MT-1', tipo: 'Catálogo', titulo: 'Catálogo Casa Certa 2026', desc: 'Modelos, áreas e acabamentos', exclusivo: false },
      { id: 'MT-2', tipo: 'Apresentação', titulo: 'Apresentação comercial LARCERTO', desc: 'Institucional + diferenciais de transparência', exclusivo: false },
      { id: 'MT-3', tipo: 'Planta humanizada', titulo: 'Planta humanizada — Casa Certa 2Q', desc: '52,4 m² · 2 quartos', exclusivo: false, quartos: 2 },
      { id: 'MT-4', tipo: 'Planta humanizada', titulo: 'Planta humanizada — Casa Certa 3Q', desc: '61,8 m² · 3 quartos', exclusivo: false, quartos: 3 },
      { id: 'MT-5', tipo: 'Criativo', titulo: 'Kit de criativos para stories', desc: '6 artes 1080×1920 com espaço para contato', exclusivo: true },
      { id: 'MT-6', tipo: 'Vídeo', titulo: 'Tour da obra com câmeras (simulado)', desc: '45 s · formato vertical', exclusivo: true },
      { id: 'MT-7', tipo: 'Institucional', titulo: 'Sobre a LARCERTO', desc: 'Essência: certeza. Pilares, história e números', exclusivo: false },
      { id: 'MT-8', tipo: 'Exclusivo', titulo: 'Roteiro de atendimento do corretor', desc: 'Objeções frequentes e argumentos', exclusivo: true },
    ],
  };
}

// plano de recebimento de uma venda: sinal 10%, entrada 10% em 6x, repasse do financiamento 80%
export function salePlan(op, im, ob, cfg = {}) {
  const sinalPct = cfg.sinal ?? 10, entPct = cfg.entrada ?? 10, parcelas = cfg.parcelas ?? 6;
  const venda = op.venda;
  const repasseData = ob?.entrega?.data || (ob ? addDays(ob.previsao, 14) : addDays(venda, 380));
  const centro = ob ? `Obra ${ob.id}` : 'Comercial';
  const base = { tipo: 'receita', centro, oppId: op.id, obraId: ob?.id || null, fornecedor: op.cliente.nome };
  const out = [];
  const paid = (d) => (d <= TODAY && !(op.id === 'OP-002' && d >= '2026-12-01') ? d : null);
  const sd = addDays(venda, 5);
  out.push({ ...base, categoria: 'Venda — sinal', descricao: `Sinal ${sinalPct}% — ${im.id} · ${op.cliente.nome}`, valor: Math.round(op.valor * sinalPct / 100), vencimento: sd, pagamento: paid(sd) });
  for (let k = 1; k <= parcelas; k++) {
    const d = iso(new Date(pd(venda).getFullYear(), pd(venda).getMonth() + k, 10));
    out.push({ ...base, categoria: 'Venda — entrada', descricao: `Entrada ${k}/${parcelas} — ${im.id} · ${op.cliente.nome}`, valor: Math.round(op.valor * entPct / 100 / parcelas), vencimento: d, pagamento: paid(d) });
  }
  out.push({ ...base, categoria: 'Venda — repasse do financiamento', descricao: `Repasse do financiamento ${100 - sinalPct - entPct}% — ${im.id}`, valor: Math.round(op.valor * (100 - sinalPct - entPct) / 100), vencimento: repasseData, pagamento: null });
  return out;
}
export function commissionEntry(c, opps, imoveis) {
  const op = opps.find((x) => x.id === c.oppId); const im = imoveis.find((u) => u.id === op.imovelId);
  return { id: `LF-C${c.id}`, tipo: 'despesa', categoria: 'Comissões', centro: im?.obraId ? `Obra ${im.obraId}` : 'Comercial', descricao: `Comissão ${c.pct}% — ${op.id} · ${im?.id}`, valor: c.valor, vencimento: c.previsao, pagamento: c.status === 'Paga' ? c.pagoEm : null, fornecedor: c.corretorId, obraId: im?.obraId || null, comissaoId: c.id, status: c.status === 'Cancelada' ? 'Cancelado' : 'Ativo' };
}

export function buildDB() {
  const base = buildBaseDB();
  base.obras.forEach((o) => { o.docs = o.docs.map((d) => normalizeDoc(d, { clienteId: o.clienteIds[0] || null, imovelId: UNITS.find((u) => u[11] === o.id)?.[0] || null })); });
  return { ...base, ...buildCommercial(base), v: DB_VERSION };
}

// Migração não destrutiva: mantém tudo o que o navegador já tinha e só acrescenta o que falta.
export function migrate(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.obras)) return buildDB();
  if (d.v === DB_VERSION) return d;
  const fresh = buildDB();
  const out = { ...d };
  out.obras = d.obras.map((o) => ({ ...o, docs: (o.docs || []).map((doc) => normalizeDoc(doc, { clienteId: o.clienteIds?.[0] || null })) }));
  ['corretores', 'imoveis', 'opps', 'docs', 'comissoes', 'lancamentos', 'fornecedores', 'config', 'materiais'].forEach((k) => { if (out[k] == null) out[k] = fresh[k]; });
  out.v = DB_VERSION;
  return out;
}

// ---------------- Consultas ----------------
export const allDocs = (db) => [...db.obras.flatMap((o) => o.docs.map((d) => ({ ...d, obraId: d.obraId || o.id }))), ...db.docs];
export function findDocRef(db, id) {
  for (const o of db.obras) { const d = o.docs.find((x) => x.id === id); if (d) return d; }
  return db.docs.find((x) => x.id === id);
}
// quem pode ver o documento (regra demonstrativa)
export function canSeeDoc(d, ctx) {
  if (ctx.kind === 'cliente') return d.visibilidade === 'cliente' && (ctx.obras.includes(d.obraId) || d.clienteId === ctx.clienteId);
  if (ctx.kind === 'corretor') {
    const mine = (d.oppId && ctx.oppIds.includes(d.oppId)) || d.autorCorretorId === ctx.corretorId;
    if (d.grupo === 'Documentos pessoais dos clientes' || d.oppId) return mine;
    return d.perfis.includes('Corretor') && !d.obraId;
  }
  return ctx.role === 'Administrador' || d.perfis.includes(ctx.role);
}
export const oppsOfBroker = (db, cid) => db.opps.filter((o) => o.corretorId === cid || o.criadoPor === cid);
export const brokerName = (db, id) => db.corretores.find((c) => c.id === id)?.nome || '—';

export function saleValueOfObra(db, obraId) {
  const im = db.imoveis.find((u) => u.obraId === obraId);
  const op = im && db.opps.find((o) => o.imovelId === im.id && o.status === 'Ganha');
  return { imovel: im, opp: op, valor: op?.valor || 0 };
}
export function obraFinance(db, o) {
  const fs = finSummary(o);
  const { valor, opp, imovel } = saleValueOfObra(db, o.id);
  const by = (c) => o.fin.filter((m) => m.categoria === c).reduce((a, m) => a + m.valor, 0);
  const lc = db.lancamentos.filter((l) => l.obraId === o.id && l.tipo === 'despesa' && l.status !== 'Cancelado');
  const doc = lc.filter((l) => l.categoria === 'Documentação').reduce((a, l) => a + l.valor, 0);
  const servExtra = lc.filter((l) => l.categoria === 'Serviços').reduce((a, l) => a + l.valor, 0);
  const com = db.comissoes.filter((c) => c.oppId === opp?.id && c.status !== 'Cancelada').reduce((a, c) => a + c.valor, 0);
  const realizado = fs.pago + fs.aVencer;
  const prog = obraProgress(o) / 100;
  const projetado = prog >= 1 ? realizado : Math.max(o.orcamento, prog > 0.05 ? realizado / prog : o.orcamento);
  const resultado = valor - projetado - doc - servExtra - com;
  return {
    venda: valor, opp, imovel, orc: o.orcamento, realizado, projetado, materiais: by('Materiais'), maoObra: by('Mão de obra'),
    servicos: by('Serviços') + by('Equipamentos') + servExtra, documentacao: doc, comissoes: com, resultado,
    margem: valor ? (resultado / valor) * 100 : null, desvio: ((projetado - o.orcamento) / o.orcamento) * 100, fs,
  };
}

// fluxo consolidado: custos das obras (o.fin) + lançamentos gerenciais, sem duplicação
export function cashEntries(db) {
  const obraCosts = db.obras.flatMap((o) => o.fin.map((m) => ({ id: m.id, tipo: 'despesa', categoria: m.categoria, centro: `Obra ${o.id}`, descricao: m.desc, valor: m.valor, vencimento: m.data, pagamento: m.status === 'Pago' ? m.data : null, fornecedor: m.fornecedor, obraId: o.id, origem: 'obra', status: 'Ativo' })));
  return [...obraCosts, ...db.lancamentos.map((l) => ({ ...l, origem: 'gerencial' }))];
}
export function cashBalance(db, until = TODAY) {
  return cashEntries(db).filter((e) => e.status !== 'Cancelado' && e.pagamento && e.pagamento <= until).reduce((a, e) => a + (e.tipo === 'receita' ? e.valor : -e.valor), db.config.saldoInicial);
}
export function remainingObraProjection(db) {
  // custo ainda não lançado das obras ativas, distribuído mensalmente até a previsão (projeção, não é lançamento)
  const out = [];
  db.obras.forEach((o) => {
    if (obraProgress(o) >= 100) return;
    const f = obraFinance(db, o);
    const rest = Math.max(0, f.projetado - f.realizado);
    const months = Math.max(1, Math.round(diffDays(TODAY, o.previsao) / 30));
    for (let k = 1; k <= months; k++) {
      const d = iso(new Date(pd(TODAY).getFullYear(), pd(TODAY).getMonth() + k, 20));
      out.push({ obraId: o.id, data: d, valor: rest / months });
    }
  });
  return out;
}

// ---------------- Ações do fluxo comercial ----------------
const now = () => `${TODAY} ${new Date().toTimeString().slice(0, 5)}`;
const pushAct = (op, tipo, txt, autor) => { op.atividades.unshift(act(TODAY, tipo, txt, autor)); op.ultimaInteracao = TODAY; };

export function newOpp(d, f, autor) {
  const n = d.opps.reduce((m, o) => Math.max(m, Number(o.id.slice(3))), 0) + 1;
  const im = d.imoveis.find((u) => u.id === f.imovelId);
  const op = {
    id: `OP-${String(n).padStart(3, '0')}`, cliente: { nome: f.nome, tel: f.tel, email: f.email, renda: Number(f.renda) || 0, cpf: '' }, imovelId: f.imovelId || null,
    valor: Number(f.valor) || im?.valor || 0, corretorId: f.corretorId, criadoPor: f.criadoPor || f.corretorId, origem: f.origem, criadoEm: TODAY, etapa: 0, etapaMax: 0, status: 'Ativa',
    ultimaInteracao: TODAY, proxima: f.proxima ? { txt: f.proxima, data: f.proximaData || addDays(TODAY, 2) } : null, atividades: [act(TODAY, 'Lead', `Lead cadastrado via ${f.origem}`, autor)],
    obs: f.obs || '', reserva: null, docsValidados: false, venda: null, clienteId: null, motivo: '',
  };
  d.opps.unshift(op);
  d.activity.unshift({ t: now(), txt: `${autor} cadastrou o lead ${op.id} (${f.nome})`, obraId: op.id });
  return op;
}
export function moveOpp(d, id, etapa, autor, isAdmin) {
  const op = d.opps.find((o) => o.id === id);
  if (!op || op.status !== 'Ativa') return { ok: false, msg: 'Oportunidade encerrada.' };
  if (etapa === 7) return { ok: false, msg: 'A venda é concluída pela administração em "Confirmar venda", após reserva aprovada e documentação validada.' };
  if (etapa >= RESERVA_MIN_STAGE + 1 && !op.imovelId) return { ok: false, msg: 'Vincule um imóvel antes de avançar para documentação.' };
  const from = op.etapa;
  op.etapa = etapa; op.etapaMax = Math.max(op.etapaMax, etapa);
  pushAct(op, 'Etapa', `Movida de "${CRM_STAGES[from]}" para "${CRM_STAGES[etapa]}"`, autor);
  return { ok: true };
}
export function requestReserva(d, id, autor) {
  const op = d.opps.find((o) => o.id === id); const im = d.imoveis.find((u) => u.id === op.imovelId);
  if (!im) return { ok: false, msg: 'Vincule um imóvel à oportunidade.' };
  if (im.status !== 'Disponível') return { ok: false, msg: `A unidade ${im.id} está ${im.status.toLowerCase()}.` };
  if (op.etapa < RESERVA_MIN_STAGE) return { ok: false, msg: 'A reserva pode ser solicitada a partir da etapa de proposta e negociação.' };
  if (d.opps.some((o) => o.id !== id && o.imovelId === im.id && o.reserva?.status === 'Solicitada')) return { ok: false, msg: 'Já existe uma solicitação de reserva para esta unidade.' };
  op.reserva = { status: 'Solicitada', data: TODAY, por: autor };
  pushAct(op, 'Reserva', `Reserva da unidade ${im.id} solicitada`, autor);
  d.activity.unshift({ t: now(), txt: `${autor} solicitou reserva de ${im.id} (${op.id})`, obraId: op.id });
  return { ok: true };
}
export function decideReserva(d, id, aprovar, autor, motivo = '') {
  const op = d.opps.find((o) => o.id === id); const im = d.imoveis.find((u) => u.id === op.imovelId);
  if (aprovar) {
    if (im.status !== 'Disponível') return { ok: false, msg: `Unidade ${im.id} não está disponível.` };
    op.reserva = { status: 'Aprovada', data: TODAY, por: autor }; im.status = 'Reservado'; im.corretorId = op.corretorId;
    pushAct(op, 'Reserva', `Reserva aprovada. Unidade ${im.id} reservada.`, autor);
  } else {
    op.reserva = { status: 'Recusada', data: TODAY, por: autor, motivo };
    pushAct(op, 'Reserva', `Reserva recusada${motivo ? `: ${motivo}` : ''}`, autor);
  }
  return { ok: true };
}
export const oppDocs = (d, id) => d.docs.filter((x) => x.oppId === id);
export function validateDocs(d, id, autor) {
  const op = d.opps.find((o) => o.id === id);
  const docs = oppDocs(d, id).filter((x) => x.tipoOpp);
  const missing = OPP_DOC_TYPES.filter((t) => !docs.some((x) => x.tipoOpp === t && x.status === 'Aprovado'));
  if (missing.length) return { ok: false, msg: `Faltam aprovar: ${missing.join(', ')}.` };
  op.docsValidados = true;
  pushAct(op, 'Documentação', 'Documentação do comprador validada.', autor);
  return { ok: true };
}
export function setDocStatus(d, docId, status, autor) {
  const doc = findDocRef(d, docId); if (!doc) return;
  doc.historico.unshift({ data: TODAY, autor, acao: `Status: ${doc.status} → ${status}` });
  doc.status = status; doc.nota = '';
}
export function saleChecks(d, op) {
  const im = d.imoveis.find((u) => u.id === op.imovelId);
  return [
    { ok: !!im, txt: 'Imóvel vinculado' },
    { ok: op.reserva?.status === 'Aprovada', txt: 'Reserva aprovada pela administração' },
    { ok: op.docsValidados, txt: 'Documentação do comprador validada' },
  ];
}
export function confirmSale(d, id, autor, cfg = {}) {
  const op = d.opps.find((o) => o.id === id);
  if (saleChecks(d, op).some((c) => !c.ok)) return { ok: false, msg: 'Conclua a reserva e a validação da documentação antes de confirmar a venda.' };
  const im = d.imoveis.find((u) => u.id === op.imovelId);
  const cor = d.corretores.find((c) => c.id === op.corretorId);
  op.valor = Number(cfg.valor) || op.valor;
  op.etapa = 7; op.etapaMax = 7; op.status = 'Ganha'; op.venda = TODAY; op.proxima = null;
  im.status = 'Vendido';
  // cliente com acesso ao portal (reaproveita o cadastro, se já existir)
  let cl = d.clientes.find((c) => c.id === op.clienteId) || d.clientes.find((c) => c.email && c.email === op.cliente.email);
  if (!cl) {
    const n = d.clientes.reduce((m, c) => Math.max(m, Number(c.id.slice(3))), 0) + 1;
    cl = { id: `CL-${String(n).padStart(2, '0')}`, nome: op.cliente.nome, email: op.cliente.email, tel: op.cliente.tel, cpf: op.cliente.cpf || '—', obras: [], contrato: 'Ativo', portal: true, convite: TODAY, historico: [] };
    d.clientes.push(cl);
  }
  cl.contrato = 'Ativo'; cl.portal = true; cl.convite = TODAY;
  cl.historico.unshift({ data: TODAY, canal: 'Plataforma', assunto: `Venda ${op.id} confirmada · acesso ao portal liberado`, status: 'Concluído' });
  op.clienteId = cl.id;
  // obra vinculada à unidade (cria em planejamento quando ainda não existe)
  let ob = im.obraId && d.obras.find((o) => o.id === im.obraId);
  if (!ob) {
    const n = d.obras.reduce((m, o) => Math.max(m, Number(o.id.slice(3))), 0) + 1;
    const ini = addDays(TODAY, 30);
    ob = newObra({ nome: im.empreendimento, empreendimento: im.empreendimento, endereco: im.endereco, lote: im.unidade, engenheiro: 'Rafael Tenório', inicio: ini, previsao: addDays(ini, 330), orcamento: Math.round(im.valor * 0.8 / 100) * 100, modelo: im.modelo, area: im.area, quartos: im.quartos, clienteIds: [] }, n);
    d.obras.push(ob); im.obraId = ob.id;
  }
  if (!ob.clienteIds.includes(cl.id)) ob.clienteIds.push(cl.id);
  if (!cl.obras.includes(ob.id)) cl.obras.push(ob.id);
  ob.docs.unshift(normalizeDoc({ id: `${ob.id}-CTR${Date.now() % 1000}`, nome: `Contrato de compra e venda — ${im.id}`, categoria: 'Contratos', status: 'Em análise', visibilidade: 'cliente', data: TODAY, resp: autor, obraId: ob.id, versao: 'v1', tamanho: '0,9 MB' }, { clienteId: cl.id, oppId: op.id, imovelId: im.id, nota: 'Aguardando assinatura' }));
  // documentos pessoais do comprador passam a ficar vinculados ao cliente
  oppDocs(d, op.id).forEach((x) => { x.clienteId = cl.id; });
  // recebimentos previstos e comissão
  salePlan(op, im, ob, cfg).forEach((p, k) => d.lancamentos.push({ id: `LF-${op.id}-${k}`, status: 'Ativo', ...p }));
  const pct = cor?.pct ?? d.config.comissaoPadrao;
  const c = { id: `CM-${d.comissoes.length + 1}${Date.now() % 100}`, oppId: op.id, corretorId: op.corretorId, base: op.valor, pct, valor: Math.round(op.valor * pct / 100), status: 'Em aprovação', previsao: addDays(TODAY, 30), pagoEm: null, criadaEm: TODAY };
  d.comissoes.push(c);
  d.lancamentos.push(commissionEntry(c, d.opps, d.imoveis));
  pushAct(op, 'Venda', `Venda confirmada. Imóvel ${im.id} vendido. Portal do comprador liberado.`, autor);
  d.notifs.unshift({ id: 'N' + Date.now(), obraId: ob.id, data: TODAY, tipo: 'etapa', titulo: 'Bem-vindo ao portal LARCERTO', texto: 'Sua compra foi confirmada. A partir de agora você acompanha sua obra, o cronograma e seus documentos por aqui.', lida: false });
  d.activity.unshift({ t: now(), txt: `Venda ${op.id} confirmada · ${im.id} vendido`, obraId: ob.id });
  return { ok: true, clienteId: cl.id, obraId: ob.id };
}
export function cancelDeal(d, id, autor, motivo) {
  const op = d.opps.find((o) => o.id === id); const im = d.imoveis.find((u) => u.id === op.imovelId);
  const wasSale = op.status === 'Ganha';
  if (im && im.status !== 'Disponível') { im.status = 'Disponível'; im.corretorId = null; }
  if (op.reserva) op.reserva = { ...op.reserva, status: 'Cancelada', motivo };
  if (wasSale) {
    d.lancamentos.forEach((l) => { if (l.oppId === op.id && !l.pagamento) l.status = 'Cancelado'; });
    d.comissoes.forEach((c) => { if (c.oppId === op.id && c.status !== 'Paga') { c.status = 'Cancelada'; const l = d.lancamentos.find((x) => x.comissaoId === c.id); if (l) l.status = 'Cancelado'; } });
    const cl = d.clientes.find((c) => c.id === op.clienteId);
    const ob = im?.obraId && d.obras.find((o) => o.id === im.obraId);
    if (ob && cl) { ob.clienteIds = ob.clienteIds.filter((x) => x !== cl.id); cl.obras = cl.obras.filter((x) => x !== ob.id); }
    if (cl && !cl.obras.length) { cl.portal = false; cl.contrato = 'Cancelado'; }
    cl?.historico.unshift({ data: TODAY, canal: 'Plataforma', assunto: `Venda ${op.id} cancelada: ${motivo}`, status: 'Concluído' });
  }
  op.status = 'Perdida'; op.motivo = motivo; op.proxima = null;
  pushAct(op, 'Cancelamento', `${wasSale ? 'Venda' : 'Negociação/reserva'} cancelada: ${motivo}`, autor);
  d.activity.unshift({ t: now(), txt: `${wasSale ? 'Venda' : 'Reserva'} ${op.id} cancelada por ${autor}`, obraId: im?.obraId || op.id });
  return { ok: true, wasSale };
}

// ---------------- Indicadores comerciais ----------------
export function crmKpis(db, opps = db.opps) {
  const ganhas = opps.filter((o) => o.status === 'Ganha');
  const perdidas = opps.filter((o) => o.status === 'Perdida');
  const ativas = opps.filter((o) => o.status === 'Ativa');
  const vgv = ganhas.reduce((a, o) => a + o.valor, 0);
  const mes = TODAY.slice(0, 7);
  return {
    total: opps.length, novosMes: opps.filter((o) => o.criadoEm.startsWith(mes)).length, ativas: ativas.length,
    negociacao: ativas.filter((o) => o.etapa >= 1).length, pipeline: ativas.reduce((a, o) => a + o.valor, 0),
    vendidos: ganhas.length, vgv, ticket: ganhas.length ? vgv / ganhas.length : 0,
    conversao: ganhas.length + perdidas.length ? (ganhas.length / (ganhas.length + perdidas.length)) * 100 : 0,
    conversaoLeads: opps.length ? (ganhas.length / opps.length) * 100 : 0,
  };
}
