import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutGrid, CalendarRange, ListChecks, NotebookPen, Video, Images, Wallet, FolderOpen, Users, UserRound, Pencil, Megaphone, Smartphone,
  CheckCircle2, RotateCcw, Plus, Camera, Eye, EyeOff, CloudSun, HardHat, Package, AlertCircle, Upload, Lock, Send, KeyRound, ArrowUpRight, Link2,
} from 'lucide-react';
import { STAGES, TODAY, stageProgress, obraProgress, currentStageIdx, stageState, isLate, diffDays, addDays, pd, finSummary } from './data.js';
import { useStore, Pill, Bar, Ring, Modal, Drawer, Empty, Field, Seg, Tabs, Avatar, fmtBRL, fmtK, fmtDate, fmtShort, DemoTag } from './ui.jsx';
import { HouseArt } from './art.jsx';
import { ObraImg, CamFeed, CamModal, PhotoModal } from './shared.jsx';
import { ObraForm, FinPanel, pendencias } from './admin.jsx';
import { ObraFinanceView } from './finance.jsx';
import { DocsCenter } from './docs.jsx';

const nowStamp = () => `${TODAY} ${new Date().toTimeString().slice(0, 5)}`;
export function notify(d, obraId, tipo, titulo, texto) {
  d.notifs.unshift({ id: 'N' + Date.now() + Math.random().toString(36).slice(2, 5), obraId, data: TODAY, tipo, titulo, texto, lida: false });
}

export function ObraPanel({ o, go }) {
  const { db, role, goClient, update, toast } = useStore();
  const [tab, setTab] = useState('geral');
  const [edit, setEdit] = useState(false);
  const [pub, setPub] = useState(false);
  const p = obraProgress(o);
  const ci = currentStageIdx(o);
  const fs = finSummary(o);
  const finOk = ['Administrador', 'Gestor de obras', 'Financeiro'].includes(role);
  const canEdit = ['Administrador', 'Gestor de obras', 'Engenheiro'].includes(role);
  const cliente = db.clientes.filter((c) => o.clienteIds.includes(c.id));
  const tabs = [
    { v: 'geral', l: 'Visão geral', icon: LayoutGrid }, { v: 'crono', l: 'Cronograma', icon: CalendarRange }, { v: 'check', l: 'Checklist', icon: ListChecks },
    { v: 'diario', l: 'Diário de obra', icon: NotebookPen, n: o.diario.length }, { v: 'cams', l: 'Câmeras', icon: Video, n: o.cams.length }, { v: 'gal', l: 'Galeria', icon: Images, n: o.fotos.length },
    { v: 'fin', l: 'Financeiro', icon: finOk ? Wallet : Lock }, { v: 'docs', l: 'Documentos', icon: FolderOpen, n: o.docs.length }, { v: 'equipe', l: 'Equipe', icon: Users }, { v: 'cliente', l: 'Cliente', icon: UserRound },
  ];
  return (
    <div className="stack-l">
      <section className="c ohero">
        <div className="ohero-img"><ObraImg o={o} /></div>
        <div className="ohero-b">
          <div className="row gap-s wrap"><span className="code-d">{o.id}</span><Pill>{o.status}</Pill><span className="muted sm">{o.lote}</span></div>
          <h2>{o.nome}</h2>
          <p className="muted sm">{o.endereco}</p>
          <div className="ohero-k">
            <div><span>Cliente</span><b>{cliente.map((c) => c.nome).join(', ') || '—'}</b></div>
            <div><span>Responsável técnico</span><b>{o.engenheiro}</b></div>
            <div><span>Início</span><b>{fmtDate(o.inicio)}</b></div>
            <div><span>Previsão</span><b>{fmtDate(o.previsao)}</b></div>
          </div>
          <div className="row gap-s wrap">
            {canEdit && <button className="btn ghost sm" onClick={() => setEdit(true)}><Pencil size={15} />Editar obra</button>}
            {canEdit && <button className="btn pri sm" onClick={() => setPub(true)}><Megaphone size={15} />Publicar atualização</button>}
            {cliente.length > 0 && <button className="btn ghost sm" onClick={() => goClient(cliente[0].id, o.id)}><Smartphone size={15} />Ver como cliente</button>}
          </div>
        </div>
        <div className="ohero-r">
          <Ring value={p} size={132} stroke={13}><b className="ring-n">{p}%</b><span>físico</span></Ring>
          <span className="sm center">{p >= 100 ? 'Obra concluída' : <>Etapa atual<br /><b>{STAGES[ci].nome}</b></>}</span>
        </div>
      </section>

      <Tabs value={tab} onChange={setTab} tabs={tabs} />

      {tab === 'geral' && <Geral o={o} setTab={setTab} fs={fs} finOk={finOk} cliente={cliente} />}
      {tab === 'crono' && <Cronograma o={o} canEdit={canEdit} />}
      {tab === 'check' && <Checklist o={o} />}
      {tab === 'diario' && <Diario o={o} />}
      {tab === 'cams' && <ObraCams o={o} />}
      {tab === 'gal' && <Galeria o={o} />}
      {tab === 'fin' && (finOk ? <ObraFinanceView o={o} /> : <div className="c"><Empty icon={Lock} title="Acesso restrito" text={`O perfil "${role}" não visualiza o financeiro interno (demonstração de permissões).`} /></div>)}
      {tab === 'docs' && <DocsCenter ctx={{ kind: 'staff', role, autor: 'Helena Rocha' }} obraId={o.id} />}
      {tab === 'equipe' && <ObraEquipe o={o} />}
      {tab === 'cliente' && <ObraCliente o={o} cliente={cliente} />}

      <ObraForm open={edit} onClose={() => setEdit(false)} edit={o} />
      <PublishModal open={pub} onClose={() => setPub(false)} o={o} />
    </div>
  );
}

