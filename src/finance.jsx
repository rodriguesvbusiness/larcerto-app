import React, { useMemo, useState } from 'react';
import {
  Wallet, ArrowDownCircle, ArrowUpCircle, LineChart as LineIco, Landmark, Building2, Users, Percent, FileBarChart, Plus, Search, CheckCircle2, ShieldCheck, Download, Copy, AlertTriangle, Layers, Truck, BadgeCheck,
} from 'lucide-react';
import { ResponsiveContainer, ComposedChart, BarChart, Bar as RBar, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, ReferenceLine } from 'recharts';
import { TODAY, STAGES, pd, iso, addDays, obraProgress } from './data.js';
import { FIN_CATS, finStatus, cashEntries, cashBalance, remainingObraProjection, obraFinance, brokerName, RESERVA_MIN_STAGE } from './biz.js';
import { useStore, Pill, Bar, Modal, Empty, Field, Seg, Tabs, fmtBRL, fmtK, fmtDate, fmtShort, makePdf, downloadBlob, toCsv } from './ui.jsx';
import { FinPanel } from './admin.jsx';

const LIME = '#BEFA0D'; const DEEP = '#00522C'; const CAT_C = ['#BEFA0D', '#00522C', '#8CCBA8', '#898A8E', '#D9CFA8', '#2D6AA0', '#E59A1C', '#C83D2E'];
const monthKey = (d) => d.slice(0, 7);
const monthLbl = (m) => pd(m + '-01').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', '');
const monthsAround = (back, fwd) => Array.from({ length: back + fwd }).map((_, i) => { const t = pd(TODAY); return iso(new Date(t.getFullYear(), t.getMonth() - back + 1 + i, 1)).slice(0, 7); });

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="ctip"><b>{label}</b>{payload.map((p) => <span key={p.dataKey}><i style={{ background: p.color || p.payload.fill }} />{p.name}: {fmtBRL(p.value)}</span>)}</div>;
}
const GerencialNote = () => <div className="note"><ShieldCheck size={14} />Módulo gerencial: registros internos de previsão e realização. Não há integração bancária, emissão fiscal ou processamento de pagamentos.</div>;

function useEntries() {
  const { db } = useStore();
  return useMemo(() => cashEntries(db).map((e) => ({ ...e, st: finStatus(e), emp: db.obras.find((o) => o.id === e.obraId)?.empreendimento || (e.centro || '') })), [db]);
}

