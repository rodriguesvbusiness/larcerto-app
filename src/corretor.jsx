import React, { useState, useEffect } from 'react';
import { LayoutGrid, KanbanSquare, Building2, KeyRound, Percent, Images, FolderOpen, UserRound, LogOut, Sun, Moon, Menu, X, MoreHorizontal, Plus, CalendarClock, ChevronRight, Target, TrendingUp, Wallet, FileText, Download, Copy, Video, Presentation, BookOpen, Sparkles, Lock, Camera, Save } from 'lucide-react';
import { TODAY, pd } from './data.js';
import { BROKER_STAGES, RESERVA_MIN_STAGE, oppsOfBroker, crmKpis, requestReserva } from './biz.js';
import { useStore, Pill, Bar, Modal, Empty, Field, Avatar, DemoTag, fmtBRL, fmtK, fmtDate, fmtShort, makePdf, downloadBlob, slug } from './ui.jsx';
import { Logo, Diamonds, HouseArt, FloorPlan } from './art.jsx';
import { PipelineView, ImoveisView, OppForm, OppDrawer, oppBadge, CrmDashboard } from './crm.jsx';
import { ComissoesTable, estimatedCommissions } from './finance.jsx';
import { DocsCenter } from './docs.jsx';

const NAV = [
  { id: 'dash', l: 'Dashboard', icon: LayoutGrid }, { id: 'pipe', l: 'Meu pipeline', icon: KanbanSquare }, { id: 'cat', l: 'Catálogo de imóveis', icon: Building2 },
  { id: 'res', l: 'Propostas e reservas', icon: KeyRound }, { id: 'com', l: 'Comissões', icon: Percent }, { id: 'mat', l: 'Materiais comerciais', icon: Images },
  { id: 'docs', l: 'Documentos', icon: FolderOpen }, { id: 'perfil', l: 'Perfil', icon: UserRound },
];