function PublishModal({ open, onClose, o }) {
  const { update, toast } = useStore();
  const [t, setT] = useState('');
  const [x, setX] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { if (open) { setT('Atualização da sua obra'); setX(''); setErr(''); } }, [open]);
  const send = () => {
    if (x.trim().length < 10) return setErr('Escreva uma mensagem com pelo menos 10 caracteres.');
    update((d) => { notify(d, o.id, 'crono', t, x); d.activity.unshift({ t: nowStamp(), txt: `Atualização publicada ao cliente: "${t}"`, obraId: o.id }); });
    toast('Atualização publicada', 'Já aparece nas notificações do app do cliente.'); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Publicar atualização ao cliente" footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" onClick={send}><Send size={16} />Publicar</button></>}>
      <div className="form-g one">
        <Field label="Título"><input value={t} onChange={(e) => setT(e.target.value)} /></Field>
        <Field label="Mensagem *" error={err} hint="Use linguagem simples, sem termos técnicos sem explicação."><textarea rows={4} value={x} onChange={(e) => setX(e.target.value)} placeholder="Ex.: As paredes dos quartos foram concluídas e conferidas pelo engenheiro." /></Field>
      </div>
    </Modal>
  );
}

// ---------- Visão geral ----------
function Geral({ o, setTab, fs, finOk, cliente }) {
  const ci = currentStageIdx(o);
  const e = o.etapas[ci];
  const sp = stageProgress(e, o.pesosIguais);
  const pe = pendencias(o);
  const done = o.etapas.filter((x) => stageProgress(x, o.pesosIguais) >= 100).length;
  const next = o.etapas.map((x, i) => ({ x, i })).filter(({ x }) => !x.fimReal).slice(0, 3);
  const finished = obraProgress(o) >= 100;
  return (
    <div className="bento">
      <section className="c lime span5">
        <span className="k-l">{finished ? 'Construção concluída' : 'Etapa em execução'}</span>
        <h3 className="h-xl">{finished ? 'Pronta para entrega' : STAGES[ci].nome}</h3>
        {!finished && <><div className="row between"><span className="sm">{e.tasks.filter((t) => t.status === 'Concluído').length} de {e.tasks.length} atividades</span><b className="num">{Math.round(sp)}%</b></div><Bar value={sp} tone="deep" h={10} />
          <p className="sm op8">Prevista para {fmtDate(e.inicioPrev)} – {fmtDate(e.fimPrev)} · Responsável: {e.responsavel}</p></>}
        {finished && o.entrega && <p className="sm">Entrega das chaves agendada para <b>{fmtDate(o.entrega.data)}</b> às {o.entrega.hora}.</p>}
        <button className="btn deep sm" onClick={() => setTab('check')}>Abrir checklist<ArrowUpRight size={14} /></button>
      </section>
      <section className="c span3 kpi"><span className="k-l">Etapas concluídas</span><b className="k-n">{done}<small>/13</small></b><div className="seg-bars">{o.etapas.map((x, i) => <i key={i} className={stageProgress(x, o.pesosIguais) >= 100 ? 'd' : i === ci ? 'a' : ''} />)}</div></section>
      <section className="c span4 kpi">
        <span className="k-l">Custos realizados</span>
        {finOk ? <><b className="k-n">{fmtK(fs.pago)}</b><Bar value={(fs.pago / fs.orc) * 100} tone="deep2" h={6} /><span className="xs muted">de {fmtBRL(fs.orc)} orçados · desvio {fs.desvio > 0 ? '+' : ''}{fs.desvio.toFixed(1).replace('.', ',')}%</span></> : <span className="muted sm"><Lock size={14} /> Restrito ao perfil atual</span>}
      </section>

      {o.entrega && (
        <section className="c span12 deep">
          <div className="c-h"><h3>Liberação para entrega</h3><span className="pill t-lime">Entrega confirmada</span></div>
          <p className="sm op8">Conclusão física não é o mesmo que liberação jurídica. Acompanhe cada condição separadamente.</p>
          <div className="lib">
            <div><span>Obra física</span><b>100% concluída</b></div>
            <div><span>Habite-se</span><b>{o.entrega.habite}</b></div>
            <div><span>Registro / averbação</span><b>{o.entrega.registro}</b></div>
            <div><span>Termo de recebimento</span><b>{o.entrega.termo}</b></div>
            <div><span>Entrega das chaves</span><b>{fmtDate(o.entrega.data)} · {o.entrega.hora}</b></div>
          </div>
        </section>
      )}

      <section className="c span5">
        <div className="c-h"><h3>Cronograma resumido</h3><button className="btn ghost sm" onClick={() => setTab('crono')}>Detalhar</button></div>
        <div className="mini-crono">
          {o.etapas.map((x, i) => { const v = stageProgress(x, o.pesosIguais); return <div key={x.key} className={isLate(o, i) ? 'late' : ''}><span>{STAGES[i].nome}</span><Bar value={v} h={6} tone={isLate(o, i) ? 'warn' : 'lime'} /><b>{Math.round(v)}%</b></div>; })}
        </div>
      </section>
      <section className="c span4">
        <div className="c-h"><h3>Pendências</h3><span className={`pill ${pe.total ? 't-warn' : 't-ok'}`}>{pe.total}</span></div>
        <ul className="plist">
          {pe.late > 0 && <li className="bad"><AlertCircle size={16} />{pe.late} etapa(s) com prazo previsto vencido</li>}
          {pe.conf > 0 && <li><AlertCircle size={16} />{pe.conf} atividade(s) aguardando conferência técnica</li>}
          {pe.docs > 0 && <li><AlertCircle size={16} />{pe.docs} documento(s) pendente(s)</li>}
          {pe.cams > 0 && <li><AlertCircle size={16} />{pe.cams} câmera(s) offline</li>}
          {!pe.total && <li className="ok"><CheckCircle2 size={16} />Nenhuma pendência no momento</li>}
        </ul>
        <span className="lbl" style={{ marginTop: 14 }}>Próximos marcos</span>
        {next.map(({ x, i }) => <div key={x.key} className="row between docrow"><span className="sm">{STAGES[i].nome}</span><span className="sm muted">até {fmtShort(x.fimPrev)}</span></div>)}
        {!next.length && <span className="muted sm">Todos os marcos cumpridos.</span>}
      </section>
      <section className="c span3">
        <div className="c-h"><h3>Câmera</h3></div>
        {o.cams[0] ? <button className="unbtn" onClick={() => setTab('cams')}><CamFeed cam={o.cams[0]} o={o} /></button> : <Empty icon={Video} title="Sem câmeras" />}
        <div className="c-h" style={{ marginTop: 14 }}><h3>Último registro</h3></div>
        {o.diario[0] ? <p className="sm">{o.diario[0].atividades}<span className="muted xs block">{fmtDate(o.diario[0].data)} · {o.diario[0].resp}</span></p> : <span className="muted sm">Sem registros.</span>}
      </section>
    </div>
  );
}

