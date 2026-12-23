import { buildDB, migrate, crmKpis, cashBalance, obraFinance, confirmSale, cancelDeal, requestReserva, decideReserva, moveOpp, newOpp, validateDocs, allDocs, canSeeDoc, finStatus } from '../src/biz.js';
import { buildBaseDB, obraProgress } from '../src/data.js';
const assert = (c, m) => { if (!c) { console.log('FALHA:', m); process.exitCode = 1; } else console.log('ok -', m); };
const d = buildDB();
assert(d.v === 2, 'versão 2');
assert(d.obras.map(obraProgress).join() === '68,32,92,100', 'progresso das obras preservado: ' + d.obras.map(obraProgress));
const k = crmKpis(d); assert(k.vendidos === 4 && k.total === 16, `kpis: ${k.vendidos} vendas / ${k.total} leads / VGV ${k.vgv}`);
assert(cashBalance(d) > 0, 'saldo positivo ' + Math.round(cashBalance(d)));
d.obras.forEach((o) => { const f = obraFinance(d, o); console.log('  ', o.id, 'venda', f.venda, 'margem', f.margem?.toFixed(1)); });
// v1 -> v2 (migração não destrutiva)
const v1 = buildBaseDB(); v1.v = 1; v1.obras[0].diario[0].atividades = 'EDITADO PELO USUÁRIO';
const m = migrate(JSON.parse(JSON.stringify(v1)));
assert(m.v === 2 && m.obras[0].diario[0].atividades === 'EDITADO PELO USUÁRIO' && m.opps.length && m.obras[0].docs[0].versoes, 'migração preserva dados e acrescenta módulos');
// fluxo completo com novo lead
const autor = 'Teste';
const op = newOpp(d, { nome: 'Fluxo Teste', tel: '82900000000', email: 'fluxo@t.demo', origem: 'Site', imovelId: 'UN-203', corretorId: 'CR-04' }, autor);
assert(oppVisible(d, op.id, 'CR-04') && !oppVisible(d, op.id, 'CR-01'), 'lead visível só para o corretor dono');
for (let i = 1; i <= 5; i++) moveOpp(d, op.id, i, autor);
assert(requestReserva(d, op.id, autor).ok, 'reserva solicitada');
assert(decideReserva(d, op.id, true, 'Adm').ok && d.imoveis.find((u) => u.id === 'UN-203').status === 'Reservado', 'reserva aprovada → reservado');
moveOpp(d, op.id, 6, autor);
assert(!validateDocs(d, op.id, 'Adm').ok, 'validação bloqueada sem documentos');
assert(!confirmSale(d, op.id, 'Adm').ok, 'venda bloqueada sem documentação');
d.opps.find((o) => o.id === op.id).docsValidados = true;
const r = confirmSale(d, op.id, 'Adm');
assert(r.ok && d.imoveis.find((u) => u.id === 'UN-203').status === 'Vendido', 'venda confirmada → vendido');
const lan = d.lancamentos.filter((l) => l.oppId === op.id);
assert(lan.length === 8 && d.comissoes.some((c) => c.oppId === op.id && c.status === 'Em aprovação'), 'recebimentos (8) e comissão registrados');
const cl = d.clientes.find((c) => c.id === r.clienteId);
assert(cl.portal && cl.obras.includes(r.obraId) && d.obras.find((o) => o.id === r.obraId).clienteIds.includes(cl.id), 'comprador com portal e obra vinculada');
cancelDeal(d, op.id, 'Adm', 'teste de cancelamento');
assert(d.imoveis.find((u) => u.id === 'UN-203').status === 'Disponível' && !cl.portal && d.lancamentos.filter((l) => l.oppId === op.id && !l.pagamento).every((l) => l.status === 'Cancelado') && d.comissoes.find((c) => c.oppId === op.id).status === 'Cancelada', 'cancelamento reverte imóvel, financeiro, comissão e portal');
// permissões de documentos
const docs = allDocs(d);
const fin = docs.filter((x) => x.grupo === 'Documentos financeiros');
assert(fin.every((x) => !canSeeDoc(x, { kind: 'staff', role: 'Engenheiro' })) && fin.every((x) => canSeeDoc(x, { kind: 'staff', role: 'Financeiro' })), 'docs financeiros restritos ao financeiro/adm');
const corr = docs.filter((x) => canSeeDoc(x, { kind: 'corretor', corretorId: 'CR-01', oppIds: d.opps.filter((o) => o.corretorId === 'CR-01').map((o) => o.id) }));
assert(corr.every((x) => x.grupo !== 'Documentos financeiros' && (!x.oppId || d.opps.find((o) => o.id === x.oppId).corretorId === 'CR-01')), `corretor vê ${corr.length} docs, nenhum financeiro ou de outro corretor`);
const cdocs = docs.filter((x) => canSeeDoc(x, { kind: 'cliente', obras: ['LC-002'], clienteId: 'CL-02' }));
assert(cdocs.every((x) => x.visibilidade === 'cliente' && (x.obraId === 'LC-002' || x.clienteId === 'CL-02')), `cliente vê só os seus (${cdocs.length})`);
function oppVisible(db, id, cid) { return db.opps.filter((o) => o.corretorId === cid || o.criadoPor === cid).some((o) => o.id === id); }