export function CorretorApp() {
  const { db, mode, setMode, logout, corretorId, setCorretorId } = useStore();
  const me = db.corretores.find((c) => c.id === corretorId) || db.corretores[0];
  const [page, setPage] = useState('dash');
  const [menu, setMenu] = useState(false);
  const [lead, setLead] = useState(null); // {imovel}
  const [reserve, setReserve] = useState(null);
  const [openOpp, setOpenOpp] = useState(null);
  const go = (p) => { setPage(p); setMenu(false); window.scrollTo?.({ top: 0 }); };
  const myOpps = oppsOfBroker(db, me.id);
  const scope = { kind: 'corretor', corretorId: me.id, autor: me.nome };
  const ctxDocs = { kind: 'corretor', corretorId: me.id, oppIds: myOpps.map((o) => o.id), autor: me.nome };
  const titles = Object.fromEntries(NAV.map((n) => [n.id, n.l]));
  return (
    <div className="adm broker">
      <aside className={`side ${menu ? 'open' : ''}`}>
        <Diamonds />
        <div className="side-top"><Logo dark size={22} /><button className="ib only-m light" onClick={() => setMenu(false)} aria-label="Fechar menu"><X size={18} /></button></div>
        <span className="env">LARCERTO Parceiros · Corretor</span>
        <nav aria-label="Navegação do corretor">{NAV.map((n) => <button key={n.id} className={page === n.id ? 'on' : ''} onClick={() => go(n.id)}><n.icon size={18} /><span>{n.l}</span>{n.id === 'pipe' && <em>{myOpps.filter((o) => o.status === 'Ativa').length}</em>}</button>)}</nav>
        <div className="side-card">
          <span className="lbl">Corretor de demonstração</span>
          <select value={me.id} onChange={(e) => setCorretorId(e.target.value)} aria-label="Corretor de demonstração">{db.corretores.filter((c) => c.ativo).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
        </div>
        <button className="side-out" onClick={logout}><LogOut size={16} />Sair</button>
      </aside>
      {menu && <div className="side-bg" onClick={() => setMenu(false)} />}
      <main className="main">
        <header className="top">
          <button className="ib only-m" onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu size={20} /></button>
          <div className="top-t"><span className="crumb muted">LARCERTO Parceiros</span><h1>{page === 'dash' ? `Olá, ${me.nome.split(' ')[0]}` : titles[page]}</h1></div>
          <div className="top-a">
            <DemoTag>Perfil demonstrativo</DemoTag>
            <button className="ib" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')} aria-label="Alternar tema">{mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="btn pri sm" onClick={() => setLead({})}><Plus size={15} /><span className="hide-s">Novo lead</span></button>
          </div>
        </header>
        <div className="content" key={page}>
          {page === 'dash' && <BrokerDash me={me} opps={myOpps} go={go} onOpen={setOpenOpp} />}
          {page === 'pipe' && <PipelineView scope={scope} opps={myOpps} stages={BROKER_STAGES} />}
          {page === 'cat' && <ImoveisView onInterest={(id) => setLead({ imovel: id })} onReserve={(id) => setReserve(id)} />}
          {page === 'res' && <Reservas opps={myOpps} onOpen={setOpenOpp} me={me} />}
          {page === 'com' && <><ComissoesTable corretorId={me.id} /><SalesHistory opps={myOpps} /></>}
          {page === 'mat' && <Materiais />}
          {page === 'docs' && <><div className="note" style={{ marginBottom: 14 }}><Lock size={14} />Você vê apenas materiais comerciais autorizados e os documentos das suas oportunidades.</div><DocsCenter ctx={ctxDocs} /></>}
          {page === 'perfil' && <Perfil me={me} opps={myOpps} />}
        </div>
      </main>
      <nav className="bnav adm-b" aria-label="Navegação inferior">
        {NAV.slice(0, 3).concat(NAV[4]).map((n) => <button key={n.id} className={page === n.id ? 'on' : ''} onClick={() => go(n.id)}><n.icon size={20} /><span>{{ dash: 'Início', pipe: 'Pipeline', cat: 'Catálogo', com: 'Comissões' }[n.id]}</span></button>)}
        <button onClick={() => setMenu(true)}><MoreHorizontal size={20} /><span>Mais</span></button>
      </nav>
      <OppForm open={!!lead} onClose={() => setLead(null)} scope={scope} presetImovel={lead?.imovel} onCreated={(id) => { setOpenOpp(id); }} />
      <OppDrawer id={openOpp} onClose={() => setOpenOpp(null)} scope={scope} />
      <ReserveModal unit={reserve} onClose={() => setReserve(null)} opps={myOpps} scope={scope} onNewLead={(id) => { setReserve(null); setLead({ imovel: id }); }} />
    </div>
  );
}

function BrokerDash({ me, opps, go, onOpen }) {
  const { db } = useStore();
  const k = crmKpis(db, opps);
  const est = estimatedCommissions(db, me.id).reduce((a, c) => a + c.valor, 0);
  const mine = db.comissoes.filter((c) => c.corretorId === me.id);
  const prev = est + mine.filter((c) => ['Em aprovação', 'Aprovada'].includes(c.status)).reduce((a, c) => a + c.valor, 0);
  const pagas = mine.filter((c) => c.status === 'Paga').reduce((a, c) => a + c.valor, 0);
  const acts = opps.filter((o) => o.status === 'Ativa' && o.proxima).sort((a, b) => (a.proxima.data > b.proxima.data ? 1 : -1));
  const disp = db.imoveis.filter((u) => u.status === 'Disponível').length;
  const vendasAno = opps.filter((o) => o.status === 'Ganha' && o.venda?.startsWith(db.config.ano)).length;
  return (
    <div className="stack-l">
      <div className="bento">
        <section className="c lime span4 hero-k">
          <span className="k-l">Comissões previstas</span>
          <div className="k-big sm">{fmtK(prev).replace('R$ ', '')}<sup>R$</sup></div>
          <p className="k-sub">Pagas até hoje: {fmtBRL(pagas)}</p>
          <button className="btn deep sm" onClick={() => go('com')}>Ver comissões<ChevronRight size={14} /></button>
        </section>
        <section className="c deep span4">
          <span className="k-l">Minha carteira</span>
          <div className="quad">
            <button onClick={() => go('pipe')}><b>{k.ativas}</b><span>Leads ativos</span></button>
            <button onClick={() => go('pipe')}><b>{k.novosMes}</b><span>Novas oportunidades no mês</span></button>
            <button onClick={() => go('res')}><b>{opps.filter((o) => o.status === 'Ativa' && o.etapa >= RESERVA_MIN_STAGE).length}</b><span>Negociações em andamento</span></button>
            <button onClick={() => go('com')}><b>{k.vendidos}</b><span>Vendas concluídas</span></button>
          </div>
        </section>
        <section className="c span4 trio">
          <div><Building2 size={18} /><b>{disp}</b><span>Imóveis disponíveis</span></div>
          <div><Target size={18} /><b>{k.conversao.toFixed(0)}%</b><span>Minha taxa de conversão</span></div>
          <div><TrendingUp size={18} /><b>{vendasAno}/{me.meta * 4}</b><span>Vendas no ano / meta</span></div>
        </section>
        <section className="c span7">
          <div className="c-h"><h3>Próximas ações</h3><button className="btn ghost sm" onClick={() => go('pipe')}>Pipeline</button></div>
          {!acts.length && <Empty title="Sem ações agendadas" />}
          <div className="alist">{acts.slice(0, 6).map((o) => <button key={o.id} className="alert-row" onClick={() => onOpen(o.id)}><span className={`al-i ${o.proxima.data < TODAY ? 's-bad' : 's-info'}`}><CalendarClock size={16} /></span><div><b>{o.proxima.txt}</b><span>{o.cliente.nome} · {BROKER_STAGES[o.etapa]} · {fmtShort(o.proxima.data)}</span></div><ChevronRight size={16} /></button>)}</div>
        </section>
        <section className="c span5">
          <div className="c-h"><h3>Reservas</h3></div>
          {opps.filter((o) => o.reserva && o.status === 'Ativa').map((o) => <button key={o.id} className="alert-row" onClick={() => onOpen(o.id)}><span className="al-i s-warn"><KeyRound size={16} /></span><div><b>{o.imovelId} · {o.cliente.nome}</b><span>Reserva {o.reserva.status.toLowerCase()} · {fmtShort(o.reserva.data)}</span></div></button>)}
          {!opps.some((o) => o.reserva && o.status === 'Ativa') && <Empty title="Nenhuma reserva em andamento" text="Solicite pelo catálogo ou pelo card da oportunidade." />}
        </section>
      </div>
      <CrmDashboard opps={opps} broker />
    </div>
  );
}

function ReserveModal({ unit, onClose, opps, scope, onNewLead }) {
  const { db, update, toast } = useStore();
  const [sel, setSel] = useState('');
  const u = unit && db.imoveis.find((x) => x.id === unit);
  const eligible = opps.filter((o) => o.status === 'Ativa' && o.etapa >= RESERVA_MIN_STAGE && (!o.imovelId || o.imovelId === unit) && (!o.reserva || ['Recusada', 'Cancelada'].includes(o.reserva.status)));
  useEffect(() => { setSel(eligible[0]?.id || ''); }, [unit]);
  if (!u) return null;
  const go = () => {
    let r;
    update((d) => { const op = d.opps.find((o) => o.id === sel); if (!op.imovelId) { op.imovelId = u.id; op.valor = u.valor; } r = requestReserva(d, sel, scope.autor); });
    if (!r.ok) return toast('Reserva não solicitada', r.msg, 'error');
    toast('Reserva solicitada', `${u.id} · aguardando aprovação da administração.`); onClose();
  };
  return (
    <Modal open={!!u} onClose={onClose} title={`Solicitar reserva · ${u.id}`} footer={eligible.length ? <><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" onClick={go} disabled={!sel}><KeyRound size={15} />Solicitar</button></> : null}>
      <p className="sm">{u.empreendimento} · {u.unidade} · {fmtBRL(u.valor)}</p>
      {eligible.length ? (
        <Field label="Oportunidade"><select value={sel} onChange={(e) => setSel(e.target.value)}>{eligible.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.cliente.nome} · {BROKER_STAGES[o.etapa]}</option>)}</select></Field>
      ) : (
        <Empty title="Nenhuma oportunidade apta" text={`A reserva exige uma oportunidade sua em "${BROKER_STAGES[RESERVA_MIN_STAGE]}" ou adiante.`} action={<button className="btn pri sm" onClick={() => onNewLead(u.id)}><Plus size={14} />Cadastrar interessado</button>} />
      )}
    </Modal>
  );
}