// ---------- Cronograma ----------
function Cronograma({ o, canEdit }) {
  const { update, toast } = useStore();
  const [view, setView] = useState('gantt');
  const [sel, setSel] = useState(null);
  const [f, setF] = useState(null);
  const [err, setErr] = useState('');
  const [notif, setNotif] = useState(true);
  const start = o.inicio;
  const end = addDays([o.previsao, ...o.etapas.map((e) => e.fimReal || e.fimPrev)].sort().pop(), 14);
  const span = diffDays(start, end);
  const x = (d) => (diffDays(start, d) / span) * 100;
  const months = useMemo(() => { const out = []; const d = pd(start); d.setDate(1); while (d <= pd(end)) { out.push(new Date(d)); d.setMonth(d.getMonth() + 1); } return out; }, [start, end]);
  const openEdit = (i) => { if (!canEdit) return toast('Sem permissão de edição', 'Perfil atual só visualiza o cronograma.', 'info'); const e = o.etapas[i]; setSel(i); setErr(''); setF({ inicioPrev: e.inicioPrev, fimPrev: e.fimPrev, inicioReal: e.inicioReal || '', fimReal: e.fimReal || '', responsavel: e.responsavel, obs: e.obs }); };
  const save = () => {
    if (f.fimPrev <= f.inicioPrev) return setErr('A conclusão prevista deve ser posterior ao início previsto.');
    if (f.fimReal && f.inicioReal && f.fimReal < f.inicioReal) return setErr('A data efetiva de conclusão não pode ser anterior ao início efetivo.');
    update((d) => {
      const e = d.obras.find((k) => k.id === o.id).etapas[sel];
      Object.assign(e, { ...f, inicioReal: f.inicioReal || null, fimReal: f.fimReal || null });
      if (notif) notify(d, o.id, 'crono', 'Seu cronograma recebeu uma atualização', `A etapa "${STAGES[sel].simples}" teve datas revisadas. Confira na jornada da construção.`);
      d.activity.unshift({ t: nowStamp(), txt: `Cronograma de ${STAGES[sel].nome} atualizado`, obraId: o.id });
    });
    toast('Etapa atualizada', notif ? 'Cliente notificado no app.' : 'Alteração salva.'); setSel(null);
  };
  const setStage = (all) => {
    update((d) => {
      const ob = d.obras.find((k) => k.id === o.id); const e = ob.etapas[sel];
      e.tasks.forEach((t) => { t.status = all ? 'Concluído' : 'Pendente'; t.concluidoEm = all ? TODAY : null; });
      if (all) { e.fimReal = TODAY; e.inicioReal = e.inicioReal || TODAY; notify(d, o.id, 'etapa', `${STAGES[sel].simples}: etapa concluída`, `${STAGES[sel].desc} Etapa concluída e conferida.`); } else { e.fimReal = null; }
      if (obraProgress(ob) >= 100 && ob.status !== 'Entregue') ob.status = 'Concluída'; else if (ob.status === 'Concluída' && obraProgress(ob) < 100) ob.status = 'Em construção';
    });
    toast(all ? 'Etapa concluída' : 'Etapa reaberta', all ? 'Progresso e app do cliente atualizados.' : 'Atividades voltaram para pendente.'); setSel(null);
  };
  return (
    <div className="stack-l">
      <div className="toolbar">
        <Seg value={view} onChange={setView} options={[{ v: 'gantt', l: 'Gantt' }, { v: 'timeline', l: 'Timeline' }]} label="Visualização do cronograma" />
        <div className="legend push"><span><i style={{ background: 'var(--bar2)' }} />Previsto</span><span><i style={{ background: 'var(--lime)' }} />Efetivo</span><span><i style={{ background: 'var(--warn)' }} />Atrasado</span></div>
      </div>
      {view === 'gantt' ? (
        <div className="c pad0 scroll">
          <div className="gantt">
            <div className="g-head"><span className="g-n">Etapa</span><div className="g-track">{months.map((m) => { const ds = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}-01`; return <span key={ds} style={{ left: x(ds < start ? start : ds) + '%' }}>{m.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}{m.getMonth() === 0 ? ` ${String(m.getFullYear()).slice(2)}` : ''}</span>; })}</div></div>
            {o.etapas.map((e, i) => {
              const pr = stageProgress(e, o.pesosIguais); const late = isLate(o, i);
              const rs = e.inicioReal; const re = e.fimReal || (rs ? (TODAY > rs ? TODAY : rs) : null);
              return (
                <button key={e.key} className="g-row" onClick={() => openEdit(i)}>
                  <span className="g-n"><b>{STAGES[i].nome}</b><em>{Math.round(pr)}% · {e.responsavel}</em></span>
                  <div className="g-track">
                    <i className="g-plan" style={{ left: x(e.inicioPrev) + '%', width: Math.max(0.8, x(e.fimPrev) - x(e.inicioPrev)) + '%' }} />
                    {rs && <i className={`g-real ${late ? 'late' : ''} ${e.fimReal ? '' : 'open'}`} style={{ left: x(rs) + '%', width: Math.max(0.8, x(re) - x(rs)) + '%' }} />}
                  </div>
                </button>
              );
            })}
            <div className="g-today" style={{ left: `calc(210px + (100% - 210px) * ${x(TODAY) / 100})` }}><span>Hoje</span></div>
          </div>
        </div>
      ) : (
        <div className="c">
          <ol className="tline">
            {o.etapas.map((e, i) => {
              const s = stageState(o, i); const pr = stageProgress(e, o.pesosIguais);
              return (
                <li key={e.key} className={`tl-${s === 'Concluída' ? 'd' : s === 'Em andamento' ? 'a' : 'f'}`}>
                  <span className="tl-dot">{s === 'Concluída' ? <CheckCircle2 size={14} /> : i + 1}</span>
                  <div className="tl-b">
                    <div className="row between wrap gap-s"><b>{STAGES[i].nome}</b><div className="row gap-s"><Pill tone={isLate(o, i) ? 'bad' : undefined}>{isLate(o, i) ? 'Atrasada' : s}</Pill>{canEdit && <button className="ib sm" onClick={() => openEdit(i)} aria-label="Editar etapa"><Pencil size={14} /></button>}</div></div>
                    <div className="tl-g">
                      <span>Previsto<b>{fmtDate(e.inicioPrev)} → {fmtDate(e.fimPrev)}</b></span>
                      <span>Efetivo<b>{e.inicioReal ? fmtDate(e.inicioReal) : '—'} → {e.fimReal ? fmtDate(e.fimReal) : '—'}</b></span>
                      <span>Responsável<b>{e.responsavel}</b></span>
                      <span>Depende de<b>{e.deps.map((k) => STAGES.find((s2) => s2.key === k).simples).join(', ') || '—'}</b></span>
                    </div>
                    <div className="row gap-s"><Bar value={pr} h={6} /><b className="sm">{Math.round(pr)}%</b></div>
                    {e.obs && <p className="xs muted">{e.obs}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
      <Drawer open={sel != null} onClose={() => setSel(null)} title={sel != null ? `Editar · ${STAGES[sel].nome}` : ''} footer={<><button className="btn ghost" onClick={() => setSel(null)}>Cancelar</button><button className="btn pri" onClick={save}>Salvar etapa</button></>}>
        {f && sel != null && (
          <div className="stack-m">
            <div className="c inner"><div className="row between"><span className="sm">Progresso (calculado pelo checklist)</span><b>{Math.round(stageProgress(o.etapas[sel], o.pesosIguais))}%</b></div><Bar value={stageProgress(o.etapas[sel], o.pesosIguais)} /></div>
            <div className="form-g">
              <Field label="Início previsto"><input type="date" value={f.inicioPrev} onChange={(e) => setF({ ...f, inicioPrev: e.target.value })} /></Field>
              <Field label="Conclusão prevista"><input type="date" value={f.fimPrev} onChange={(e) => setF({ ...f, fimPrev: e.target.value })} /></Field>
              <Field label="Início efetivo"><input type="date" value={f.inicioReal} onChange={(e) => setF({ ...f, inicioReal: e.target.value })} /></Field>
              <Field label="Conclusão efetiva"><input type="date" value={f.fimReal} onChange={(e) => setF({ ...f, fimReal: e.target.value })} /></Field>
            </div>
            <Field label="Responsável"><input value={f.responsavel} onChange={(e) => setF({ ...f, responsavel: e.target.value })} /></Field>
            <Field label="Observações"><textarea rows={3} value={f.obs} onChange={(e) => setF({ ...f, obs: e.target.value })} /></Field>
            <label className="checkrow"><input type="checkbox" checked={notif} onChange={(e) => setNotif(e.target.checked)} /><span>Notificar o cliente no app</span></label>
            {err && <p className="errbox"><AlertCircle size={15} />{err}</p>}
            <div className="row gap-s wrap">
              <button className="btn lime sm" onClick={() => setStage(true)}><CheckCircle2 size={15} />Marcar etapa como concluída</button>
              <button className="btn ghost sm" onClick={() => setStage(false)}><RotateCcw size={15} />Reabrir etapa</button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ---------- Checklist ----------
const TSTATUS = ['Pendente', 'Em andamento', 'Aguardando conferência', 'Concluído'];
function Checklist({ o }) {
  const { update, toast, role } = useStore();
  const [si, setSi] = useState(() => currentStageIdx(o));
  const [ed, setEd] = useState(null);
  const [err, setErr] = useState({});
  const can = role !== 'Atendimento';
  const e = o.etapas[si];
  const sp = stageProgress(e, o.pesosIguais);
  const setStatus = (t, status) => {
    if (!can) return toast('Sem permissão', 'O perfil Atendimento não altera checklists.', 'info');
    let completed = false;
    update((d) => {
      const ob = d.obras.find((k) => k.id === o.id); const et = ob.etapas[si]; const tk = et.tasks.find((k) => k.id === t.id);
      const before = stageProgress(et, ob.pesosIguais);
      tk.status = status; tk.concluidoEm = status === 'Concluído' ? TODAY : null;
      if (status !== 'Pendente') { et.inicioReal = et.inicioReal || TODAY; tk.foto = true; }
      const after = stageProgress(et, ob.pesosIguais);
      if (after >= 100 && before < 100) { et.fimReal = TODAY; completed = true; notify(d, o.id, 'etapa', `${STAGES[si].simples}: etapa concluída`, `${STAGES[si].desc} Concluída e conferida pela equipe técnica.`); }
      if (after < 100 && before >= 100) et.fimReal = null;
      if (obraProgress(ob) >= 100 && !['Entregue', 'Concluída'].includes(ob.status)) ob.status = 'Concluída';
      if (obraProgress(ob) < 100 && ob.status === 'Concluída') ob.status = 'Em construção';
      d.activity.unshift({ t: nowStamp(), txt: `"${t.titulo}" → ${status}`, obraId: o.id });
    });
    toast(status === 'Concluído' ? 'Atividade concluída' : status === 'Pendente' ? 'Atividade reaberta' : `Status: ${status}`, completed ? 'Etapa 100% · cliente notificado.' : 'Progresso recalculado automaticamente.');
  };
  const saveTask = () => {
    const er = {};
    if (!ed.titulo?.trim()) er.titulo = 'Informe o título.';
    if (!ed.prazo) er.prazo = 'Informe o prazo.';
    if (!(Number(ed.peso) > 0)) er.peso = 'Peso deve ser maior que zero.';
    setErr(er); if (Object.keys(er).length) return;
    update((d) => {
      const et = d.obras.find((k) => k.id === o.id).etapas[si];
      if (ed.id) Object.assign(et.tasks.find((k) => k.id === ed.id), { ...ed, peso: Number(ed.peso), concluidoEm: ed.status === 'Concluído' ? ed.concluidoEm || TODAY : null });
      else et.tasks.push({ ...ed, id: `${o.id}-${e.key}-${Date.now()}`, peso: Number(ed.peso), concluidoEm: ed.status === 'Concluído' ? TODAY : null, foto: false });
    });
    toast(ed.id ? 'Atividade atualizada' : 'Atividade incluída', 'Progresso da etapa recalculado.'); setEd(null);
  };
  const tw = e.tasks.reduce((a, t) => a + (o.pesosIguais ? 1 : Number(t.peso)), 0);
  return (
    <div className="stack-l">
      <div className="stagechips scroll">
        {o.etapas.map((x, i) => { const v = stageProgress(x, o.pesosIguais); return (
          <button key={x.key} className={`stc ${si === i ? 'on' : ''} ${v >= 100 ? 'done' : ''}`} onClick={() => setSi(i)}>
            <span>{STAGES[i].nome}</span><b>{Math.round(v)}%</b><i style={{ width: v + '%' }} />
          </button>
        ); })}
      </div>
      <div className="bento">
        <section className="c span8 pad0">
          <div className="c-h padx">
            <div><h3>{STAGES[si].nome}</h3><span className="muted sm">{e.tasks.filter((t) => t.status === 'Concluído').length}/{e.tasks.length} concluídas · progresso automático</span></div>
            {can && <button className="btn pri sm" onClick={() => { setErr({}); setEd({ titulo: '', desc: '', resp: o.mestre, prazo: e.fimPrev, status: 'Pendente', peso: 1, obs: '', publicado: true }); }}><Plus size={15} />Nova atividade</button>}
          </div>
          <div className="tasks">
            {e.tasks.map((t) => (
              <div key={t.id} className={`task s-${TSTATUS.indexOf(t.status)}`}>
                <button className="tchk" onClick={() => setStatus(t, t.status === 'Concluído' ? 'Pendente' : 'Concluído')} aria-label={t.status === 'Concluído' ? 'Reabrir atividade' : 'Concluir atividade'}>{t.status === 'Concluído' && <CheckCircle2 size={22} />}</button>
                <div className="task-b">
                  <div className="row between wrap gap-s"><b>{t.titulo}</b><Pill>{t.status}</Pill></div>
                  <p className="xs muted">{t.desc}</p>
                  <div className="task-m">
                    <span><HardHat size={13} />{t.resp}</span><span>Prazo {fmtShort(t.prazo)}</span>
                    <span>Peso {o.pesosIguais ? '—' : `${Math.round((Number(t.peso) / tw) * 100)}%`}</span>
                    {t.concluidoEm && <span className="ok-t">Concluído {fmtShort(t.concluidoEm)}</span>}
                    <span>{t.publicado ? <><Eye size={13} />Publicado ao cliente</> : <><EyeOff size={13} />Interno</>}</span>
                  </div>
                  {t.obs && <p className="xs obs">{t.obs}</p>}
                </div>
                {t.foto && <div className="tphoto" title="Evidência fotográfica simulada"><HouseArt phase={si} f={0.6} variant="lateral" label={false} /><Camera size={12} /></div>}
                <div className="task-a">
                  <select value={t.status} onChange={(ev) => setStatus(t, ev.target.value)} aria-label="Status da atividade" disabled={!can}>{TSTATUS.map((s) => <option key={s}>{s}</option>)}</select>
                  {can && <button className="ib sm" onClick={() => { setErr({}); setEd({ ...t }); }} aria-label="Editar atividade"><Pencil size={14} /></button>}
                </div>
              </div>
            ))}
            {!e.tasks.length && <Empty title="Sem atividades" text="Inclua a primeira atividade desta etapa." />}
          </div>
        </section>
        <section className="c span4">
          <span className="k-l">Progresso da etapa</span>
          <div className="row gap" style={{ margin: '10px 0' }}><Ring value={sp} size={96} stroke={10}><b>{Math.round(sp)}%</b></Ring><div><b className="num">{obraProgress(o)}%</b><span className="muted xs block">progresso geral da obra</span></div></div>
          <span className="lbl">Método de cálculo</span>
          <Seg value={o.pesosIguais ? 'iguais' : 'pesos'} onChange={(v) => { update((d) => { d.obras.find((k) => k.id === o.id).pesosIguais = v === 'iguais'; }); toast('Método de cálculo alterado', v === 'iguais' ? 'Todas as atividades com o mesmo peso.' : 'Usando pesos configurados por atividade.', 'info'); }} options={[{ v: 'pesos', l: 'Pesos configuráveis' }, { v: 'iguais', l: 'Pesos iguais' }]} size="sm" label="Método de cálculo" />
          <p className="xs muted" style={{ marginTop: 10 }}>A etapa avança conforme as atividades são concluídas. O progresso geral pondera cada etapa pelo seu peso físico no cronograma ({STAGES[si].peso}% para {STAGES[si].nome.toLowerCase()}).</p>
          <span className="lbl" style={{ marginTop: 14 }}>Estados</span>
          <div className="legend col">{TSTATUS.map((s) => <span key={s}><Pill>{s}</Pill><b>{e.tasks.filter((t) => t.status === s).length}</b></span>)}</div>
        </section>
      </div>
      <Drawer open={!!ed} onClose={() => setEd(null)} title={ed?.id ? 'Editar atividade' : 'Nova atividade'} footer={<><button className="btn ghost" onClick={() => setEd(null)}>Cancelar</button><button className="btn pri" onClick={saveTask}>Salvar</button></>}>
        {ed && (
          <div className="stack-m">
            <Field label="Título *" error={err.titulo}><input value={ed.titulo} onChange={(x) => setEd({ ...ed, titulo: x.target.value })} /></Field>
            <Field label="Descrição"><textarea rows={3} value={ed.desc} onChange={(x) => setEd({ ...ed, desc: x.target.value })} /></Field>
            <div className="form-g">
              <Field label="Responsável"><input value={ed.resp} onChange={(x) => setEd({ ...ed, resp: x.target.value })} /></Field>
              <Field label="Prazo *" error={err.prazo}><input type="date" value={ed.prazo} onChange={(x) => setEd({ ...ed, prazo: x.target.value })} /></Field>
              <Field label="Status"><select value={ed.status} onChange={(x) => setEd({ ...ed, status: x.target.value })}>{TSTATUS.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Peso *" error={err.peso} hint="Relativo às demais atividades"><input type="number" min="1" value={ed.peso} onChange={(x) => setEd({ ...ed, peso: x.target.value })} /></Field>
            </div>
            <Field label="Observações técnicas"><textarea rows={2} value={ed.obs} onChange={(x) => setEd({ ...ed, obs: x.target.value })} /></Field>
            <label className="checkrow"><input type="checkbox" checked={ed.publicado} onChange={(x) => setEd({ ...ed, publicado: x.target.checked })} /><span>Publicar esta atividade no resumo do cliente</span></label>
            <button className="drop sm" onClick={() => { setEd({ ...ed, foto: true }); toast('Evidência anexada', 'Foto simulada vinculada à atividade.'); }}><Camera size={18} /><b>{ed.foto ? 'Evidência fotográfica anexada' : 'Anexar evidência fotográfica (simulada)'}</b></button>
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ---------- Diário ----------
function Diario({ o }) {
  const { update, toast } = useStore();
  const [nf, setNf] = useState(null);
  const [err, setErr] = useState('');
  const toggle = (r) => { update((d) => { const x = d.obras.find((k) => k.id === o.id).diario.find((k) => k.id === r.id); x.visivelCliente = !x.visivelCliente; }); toast(r.visivelCliente ? 'Registro agora é interno' : 'Registro visível ao cliente'); };
  const save = () => {
    if (nf.atividades.trim().length < 10) return setErr('Descreva as atividades executadas (mín. 10 caracteres).');
    update((d) => {
      const ob = d.obras.find((k) => k.id === o.id);
      ob.diario.unshift({ ...nf, id: `${o.id}-D${Date.now()}`, equipe: nf.equipe.split(',').map((s) => s.trim()).filter(Boolean), phase: currentStageIdx(ob), fotos: Number(nf.fotos) });
      if (nf.visivelCliente) notify(d, o.id, 'foto', 'Novo registro da sua obra', nf.atividades.slice(0, 90));
      d.activity.unshift({ t: nowStamp(), txt: 'Novo registro no diário de obra', obraId: o.id });
    });
    toast('Registro salvo', nf.visivelCliente ? 'Publicado também no app do cliente.' : 'Visível apenas para a equipe.'); setNf(null);
  };
  return (
    <div className="stack-l">
      <div className="toolbar"><span className="muted sm">{o.diario.length} registros · {o.diario.filter((r) => r.visivelCliente).length} visíveis ao cliente</span><button className="btn pri push" onClick={() => { setErr(''); setNf({ data: TODAY, clima: 'Ensolarado', equipe: `${o.mestre}, Pedreiros (4), Serventes (3)`, atividades: '', materiais: '', ocorrencias: 'Sem ocorrências.', fotos: 2, resp: 'Helena Rocha', visivelCliente: true }); }}><Plus size={16} />Novo registro</button></div>
      {!o.diario.length ? <div className="c"><Empty icon={NotebookPen} title="Diário vazio" text="Registre o primeiro dia de obra." /></div> : (
        <div className="diary">
          {o.diario.map((r) => (
            <article key={r.id} className="c dentry">
              <div className="dentry-d"><b>{pd(r.data).getDate()}</b><span>{pd(r.data).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div>
              <div className="dentry-b">
                <div className="row between wrap gap-s"><div className="row gap-s wrap"><span className="pill t-mute"><CloudSun size={12} />{r.clima}</span><span className="xs muted">por {r.resp}</span></div>
                  <button className={`toggle ${r.visivelCliente ? 'on' : ''}`} onClick={() => toggle(r)} aria-pressed={r.visivelCliente}><i />{r.visivelCliente ? 'Visível ao cliente' : 'Interno'}</button></div>
                <p>{r.atividades}</p>
                <dl className="dl three">
                  <div><dt><Users size={12} /> Equipe presente</dt><dd>{r.equipe.join(', ')}</dd></div>
                  <div><dt><Package size={12} /> Materiais recebidos</dt><dd>{r.materiais}</dd></div>
                  <div><dt><AlertCircle size={12} /> Ocorrências</dt><dd>{r.ocorrencias}</dd></div>
                </dl>
                <div className="dphotos">{Array.from({ length: r.fotos }).map((_, k) => <span key={k}><HouseArt phase={r.phase} f={0.4 + k * 0.2} variant={['frente', 'lateral', 'geral'][k % 3]} label={false} /></span>)}</div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Drawer open={!!nf} onClose={() => setNf(null)} title="Novo registro no diário" footer={<><button className="btn ghost" onClick={() => setNf(null)}>Cancelar</button><button className="btn pri" onClick={save}>Salvar registro</button></>}>
        {nf && (
          <div className="stack-m">
            <div className="form-g">
              <Field label="Data"><input type="date" value={nf.data} onChange={(x) => setNf({ ...nf, data: x.target.value })} /></Field>
              <Field label="Condições climáticas"><select value={nf.clima} onChange={(x) => setNf({ ...nf, clima: x.target.value })}>{['Ensolarado', 'Parcialmente nublado', 'Nublado', 'Chuva leve pela manhã', 'Chuva forte — serviços paralisados'].map((c) => <option key={c}>{c}</option>)}</select></Field>
            </div>
            <Field label="Equipe presente" hint="Separe por vírgulas"><input value={nf.equipe} onChange={(x) => setNf({ ...nf, equipe: x.target.value })} /></Field>
            <Field label="Atividades executadas *" error={err}><textarea rows={3} value={nf.atividades} onChange={(x) => setNf({ ...nf, atividades: x.target.value })} /></Field>
            <Field label="Materiais recebidos"><input value={nf.materiais} onChange={(x) => setNf({ ...nf, materiais: x.target.value })} /></Field>
            <Field label="Ocorrências"><textarea rows={2} value={nf.ocorrencias} onChange={(x) => setNf({ ...nf, ocorrencias: x.target.value })} /></Field>
            <Field label="Fotografias (simuladas)"><input type="number" min="0" max="6" value={nf.fotos} onChange={(x) => setNf({ ...nf, fotos: x.target.value })} /></Field>
            <Field label="Visibilidade"><Seg value={nf.visivelCliente ? 'c' : 'i'} onChange={(v) => setNf({ ...nf, visivelCliente: v === 'c' })} options={[{ v: 'c', l: 'Visível ao cliente' }, { v: 'i', l: 'Somente interno' }]} size="sm" /></Field>
          </div>
        )}
      </Drawer>
    </div>
  );
}

// ---------- Câmeras da obra ----------
function ObraCams({ o }) {
  const { update, toast } = useStore();
  const [open, setOpen] = useState(null);
  return (
    <div className="stack-l">
      <div className="toolbar"><span className="note inline"><Video size={14} />Transmissões simuladas. Integração futura com streaming protegido.</span>
        <button className="btn ghost push" onClick={() => { update((d) => { const ob = d.obras.find((k) => k.id === o.id); ob.cams.push({ id: `${o.id}-CAM${ob.cams.length + 1}${Date.now() % 100}`, obraId: o.id, nome: `Ponto ${ob.cams.length + 1}`, variant: 'geral', online: true, ultima: null, disponibilidade: 100 }); }); toast('Câmera vinculada', 'Ponto de monitoramento simulado adicionado.'); }}><Plus size={16} />Vincular câmera</button></div>
      {!o.cams.length ? <div className="c"><Empty icon={Video} title="Nenhuma câmera nesta obra" /></div> : (
        <div className="camgrid">
          {o.cams.map((c) => (
            <button key={c.id} className="c camcard" onClick={() => setOpen(c)}>
              <CamFeed cam={c} o={o} />
              <div className="camcard-b"><div><b>{c.nome}</b><span>{c.online ? 'Ao vivo (simulado)' : 'Sem sinal'} · {c.disponibilidade.toLocaleString('pt-BR')}% disponível</span></div><span className={`pill ${c.online ? 't-ok' : 't-bad'}`}><i />{c.online ? 'Online' : 'Offline'}</span></div>
            </button>
          ))}
        </div>
      )}
      <CamModal open={!!open} onClose={() => setOpen(null)} cam={open} o={o} admin />
    </div>
  );
}

// ---------- Galeria ----------
function Galeria({ o }) {
  const { update, toast } = useStore();
  const [idx, setIdx] = useState(null);
  const [et, setEt] = useState('Todas');
  const list = o.fotos.filter((p) => et === 'Todas' || p.etapa === et);
  const auth = (p) => { update((d) => { const x = d.obras.find((k) => k.id === o.id).fotos.find((k) => k.id === p.id); x.autorizado = !x.autorizado; if (x.autorizado) notify(d, o.id, 'foto', 'Novas fotografias foram disponibilizadas', `${x.legenda}.`); }); toast(p.autorizado ? 'Foto ocultada do cliente' : 'Foto liberada ao cliente'); };
  const add = () => {
    update((d) => { const ob = d.obras.find((k) => k.id === o.id); const ci = currentStageIdx(ob); ob.fotos.unshift({ id: `${o.id}-F${Date.now()}`, data: TODAY, etapa: STAGES[ci].key, phase: obraProgress(ob) >= 100 ? 13 : ci, f: Math.max(0.2, stageProgress(ob.etapas[ci], ob.pesosIguais) / 100), variant: ['frente', 'lateral', 'geral'][ob.fotos.length % 3], autorizado: false, legenda: `${STAGES[ci].nome} — novo registro` }); });
    toast('Fotografia enviada', 'Upload simulado. Revise e libere ao cliente.');
  };
  return (
    <div className="stack-l">
      <div className="toolbar">
        <select value={et} onChange={(e) => setEt(e.target.value)} aria-label="Filtrar por etapa"><option>Todas</option>{STAGES.map((s) => <option key={s.key} value={s.key}>{s.nome}</option>)}</select>
        <span className="muted sm">{o.fotos.filter((p) => p.autorizado).length} de {o.fotos.length} liberadas ao cliente</span>
        <button className="btn pri push" onClick={add}><Upload size={16} />Enviar fotos</button>
      </div>
      {!list.length ? <div className="c"><Empty icon={Images} title="Sem fotos nesta etapa" /></div> : (
        <div className="pgrid">
          {list.map((p, i) => (
            <figure key={p.id} className="c photo">
              <button className="unbtn" onClick={() => setIdx(i)}><HouseArt phase={p.phase} f={p.f} variant={p.variant} /></button>
              <figcaption><div><b>{p.legenda}</b><span>{fmtDate(p.data)}</span></div><button className={`toggle ${p.autorizado ? 'on' : ''}`} onClick={() => auth(p)} aria-pressed={p.autorizado}><i />{p.autorizado ? 'Cliente' : 'Interna'}</button></figcaption>
            </figure>
          ))}
        </div>
      )}
      <PhotoModal list={list} index={idx} setIndex={setIdx} onClose={() => setIdx(null)} />
    </div>
  );
}

// ---------- Equipe da obra ----------
function ObraEquipe({ o }) {
  const { db } = useStore();
  const team = db.equipe.filter((u) => u.obras === 'Todas' || u.obras.includes(o.id));
  return (
    <div className="bento">
      <section className="c span7">
        <div className="c-h"><h3>Equipe alocada</h3></div>
        <div className="people">{team.map((u) => <div key={u.id} className="person"><Avatar name={u.nome} /><div className="grow"><b>{u.nome}</b><span className="muted xs block">{u.papel}</span></div><span className="xs muted">{u.email}</span></div>)}</div>
      </section>
      <section className="c span5">
        <div className="c-h"><h3>Responsabilidade técnica</h3></div>
        <dl className="dl one">
          <div><dt>Engenheiro responsável</dt><dd>{o.engenheiro}</dd></div>
          <div><dt>Registro</dt><dd>{o.crea}</dd></div>
          <div><dt>Mestre de obras</dt><dd>{o.mestre}</dd></div>
          <div><dt>Equipes por etapa</dt><dd>{[...new Set(o.etapas.map((e) => e.responsavel))].join(', ')}</dd></div>
        </dl>
      </section>
    </div>
  );
}

// ---------- Cliente da obra ----------
function ObraCliente({ o, cliente }) {
  const { db, update, toast, goClient } = useStore();
  const [reply, setReply] = useState({});
  const tickets = db.tickets.filter((t) => t.obraId === o.id);
  const send = (t) => {
    const txt = (reply[t.id] || '').trim(); if (txt.length < 3) return toast('Mensagem vazia', 'Escreva uma resposta.', 'error');
    update((d) => { const k = d.tickets.find((x) => x.id === t.id); k.msgs.push({ de: 'equipe', txt, data: `${TODAY} ${new Date().toTimeString().slice(0, 5)}` }); k.status = 'Respondido'; notify(d, o.id, 'atend', `Resposta ao atendimento ${t.id}`, txt.slice(0, 90)); });
    setReply({ ...reply, [t.id]: '' }); toast('Resposta enviada', 'Visível no app do cliente.');
  };
  if (!cliente.length) return <div className="c"><Empty icon={UserRound} title="Obra sem cliente vinculado" text="Vincule um comprador em Clientes." /></div>;
  return (
    <div className="bento">
      {cliente.map((c) => (
        <section key={c.id} className="c span5">
          <div className="row gap"><Avatar name={c.nome} size={52} /><div className="grow"><h3>{c.nome}</h3><span className="muted sm">{c.email}</span><span className="muted sm block">{c.tel}</span></div></div>
          <div className="row gap-s wrap" style={{ margin: '12px 0' }}><Pill>{c.contrato}</Pill><span className={`pill ${c.portal ? 't-lime' : 't-mute'}`}><i />{c.portal ? 'Portal ativo' : 'Portal inativo'}</span></div>
          <span className="lbl">O que o cliente vê desta obra</span>
          <ul className="plist">
            <li className="ok"><CheckCircle2 size={16} />Progresso físico e jornada da construção</li>
            <li className="ok"><CheckCircle2 size={16} />{o.fotos.filter((p) => p.autorizado).length} fotos liberadas · {o.diario.filter((r) => r.visivelCliente).length} registros do diário</li>
            <li className="ok"><CheckCircle2 size={16} />{o.docs.filter((d) => d.visibilidade === 'cliente').length} documentos publicados · {o.cams.length} câmera(s)</li>
            <li><Lock size={16} />Financeiro interno, custos, margens e documentos restritos ficam ocultos</li>
          </ul>
          <button className="btn deep sm" onClick={() => goClient(c.id, o.id)}><Smartphone size={15} />Visualizar como cliente</button>
        </section>
      ))}
      <section className="c span7">
        <div className="c-h"><h3>Atendimentos</h3><span className="muted sm">{tickets.length}</span></div>
        {!tickets.length && <Empty title="Sem atendimentos" text="As solicitações do cliente aparecem aqui." />}
        {tickets.map((t) => (
          <div key={t.id} className="ticket">
            <div className="row between wrap gap-s"><b>{t.id} · {t.titulo}</b><Pill>{t.status}</Pill></div>
            <span className="xs muted">{t.assunto} · aberto em {fmtDate(t.data)}</span>
            <div className="msgs">{t.msgs.map((m, i) => <p key={i} className={m.de}>{m.txt}<span>{m.data}</span></p>)}</div>
            <div className="row gap-s"><input value={reply[t.id] || ''} onChange={(e) => setReply({ ...reply, [t.id]: e.target.value })} placeholder="Responder ao cliente…" aria-label="Resposta" /><button className="btn pri sm" onClick={() => send(t)}><Send size={14} /></button></div>
          </div>
        ))}
      </section>
    </div>
  );
}