// ================= DASHBOARD FINANCEIRO =================
function FinDashboard() {
  const { db } = useStore();
  const all = useEntries();
  const [per, setPer] = useState('6m'); const [obra, setObra] = useState('Todas'); const [emp, setEmp] = useState('Todos'); const [cat, setCat] = useState('Todas'); const [st, setSt] = useState('Todos');
  const back = per === '3m' ? 3 : per === '12m' ? 12 : 6;
  const from = iso(new Date(pd(TODAY).getFullYear(), pd(TODAY).getMonth() - back + 1, 1));
  const to = iso(new Date(pd(TODAY).getFullYear(), pd(TODAY).getMonth() + back + 1, 0));
  const E = all.filter((e) => e.status !== 'Cancelado' && (obra === 'Todas' || e.obraId === obra) && (emp === 'Todos' || e.emp === emp) && (cat === 'Todas' || e.categoria === cat) && (st === 'Todos' || e.st === st));
  const sum = (arr) => arr.reduce((a, e) => a + e.valor, 0);
  const recReal = sum(E.filter((e) => e.tipo === 'receita' && e.pagamento && e.pagamento >= from && e.pagamento <= TODAY));
  const desReal = sum(E.filter((e) => e.tipo === 'despesa' && e.pagamento && e.pagamento >= from && e.pagamento <= TODAY));
  const recPrev = sum(E.filter((e) => e.tipo === 'receita' && !e.pagamento && e.vencimento <= to));
  const desPrev = sum(E.filter((e) => e.tipo === 'despesa' && !e.pagamento && e.vencimento <= to));
  const pagar = E.filter((e) => e.tipo === 'despesa' && !e.pagamento); const receber = E.filter((e) => e.tipo === 'receita' && !e.pagamento);
  const saldo = cashBalance(db);
  const proj = remainingObraProjection(db).filter((p) => obra === 'Todas' || p.obraId === obra);
  const months = monthsAround(back, back);
  let bal = cashBalance(db, iso(new Date(pd(from).getFullYear(), pd(from).getMonth(), 0)));
  const flow = months.map((m) => {
    const inM = (e) => monthKey(e.pagamento || e.vencimento) === m;
    const rec = sum(E.filter((e) => e.tipo === 'receita' && inM(e)));
    const des = sum(E.filter((e) => e.tipo === 'despesa' && inM(e))) + (m > TODAY.slice(0, 7) ? proj.filter((p) => monthKey(p.data) === m).reduce((a, p) => a + p.valor, 0) : 0);
    const recAll = sum(all.filter((e) => e.status !== 'Cancelado' && e.tipo === 'receita' && inM(e)));
    const desAll = sum(all.filter((e) => e.status !== 'Cancelado' && e.tipo === 'despesa' && inM(e))) + (m > TODAY.slice(0, 7) ? remainingObraProjection(db).filter((p) => monthKey(p.data) === m).reduce((a, p) => a + p.valor, 0) : 0);
    bal += recAll - desAll;
    return { m: monthLbl(m), Receitas: Math.round(rec), Despesas: Math.round(des), Caixa: Math.round(bal), futuro: m > TODAY.slice(0, 7) };
  });
  const byCat = FIN_CATS.despesa.map((c, i) => ({ name: c, value: sum(E.filter((e) => e.tipo === 'despesa' && e.categoria === c && (e.pagamento || e.vencimento) >= from && (e.pagamento || e.vencimento) <= to)), fill: CAT_C[i] })).filter((x) => x.value > 0);
  const rent = db.obras.map((o) => { const f = obraFinance(db, o); return { n: o.id, Margem: f.margem != null ? Number(f.margem.toFixed(1)) : 0, f, o }; }).filter((x) => x.f.venda);
  const resultado = recReal - desReal;
  const emps = [...new Set(db.obras.map((o) => o.empreendimento))];
  return (
    <div className="stack-l">
      <div className="filters">
        <Seg value={per} onChange={setPer} options={[{ v: '3m', l: '3 meses' }, { v: '6m', l: '6 meses' }, { v: '12m', l: '12 meses' }]} label="Período" />
        <select value={obra} onChange={(e) => setObra(e.target.value)} aria-label="Obra"><option>Todas</option>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.nome}</option>)}</select>
        <select value={emp} onChange={(e) => setEmp(e.target.value)} aria-label="Empreendimento"><option>Todos</option>{emps.map((x) => <option key={x}>{x}</option>)}</select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoria"><option>Todas</option>{[...FIN_CATS.receita, ...FIN_CATS.despesa].map((x) => <option key={x}>{x}</option>)}</select>
        <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option>Todos</option>{['Previsto', 'Atrasado', 'Pago', 'Recebido'].map((x) => <option key={x}>{x}</option>)}</select>
      </div>
      <div className="bento">
        <section className="c deep span4 kpi"><span className="k-l">Saldo disponível</span><b className="k-n">{fmtK(saldo)}</b><span className="xs op7">Saldo inicial demonstrativo + realizado até hoje</span></section>
        <section className="c span4 kpi"><span className="k-l">Resultado operacional de caixa ({per.replace('m', ' meses')})</span><b className={`k-n ${resultado < 0 ? 'bad-t' : 'ok-t'}`}>{fmtK(resultado)}</b><span className="xs muted">Realizado no período. Em fase de obra, os custos antecedem os repasses do financiamento.</span></section>
        <section className="c span4 trio">
          <div><ArrowUpCircle size={18} /><b className="sm">{fmtK(sum(receber))}</b><span>Contas a receber · {receber.filter((e) => e.st === 'Atrasado').length} atrasada(s)</span></div>
          <div className={pagar.some((e) => e.st === 'Atrasado') ? 'crit' : ''}><ArrowDownCircle size={18} /><b className="sm">{fmtK(sum(pagar))}</b><span>Contas a pagar · {pagar.filter((e) => e.st === 'Atrasado').length} atrasada(s)</span></div>
        </section>
        <div className="c span3 kpi"><span className="k-l">Receitas realizadas</span><b className="k-n sm ok-t">{fmtK(recReal)}</b></div>
        <div className="c span3 kpi"><span className="k-l">Receitas previstas</span><b className="k-n sm">{fmtK(recPrev)}</b><span className="xs muted">até {fmtShort(to)}</span></div>
        <div className="c span3 kpi"><span className="k-l">Despesas realizadas</span><b className="k-n sm">{fmtK(desReal)}</b></div>
        <div className="c span3 kpi"><span className="k-l">Despesas previstas</span><b className="k-n sm warn-t">{fmtK(desPrev)}</b><span className="xs muted">lançadas, até {fmtShort(to)}</span></div>
        <section className="c span8">
          <div className="c-h"><div><h3>Receitas x despesas e fluxo de caixa projetado</h3><p className="muted sm">Meses futuros incluem a projeção do custo restante das obras</p></div><div className="legend"><span><i style={{ background: LIME }} />Receitas</span><span><i style={{ background: 'var(--bar2)' }} />Despesas</span><span><i style={{ background: DEEP }} />Caixa</span></div></div>
          <div style={{ height: 270 }}>
            <ResponsiveContainer>
              <ComposedChart data={flow} margin={{ top: 6, right: 6, left: 6, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<Tip />} cursor={{ fill: 'var(--hover)' }} />
                <ReferenceLine x={monthLbl(TODAY.slice(0, 7))} stroke="var(--bad)" strokeDasharray="4 4" label={{ value: 'hoje', fill: 'var(--bad)', fontSize: 11, position: 'top' }} />
                <RBar dataKey="Receitas" fill={LIME} radius={[5, 5, 0, 0]} />
                <RBar dataKey="Despesas" fill="var(--bar2)" radius={[5, 5, 0, 0]} />
                <Line type="monotone" dataKey="Caixa" stroke="var(--lime-ink)" strokeWidth={2.4} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="c span4">
          <div className="c-h"><h3>Custos por categoria</h3></div>
          {byCat.length ? <><div style={{ height: 170 }}><ResponsiveContainer><PieChart><Pie data={byCat} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2} stroke="none">{byCat.map((c) => <Cell key={c.name} fill={c.fill} />)}</Pie><Tooltip content={<Tip />} /></PieChart></ResponsiveContainer></div>
            <div className="legend col">{byCat.map((c) => <span key={c.name}><i style={{ background: c.fill }} />{c.name}<b>{fmtK(c.value)}</b></span>)}</div></> : <Empty title="Sem custos no filtro" />}
        </section>
        <section className="c span12">
          <div className="c-h"><h3>Rentabilidade e margem bruta por obra</h3><span className="muted xs">venda contratada − custo projetado − documentação − serviços − comissões</span></div>
          <div className="rentgrid">
            {rent.map(({ n, f, o }) => (
              <div key={n} className="rent">
                <div className="row between"><b>{n}</b><span className={`num ${f.margem < 10 ? 'warn-t' : 'ok-t'}`}>{f.margem.toFixed(1).replace('.', ',')}%</span></div>
                <span className="xs muted">{o.nome} · {obraProgress(o)}% físico</span>
                <Bar value={Math.max(0, f.margem) * 4} h={6} tone={f.margem < 10 ? 'warn' : 'lime'} label="Margem" />
                <div className="rent-k"><span>Venda <b>{fmtK(f.venda)}</b></span><span>Custo proj. <b>{fmtK(f.projetado)}</b></span><span>Resultado <b>{fmtK(f.resultado)}</b></span></div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <GerencialNote />
    </div>
  );
}

// ================= CONTAS A PAGAR / RECEBER =================
function NewEntry({ open, onClose, tipo }) {
  const { db, update, toast } = useStore();
  const blank = { categoria: FIN_CATS[tipo][0], descricao: '', valor: '', vencimento: addDays(TODAY, 10), obraId: '', fornecedor: '', centro: 'Administrativo' };
  const [f, setF] = useState(blank); const [err, setErr] = useState({});
  React.useEffect(() => { if (open) { setF({ ...blank, categoria: FIN_CATS[tipo][tipo === 'despesa' ? 6 : 3] }); setErr({}); } }, [open, tipo]);
  const save = () => {
    const e = {}; if (f.descricao.trim().length < 4) e.descricao = 'Descreva o lançamento.'; if (!(Number(f.valor) > 0)) e.valor = 'Valor inválido.'; if (!f.vencimento) e.vencimento = 'Informe a data.';
    setErr(e); if (Object.keys(e).length) return;
    update((d) => { d.lancamentos.push({ id: `LF-N${Date.now() % 100000}`, tipo, categoria: f.categoria, centro: f.obraId ? `Obra ${f.obraId}` : f.centro, descricao: f.descricao, valor: Number(f.valor), vencimento: f.vencimento, pagamento: null, fornecedor: f.fornecedor, obraId: f.obraId || null, status: 'Ativo' }); });
    toast('Lançamento registrado', `${tipo === 'despesa' ? 'Conta a pagar' : 'Conta a receber'} · ${fmtBRL(Number(f.valor))}`); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={tipo === 'despesa' ? 'Nova conta a pagar' : 'Nova conta a receber'} footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" onClick={save}>Registrar</button></>}>
      <div className="form-g">
        <Field label="Descrição *" error={err.descricao}><input value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} /></Field>
        <Field label="Categoria"><select value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>{FIN_CATS[tipo].map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Valor (R$) *" error={err.valor}><input inputMode="decimal" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value })} /></Field>
        <Field label="Vencimento *" error={err.vencimento}><input type="date" value={f.vencimento} onChange={(e) => setF({ ...f, vencimento: e.target.value })} /></Field>
        <Field label="Obra (opcional)"><select value={f.obraId} onChange={(e) => setF({ ...f, obraId: e.target.value })}><option value="">Nenhuma</option>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}</select></Field>
        {!f.obraId && <Field label="Centro de custo"><select value={f.centro} onChange={(e) => setF({ ...f, centro: e.target.value })}>{['Administrativo', 'Comercial', 'Marketing'].map((c) => <option key={c}>{c}</option>)}</select></Field>}
        <Field label={tipo === 'despesa' ? 'Fornecedor' : 'Pagador'}><input list="fornlist" value={f.fornecedor} onChange={(e) => setF({ ...f, fornecedor: e.target.value })} /><datalist id="fornlist">{db.fornecedores.map((x) => <option key={x.id} value={x.nome} />)}</datalist></Field>
      </div>
    </Modal>
  );
}