function Reservas({ opps, onOpen, me }) {
  const { db, toast } = useStore();
  const list = opps.filter((o) => o.etapa >= RESERVA_MIN_STAGE || o.reserva).sort((a, b) => b.etapa - a.etapa);
  const proposta = (o) => {
    const u = db.imoveis.find((x) => x.id === o.imovelId);
    const ok = downloadBlob(makePdf(`Proposta comercial ${o.id}`, [`Cliente: ${o.cliente.nome}`, `Imovel: ${u ? `${u.id} - ${u.empreendimento} - ${u.unidade}` : 'a definir'}`, `Valor: ${fmtBRL(o.valor)}`, `Sinal (10%): ${fmtBRL(o.valor * 0.1)}`, `Entrada (10% em 6x): ${fmtBRL(o.valor * 0.1 / 6)} por mes`, `Financiamento (80%): ${fmtBRL(o.valor * 0.8)}`, `Corretor: ${me.nome} - ${me.creci}`, 'Proposta sujeita a aprovacao de credito e da LARCERTO.']), `proposta-${slug(o.id)}.pdf`);
    toast(ok ? 'Proposta gerada' : 'Download bloqueado', ok ? 'PDF demonstrativo.' : 'Abra o app fora da visualização para baixar.', ok ? 'success' : 'error');
  };
  if (!list.length) return <div className="c"><Empty icon={KeyRound} title="Nenhuma proposta ou reserva" text={`Avance oportunidades até "${BROKER_STAGES[RESERVA_MIN_STAGE]}" para gerar propostas e solicitar reservas.`} /></div>;
  return (
    <div className="cgrid">
      {list.map((o) => {
        const u = db.imoveis.find((x) => x.id === o.imovelId);
        const docs = db.docs.filter((d) => d.oppId === o.id && d.tipoOpp);
        return (
          <article key={o.id} className="c ccard">
            <div className="row between gap-s"><b>{o.cliente.nome}</b>{oppBadge(o)}</div>
            <span className="xs muted">{o.id} · {BROKER_STAGES[o.etapa]}</span>
            <div className="op-im"><span className="thumb"><HouseArt phase={13} f={1} variant="frente" label={false} /></span><div className="grow"><b>{u ? `${u.id} · ${u.empreendimento}` : 'Sem imóvel'}</b><span className="xs muted block">{fmtBRL(o.valor)}</span></div></div>
            <div className="op-sum"><div><span>Reserva</span><b>{o.reserva ? o.reserva.status : 'Não solicitada'}</b></div><div><span>Documentos</span><b>{docs.filter((d) => d.status === 'Aprovado').length}/4 aprovados</b></div></div>
            <div className="row gap-s"><button className="btn ghost sm grow" onClick={() => onOpen(o.id)}>Abrir</button><button className="btn ghost sm" onClick={() => proposta(o)}><FileText size={14} />Proposta PDF</button></div>
          </article>
        );
      })}
    </div>
  );
}

