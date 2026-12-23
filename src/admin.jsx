import React, { useMemo, useState, useEffect } from 'react';
import {
  LayoutGrid, Building2, Video, Wallet, FolderOpen, Users, ShieldCheck, Bell, Sun, Moon, LogOut, Search, Plus, ArrowUpRight,
  AlertTriangle, CalendarDays, ChevronLeft, ChevronRight, LayoutList, Grid2x2, Filter, Upload, Eye, Send, Link2, Power, RotateCcw,
  Smartphone, Clock, CircleCheck, WifiOff, FileWarning, Menu, X, UserPlus, MoreHorizontal, Handshake, KeyRound, Briefcase, TrendingUp, Settings2,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar as RBar, PieChart, Pie, Cell, Legend, Line, ComposedChart } from 'recharts';
import { Logo, Symbol, Diamonds } from './art.jsx';
import { STAGES, TODAY, obraProgress, currentStageIdx, stageState, plannedAt, realAt, isLate, addDays, diffDays, pd, iso, newObra, finSummary, ROLES, STAFF_ROLES, PERMS, NAV_ACCESS, DOC_CATS } from './data.js';
import { useStore, Pill, Bar, Ring, Modal, Drawer, Empty, Skeleton, Field, Seg, Avatar, fmtBRL, fmtK, fmtDate, fmtShort, fmtMonth, pct, DemoTag } from './ui.jsx';
import { ObraImg, CamFeed, CamModal, DocViewer } from './shared.jsx';
import { ObraPanel } from './obra.jsx';
import { CrmModule } from './crm.jsx';
import { FinanceModule } from './finance.jsx';
import { DocsCenter } from './docs.jsx';
import { crmKpis, cashBalance, cashEntries, allDocs, isDocPending, obraFinance, brokerName } from './biz.js';

export const C = { lime: '#BEFA0D', deep: '#01282A', struct: '#00522C', concrete: '#898A8E', sage: '#8CCBA8', sand: '#D9CFA8' };

const NAV = [
  { id: 'dash', l: 'Dashboard executivo', icon: LayoutGrid },
  { id: 'obras', l: 'Obras', icon: Building2, g: 'Operação' },
  { id: 'cams', l: 'Câmeras', icon: Video, g: 'Operação' },
  { id: 'crm', l: 'CRM comercial', icon: Handshake, g: 'Comercial' },
  { id: 'clientes', l: 'Clientes', icon: Users, g: 'Comercial' },
  { id: 'fin', l: 'Gestão financeira', icon: Wallet, g: 'Gestão' },
  { id: 'docs', l: 'Documentos', icon: FolderOpen, g: 'Gestão' },
  { id: 'equipe', l: 'Equipe e configurações', icon: ShieldCheck, g: 'Gestão' },
];

export const pendencias = (o) => {
  const late = o.etapas.filter((_, i) => isLate(o, i)).length;
  const conf = o.etapas.flatMap((e) => e.tasks).filter((t) => t.status === 'Aguardando conferência').length;
  const docs = o.docs.filter(isDocPending).length;
  const cams = o.cams.filter((c) => !c.online).length && o.status !== 'Concluída' ? o.cams.filter((c) => !c.online).length : 0;
  return { late, conf, docs, cams, total: late + conf + docs + cams };
};

function ChartTip({ active, payload, label, money }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ctip">
      <b>{label}</b>
      {payload.map((p) => <span key={p.dataKey}><i style={{ background: p.color || p.payload.fill }} />{p.name}: {money ? fmtBRL(p.value) : `${p.value}%`}</span>)}
    </div>
  );
}