function Contas({ tipo }) {
  const { db, update, toast } = useStore();
  const all = useEntries();
  const [q, setQ] = useState(''); const [st, setSt] = useState('Em aberto'); const [obra, setObra] = useState('Todas'); const [nw, setNw] = useState(false);
  const list = all.filter((e) => e.tipo === tipo && e.status !== 'Cancelado' && (st === 'Todos' || (st === 'Em aberto' ? !e.pagamento : st === 'Atrasado' ? e.st === 'Atrasado' : !!e.pagamento)) && (obra === 'Todas' || e.obraId === obra) && `${e.descricao} ${e.fornecedor} ${e.categoria}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => ((a.pagamento || a.vencimento) > (b.pagamento || b.vencimento) ? (st === 'Em aberto' ? 1 : -1) : st === 'Em aberto' ? -1 : 1));
  const settle = (e) => {
    update((d) => {
      if (e.origem === 'obra') { const m = d.obras.find((o) => o.id === e.obraId).fin.find((x) => x.id === e.id); m.status = 'Pago'; m.data = TODAY; }
      else { const l = d.lancamentos.find((x) => x.id === e.id); l.pagamento = TODAY; if (l.comissaoId) { const c = d.comissoes.find((x) => x.id === l.comissaoId); if (c) { c.status = 'Paga'; c.pagoEm = TODAY; } } }
    });
    toast(tipo === 'despesa' ? 'Pagamento registrado' : 'Recebimento registrado', `${e.descricao} · registro gerencial.`);
  };
  const total = list.reduce((a, e) => a + e.valor, 0);
  const atr = list.filter((e) => e.st === 'Atrasado');
  return (
    <div className="stack-l">
      <div className="bento">
        <div className="c span4 kpi"><span className="k-l">{st === 'Em aberto' ? (tipo === 'despesa' ? 'Total a pagar' : 'Total a receber') : 'Total no filtro'}</span><b className="k-n sm">{fmtBRL(total)}</b><span className="xs muted">{list.length} lançamento(s)</span></div>
        <div className={`c span4 kpi ${atr.length ? 'badk' : ''}`}><span className="k-l">Em atraso</span><b className={`k-n sm ${atr.length ? 'bad-t' : ''}`}>{fmtBRL(atr.reduce((a, e) => a + e.valor, 0))}</b><span className="xs muted">{atr.length} lançamento(s)</span></div>
        <div className="c span4 kpi"><span className="k-l">Próximos 30 dias</span><b className="k-n sm">{fmtBRL(list.filter((e) => !e.pagamento && e.vencimento >= TODAY && e.vencimento <= addDays(TODAY, 30)).reduce((a, e) => a + e.valor, 0))}</b></div>
      </div>
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar descrição, fornecedor…" aria-label="Buscar lançamentos" /></div>
        <Seg value={st} onChange={setSt} options={['Em aberto', 'Atrasado', tipo === 'despesa' ? 'Pago' : 'Recebido', 'Todos']} size="sm" label="Situação" />
        <select value={obra} onChange={(e) => setObra(e.target.value)} aria-label="Obra"><option>Todas</option>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}</select>
        <button className="btn pri push" onClick={() => setNw(true)}><Plus size={16} />Novo lançamento</button>
      </div>
      <div className="c pad0 scroll" style={{ maxHeight: 560 }}>
        {!list.length ? <Empty icon={Wallet} title="Nenhum lançamento" text="Nada neste filtro." /> : (
          <table className="tbl stack">
            <thead><tr><th>Vencimento</th><th>Descrição</th><th>Categoria</th><th>Centro de custo</th><th>{tipo === 'despesa' ? 'Fornecedor' : 'Pagador'}</th><th>Valor</th><th>Situação</th><th /></tr></thead>
            <tbody>{list.map((e) => <tr key={e.id}><td>{fmtDate(e.vencimento)}</td><td>{e.descricao}</td><td>{e.categoria}</td><td>{e.centro}</td><td className="muted">{e.categoria === 'Comissões' ? brokerName(db, e.fornecedor) : e.fornecedor}</td><td><b>{fmtBRL(e.valor)}</b></td><td><Pill>{e.st}</Pill></td><td>{!e.pagamento && <button className="btn ghost sm" onClick={() => settle(e)}><CheckCircle2 size={14} />{tipo === 'despesa' ? 'Baixar' : 'Receber'}</button>}</td></tr>)}</tbody>
          </table>
        )}
      </div>
      <GerencialNote />
      <NewEntry open={nw} onClose={() => setNw(false)} tipo={tipo} />
    </div>
  );
}

// ================= FLUXO DE CAIXA =================
function Fluxo() {
  const { db } = useStore();
  const all = useEntries().filter((e) => e.status !== 'Cancelado');
  const proj = remainingObraProjection(db);
  const months = monthsAround(4, 8);
  let bal = cashBalance(db, iso(new Date(pd(TODAY).getFullYear(), pd(TODAY).getMonth() - 3, 0)));
  const rows = months.map((m) => {
    const inM = (e) => monthKey(e.pagamento || e.vencimento) === m;
    const rec = all.filter((e) => e.tipo === 'receita' && inM(e)).reduce((a, e) => a + e.valor, 0);
    const des = all.filter((e) => e.tipo === 'despesa' && inM(e)).reduce((a, e) => a + e.valor, 0);
    const pj = m > TODAY.slice(0, 7) ? proj.filter((p) => monthKey(p.data) === m).reduce((a, p) => a + p.valor, 0) : 0;
    const ini = bal; bal += rec - des - pj;
    return { m, rec, des, pj, ini, fim: bal, fut: m > TODAY.slice(0, 7) };
  });
  const min = rows.reduce((a, r) => Math.min(a, r.fim), Infinity);
  return (
    <div className="stack-l">
      <div className="bento">
        <div className="c deep span4 kpi"><span className="k-l">Caixa hoje</span><b className="k-n">{fmtK(cashBalance(db))}</b></div>
        <div className="c span4 kpi"><span className="k-l">Caixa projetado em {monthLbl(months[months.length - 1])}</span><b className="k-n">{fmtK(rows[rows.length - 1].fim)}</b></div>
        <div className={`c span4 kpi ${min < 100000 ? 'badk' : ''}`}><span className="k-l">Menor saldo projetado</span><b className={`k-n ${min < 100000 ? 'bad-t' : ''}`}>{fmtK(min)}</b><span className="xs muted">{min < 100000 ? 'Atenção: avaliar capital de giro' : 'Dentro da margem de segurança'}</span></div>
        <section className="c span12">
          <div style={{ height: 250 }}>
            <ResponsiveContainer>
              <ComposedChart data={rows.map((r) => ({ m: monthLbl(r.m), Entradas: Math.round(r.rec), Saídas: Math.round(r.des + r.pj), Saldo: Math.round(r.fim) }))} margin={{ top: 10, right: 6, left: 6, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<Tip />} cursor={{ fill: 'var(--hover)' }} />
                <ReferenceLine x={monthLbl(TODAY.slice(0, 7))} stroke="var(--bad)" strokeDasharray="4 4" />
                <RBar dataKey="Entradas" fill={LIME} radius={[5, 5, 0, 0]} />
                <RBar dataKey="Saídas" fill="var(--bar2)" radius={[5, 5, 0, 0]} />
                <Area type="monotone" dataKey="Saldo" stroke="var(--lime-ink)" fill="var(--hover)" strokeWidth={2.4} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <div className="c pad0 scroll">
        <table className="tbl">
          <thead><tr><th>Mês</th><th>Saldo inicial</th><th>Entradas</th><th>Saídas lançadas</th><th>Projeção de obras</th><th>Saldo final</th><th /></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.m}><td><b>{monthLbl(r.m)}</b></td><td>{fmtBRL(r.ini)}</td><td className="ok-t">{fmtBRL(r.rec)}</td><td>{fmtBRL(r.des)}</td><td className="muted">{r.pj ? fmtBRL(r.pj) : '—'}</td><td><b className={r.fim < 0 ? 'bad-t' : ''}>{fmtBRL(r.fim)}</b></td><td>{r.fut ? <Pill tone="mute">Projetado</Pill> : <Pill tone="ok">Realizado</Pill>}</td></tr>)}</tbody>
        </table>
      </div>
      <GerencialNote />
    </div>
  );
}

// ================= ORÇAMENTOS DE OBRAS =================
function Orcamentos() {
  const { db } = useStore();
  const [open, setOpen] = useState(null);
  return (
    <div className="stack-m">
      {db.obras.map((o) => {
        const f = obraFinance(db, o); const isOpen = open === o.id;
        return (
          <section key={o.id} className="c">
            <button className="unbtn orc-h" onClick={() => setOpen(isOpen ? null : o.id)} aria-expanded={isOpen}>
              <div><b>{o.id} · {o.nome}</b><span className="xs muted block">{obraProgress(o)}% físico · {o.status}</span></div>
              <div className="orc-k"><span>Orçado<b>{fmtK(f.orc)}</b></span><span>Realizado<b>{fmtK(f.realizado)}</b></span><span>Projetado<b>{fmtK(f.projetado)}</b></span><span>Desvio<b className={f.desvio > 3 ? 'bad-t' : 'ok-t'}>{f.desvio > 0 ? '+' : ''}{f.desvio.toFixed(1).replace('.', ',')}%</b></span></div>
            </button>
            <div className="orc-bar"><i style={{ width: Math.min(100, (f.realizado / f.orc) * 100) + '%' }} /><em style={{ left: Math.min(100, (f.projetado / f.orc) * 100) + '%' }} title="Projetado" /></div>
            {isOpen && (
              <table className="tbl" style={{ marginTop: 10 }}>
                <thead><tr><th>Etapa</th><th>Orçado</th><th>Realizado</th><th>%</th></tr></thead>
                <tbody>{STAGES.map((s) => { const b = (o.orcamento * s.peso) / 100; const r = o.fin.filter((m) => m.etapa === s.key).reduce((a, m) => a + m.valor, 0); return <tr key={s.key}><td>{s.nome}</td><td>{fmtBRL(b)}</td><td>{fmtBRL(r)}</td><td style={{ minWidth: 120 }}><div className="row gap-s"><Bar value={(r / b) * 100} h={6} tone={r > b * 1.03 ? 'warn' : 'lime'} /><span className="xs">{Math.round((r / b) * 100)}%</span></div></td></tr>; })}</tbody>
              </table>
            )}
          </section>
        );
      })}
    </div>
  );
}

// ================= CENTROS DE CUSTO =================
function Centros() {
  const all = useEntries().filter((e) => e.status !== 'Cancelado');
  const centros = [...new Set(all.map((e) => e.centro))].sort();
  const rows = centros.map((c) => { const L = all.filter((e) => e.centro === c); const r = L.filter((e) => e.tipo === 'receita' && e.pagamento).reduce((a, e) => a + e.valor, 0); const dp = L.filter((e) => e.tipo === 'despesa' && e.pagamento).reduce((a, e) => a + e.valor, 0); const ab = L.filter((e) => !e.pagamento).reduce((a, e) => a + (e.tipo === 'receita' ? e.valor : -e.valor), 0); return { c, r, dp, ab, res: r - dp, n: L.length }; });
  const maxD = Math.max(...rows.map((x) => x.dp));
  return (
    <div className="c pad0 scroll">
      <table className="tbl stack">
        <thead><tr><th>Centro de custo</th><th>Lançamentos</th><th>Receitas realizadas</th><th>Despesas realizadas</th><th>Peso nas despesas</th><th>Resultado realizado</th><th>Em aberto (líquido)</th></tr></thead>
        <tbody>{rows.map((x) => <tr key={x.c}><td><b>{x.c}</b></td><td>{x.n}</td><td className="ok-t">{fmtBRL(x.r)}</td><td>{fmtBRL(x.dp)}</td><td style={{ minWidth: 120 }}><Bar value={(x.dp / maxD) * 100} h={6} /></td><td><b className={x.res < 0 ? 'bad-t' : 'ok-t'}>{fmtBRL(x.res)}</b></td><td>{fmtBRL(x.ab)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

// ================= FORNECEDORES =================
function Fornecedores() {
  const { db, update, toast } = useStore();
  const all = useEntries();
  const [q, setQ] = useState(''); const [add, setAdd] = useState(false); const [f, setF] = useState({ nome: '', categoria: 'Materiais', cnpj: '', contato: '' }); const [err, setErr] = useState({});
  const list = db.fornecedores.filter((x) => `${x.nome} ${x.categoria}`.toLowerCase().includes(q.toLowerCase()));
  const save = () => { const e = {}; if (f.nome.trim().length < 3) e.nome = 'Informe o nome.'; if (f.cnpj.replace(/\D/g, '').length < 14) e.cnpj = 'CNPJ com 14 dígitos.'; setErr(e); if (Object.keys(e).length) return; update((d) => { d.fornecedores.push({ id: `FO-${d.fornecedores.length + 1}`, ...f, ativo: true }); }); toast('Fornecedor cadastrado'); setAdd(false); setF({ nome: '', categoria: 'Materiais', cnpj: '', contato: '' }); };
  return (
    <div className="stack-l">
      <div className="toolbar"><div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar fornecedor" aria-label="Buscar fornecedor" /></div><button className="btn pri push" onClick={() => { setErr({}); setAdd(true); }}><Plus size={16} />Novo fornecedor</button></div>
      <div className="c pad0 scroll">
        <table className="tbl stack">
          <thead><tr><th>Fornecedor</th><th>Categoria</th><th>CNPJ</th><th>Contato</th><th>Total pago</th><th>Em aberto</th><th>Situação</th></tr></thead>
          <tbody>{list.map((x) => { const L = all.filter((e) => e.tipo === 'despesa' && e.fornecedor === x.nome && e.status !== 'Cancelado'); return <tr key={x.id}><td><b>{x.nome}</b></td><td>{x.categoria}</td><td className="muted">{x.cnpj}</td><td className="muted">{x.contato}</td><td>{fmtBRL(L.filter((e) => e.pagamento).reduce((a, e) => a + e.valor, 0))}</td><td>{fmtBRL(L.filter((e) => !e.pagamento).reduce((a, e) => a + e.valor, 0))}</td><td><button className={`toggle ${x.ativo ? 'on' : ''}`} onClick={() => update((d) => { const k = d.fornecedores.find((y) => y.id === x.id); k.ativo = !k.ativo; })} aria-pressed={x.ativo}><i />{x.ativo ? 'Ativo' : 'Inativo'}</button></td></tr>; })}</tbody>
        </table>
        {!list.length && <Empty icon={Truck} title="Nenhum fornecedor" />}
      </div>
      <Modal open={add} onClose={() => setAdd(false)} title="Novo fornecedor" footer={<><button className="btn ghost" onClick={() => setAdd(false)}>Cancelar</button><button className="btn pri" onClick={save}>Salvar</button></>}>
        <div className="form-g">
          <Field label="Razão social / nome *" error={err.nome}><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Field>
          <Field label="Categoria"><select value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>{FIN_CATS.despesa.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="CNPJ *" error={err.cnpj}><input value={f.cnpj} onChange={(e) => setF({ ...f, cnpj: e.target.value })} placeholder="00.000.000/0000-00" /></Field>
          <Field label="Contato"><input value={f.contato} onChange={(e) => setF({ ...f, contato: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  );
}

// ================= COMISSÕES =================
export function estimatedCommissions(db, corretorId) {
  return db.opps.filter((o) => o.status === 'Ativa' && o.etapa >= RESERVA_MIN_STAGE && (!corretorId || o.corretorId === corretorId)).map((o) => {
    const c = db.corretores.find((x) => x.id === o.corretorId);
    return { id: `EST-${o.id}`, oppId: o.id, corretorId: o.corretorId, base: o.valor, pct: c?.pct ?? db.config.comissaoPadrao, valor: Math.round(o.valor * (c?.pct ?? db.config.comissaoPadrao) / 100), status: 'Estimada', previsao: null };
  });
}
export function ComissoesTable({ corretorId, admin }) {
  const { db, update, toast } = useStore();
  const [st, setSt] = useState('Todas'); const [br, setBr] = useState(corretorId || 'Todos'); const [ed, setEd] = useState(null);
  const rows = [...estimatedCommissions(db, corretorId), ...db.comissoes.filter((c) => !corretorId || c.corretorId === corretorId)].filter((c) => (st === 'Todas' || c.status === st) && (br === 'Todos' || c.corretorId === br));
  const tot = (s) => [...estimatedCommissions(db, corretorId), ...db.comissoes.filter((c) => !corretorId || c.corretorId === corretorId)].filter((c) => c.status === s).reduce((a, c) => a + c.valor, 0);
  const act = (c, next) => {
    update((d) => {
      const x = d.comissoes.find((k) => k.id === c.id); x.status = next;
      const l = d.lancamentos.find((k) => k.comissaoId === c.id);
      if (next === 'Aprovada') { x.previsao = x.previsao < TODAY ? addDays(TODAY, 7) : x.previsao; if (l) l.vencimento = x.previsao; }
      if (next === 'Paga') { x.pagoEm = TODAY; if (l) l.pagamento = TODAY; }
    });
    toast(next === 'Aprovada' ? 'Comissão aprovada' : 'Pagamento registrado', `${brokerName(db, c.corretorId)} · ${fmtBRL(c.valor)} (registro gerencial)`);
  };
  const saveVal = () => { update((d) => { const x = d.comissoes.find((k) => k.id === ed.id); x.valor = Number(ed.valor); x.pct = Number(((Number(ed.valor) / x.base) * 100).toFixed(2)); const l = d.lancamentos.find((k) => k.comissaoId === ed.id); if (l) l.valor = Number(ed.valor); }); toast('Valor da comissão ajustado'); setEd(null); };
  return (
    <div className="stack-l">
      <div className="bento">
        {[['Estimada', 'Comissão estimada', 'Oportunidades em proposta ou adiante'], ['Em aprovação', 'Em aprovação', 'Vendas aguardando validação'], ['Aprovada', 'Aprovada', 'Previsão de pagamento definida'], ['Paga', 'Paga', 'Histórico']].map(([s, l, h]) => (
          <button key={s} className={`c span3 kpi unbtn ${st === s ? 'sel-k' : ''}`} onClick={() => setSt(st === s ? 'Todas' : s)}><span className="k-l">{l}</span><b className="k-n sm">{fmtK(tot(s))}</b><span className="xs muted">{h}</span></button>
        ))}
      </div>
      <div className="toolbar">
        <Seg value={st} onChange={setSt} options={['Todas', 'Estimada', 'Em aprovação', 'Aprovada', 'Paga', 'Cancelada']} size="sm" label="Situação" />
        {admin && !corretorId && <select value={br} onChange={(e) => setBr(e.target.value)} aria-label="Corretor"><option value="Todos">Todos os corretores</option>{db.corretores.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>}
      </div>
      <div className="c pad0 scroll">
        {!rows.length ? <Empty icon={Percent} title="Nenhuma comissão neste filtro" /> : (
          <table className="tbl stack">
            <thead><tr><th>Venda / oportunidade</th>{!corretorId && <th>Corretor</th>}<th>Base</th><th>%</th><th>Comissão</th><th>Previsão</th><th>Situação</th>{admin && <th />}</tr></thead>
            <tbody>{rows.map((c) => { const op = db.opps.find((o) => o.id === c.oppId); return (
              <tr key={c.id}><td><b>{op?.cliente.nome}</b><span className="xs muted block">{c.oppId} · {op?.imovelId}{op?.venda ? ` · venda ${fmtDate(op.venda)}` : ''}</span></td>{!corretorId && <td>{brokerName(db, c.corretorId)}</td>}<td>{fmtBRL(c.base)}</td><td>{String(c.pct).replace('.', ',')}%</td><td><b>{fmtBRL(c.valor)}</b></td><td>{c.status === 'Paga' ? `Paga ${fmtDate(c.pagoEm)}` : c.previsao ? fmtDate(c.previsao) : 'Após a venda'}</td><td><Pill>{c.status}</Pill></td>
                {admin && <td><div className="row gap-s">{c.status === 'Em aprovação' && <><button className="btn ghost sm" onClick={() => setEd({ id: c.id, valor: String(c.valor) })}>Ajustar</button><button className="btn pri sm" onClick={() => act(c, 'Aprovada')}><BadgeCheck size={14} />Aprovar</button></>}{c.status === 'Aprovada' && <button className="btn ghost sm" onClick={() => act(c, 'Paga')}><CheckCircle2 size={14} />Registrar pagamento</button>}</div></td>}
              </tr>); })}</tbody>
          </table>
        )}
      </div>
      <p className="xs muted">Regra demonstrativa: percentual do corretor × valor de venda. A comissão nasce "em aprovação" na confirmação da venda e só segue para pagamento após validação da administração.</p>
      <Modal open={!!ed} onClose={() => setEd(null)} title="Ajustar comissão" footer={<><button className="btn ghost" onClick={() => setEd(null)}>Cancelar</button><button className="btn pri" disabled={!(Number(ed?.valor) > 0)} onClick={saveVal}>Salvar</button></>}>
        {ed && <Field label="Valor (R$)"><input inputMode="decimal" value={ed.valor} onChange={(e) => setEd({ ...ed, valor: e.target.value })} /></Field>}
      </Modal>
    </div>
  );
}

// ================= RELATÓRIOS =================
function Relatorios() {
  const { db, toast } = useStore();
  const all = useEntries().filter((e) => e.status !== 'Cancelado');
  const [ano, setAno] = useState('2026');
  const P = all.filter((e) => e.pagamento && e.pagamento.startsWith(ano));
  const s = (fn) => P.filter(fn).reduce((a, e) => a + e.valor, 0);
  const receita = s((e) => e.tipo === 'receita');
  const obra = s((e) => e.tipo === 'despesa' && e.origem === 'obra');
  const docs = s((e) => e.tipo === 'despesa' && e.categoria === 'Documentação');
  const serv = s((e) => e.tipo === 'despesa' && e.origem !== 'obra' && e.categoria === 'Serviços');
  const com = s((e) => e.tipo === 'despesa' && e.categoria === 'Comissões');
  const bruto = receita - obra - docs - serv - com;
  const adm = s((e) => e.tipo === 'despesa' && ['Administrativo', 'Marketing'].includes(e.categoria));
  const oper = bruto - adm;
  const dre = [['Receitas de vendas recebidas', receita, 1], ['(−) Custos de obra pagos', -obra], ['(−) Documentação e taxas', -docs], ['(−) Serviços complementares', -serv], ['(−) Comissões pagas', -com], ['= Resultado bruto (caixa)', bruto, 2], ['(−) Despesas administrativas e marketing', -adm], ['= Resultado operacional (caixa)', oper, 2]];
  const csv = () => { const ok = downloadBlob(new Blob(['\ufeff' + toCsv([['ID', 'Tipo', 'Categoria', 'Centro', 'Descrição', 'Valor', 'Vencimento', 'Pagamento', 'Situação'], ...all.map((e) => [e.id, e.tipo, e.categoria, e.centro, e.descricao, String(e.valor).replace('.', ','), e.vencimento, e.pagamento || '', e.st])])], { type: 'text/csv;charset=utf-8' }), `lancamentos-larcerto-${ano}.csv`); toast(ok ? 'CSV gerado' : 'Download bloqueado', ok ? 'Lançamentos demonstrativos.' : 'Abra o app fora da visualização para baixar.', ok ? 'success' : 'error'); };
  const pdf = () => { const ok = downloadBlob(makePdf(`DRE gerencial (caixa) - ${ano}`, dre.map(([l, v]) => `${l}: ${fmtBRL(v)}`)), `dre-gerencial-${ano}.pdf`); toast(ok ? 'PDF gerado' : 'Download bloqueado', '', ok ? 'success' : 'error'); };
  const copy = async () => { try { await navigator.clipboard.writeText(dre.map(([l, v]) => `${l}\t${fmtBRL(v)}`).join('\n')); toast('DRE copiada'); } catch { toast('Não foi possível copiar', '', 'error'); } };
  return (
    <div className="bento">
      <section className="c span6">
        <div className="c-h"><h3>DRE gerencial (regime de caixa)</h3><select className="sel sm" value={ano} onChange={(e) => setAno(e.target.value)} aria-label="Ano">{['2025', '2026', '2027'].map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className="dre">{dre.map(([l, v, k]) => <div key={l} className={k === 2 ? 'tot' : k === 1 ? 'head' : ''}><span>{l}</span><b className={v < 0 ? 'bad-t' : ''}>{fmtBRL(v)}</b></div>)}</div>
        <div className="row gap-s wrap" style={{ marginTop: 14 }}><button className="btn ghost sm" onClick={pdf}><Download size={14} />Baixar PDF</button><button className="btn ghost sm" onClick={csv}><Download size={14} />Lançamentos (CSV)</button><button className="btn ghost sm" onClick={copy}><Copy size={14} />Copiar</button></div>
      </section>
      <section className="c span6 pad0">
        <div className="c-h padx"><h3>Rentabilidade por obra</h3></div>
        <div className="scroll"><table className="tbl">
          <thead><tr><th>Obra</th><th>Venda</th><th>Custo proj.</th><th>Comissão</th><th>Resultado</th><th>Margem</th></tr></thead>
          <tbody>{db.obras.map((o) => { const f = obraFinance(db, o); return <tr key={o.id}><td><b>{o.id}</b></td><td>{f.venda ? fmtK(f.venda) : '—'}</td><td>{fmtK(f.projetado)}</td><td>{fmtK(f.comissoes)}</td><td>{f.venda ? fmtK(f.resultado) : '—'}</td><td>{f.margem != null ? <b className={f.margem < 10 ? 'warn-t' : 'ok-t'}>{f.margem.toFixed(1).replace('.', ',')}%</b> : '—'}</td></tr>; })}</tbody>
        </table></div>
      </section>
      <div className="span12"><GerencialNote /></div>
    </div>
  );
}

// ================= MÓDULO =================
export function FinanceModule() {
  const { db } = useStore();
  const [tab, setTab] = useState('dash');
  const pend = db.comissoes.filter((c) => c.status === 'Em aprovação').length;
  const tabs = [
    { v: 'dash', l: 'Dashboard', icon: LineIco }, { v: 'pagar', l: 'Contas a pagar', icon: ArrowDownCircle }, { v: 'receber', l: 'Contas a receber', icon: ArrowUpCircle }, { v: 'fluxo', l: 'Fluxo de caixa', icon: Landmark },
    { v: 'orc', l: 'Orçamentos de obras', icon: Building2 }, { v: 'cc', l: 'Centros de custo', icon: Layers }, { v: 'forn', l: 'Fornecedores', icon: Truck }, { v: 'com', l: 'Comissões', icon: Percent, n: pend || null }, { v: 'rel', l: 'Relatórios', icon: FileBarChart },
  ];
  return (
    <div className="stack-l">
      <Tabs value={tab} onChange={setTab} tabs={tabs} />
      {tab === 'dash' && <FinDashboard />}
      {tab === 'pagar' && <Contas tipo="despesa" />}
      {tab === 'receber' && <Contas tipo="receita" />}
      {tab === 'fluxo' && <Fluxo />}
      {tab === 'orc' && <Orcamentos />}
      {tab === 'cc' && <Centros />}
      {tab === 'forn' && <Fornecedores />}
      {tab === 'com' && <ComissoesTable admin />}
      {tab === 'rel' && <Relatorios />}
    </div>
  );
}

// ================= FINANCEIRO POR OBRA =================
export function ObraFinanceView({ o }) {
  const { db } = useStore();
  const f = obraFinance(db, o);
  const parts = [['Materiais', f.materiais], ['Mão de obra', f.maoObra], ['Documentação', f.documentacao], ['Serviços terceirizados', f.servicos], ['Comissões', f.comissoes]];
  const max = Math.max(...parts.map((p) => p[1]), 1);
  const cmp = [{ n: 'Orçado', v: f.orc }, { n: 'Realizado', v: f.realizado }, { n: 'Projetado', v: f.projetado }];
  return (
    <div className="stack-l">
      <div className="bento">
        <section className="c lime span4 kpi"><span className="k-l">Valor de venda contratado</span><b className="k-n">{f.venda ? fmtK(f.venda) : '—'}</b><span className="xs">{f.opp ? `${f.opp.id} · ${f.opp.cliente.nome} · ${f.imovel?.id}` : 'Unidade ainda não vendida'}</span></section>
        <div className="c span2 kpi"><span className="k-l">Orçamento inicial</span><b className="k-n sm">{fmtK(f.orc)}</b></div>
        <div className="c span2 kpi"><span className="k-l">Custo realizado</span><b className="k-n sm">{fmtK(f.realizado)}</b></div>
        <div className="c span2 kpi"><span className="k-l">Custo projetado</span><b className="k-n sm">{fmtK(f.projetado)}</b></div>
        <div className={`c span2 kpi ${f.desvio > 3 ? 'badk' : ''}`}><span className="k-l">Desvio orçamentário</span><b className={`k-n sm ${f.desvio > 3 ? 'bad-t' : 'ok-t'}`}>{f.desvio > 0 ? '+' : ''}{f.desvio.toFixed(1).replace('.', ',')}%</b></div>
        <section className="c span5">
          <div className="c-h"><h3>Composição de custos</h3></div>
          <div className="dist">{parts.map(([l, v]) => <div key={l}><span>{l}</span><div className="dist-b"><i style={{ width: (v / max) * 100 + '%' }} /></div><b>{fmtK(v)}</b></div>)}</div>
        </section>
        <section className="c span4">
          <div className="c-h"><h3>Orçamento previsto x realizado</h3></div>
          <div style={{ height: 190 }}>
            <ResponsiveContainer>
              <BarChart data={cmp} margin={{ top: 6, right: 6, left: 6, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="n" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<Tip />} cursor={{ fill: 'var(--hover)' }} />
                <RBar dataKey="v" name="Valor" radius={[6, 6, 0, 0]}>{cmp.map((c, i) => <Cell key={c.n} fill={i === 0 ? 'var(--bar2)' : i === 1 ? LIME : DEEP} />)}</RBar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="c deep span3 kpi">
          <span className="k-l">Resultado bruto estimado</span>
          <b className="k-n">{f.venda ? fmtK(f.resultado) : '—'}</b>
          {f.margem != null && <span className="sm">Margem {f.margem.toFixed(1).replace('.', ',')}%</span>}
          <span className="xs op7">Venda − custo projetado − documentação − serviços − comissões</span>
        </section>
      </div>
      <FinPanel obras={[o]} compact />
    </div>
  );
}