function SalesHistory({ opps }) {
  const { db } = useStore();
  const won = opps.filter((o) => o.status === 'Ganha').sort((a, b) => (a.venda < b.venda ? 1 : -1));
  return (
    <section className="c pad0" style={{ marginTop: 16 }}>
      <div className="c-h padx"><h3>Histórico de vendas</h3><span className="muted sm">{won.length}</span></div>
      {won.length ? <div className="scroll"><table className="tbl stack"><thead><tr><th>Data</th><th>Cliente</th><th>Imóvel</th><th>Valor</th></tr></thead><tbody>{won.map((o) => <tr key={o.id}><td>{fmtDate(o.venda)}</td><td>{o.cliente.nome}</td><td>{o.imovelId}</td><td><b>{fmtBRL(o.valor)}</b></td></tr>)}</tbody></table></div> : <Empty title="Nenhuma venda ainda" />}
    </section>
  );
}

const MAT_ICON = { Catálogo: BookOpen, Apresentação: Presentation, 'Planta humanizada': LayoutGrid, Criativo: Sparkles, Vídeo: Video, Institucional: Building2, Exclusivo: Lock };
function Materiais() {
  const { db, toast } = useStore();
  const [f, setF] = useState('Todos'); const [open, setOpen] = useState(null);
  const tipos = ['Todos', 'Fotos dos imóveis', ...new Set(db.materiais.map((m) => m.tipo))];
  const list = db.materiais.filter((m) => f === 'Todos' || m.tipo === f);
  const dl = (m) => { const ok = downloadBlob(makePdf(m.titulo, [m.desc, `Tipo: ${m.tipo}`, m.exclusivo ? 'Material exclusivo para corretores parceiros.' : 'Material de divulgacao.', 'LARCERTO - Sua conquista, acompanhada de perto.']), `${slug(m.titulo)}.pdf`); toast(ok ? 'Material baixado' : 'Download bloqueado', ok ? 'PDF demonstrativo.' : 'Abra o app fora da visualização para baixar.', ok ? 'success' : 'error'); };
  const copy = async (m) => { try { await navigator.clipboard.writeText(`${m.titulo} — ${m.desc}\nLARCERTO · Sua conquista, acompanhada de perto.`); toast('Texto copiado', 'Cole no WhatsApp ou nas redes.'); } catch { toast('Não foi possível copiar', '', 'error'); } };
  return (
    <div className="stack-l">
      <div className="chips scroll">{tipos.map((t) => <button key={t} className={`chip ${f === t ? 'on' : ''}`} onClick={() => setF(t)}>{t}</button>)}</div>
      {f === 'Fotos dos imóveis' ? (
        <div className="pgrid">{db.imoveis.filter((u) => u.status === 'Disponível').flatMap((u) => u.fotos.map((p, k) => (
          <figure key={u.id + k} className="c photo"><HouseArt phase={13} f={1} variant={p.variant} /><figcaption><div><b>{u.id} · {u.empreendimento}</b><span>{['Fachada', 'Lateral', 'Implantação'][k]}</span></div></figcaption></figure>
        )))}</div>
      ) : (
        <div className="matgrid">
          {list.map((m) => { const I = MAT_ICON[m.tipo] || FileText; return (
            <article key={m.id} className="c mat">
              <button className="mat-th unbtn" onClick={() => setOpen(m)}>{m.tipo === 'Planta humanizada' ? <FloorPlan quartos={m.quartos} /> : m.tipo === 'Vídeo' ? <HouseArt phase={9} f={0.6} variant="geral" /> : <span className="mat-ic"><I size={30} /></span>}</button>
              <div className="row between gap-s"><span className="pill t-mute">{m.tipo}</span>{m.exclusivo && <span className="pill t-lime"><Lock size={11} />Exclusivo</span>}</div>
              <b>{m.titulo}</b><span className="xs muted">{m.desc}</span>
              <div className="row gap-s"><button className="btn ghost sm grow" onClick={() => dl(m)}><Download size={14} />Baixar</button><button className="ib sm" onClick={() => copy(m)} aria-label="Copiar texto de divulgação"><Copy size={14} /></button></div>
            </article>
          ); })}
        </div>
      )}
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.titulo || ''} wide>
        {open && <div className="stack-m">{open.tipo === 'Planta humanizada' ? <div className="c inner"><FloorPlan quartos={open.quartos} /></div> : <div className="photo-big"><HouseArt phase={open.tipo === 'Vídeo' ? 9 : 13} f={0.8} variant="geral" /></div>}<p>{open.desc}</p><p className="xs muted">Pré-visualização ilustrativa. Arquivos finais dependem do armazenamento em produção.</p></div>}
      </Modal>
    </div>
  );
}