// ================= SHELL =================
export function AdminApp() {
  const { db, mode, setMode, logout, role, setRole, goClient, toast } = useStore();
  const [page, setPage] = useState(() => { try { return sessionStorage.getItem('lc-page') || 'dash'; } catch { return 'dash'; } });
  const [obraId, setObraId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const allowed = NAV_ACCESS[role] || NAV_ACCESS.Administrador;
  const go = (p, id = null) => {
    setMenu(false);
    if (p === page && id === obraId) return;
    setLoading(true); setPage(p); setObraId(id);
    try { sessionStorage.setItem('lc-page', p); } catch { /* */ }
    window.scrollTo?.({ top: 0 });
  };
  useEffect(() => { const t = setTimeout(() => setLoading(false), 420); return () => clearTimeout(t); }, [page, obraId]);
  useEffect(() => { if (!allowed.includes(page)) go(allowed[0]); }, [role]);

  const alerts = useMemo(() => db.obras.flatMap((o) => {
    const p = pendencias(o); const out = [];
    if (p.late) out.push({ o, sev: 'bad', txt: `${p.late} etapa(s) com prazo vencido`, icon: AlertTriangle });
    if (p.cams) out.push({ o, sev: 'warn', txt: `${p.cams} câmera(s) offline`, icon: WifiOff });
    if (p.docs) out.push({ o, sev: 'warn', txt: `${p.docs} documento(s) pendente(s)`, icon: FileWarning });
    if (p.conf) out.push({ o, sev: 'info', txt: `${p.conf} item(ns) aguardando conferência`, icon: Clock });
    return out;
  }).concat(db.opps.filter((op) => op.status === 'Ativa' && op.reserva?.status === 'Solicitada').map((op) => ({ sev: 'warn', txt: `Reserva de ${op.imovelId} aguardando aprovação`, sub: `${op.id} · ${op.cliente.nome} · ${brokerName(db, op.corretorId)}`, icon: KeyRound, to: ['crm'] })))
    .concat(db.comissoes.filter((c) => c.status === 'Em aprovação').map((c) => ({ sev: 'info', txt: `Comissão de ${brokerName(db, c.corretorId)} em aprovação`, sub: `${c.oppId} · ${fmtBRL(c.valor)}`, icon: Wallet, to: ['fin'] }))), [db]);

  const titles = { dash: 'Visão executiva', obras: 'Obras', cams: 'Câmeras', crm: 'CRM comercial', fin: 'Gestão financeira', docs: 'Central de documentos', clientes: 'Clientes', equipe: 'Equipe e configurações' };
  const obra = obraId && db.obras.find((o) => o.id === obraId);

  return (
    <div className="adm">
      <aside className={`side ${menu ? 'open' : ''}`}>
        <Diamonds />
        <div className="side-top">
          <Logo dark size={22} />
          <button className="ib only-m light" onClick={() => setMenu(false)} aria-label="Fechar menu"><X size={18} /></button>
        </div>
        <span className="env">Ambiente de gestão</span>
        <nav aria-label="Navegação principal">
          {NAV.filter((n) => allowed.includes(n.id)).map((n, i, arr) => (
            <React.Fragment key={n.id}>{n.g && n.g !== arr[i - 1]?.g && <span className="nav-g">{n.g}</span>}
            <button className={page === n.id ? 'on' : ''} onClick={() => go(n.id)} aria-current={page === n.id ? 'page' : undefined}>
              <n.icon size={18} /><span>{n.l}</span>
              {n.id === 'obras' && <em>{db.obras.length}</em>}
              {n.id === 'crm' && <em>{db.opps.filter((o) => o.status === 'Ativa').length}</em>}
            </button></React.Fragment>
          ))}
        </nav>
        <div className="side-card">
          <span className="lbl">Visualizar como</span>
          <select value={role} onChange={(e) => { setRole(e.target.value); toast('Perfil de demonstração alterado', `Navegando como ${e.target.value}. Permissões apenas visuais.`, 'info'); }} aria-label="Perfil de acesso de demonstração">
            {STAFF_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <button className="btn lime sm full" onClick={goClient}><Smartphone size={15} />Abrir app do cliente</button>
        </div>
        <button className="side-out" onClick={logout}><LogOut size={16} />Sair</button>
      </aside>
      {menu && <div className="side-bg" onClick={() => setMenu(false)} />}

      <main className="main">
        <header className="top">
          <button className="ib only-m" onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu size={20} /></button>
          <div className="top-t">
            {obra ? (
              <button className="crumb" onClick={() => go('obras')}><ChevronLeft size={16} />Obras</button>
            ) : <span className="crumb muted">LARCERTO Digital</span>}
            <h1>{obra ? obra.nome : titles[page]}</h1>
          </div>
          <div className="top-a">
            <DemoTag>Protótipo · dados fictícios</DemoTag>
            <button className="ib" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')} aria-label="Alternar tema">{mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="ib dotted" onClick={() => setBell(true)} aria-label="Alertas operacionais">{alerts.length > 0 && <i className="badge">{alerts.length}</i>}<Bell size={18} /></button>
            <div className="me"><Avatar name="Helena Rocha" size={36} /><div><b>Helena Rocha</b><span>{role}</span></div></div>
          </div>
        </header>

        <div className="content" key={page + obraId}>
          {loading ? <Skeleton /> : (
            <>
              {page === 'dash' && <Dashboard go={go} alerts={alerts} />}
              {page === 'obras' && !obra && <ObrasPage go={go} />}
              {page === 'obras' && obra && <ObraPanel o={obra} go={go} />}
              {page === 'cams' && <CamerasPage go={go} />}
              {page === 'crm' && <CrmModule />}
              {page === 'fin' && <FinanceModule />}
              {page === 'docs' && <DocsCenter ctx={{ kind: 'staff', role, autor: 'Helena Rocha' }} />}
              {page === 'clientes' && <ClientesPage go={go} />}
              {page === 'equipe' && <EquipePage />}
            </>
          )}
        </div>
      </main>

      <nav className="bnav adm-b" aria-label="Navegação inferior">
        {NAV.filter((n) => allowed.includes(n.id)).slice(0, 4).map((n) => (
          <button key={n.id} className={page === n.id ? 'on' : ''} onClick={() => go(n.id)}><n.icon size={20} /><span>{n.l.split(' ')[0]}</span></button>
        ))}
        <button onClick={() => setMenu(true)}><MoreHorizontal size={20} /><span>Mais</span></button>
      </nav>

      <Drawer open={bell} onClose={() => setBell(false)} title="Alertas operacionais">
        {alerts.length ? alerts.map((a, i) => (
          <button key={i} className="alert-row" onClick={() => { setBell(false); go(...(a.to || ['obras', a.o.id])); }}>
            <span className={`al-i s-${a.sev}`}><a.icon size={16} /></span>
            <div><b>{a.txt}</b><span>{a.sub || `${a.o.id} · ${a.o.nome}`}</span></div><ChevronRight size={16} />
          </button>
        )) : <Empty title="Sem alertas" text="Tudo em ordem nas obras." />}
      </Drawer>
    </div>
  );
}

// ================= DASHBOARD =================
function Dashboard({ go, alerts }) {
  const { db, role } = useStore();
  const [per, setPer] = useState('6m');
  const [emp, setEmp] = useState('Todos');
  const [resp, setResp] = useState('Todos');
  const [st, setSt] = useState('Todos');
  const obras = db.obras.filter((o) => (emp === 'Todos' || o.empreendimento === emp) && (resp === 'Todos' || o.engenheiro === resp) && (st === 'Todos' || o.status === st));
  const ativas = obras.filter((o) => !['Concluída', 'Entregue'].includes(o.status));
  const concl = obras.filter((o) => ['Concluída', 'Entregue'].includes(o.status));
  const atras = ativas.filter((o) => o.status === 'Em atraso');
  const media = ativas.length ? Math.round(ativas.reduce((a, o) => a + obraProgress(o), 0) / ativas.length) : 0;
  const mediaPrev = ativas.length ? Math.round(ativas.reduce((a, o) => a + plannedAt(o, TODAY), 0) / ativas.length) : 0;
  const clientes = db.clientes.filter((c) => c.portal && c.obras.some((id) => obras.find((o) => o.id === id))).length;
  const crit = obras.reduce((a, o) => a + pendencias(o).late + pendencias(o).cams + pendencias(o).docs, 0);
  const entregas = obras.map((o) => ({ o, data: o.entrega?.data || o.previsao, tipo: o.entrega ? 'Entrega agendada' : 'Previsão de entrega' })).filter((e) => e.data >= TODAY).sort((a, b) => (a.data > b.data ? 1 : -1));

  const months = per === '3m' ? 3 : per === '12m' ? 12 : 6;
  const d0 = pd(TODAY);
  const evo = Array.from({ length: months + 3 }).map((_, i) => {
    const k = i - months + 1;
    const di = k === 0 ? TODAY : iso(new Date(d0.getFullYear(), d0.getMonth() + k + 1, 0));
    const base = ativas.length ? ativas : obras;
    const prev = base.length ? Math.round(base.reduce((a, o) => a + plannedAt(o, di), 0) / base.length) : 0;
    const real = di <= TODAY && base.length ? Math.round(base.reduce((a, o) => a + realAt(o, di), 0) / base.length) : null;
    return { m: pd(di).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), Previsto: prev, Realizado: real };
  });
  const cmp = obras.map((o) => ({ n: o.id, Previsto: Math.min(100, plannedAt(o, TODAY)), Realizado: obraProgress(o) }));
  const dist = STAGES.map((s, i) => ({ s, n: obras.filter((o) => obraProgress(o) < 100 && currentStageIdx(o) === i).length })).filter((x) => x.n > 0);
  const resps = [...new Set(db.obras.map((o) => o.engenheiro))];

  return (
    <div className="stack-l">
      <ExecSummary go={go} />
      <div className="sec-h"><h2>Operação das obras</h2><span className="muted sm">Cronograma, etapas e alertas de campo</span></div>
      <div className="filters">
        <Seg value={per} onChange={setPer} options={[{ v: '3m', l: '3 meses' }, { v: '6m', l: '6 meses' }, { v: '12m', l: '12 meses' }]} label="Período" />
        <select value={emp} onChange={(e) => setEmp(e.target.value)} aria-label="Empreendimento"><option>Todos</option>{db.obras.map((o) => <option key={o.id}>{o.empreendimento}</option>)}</select>
        <select value={resp} onChange={(e) => setResp(e.target.value)} aria-label="Responsável"><option>Todos</option>{resps.map((r) => <option key={r}>{r}</option>)}</select>
        <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option>Todos</option>{['Planejamento', 'Em construção', 'Em atraso', 'Em vistoria', 'Concluída', 'Entregue'].map((s) => <option key={s}>{s}</option>)}</select>
        {(emp !== 'Todos' || resp !== 'Todos' || st !== 'Todos') && <button className="btn ghost sm" onClick={() => { setEmp('Todos'); setResp('Todos'); setSt('Todos'); }}><RotateCcw size={14} />Limpar</button>}
      </div>

      {!obras.length ? <div className="c"><Empty title="Nenhuma obra neste filtro" text="Ajuste os filtros para ver os indicadores." /></div> : (
        <div className="bento">
          <section className="c lime span4 hero-k">
            <div className="row between"><span className="k-l">Progresso médio das construções</span><ArrowUpRight size={20} /></div>
            <div className="k-big">{media}<sup>%</sup></div>
            <p className="k-sub">{media >= mediaPrev ? `+${media - mediaPrev} p.p. acima` : `${media - mediaPrev} p.p. abaixo`} do previsto para hoje ({mediaPrev}%)</p>
            <div className="mini-bars">
              {ativas.map((o) => <div key={o.id} title={`${o.id} ${obraProgress(o)}%`}><i style={{ height: Math.max(6, obraProgress(o) * 0.66) + 'px' }} /><span>{o.id.slice(3)}</span></div>)}
            </div>
          </section>
          <section className="c deep span4">
            <span className="k-l">Carteira de obras</span>
            <div className="quad">
              <button onClick={() => go('obras')}><b>{ativas.length}</b><span>Obras ativas</span></button>
              <button onClick={() => go('obras')}><b>{concl.length}</b><span>Concluídas</span></button>
              <button onClick={() => go('obras')}><b>{ativas.length - atras.length}</b><span>Dentro do prazo</span></button>
              <button onClick={() => go('obras')} className={atras.length ? 'warn' : ''}><b>{atras.length}</b><span>Atrasadas</span></button>
            </div>
          </section>
          <section className="c span4 trio">
            <div><Users size={18} /><b>{clientes}</b><span>Clientes ativos no portal</span></div>
            <div className={crit ? 'crit' : ''}><AlertTriangle size={18} /><b>{crit}</b><span>Pendências críticas</span></div>
            <div><CalendarDays size={18} /><b>{entregas.length}</b><span>Próximas entregas</span></div>
          </section>

          <section className="c span8">
            <div className="c-h"><div><h3>Evolução das obras</h3><p className="muted sm">Média das obras ativas · previsto x realizado</p></div><div className="legend"><span><i style={{ background: C.lime }} />Realizado</span><span><i className="dash" />Previsto</span></div></div>
            <div style={{ height: 250 }}>
              <ResponsiveContainer>
                <ComposedChart data={evo} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.lime} stopOpacity=".55" /><stop offset="1" stopColor={C.lime} stopOpacity="0" /></linearGradient></defs>
                  <CartesianGrid vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} unit="%" />
                  <Tooltip content={<ChartTip />} />
                  <Area type="monotone" dataKey="Realizado" stroke="var(--lime-ink)" strokeWidth={2.5} fill="url(#gr)" connectNulls={false} dot={false} />
                  <Line type="monotone" dataKey="Previsto" stroke="var(--muted)" strokeDasharray="5 5" strokeWidth={1.6} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="c span4">
            <div className="c-h"><h3>Alertas operacionais</h3><span className="pill t-bad">{alerts.length}</span></div>
            <div className="alist">
              {alerts.slice(0, 5).map((a, i) => (
                <button key={i} className="alert-row" onClick={() => go(...(a.to || ['obras', a.o.id]))}>
                  <span className={`al-i s-${a.sev}`}><a.icon size={16} /></span><div><b>{a.txt}</b><span>{a.sub || `${a.o.id} · ${a.o.nome}`}</span></div>
                </button>
              ))}
              {!alerts.length && <Empty title="Sem alertas" />}
            </div>
          </section>

          <section className="c span5">
            <div className="c-h"><h3>Previsto x realizado por obra</h3></div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={cmp} barGap={4} margin={{ top: 6, right: 4, left: -22, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="n" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: 'var(--hover)' }} />
                  <RBar dataKey="Previsto" fill="var(--bar2)" radius={[6, 6, 6, 6]} />
                  <RBar dataKey="Realizado" fill={C.lime} radius={[6, 6, 6, 6]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="c span3">
            <div className="c-h"><h3>Obras por etapa</h3></div>
            <div className="dist">
              {dist.map(({ s, n }) => (
                <div key={s.key}><span>{s.nome}</span><div className="dist-b"><i style={{ width: (n / Math.max(1, ativas.length)) * 100 + '%' }} /></div><b>{n}</b></div>
              ))}
              {concl.length > 0 && <div><span>Concluídas</span><div className="dist-b"><i className="deep" style={{ width: (concl.length / obras.length) * 100 + '%' }} /></div><b>{concl.length}</b></div>}
            </div>
          </section>
          <section className="c span4"><DeliveryCalendar entregas={entregas} obras={obras} go={go} /></section>

          <section className="c span7">
            <div className="c-h"><h3>Obras prioritárias</h3><button className="btn ghost sm" onClick={() => go('obras')}>Ver todas<ArrowUpRight size={14} /></button></div>
            <div className="scroll">
              <table className="tbl">
                <thead><tr><th>Obra</th><th>Etapa atual</th><th>Progresso</th><th>Status</th></tr></thead>
                <tbody>
                  {[...obras].sort((a, b) => pendencias(b).total - pendencias(a).total).map((o) => (
                    <tr key={o.id} onClick={() => go('obras', o.id)} className="clk">
                      <td><b>{o.id}</b><span className="muted sm block">{o.nome}</span></td>
                      <td>{obraProgress(o) >= 100 ? 'Concluída' : STAGES[currentStageIdx(o)].nome}</td>
                      <td style={{ minWidth: 120 }}><div className="row gap-s"><Bar value={obraProgress(o)} h={6} /><b className="sm">{obraProgress(o)}%</b></div></td>
                      <td><Pill>{o.status}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="c span5">
            <div className="c-h"><h3>Atividades recentes</h3></div>
            <ul className="feed">
              {db.activity.slice(0, 6).map((a, i) => (
                <li key={i}><i /><div><b>{a.txt}</b><span>{a.obraId} · {new Date(a.t.replace(' ', 'T')).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></div></li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

function ExecSummary({ go }) {
  const { db, role } = useStore();
  const allowed = NAV_ACCESS[role] || NAV_ACCESS.Administrador;
  const ativas = db.obras.filter((o) => !['Concluída', 'Entregue'].includes(o.status));
  const concl = db.obras.length - ativas.length;
  const media = ativas.length ? Math.round(ativas.reduce((a, o) => a + obraProgress(o), 0) / ativas.length) : 0;
  const k = crmKpis(db);
  const ano = db.config.ano;
  const E = cashEntries(db).filter((e) => e.status !== 'Cancelado' && e.pagamento && e.pagamento.startsWith(ano));
  const rec = E.filter((e) => e.tipo === 'receita').reduce((a, e) => a + e.valor, 0);
  const des = E.filter((e) => e.tipo === 'despesa').reduce((a, e) => a + e.valor, 0);
  const resPrev = db.obras.map((o) => obraFinance(db, o)).filter((f) => f.venda).reduce((a, f) => a + f.resultado, 0);
  const docsPend = allDocs(db).filter(isDocPending).length;
  const corrAtivos = db.corretores.filter((c) => c.ativo).length;
  const showFin = allowed.includes('fin') || role === 'Administrador';
  const quick = [
    { id: 'obras', icon: Building2, t: 'Operação', d: `${ativas.length} obras em andamento · ${media}% médio` },
    { id: 'crm', icon: Handshake, t: 'Comercial', d: `${k.ativas} oportunidades · ${db.opps.filter((o) => o.reserva?.status === 'Solicitada' && o.status === 'Ativa').length} reserva(s) para aprovar` },
    { id: 'fin', icon: Wallet, t: 'Financeiro', d: `Caixa ${fmtK(cashBalance(db))} · ${db.comissoes.filter((c) => c.status === 'Em aprovação').length} comissão(ões) em aprovação` },
    { id: 'docs', icon: FolderOpen, t: 'Documental', d: `${docsPend} documento(s) pendente(s)` },
  ].filter((q) => allowed.includes(q.id));
  return (
    <div className="stack-m">
      <div className="exec">
        <button className="c exk" onClick={() => go('obras')}><span>Obras em andamento</span><b>{ativas.length}</b><em>{concl} concluída(s)</em></button>
        <button className="c exk" onClick={() => go('obras')}><span>Evolução média</span><b>{media}%</b><Bar value={media} h={5} /></button>
        <button className="c exk lime" onClick={() => allowed.includes('crm') && go('crm')}><span>Pipeline comercial</span><b>{fmtK(k.pipeline)}</b><em>{k.ativas} oportunidades ativas</em></button>
        <button className="c exk" onClick={() => allowed.includes('crm') && go('crm')}><span>VGV contratado</span><b>{fmtK(k.vgv)}</b><em>{k.vendidos} unidades vendidas</em></button>
        {showFin && <button className="c exk" onClick={() => allowed.includes('fin') && go('fin')}><span>Receitas x despesas {ano}</span><b className="sm2">{fmtK(rec)} <small>/ {fmtK(des)}</small></b><em>realizadas no ano (caixa)</em></button>}
        {showFin && <button className="c exk deep" onClick={() => allowed.includes('fin') && go('fin')}><span>Resultado previsto</span><b>{fmtK(resPrev)}</b><em>obras vendidas · venda − custo projetado</em></button>}
        <button className="c exk" onClick={() => allowed.includes('crm') && go('crm')}><span>Corretores ativos</span><b>{corrAtivos}</b><em>{db.opps.filter((o) => o.criadoEm.startsWith(TODAY.slice(0, 7))).length} leads novos no mês</em></button>
        <button className={`c exk ${docsPend ? 'warnk' : ''}`} onClick={() => allowed.includes('docs') && go('docs')}><span>Documentos pendentes</span><b>{docsPend}</b><em>em todas as áreas</em></button>
      </div>
      <div className="quick">{quick.map((q) => <button key={q.id} className="c qk" onClick={() => go(q.id)}><span className="qk-i"><q.icon size={20} /></span><div><b>{q.t}</b><span>{q.d}</span></div><ArrowUpRight size={18} /></button>)}</div>
    </div>
  );
}

function DeliveryCalendar({ entregas, obras, go }) {
  const [m, setM] = useState(() => { const d = pd(TODAY); return new Date(d.getFullYear(), d.getMonth() + 1, 1); });
  const marks = {};
  entregas.forEach((e) => { (marks[e.data] = marks[e.data] || []).push({ ...e, k: 'e' }); });
  obras.forEach((o) => o.etapas.forEach((e, i) => { if (!e.fimReal && stageState(o, i) !== 'Futura') (marks[e.fimPrev] = marks[e.fimPrev] || []).push({ o, k: 's', tipo: STAGES[i].nome }); }));
  const first = new Date(m.getFullYear(), m.getMonth(), 1);
  const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: first.getDay() }).map(() => null).concat(Array.from({ length: days }).map((_, i) => i + 1));
  const [sel, setSel] = useState(null);
  const monthEvents = Object.entries(marks).filter(([d]) => d.startsWith(iso(first).slice(0, 7))).sort();
  return (
    <div>
      <div className="c-h">
        <h3>Calendário de entregas</h3>
        <div className="row gap-s">
          <button className="ib sm" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))} aria-label="Mês anterior"><ChevronLeft size={16} /></button>
          <button className="ib sm" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))} aria-label="Próximo mês"><ChevronRight size={16} /></button>
        </div>
      </div>
      <b className="cal-m">{m.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b>
      <div className="cal">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <span key={i} className="cal-w">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const key = iso(new Date(m.getFullYear(), m.getMonth(), d));
          const ev = marks[key];
          return <button key={i} className={`cal-d ${ev ? (ev.some((x) => x.k === 'e') ? 'ev-e' : 'ev-s') : ''} ${key === TODAY ? 'today' : ''} ${sel === key ? 'sel' : ''}`} onClick={() => ev && setSel(sel === key ? null : key)} disabled={!ev}>{d}</button>;
        })}
      </div>
      <div className="cal-list">
        {(sel ? [[sel, marks[sel]]] : monthEvents).slice(0, 3).map(([d, evs]) => evs.map((e, k) => (
          <button key={d + k} onClick={() => go('obras', e.o.id)}><span className={`cal-dot ${e.k}`} /><b>{fmtShort(d)}</b><span>{e.o.id} · {e.k === 'e' ? e.tipo : `Fim previsto: ${e.tipo}`}</span></button>
        )))}
        {!monthEvents.length && <span className="muted sm">Sem marcos neste mês.</span>}
      </div>
    </div>
  );
}

// ================= OBRAS =================
const ST_LIST = ['Planejamento', 'Em construção', 'Em atraso', 'Em vistoria', 'Concluída', 'Entregue'];

export function ObraForm({ open, onClose, edit }) {
  const { db, update, toast } = useStore();
  const blank = { nome: '', empreendimento: '', clienteId: '', endereco: '', lote: '', engenheiro: 'Rafael Tenório', inicio: '2027-01-11', previsao: '2027-12-17', orcamento: '', modelo: 'Casa Certa 2Q', area: '52.4', quartos: '2', status: 'Planejamento' };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!open) return;
    setErr({});
    setF(edit ? { ...blank, ...edit, clienteId: edit.clienteIds?.[0] || '', orcamento: String(edit.orcamento), area: String(edit.area), quartos: String(edit.quartos) } : blank);
  }, [open]);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.nome.trim().length < 3) er.nome = 'Informe o nome do empreendimento.';
    if (f.endereco.trim().length < 8) er.endereco = 'Informe o endereço completo.';
    if (!f.inicio) er.inicio = 'Obrigatório.';
    if (!f.previsao || f.previsao <= f.inicio) er.previsao = 'A previsão deve ser posterior ao início.';
    const orc = Number(String(f.orcamento).replace(/\./g, '').replace(',', '.'));
    if (!orc || orc < 10000) er.orcamento = 'Informe um orçamento válido (mín. R$ 10.000).';
    setErr(er);
    if (Object.keys(er).length) { toast('Revise os campos destacados', 'Alguns dados obrigatórios estão faltando.', 'error'); return; }
    setSaving(true);
    setTimeout(() => {
      update((d) => {
        if (edit) {
          const o = d.obras.find((x) => x.id === edit.id);
          Object.assign(o, { nome: f.nome, empreendimento: f.empreendimento || f.nome, endereco: f.endereco, lote: f.lote, engenheiro: f.engenheiro, previsao: f.previsao, orcamento: orc, modelo: f.modelo, area: Number(f.area), quartos: Number(f.quartos), status: f.status });
        } else {
          const n = d.obras.length + 1;
          const o = newObra({ nome: f.nome, empreendimento: f.empreendimento || f.nome, endereco: f.endereco, lote: f.lote || 'A definir', engenheiro: f.engenheiro, inicio: f.inicio, previsao: f.previsao, orcamento: orc, modelo: f.modelo, area: Number(f.area), quartos: Number(f.quartos), clienteIds: f.clienteId ? [f.clienteId] : [] }, n);
          d.obras.push(o);
          if (f.clienteId) d.clientes.find((c) => c.id === f.clienteId).obras.push(o.id);
          d.activity.unshift({ t: `${TODAY} ${new Date().toTimeString().slice(0, 5)}`, txt: `Obra ${o.id} cadastrada`, obraId: o.id });
        }
      });
      setSaving(false); onClose();
      toast(edit ? 'Obra atualizada' : 'Obra cadastrada', edit ? `${edit.id} salva com sucesso.` : 'Cronograma base com 13 etapas gerado automaticamente.');
    }, 700);
  };
  return (
    <Modal open={open} onClose={onClose} title={edit ? `Editar ${edit.id}` : 'Nova obra'} wide footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" form="obraf" disabled={saving}>{saving ? <span className="spin" /> : <CircleCheck size={16} />}{saving ? 'Salvando…' : 'Salvar obra'}</button></>}>
      <form id="obraf" className="form-g" onSubmit={submit} noValidate>
        <Field label="Nome do empreendimento *" error={err.nome}><input value={f.nome} onChange={s('nome')} placeholder="Ex.: Residencial Aurora" /></Field>
        <Field label="Quadra / lote"><input value={f.lote} onChange={s('lote')} placeholder="Quadra A · Lote 01" /></Field>
        <Field label="Endereço *" error={err.endereco}><input value={f.endereco} onChange={s('endereco')} placeholder="Rua, número — bairro, Arapiraca/AL" /></Field>
        <Field label="Cliente vinculado"><select value={f.clienteId} onChange={s('clienteId')} disabled={!!edit}><option value="">Sem cliente (estoque)</option>{db.clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></Field>
        <Field label="Responsável técnico"><select value={f.engenheiro} onChange={s('engenheiro')}>{['Rafael Tenório', 'Beatriz Amorim'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Modelo da residência"><select value={f.modelo} onChange={s('modelo')}>{['Casa Certa 2Q', 'Casa Certa 2Q Plus', 'Casa Certa 3Q'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Data de início *" error={err.inicio}><input type="date" value={f.inicio} onChange={s('inicio')} disabled={!!edit} /></Field>
        <Field label="Previsão de entrega *" error={err.previsao}><input type="date" value={f.previsao} onChange={s('previsao')} /></Field>
        <Field label="Orçamento previsto (R$) *" error={err.orcamento}><input inputMode="decimal" value={f.orcamento} onChange={s('orcamento')} placeholder="195000" /></Field>
        <Field label="Área construída (m²)"><input inputMode="decimal" value={f.area} onChange={s('area')} /></Field>
        <Field label="Quartos"><select value={f.quartos} onChange={s('quartos')}>{['2', '3'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        {edit && <Field label="Status"><select value={f.status} onChange={s('status')}>{ST_LIST.map((x) => <option key={x}>{x}</option>)}</select></Field>}
      </form>
    </Modal>
  );
}

function ObrasPage({ go }) {
  const { db, role } = useStore();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('Todos');
  const [view, setView] = useState('cards');
  const [form, setForm] = useState(false);
  const canEdit = ['Administrador', 'Gestor de obras', 'Engenheiro'].includes(role);
  const cl = (o) => db.clientes.filter((c) => o.clienteIds.includes(c.id)).map((c) => c.nome).join(', ') || 'Sem cliente';
  const list = db.obras.filter((o) => (st === 'Todos' || o.status === st) && `${o.id} ${o.nome} ${cl(o)} ${o.endereco} ${o.engenheiro}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="stack-l">
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por código, cliente, endereço…" aria-label="Buscar obras" /></div>
        <div className="chips scroll">
          {['Todos', ...ST_LIST].map((s) => <button key={s} className={`chip ${st === s ? 'on' : ''}`} onClick={() => setSt(s)}>{s}{s !== 'Todos' && <em>{db.obras.filter((o) => o.status === s).length}</em>}</button>)}
        </div>
        <div className="row gap-s push">
          <Seg value={view} onChange={setView} options={[{ v: 'cards', l: 'Cards', icon: Grid2x2 }, { v: 'tabela', l: 'Tabela', icon: LayoutList }]} size="sm" label="Visualização" />
          {canEdit && <button className="btn pri" onClick={() => setForm(true)}><Plus size={17} />Nova obra</button>}
        </div>
      </div>
      {!list.length ? <div className="c"><Empty icon={Search} title="Nenhuma obra encontrada" text={`Nada corresponde a "${q || st}".`} action={<button className="btn ghost sm" onClick={() => { setQ(''); setSt('Todos'); }}>Limpar busca</button>} /></div> : view === 'cards' ? (
        <div className="ogrid">
          {list.map((o) => {
            const p = obraProgress(o); const fs = finSummary(o); const pe = pendencias(o);
            return (
              <article key={o.id} className="c ocard">
                <div className="ocard-img"><ObraImg o={o} /><span className="code">{o.id}</span><Pill className="on-img">{o.status}</Pill></div>
                <div className="ocard-b">
                  <div><h3>{o.nome}</h3><p className="muted sm">{cl(o)}</p><p className="muted xs">{o.endereco}</p></div>
                  <div className="row between"><span className="sm">{p >= 100 ? 'Obra concluída' : STAGES[currentStageIdx(o)].nome}</span><b className="num">{p}%</b></div>
                  <Bar value={p} tone={o.status === 'Em atraso' ? 'warn' : 'lime'} />
                  <dl className="dl">
                    <div><dt>Responsável</dt><dd>{o.engenheiro}</dd></div>
                    <div><dt>Início</dt><dd>{fmtDate(o.inicio)}</dd></div>
                    <div><dt>Previsão</dt><dd>{fmtDate(o.previsao)}</dd></div>
                    <div><dt>Orçamento</dt><dd>{fmtK(o.orcamento)}</dd></div>
                    <div><dt>Realizado</dt><dd>{fmtK(fs.pago)}</dd></div>
                    <div><dt>Pendências</dt><dd className={pe.total ? 'warn-t' : ''}>{pe.total}</dd></div>
                  </dl>
                  <button className="btn deep full" onClick={() => go('obras', o.id)}>Acessar obra<ArrowUpRight size={16} /></button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="c pad0 scroll">
          <table className="tbl stack">
            <thead><tr><th>Código</th><th>Obra / cliente</th><th>Responsável</th><th>Início</th><th>Previsão</th><th>Etapa</th><th>%</th><th>Orçado</th><th>Realizado</th><th>Pend.</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((o) => {
                const fs = finSummary(o);
                return (
                  <tr key={o.id}>
                    <td><b>{o.id}</b></td><td>{o.nome}<span className="muted xs block">{cl(o)}</span></td><td>{o.engenheiro}</td><td>{fmtDate(o.inicio)}</td><td>{fmtDate(o.previsao)}</td>
                    <td>{obraProgress(o) >= 100 ? '—' : STAGES[currentStageIdx(o)].nome}</td><td><b>{obraProgress(o)}%</b></td><td>{fmtBRL(o.orcamento)}</td><td>{fmtBRL(fs.pago)}</td><td>{pendencias(o).total}</td>
                    <td><Pill>{o.status}</Pill></td><td><button className="btn ghost sm" onClick={() => go('obras', o.id)}>Abrir</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <ObraForm open={form} onClose={() => setForm(false)} />
    </div>
  );
}

// ================= CÂMERAS =================
function CamerasPage() {
  const { db } = useStore();
  const [fo, setFo] = useState('Todas');
  const [fs, setFs] = useState('Todas');
  const [open, setOpen] = useState(null);
  const cams = db.obras.flatMap((o) => o.cams.map((c) => ({ c, o }))).filter(({ c, o }) => (fo === 'Todas' || o.id === fo) && (fs === 'Todas' || (fs === 'Online' ? c.online : !c.online)));
  const all = db.obras.flatMap((o) => o.cams);
  return (
    <div className="stack-l">
      <div className="bento">
        <div className="c span3 kpi"><span className="k-l">Câmeras instaladas</span><b className="k-n">{all.length}</b></div>
        <div className="c span3 kpi"><span className="k-l">Online agora</span><b className="k-n ok-t">{all.filter((c) => c.online).length}</b></div>
        <div className="c span3 kpi"><span className="k-l">Offline</span><b className="k-n warn-t">{all.filter((c) => !c.online).length}</b></div>
        <div className="c span3 kpi"><span className="k-l">Disponibilidade média</span><b className="k-n">{(all.reduce((a, c) => a + c.disponibilidade, 0) / Math.max(1, all.length)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</b></div>
      </div>
      <div className="filters">
        <select value={fo} onChange={(e) => setFo(e.target.value)} aria-label="Obra"><option>Todas</option>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.nome}</option>)}</select>
        <Seg value={fs} onChange={setFs} options={['Todas', 'Online', 'Offline']} size="sm" label="Status" />
        <span className="note inline"><Video size={14} />Transmissões simuladas com imagens ilustrativas.</span>
      </div>
      {!cams.length ? <div className="c"><Empty icon={Video} title="Nenhuma câmera neste filtro" /></div> : (
        <div className="camgrid">
          {cams.map(({ c, o }) => (
            <button key={c.id} className="c camcard" onClick={() => setOpen({ c, o })}>
              <CamFeed cam={c} o={o} />
              <div className="camcard-b"><div><b>{c.nome}</b><span>{o.id} · {o.nome}</span></div><span className={`pill ${c.online ? 't-ok' : 't-bad'}`}><i />{c.online ? 'Online' : 'Offline'}</span></div>
            </button>
          ))}
        </div>
      )}
      <CamModal open={!!open} onClose={() => setOpen(null)} cam={open?.c} o={open?.o} admin />
    </div>
  );
}

// ================= FINANCEIRO =================
export function FinPanel({ obras, compact }) {
  const [cat, setCat] = useState('Todas');
  const [stf, setStf] = useState('Todos');
  const [q, setQ] = useState('');
  const sums = obras.map(finSummary);
  const tot = sums.reduce((a, s) => ({ orc: a.orc + s.orc, pago: a.pago + s.pago, aVencer: a.aVencer + s.aVencer, saldo: a.saldo + s.saldo, earned: a.earned + s.earned }), { orc: 0, pago: 0, aVencer: 0, saldo: 0, earned: 0 });
  const desvio = tot.earned ? ((tot.pago + tot.aVencer - tot.earned) / tot.earned) * 100 : 0;
  const mov = obras.flatMap((o) => o.fin.map((m) => ({ ...m, obraId: o.id })));
  const byCat = ['Materiais', 'Mão de obra', 'Serviços', 'Equipamentos'].map((c, i) => ({ name: c, value: mov.filter((m) => m.categoria === c).reduce((a, m) => a + m.valor, 0), fill: [C.lime, C.struct, C.sage, C.concrete][i] }));
  const byStage = STAGES.map((s) => ({ n: s.simples, Orçado: Math.round(obras.reduce((a, o) => a + o.orcamento * s.peso / 100, 0)), Realizado: mov.filter((m) => m.etapa === s.key).reduce((a, m) => a + m.valor, 0) })).filter((x) => x.Realizado > 0 || !compact);
  const forn = Object.entries(mov.reduce((a, m) => ({ ...a, [m.fornecedor]: (a[m.fornecedor] || 0) + m.valor }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const list = mov.filter((m) => (cat === 'Todas' || m.categoria === cat) && (stf === 'Todos' || m.status === stf) && `${m.desc} ${m.fornecedor}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => (a.data < b.data ? 1 : -1));
  return (
    <div className="stack-l">
      <div className="note"><ShieldCheck size={14} />Área exclusiva da equipe administrativa. Custos, margens e despesas internas não aparecem no portal do cliente.</div>
      <div className="bento">
        <div className="c deep span4 kpi"><span className="k-l">Orçamento previsto</span><b className="k-n">{fmtK(tot.orc)}</b><span className="xs op7">{obras.length} obra(s)</span></div>
        <div className="c span2 kpi"><span className="k-l">Total investido</span><b className="k-n sm">{fmtK(tot.pago)}</b></div>
        <div className="c span2 kpi"><span className="k-l">Saldo disponível</span><b className="k-n sm">{fmtK(tot.saldo)}</b></div>
        <div className="c span2 kpi"><span className="k-l">Despesas a vencer</span><b className="k-n sm warn-t">{fmtK(tot.aVencer)}</b></div>
        <div className={`c span2 kpi ${desvio > 3 ? 'badk' : ''}`}><span className="k-l">Desvio orçamentário</span><b className={`k-n sm ${desvio > 3 ? 'bad-t' : 'ok-t'}`}>{desvio > 0 ? '+' : ''}{desvio.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</b><span className="xs muted">custo x avanço físico</span></div>

        <section className="c span4">
          <div className="c-h"><h3>Distribuição de custos</h3></div>
          <div style={{ height: 190 }}>
            <ResponsiveContainer>
              <PieChart><Pie data={byCat} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={2} stroke="none">{byCat.map((c) => <Cell key={c.name} fill={c.fill} />)}</Pie><Tooltip content={<ChartTip money />} /></PieChart>
            </ResponsiveContainer>
          </div>
          <div className="legend col">{byCat.map((c) => <span key={c.name}><i style={{ background: c.fill }} />{c.name}<b>{fmtK(c.value)}</b></span>)}</div>
        </section>
        <section className="c span8">
          <div className="c-h"><h3>Custos por etapa</h3><div className="legend"><span><i style={{ background: 'var(--bar2)' }} />Orçado</span><span><i style={{ background: C.lime }} />Realizado</span></div></div>
          <div style={{ height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={byStage} margin={{ top: 6, right: 4, left: 6, bottom: 0 }} barGap={3}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="n" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={54} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<ChartTip money />} cursor={{ fill: 'var(--hover)' }} />
                <RBar dataKey="Orçado" fill="var(--bar2)" radius={[5, 5, 0, 0]} />
                <RBar dataKey="Realizado" fill={C.lime} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="c span4">
          <div className="c-h"><h3>Principais fornecedores</h3></div>
          <div className="dist">{forn.map(([n, v]) => <div key={n}><span>{n}</span><div className="dist-b"><i style={{ width: (v / forn[0][1]) * 100 + '%' }} /></div><b>{fmtK(v)}</b></div>)}</div>
        </section>
        <section className="c span8 pad0">
          <div className="c-h padx"><h3>Movimentações</h3><span className="muted sm">{list.length} lançamentos</span></div>
          <div className="filters padx">
            <div className="search sm"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar lançamento" aria-label="Buscar lançamento" /></div>
            <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoria"><option>Todas</option>{byCat.map((c) => <option key={c.name}>{c.name}</option>)}</select>
            <Seg value={stf} onChange={setStf} options={['Todos', 'Pago', 'A vencer']} size="sm" label="Situação" />
          </div>
          <div className="scroll" style={{ maxHeight: 360 }}>
            <table className="tbl stack">
              <thead><tr><th>Data</th><th>Descrição</th>{obras.length > 1 && <th>Obra</th>}<th>Fornecedor</th><th>Valor</th><th>Situação</th></tr></thead>
              <tbody>
                {list.map((m) => <tr key={m.id}><td>{fmtDate(m.data)}</td><td>{m.desc}</td>{obras.length > 1 && <td>{m.obraId}</td>}<td className="muted">{m.fornecedor}</td><td><b>{fmtBRL(m.valor)}</b></td><td><Pill>{m.status}</Pill></td></tr>)}
              </tbody>
            </table>
            {!list.length && <Empty title="Sem lançamentos" text="Nenhuma movimentação para este filtro." />}
          </div>
        </section>
      </div>
    </div>
  );
}

function FinPage() {
  const { db } = useStore();
  const [o, setO] = useState('Todas');
  return (
    <div className="stack-l">
      <div className="filters"><select value={o} onChange={(e) => setO(e.target.value)} aria-label="Obra"><option>Todas</option>{db.obras.map((x) => <option key={x.id} value={x.id}>{x.id} · {x.nome}</option>)}</select></div>
      <FinPanel obras={o === 'Todas' ? db.obras : db.obras.filter((x) => x.id === o)} />
    </div>
  );
}

// ================= DOCUMENTOS =================
export function DocsPanel({ obraId }) {
  const { db, update, toast } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Todas');
  const [vis, setVis] = useState('Todas');
  const [view, setView] = useState(null);
  const [up, setUp] = useState(false);
  const docs = db.obras.filter((o) => !obraId || o.id === obraId).flatMap((o) => o.docs);
  const list = docs.filter((d) => (cat === 'Todas' || d.categoria === cat) && (vis === 'Todas' || (vis === 'Cliente' ? d.visibilidade === 'cliente' : d.visibilidade === 'interno')) && `${d.nome} ${d.obraId}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (d) => {
    update((x) => { const doc = x.obras.find((o) => o.id === d.obraId).docs.find((k) => k.id === d.id); doc.visibilidade = doc.visibilidade === 'cliente' ? 'interno' : 'cliente'; if (doc.visibilidade === 'cliente') x.notifs.unshift({ id: 'N' + Date.now(), obraId: d.obraId, data: TODAY, tipo: 'doc', titulo: 'Um novo documento está disponível', texto: `"${d.nome}" foi publicado no seu portal.`, lida: false }); });
    toast(d.visibilidade === 'cliente' ? 'Documento agora é interno' : 'Documento publicado ao cliente', d.nome);
  };
  return (
    <div className="stack-l">
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar documento" aria-label="Buscar documento" /></div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoria"><option>Todas</option>{DOC_CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <Seg value={vis} onChange={setVis} options={['Todas', 'Cliente', 'Interno']} size="sm" label="Visibilidade" />
        <button className="btn pri push" onClick={() => setUp(true)}><Upload size={16} />Enviar documento</button>
      </div>
      {!obraId && (
        <div className="catgrid scroll">
          {DOC_CATS.map((c) => { const n = docs.filter((d) => d.categoria === c).length; return <button key={c} className={`catc ${cat === c ? 'on' : ''}`} onClick={() => setCat(cat === c ? 'Todas' : c)}><FolderOpen size={18} /><b>{c}</b><span>{n} arquivo(s)</span></button>; })}
        </div>
      )}
      <div className="c pad0 scroll">
        {!list.length ? <Empty icon={FolderOpen} title="Nenhum documento" text="Ajuste a busca ou envie um novo arquivo." /> : (
          <table className="tbl stack">
            <thead><tr><th>Documento</th><th>Categoria</th>{!obraId && <th>Obra</th>}<th>Data</th><th>Versão</th><th>Status</th><th>Responsável</th><th>Visibilidade</th><th /></tr></thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id}>
                  <td><b>{d.nome}</b><span className="muted xs block">{d.tamanho}</span></td><td>{d.categoria}</td>{!obraId && <td>{d.obraId}</td>}<td>{fmtDate(d.data)}</td><td>{d.versao}</td><td><Pill>{d.status}</Pill></td><td>{d.resp}</td>
                  <td><button className={`toggle ${d.visibilidade === 'cliente' ? 'on' : ''}`} onClick={() => toggle(d)} aria-pressed={d.visibilidade === 'cliente'}><i />{d.visibilidade === 'cliente' ? 'Cliente' : 'Interno'}</button></td>
                  <td><button className="ib sm" onClick={() => setView(d)} aria-label={`Visualizar ${d.nome}`}><Eye size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <DocViewer doc={view} onClose={() => setView(null)} />
      <UploadModal open={up} onClose={() => setUp(false)} obraId={obraId} />
    </div>
  );
}

function UploadModal({ open, onClose, obraId }) {
  const { db, update, toast } = useStore();
  const [f, setF] = useState({ nome: '', categoria: 'Contratos', obra: obraId || 'LC-001', vis: 'interno' });
  const [file, setFile] = useState(null);
  const [prog, setProg] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { if (open) { setF({ nome: '', categoria: 'Contratos', obra: obraId || 'LC-001', vis: 'interno' }); setFile(null); setProg(null); setErr(''); } }, [open]);
  const pickFile = (fl) => { if (!fl) return; setFile(fl); setErr(''); if (!f.nome) setF((x) => ({ ...x, nome: fl.name.replace(/\.[^.]+$/, '') })); };
  const send = () => {
    if (!f.nome.trim()) return setErr('Informe o nome do documento.');
    if (file && file.size > 10 * 1024 * 1024) return setErr('Arquivo acima de 10 MB. No protótipo, o envio é recusado para demonstrar o estado de erro.');
    setErr(''); setProg(0);
    let p = 0;
    const i = setInterval(() => {
      p += 18 + Math.random() * 20; setProg(Math.min(100, p));
      if (p >= 100) {
        clearInterval(i);
        update((d) => { const o = d.obras.find((x) => x.id === f.obra); o.docs.unshift({ id: `${o.id}-DOC${Date.now()}`, nome: f.nome, categoria: f.categoria, versao: 'v1', status: 'Em análise', visibilidade: f.vis, data: TODAY, resp: 'Helena Rocha', obraId: o.id, tamanho: file ? `${(file.size / 1048576).toFixed(1)} MB` : '0,8 MB' }); });
        toast('Documento enviado', `${f.nome} · upload simulado, armazenado apenas neste navegador.`);
        setTimeout(onClose, 250);
      }
    }, 220);
  };
  return (
    <Modal open={open} onClose={onClose} title="Enviar documento" footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" onClick={send} disabled={prog != null}><Upload size={16} />Enviar</button></>}>
      <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }}>
        <input type="file" hidden onChange={(e) => pickFile(e.target.files[0])} />
        <Upload size={22} /><b>{file ? file.name : 'Arraste um arquivo ou clique para escolher'}</b><span className="muted xs">PDF, imagem ou DWG · até 10 MB · upload simulado</span>
      </label>
      <div className="form-g one">
        <Field label="Nome do documento *" error={err && !f.nome ? err : ''}><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Field>
        <Field label="Categoria"><select value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>{DOC_CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
        {!obraId && <Field label="Obra"><select value={f.obra} onChange={(e) => setF({ ...f, obra: e.target.value })}>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.nome}</option>)}</select></Field>}
        <Field label="Permissão de visibilidade"><Seg value={f.vis} onChange={(v) => setF({ ...f, vis: v })} options={[{ v: 'interno', l: 'Somente interno' }, { v: 'cliente', l: 'Visível ao cliente' }]} size="sm" /></Field>
      </div>
      {err && f.nome && <p className="errbox"><AlertTriangle size={15} />{err}</p>}
      {prog != null && <div className="upl"><Bar value={prog} /><span className="xs muted">{Math.round(prog)}%</span></div>}
    </Modal>
  );
}

function DocsPage() { return <DocsPanel />; }

// ================= CLIENTES =================
function ClientesPage({ go }) {
  const { db, update, toast } = useStore();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [link, setLink] = useState([]);
  const c = sel && db.clientes.find((x) => x.id === sel);
  useEffect(() => { if (c) setLink(c.obras); }, [sel]);
  const list = db.clientes.filter((x) => `${x.nome} ${x.email} ${x.obras.join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const setPortal = (id, on) => { update((d) => { d.clientes.find((x) => x.id === id).portal = on; }); toast(on ? 'Portal ativado' : 'Portal desativado', on ? 'O cliente pode acessar as obras autorizadas.' : 'O acesso do cliente foi suspenso (demonstração).', on ? 'success' : 'info'); };
  const invite = (x) => { update((d) => { d.clientes.find((k) => k.id === x.id).convite = TODAY; }); toast('Convite reenviado', `Convite simulado para ${x.email}. Nenhum e-mail real foi enviado.`); };
  const saveLink = () => {
    update((d) => {
      const cl = d.clientes.find((x) => x.id === c.id); cl.obras = link;
      d.obras.forEach((o) => { o.clienteIds = o.clienteIds.filter((id) => id !== c.id); if (link.includes(o.id)) o.clienteIds.push(c.id); });
    });
    toast('Obras autorizadas atualizadas', `${c.nome} agora acessa: ${link.join(', ') || 'nenhuma obra'}.`);
  };
  return (
    <div className="stack-l">
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar comprador" aria-label="Buscar cliente" /></div>
        <button className="btn pri push" onClick={() => toast('Cadastro simulado', 'Use os clientes demonstrativos para navegar.', 'info')}><UserPlus size={16} />Novo cliente</button>
      </div>
      <div className="cgrid">
        {list.map((x) => (
          <article key={x.id} className="c ccard">
            <div className="row gap"><Avatar name={x.nome} size={46} /><div className="grow"><h3>{x.nome}</h3><span className="muted sm">{x.email} · {x.tel}</span></div></div>
            <div className="row gap-s wrap"><Pill>{x.contrato}</Pill><span className={`pill ${x.portal ? 't-lime' : 't-mute'}`}><i />{x.portal ? 'Portal ativo' : 'Portal inativo'}</span></div>
            <div className="ccard-o">
              {x.obras.length ? x.obras.map((id) => { const o = db.obras.find((k) => k.id === id); return o && <button key={id} onClick={() => go('obras', id)}><span className="thumb"><ObraImg o={o} label={false} /></span><div><b>{id}</b><span>{o.nome} · {obraProgress(o)}%</span></div></button>; }) : <span className="muted sm">Nenhuma obra vinculada</span>}
            </div>
            <div className="row gap-s"><button className="btn ghost sm grow" onClick={() => setSel(x.id)}>Gerenciar</button><button className="btn ghost sm" onClick={() => invite(x)}><Send size={14} />Convite</button></div>
          </article>
        ))}
        {!list.length && <div className="c span12"><Empty title="Nenhum cliente encontrado" /></div>}
      </div>
      <Drawer open={!!c} onClose={() => setSel(null)} title={c?.nome || ''} footer={c && <><button className="btn ghost" onClick={() => setSel(null)}>Fechar</button><button className="btn pri" onClick={saveLink}><Link2 size={16} />Salvar vínculos</button></>}>
        {c && (
          <div className="stack-m">
            <div className="row gap"><Avatar name={c.nome} size={56} /><div><b>{c.nome}</b><span className="muted sm block">{c.email}</span><span className="muted sm block">{c.tel} · CPF {c.cpf}</span></div></div>
            <div className="c inner">
              <div className="row between"><div><b>Acesso ao portal</b><span className="muted xs block">{c.convite ? `Convite enviado em ${fmtDate(c.convite)}` : 'Convite ainda não enviado'}</span></div>
                <button className={`toggle big ${c.portal ? 'on' : ''}`} onClick={() => setPortal(c.id, !c.portal)} aria-pressed={c.portal}><i />{c.portal ? 'Ativo' : 'Inativo'}</button></div>
              <button className="btn ghost sm" onClick={() => invite(c)}><Send size={14} />Reenviar convite de acesso</button>
            </div>
            <div>
              <span className="lbl">Obras autorizadas</span>
              <div className="checks">
                {db.obras.map((o) => (
                  <label key={o.id} className="checkrow"><input type="checkbox" checked={link.includes(o.id)} onChange={(e) => setLink(e.target.checked ? [...link, o.id] : link.filter((k) => k !== o.id))} /><span><b>{o.id}</b> · {o.nome}</span><em>{obraProgress(o)}%</em></label>
                ))}
              </div>
              <p className="xs muted">O cliente só visualiza informações autorizadas das obras marcadas. (Regra demonstrativa; em produção, validada no servidor.)</p>
            </div>
            <div>
              <span className="lbl">Histórico de atendimento</span>
              <ul className="feed">
                {[...db.tickets.filter((t) => t.clienteId === c.id).map((t) => ({ data: t.data, canal: 'Portal', assunto: `${t.id} · ${t.titulo}`, status: t.status })), ...c.historico].map((h, i) => <li key={i}><i /><div><b>{h.assunto}</b><span>{fmtDate(h.data)} · {h.canal} · {h.status}</span></div></li>)}
              </ul>
            </div>
            <div>
              <span className="lbl">Documentos do cliente</span>
              {db.obras.filter((o) => c.obras.includes(o.id)).flatMap((o) => o.docs.filter((d) => d.categoria === 'Documentos do cliente' || d.categoria === 'Contratos')).map((d) => <div key={d.id} className="row between docrow"><span className="sm">{d.nome} · {d.obraId}</span><Pill>{d.status}</Pill></div>)}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ================= EQUIPE =================
function EquipePage() {
  const { db, update, toast, role } = useStore();
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ nome: '', email: '', papel: 'Engenheiro' });
  const [err, setErr] = useState({});
  const save = () => {
    const e = {};
    if (f.nome.trim().length < 3) e.nome = 'Informe o nome.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'E-mail inválido.';
    setErr(e); if (Object.keys(e).length) return;
    update((d) => { d.equipe.push({ id: 'U' + Date.now(), ...f, obras: 'A definir', ativo: true }); });
    toast('Membro adicionado', `${f.nome} · convite simulado.`); setAdd(false); setF({ nome: '', email: '', papel: 'Engenheiro' });
  };
  return (
    <div className="stack-l">
      <section className="c">
        <div className="c-h"><h3>Configurações da operação</h3><span className="muted xs">valores demonstrativos</span></div>
        <div className="form-g cfg">
          <Field label="Meta comercial anual (R$)"><input inputMode="decimal" value={db.config.metaAnual} onChange={(e) => update((d) => { d.config.metaAnual = Number(e.target.value) || 0; })} /></Field>
          <Field label="Comissão padrão de corretores (%)"><input type="number" step="0.5" value={db.config.comissaoPadrao} onChange={(e) => update((d) => { d.config.comissaoPadrao = Number(e.target.value) || 0; })} /></Field>
          <Field label="Saldo inicial do caixa (R$)" hint={`Base do saldo em ${fmtDate(db.config.saldoData)}`}><input inputMode="decimal" value={db.config.saldoInicial} onChange={(e) => update((d) => { d.config.saldoInicial = Number(e.target.value) || 0; })} /></Field>
        </div>
      </section>
      <div className="note"><ShieldCheck size={14} />As permissões abaixo são estados de demonstração no frontend. Em produção: autenticação segura, autorização validada no servidor por função e por obra, e registro de auditoria.</div>
      <div className="bento">
        <section className="c span5">
          <div className="c-h"><h3>Equipe</h3><button className="btn pri sm" onClick={() => setAdd(true)}><UserPlus size={15} />Adicionar</button></div>
          <div className="people">
            {db.equipe.map((u) => (
              <div key={u.id} className="person"><Avatar name={u.nome} /><div className="grow"><b>{u.nome}</b><span className="muted xs block">{u.papel} · {u.obras}</span></div>
                <button className={`toggle ${u.ativo ? 'on' : ''}`} onClick={() => update((d) => { const x = d.equipe.find((k) => k.id === u.id); x.ativo = !x.ativo; })} aria-pressed={u.ativo}><i />{u.ativo ? 'Ativo' : 'Inativo'}</button></div>
            ))}
          </div>
        </section>
        <section className="c span7 pad0">
          <div className="c-h padx"><h3>Matriz de permissões</h3><span className="muted xs">Você está vendo como: <b>{role}</b></span></div>
          <div className="scroll">
            <table className="tbl perm">
              <thead><tr><th>Recurso</th>{ROLES.map((r) => <th key={r} className={r === role ? 'me-col' : ''}>{r.replace(' operacional', '').replace(' de obras', '')}</th>)}</tr></thead>
              <tbody>
                {PERMS.map(([n, v]) => <tr key={n}><td>{n}</td>{v.map((x, i) => <td key={i} className={ROLES[i] === role ? 'me-col' : ''}>{x === 1 ? <span className="yes">✓</span> : x === 0 ? <span className="no">—</span> : <span className="part">{x}</span>}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <Modal open={add} onClose={() => setAdd(false)} title="Adicionar membro" footer={<><button className="btn ghost" onClick={() => setAdd(false)}>Cancelar</button><button className="btn pri" onClick={save}>Adicionar</button></>}>
        <div className="form-g one">
          <Field label="Nome *" error={err.nome}><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Field>
          <Field label="E-mail *" error={err.email}><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Função"><select value={f.papel} onChange={(e) => setF({ ...f, papel: e.target.value })}>{STAFF_ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
        </div>
      </Modal>
    </div>
  );
}