function Perfil({ me, opps }) {
  const { db, update, toast, mode, setMode, logout } = useStore();
  const [f, setF] = useState({ nome: me.nome, tel: me.tel, email: me.email, imobiliaria: me.imobiliaria });
  const [pref, setPref] = useState({ leads: true, reservas: true, comissoes: true });
  const [err, setErr] = useState({});
  useEffect(() => setF({ nome: me.nome, tel: me.tel, email: me.email, imobiliaria: me.imobiliaria }), [me.id]);
  const save = () => { const e = {}; if (f.nome.trim().length < 3) e.nome = 'Informe o nome.'; if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'E-mail inválido.'; setErr(e); if (Object.keys(e).length) return; update((d) => Object.assign(d.corretores.find((c) => c.id === me.id), f)); toast('Perfil atualizado'); };
  const photo = (fl) => {
    if (!fl || !fl.type.startsWith('image/')) return toast('Escolha uma imagem', '', 'error');
    const img = new Image(); const url = URL.createObjectURL(fl);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 160; const s = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160); update((d) => { d.corretores.find((x) => x.id === me.id).foto = c.toDataURL('image/jpeg', 0.8); }); URL.revokeObjectURL(url); toast('Foto atualizada'); };
    img.src = url;
  };
  const won = opps.filter((o) => o.status === 'Ganha');
  return (
    <div className="bento">
      <section className="c span5 center stack-m">
        <label className="pfoto">{me.foto ? <img src={me.foto} alt={me.nome} /> : <Avatar name={me.nome} size={96} />}<span><Camera size={14} /></span><input type="file" accept="image/*" hidden onChange={(e) => photo(e.target.files[0])} /></label>
        <div><h2 className="cl-h2">{me.nome}</h2><span className="muted sm">{me.creci}</span></div>
        <div className="op-sum" style={{ width: '100%' }}><div><span>Parceiro desde</span><b>{fmtDate(me.desde)}</b></div><div><span>Comissão</span><b>{String(me.pct).replace('.', ',')}%</b></div><div><span>Vendas</span><b>{won.length}</b></div><div><span>VGV</span><b>{fmtK(won.reduce((a, o) => a + o.valor, 0))}</b></div></div>
      </section>
      <section className="c span7 stack-m">
        <h3>Dados cadastrais</h3>
        <div className="form-g">
          <Field label="Nome *" error={err.nome}><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Field>
          <Field label="Registro profissional"><input value={me.creci} disabled /></Field>
          <Field label="Telefone"><input value={f.tel} onChange={(e) => setF({ ...f, tel: e.target.value })} /></Field>
          <Field label="E-mail *" error={err.email}><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Imobiliária"><input value={f.imobiliaria} onChange={(e) => setF({ ...f, imobiliaria: e.target.value })} /></Field>
        </div>
        <button className="btn pri" onClick={save} style={{ justifySelf: 'start' }}><Save size={15} />Salvar</button>
        <h3>Configurações</h3>
        {[['leads', 'Avisos de novos leads'], ['reservas', 'Aprovação de reservas'], ['comissoes', 'Atualização de comissões']].map(([k, l]) => <div key={k} className="row between docrow"><span className="sm">{l}</span><button className={`toggle ${pref[k] ? 'on' : ''}`} onClick={() => setPref({ ...pref, [k]: !pref[k] })} aria-pressed={pref[k]}><i />{pref[k] ? 'Sim' : 'Não'}</button></div>)}
        <div className="row between docrow"><span className="sm">Tema</span><button className="btn ghost sm" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>{mode === 'dark' ? <Sun size={14} /> : <Moon size={14} />}{mode === 'dark' ? 'Claro' : 'Escuro'}</button></div>
        <button className="btn ghost" onClick={logout} style={{ justifySelf: 'start' }}><LogOut size={15} />Sair</button>
      </section>
    </div>
  );
}
