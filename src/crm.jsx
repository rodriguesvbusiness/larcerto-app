import React, { useMemo, useState, useEffect } from 'react';
import {
  Search, Plus, Phone, Mail, Home, CalendarClock, ArrowRight, ChevronRight, CheckCircle2, XCircle, Clock, FileText, Upload, Eye, Ban, Send, Share2,
  Users, Target, TrendingUp, Percent, Wallet, BadgeCheck, KeyRound, Filter, Building2, UserPlus, Pencil, AlertTriangle, LayoutGrid, LayoutList, Ruler, BedDouble, MapPin, Bath,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar as RBar, XAxis, YAxis, Tooltip, CartesianGrid, ComposedChart, Line, Cell } from 'recharts';
import { TODAY, addDays, pd, iso } from './data.js';
import {
  CRM_STAGES, BROKER_STAGES, ORIGENS, OPP_DOC_TYPES, RESERVA_MIN_STAGE, DOC_TONE, crmKpis, newOpp, moveOpp, requestReserva, decideReserva, oppDocs, validateDocs, setDocStatus,
  saleChecks, confirmSale, cancelDeal, brokerName, normalizeDoc, GROUP_PERFIS,
} from './biz.js';
import { useStore, Pill, Bar, Modal, Drawer, Empty, Field, Seg, Tabs, Avatar, fmtBRL, fmtK, fmtDate, fmtShort, DemoTag, makePdf, downloadBlob, slug } from './ui.jsx';
import { HouseArt, FloorPlan } from './art.jsx';
import { DocViewer } from './shared.jsx';

export const LIME = '#BEFA0D';
const ORIGEM_C = ['#BEFA0D', '#00522C', '#8CCBA8', '#898A8E', '#D9CFA8', '#2D6AA0'];

function Tip({ active, payload, label, money }) {
  if (!active || !payload?.length) return null;
  return <div className="ctip"><b>{label}</b>{payload.map((p) => <span key={p.dataKey}><i style={{ background: p.color || p.payload.fill }} />{p.name}: {money ? fmtBRL(p.value) : p.value}</span>)}</div>;
}

export const reservaTxt = (op) => (op.reserva ? `Reserva ${op.reserva.status.toLowerCase()}` : null);
export function oppBadge(op) {
  if (op.status === 'Ganha') return <Pill>Ganha</Pill>;
  if (op.status === 'Perdida') return <Pill>Perdida</Pill>;
  if (op.reserva?.status === 'Solicitada') return <Pill tone="warn">Reserva solicitada</Pill>;
  if (op.reserva?.status === 'Aprovada') return <Pill tone="info">Reservado</Pill>;
  if (op.proxima && op.proxima.data < TODAY) return <Pill tone="bad">Ação atrasada</Pill>;
  return <Pill>Ativa</Pill>;
}

// ================= KANBAN =================
export function Kanban({ opps, stages, onOpen, onMove, showBroker, compact }) {
  const { db } = useStore();
  const [over, setOver] = useState(null);
  return (
    <div className="kb scroll">
      {stages.map((st, i) => {
        const col = opps.filter((o) => o.etapa === i);
        const sum = col.reduce((a, o) => a + o.valor, 0);
        return (
          <section key={st} className={`kcol ${over === i ? 'over' : ''} ${i === 7 ? 'won' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(i); }} onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) onMove(id, i); }} aria-label={st}>
            <header><div><b>{st}</b><span>{col.length} · {fmtK(sum)}</span></div><em>{i + 1}</em></header>
            <div className="kcol-b">
              {col.map((op) => {
                const im = db.imoveis.find((u) => u.id === op.imovelId);
                const late = op.proxima && op.proxima.data < TODAY && op.status === 'Ativa';
                return (
                  <article key={op.id} className={`kcard s-${op.status}`} draggable={op.status === 'Ativa'} onDragStart={(e) => e.dataTransfer.setData('text/plain', op.id)} onClick={() => onOpen(op.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(op.id)}>
                    <div className="row between gap-s"><b>{op.cliente.nome}</b>{oppBadge(op)}</div>
                    <span className="kc-im"><Home size={13} />{im ? `${im.id} · ${im.empreendimento.replace('Residencial ', '')}` : 'Sem imóvel vinculado'}</span>
                    <strong>{fmtBRL(op.valor)}</strong>
                    <div className="kc-meta">
                      {showBroker && <span><Avatar name={brokerName(db, op.corretorId)} size={18} />{brokerName(db, op.corretorId).split(' ')[0]}</span>}
                      <span>{op.origem}</span><span>Últ. {fmtShort(op.ultimaInteracao)}</span>
                    </div>
                    {op.proxima && op.status === 'Ativa' && <span className={`kc-next ${late ? 'late' : ''}`}><CalendarClock size={13} />{op.proxima.txt} · {fmtShort(op.proxima.data)}</span>}
                    {op.status === 'Ativa' && i < 6 && !compact && <button className="kc-adv" onClick={(e) => { e.stopPropagation(); onMove(op.id, i + 1); }} aria-label={`Avançar para ${stages[i + 1]}`}><ArrowRight size={14} /></button>}
                  </article>
                );
              })}
              {!col.length && <p className="kc-empty">Arraste uma oportunidade para cá</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// ================= FORMULÁRIO DE OPORTUNIDADE =================
export function OppForm({ open, onClose, edit, scope, presetImovel, onCreated }) {
  const { db, update, toast } = useStore();
  const blank = { nome: '', tel: '', email: '', renda: '', origem: 'Instagram', imovelId: presetImovel || '', valor: '', corretorId: scope.corretorId || db.corretores.find((c) => c.ativo)?.id, proxima: 'Primeiro contato', proximaData: addDays(TODAY, 1), obs: '' };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState({});
  useEffect(() => {
    if (!open) return; setErr({});
    setF(edit ? { nome: edit.cliente.nome, tel: edit.cliente.tel, email: edit.cliente.email, renda: String(edit.cliente.renda || ''), origem: edit.origem, imovelId: edit.imovelId || '', valor: String(edit.valor), corretorId: edit.corretorId, proxima: edit.proxima?.txt || '', proximaData: edit.proxima?.data || addDays(TODAY, 2), obs: edit.obs } : { ...blank, imovelId: presetImovel || '' });
  }, [open]);
  const units = db.imoveis.filter((u) => u.status === 'Disponível' || u.id === edit?.imovelId || u.id === presetImovel);
  const s = (k) => (e) => {
    const v = e.target.value; const nx = { ...f, [k]: v };
    if (k === 'imovelId') { const u = db.imoveis.find((x) => x.id === v); if (u) nx.valor = String(u.valor); }
    setF(nx);
  };
  const save = (e) => {
    e.preventDefault();
    const er = {};
    if (f.nome.trim().length < 3) er.nome = 'Informe o nome do cliente.';
    if (f.tel.replace(/\D/g, '').length < 10) er.tel = 'Telefone com DDD.';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'E-mail inválido.';
    if (f.valor && !(Number(f.valor) > 0)) er.valor = 'Valor inválido.';
    setErr(er); if (Object.keys(er).length) return toast('Revise os campos destacados', '', 'error');
    let created;
    update((d) => {
      if (edit) {
        const op = d.opps.find((o) => o.id === edit.id);
        Object.assign(op.cliente, { nome: f.nome, tel: f.tel, email: f.email, renda: Number(f.renda) || 0 });
        Object.assign(op, { origem: f.origem, imovelId: f.imovelId || null, valor: Number(f.valor) || op.valor, obs: f.obs, proxima: f.proxima ? { txt: f.proxima, data: f.proximaData } : null });
        if (scope.kind === 'admin') op.corretorId = f.corretorId;
        op.atividades.unshift({ data: TODAY, tipo: 'Edição', txt: 'Dados da oportunidade atualizados', autor: scope.autor });
      } else {
        created = newOpp(d, { ...f, corretorId: scope.kind === 'corretor' ? scope.corretorId : f.corretorId, criadoPor: scope.kind === 'corretor' ? scope.corretorId : f.corretorId }, scope.autor);
      }
    });
    toast(edit ? 'Oportunidade atualizada' : 'Lead cadastrado', edit ? '' : 'Já aparece no seu pipeline e no CRM da administração.');
    onClose(); if (created && onCreated) onCreated(created.id);
  };
  return (
    <Modal open={open} onClose={onClose} title={edit ? `Editar ${edit.id}` : 'Novo lead'} wide footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" form="oppf">{edit ? 'Salvar' : 'Cadastrar lead'}</button></>}>
      <form id="oppf" className="form-g" onSubmit={save} noValidate>
        <Field label="Nome do cliente *" error={err.nome}><input value={f.nome} onChange={s('nome')} placeholder="Nome completo" /></Field>
        <Field label="Telefone / WhatsApp *" error={err.tel}><input value={f.tel} onChange={s('tel')} placeholder="(82) 90000-0000" inputMode="tel" /></Field>
        <Field label="E-mail" error={err.email}><input type="email" value={f.email} onChange={s('email')} /></Field>
        <Field label="Renda familiar (R$)" hint="Apoio à simulação de financiamento"><input inputMode="decimal" value={f.renda} onChange={s('renda')} /></Field>
        <Field label="Origem do lead"><select value={f.origem} onChange={s('origem')}>{ORIGENS.map((o) => <option key={o}>{o}</option>)}</select></Field>
        <Field label="Imóvel de interesse"><select value={f.imovelId} onChange={s('imovelId')}><option value="">Ainda não definido</option>{units.map((u) => <option key={u.id} value={u.id}>{u.id} · {u.empreendimento} · {u.unidade} · {fmtK(u.valor)}</option>)}</select></Field>
        <Field label="Valor da negociação (R$)" error={err.valor}><input inputMode="decimal" value={f.valor} onChange={s('valor')} placeholder="Preenchido pelo imóvel" /></Field>
        {scope.kind === 'admin' && <Field label="Corretor responsável"><select value={f.corretorId} onChange={s('corretorId')}>{db.corretores.filter((c) => c.ativo).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></Field>}
        <Field label="Próxima ação"><input value={f.proxima} onChange={s('proxima')} /></Field>
        <Field label="Data da próxima ação"><input type="date" value={f.proximaData} onChange={s('proximaData')} /></Field>
        <Field label="Observações"><textarea rows={2} value={f.obs} onChange={s('obs')} /></Field>
      </form>
    </Modal>
  );
}

// ================= PAINEL DA OPORTUNIDADE =================
export function OppDrawer({ id, onClose, scope }) {
  const { db, update, toast } = useStore();
  const op = id && db.opps.find((o) => o.id === id);
  const [edit, setEdit] = useState(false);
  const [note, setNote] = useState({ tipo: 'Ligação', txt: '' });
  const [view, setView] = useState(null);
  const [sale, setSale] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [refuse, setRefuse] = useState(false);
  const admin = scope.kind === 'admin';
  const stages = admin ? CRM_STAGES : BROKER_STAGES;
  if (!op) return <Drawer open={false} onClose={onClose} title="" />;
  const im = db.imoveis.find((u) => u.id === op.imovelId);
  const docs = oppDocs(db, op.id);
  const run = (fn, okTitle, okText) => { let r; update((d) => { r = fn(d); }); if (r && r.ok === false) toast('Ação não concluída', r.msg, 'error'); else toast(okTitle, okText); return r; };
  const addNote = () => {
    if (note.txt.trim().length < 3) return toast('Escreva a atividade', '', 'error');
    update((d) => { const o = d.opps.find((x) => x.id === op.id); o.atividades.unshift({ data: TODAY, tipo: note.tipo, txt: note.txt, autor: scope.autor }); o.ultimaInteracao = TODAY; });
    setNote({ ...note, txt: '' }); toast('Atividade registrada');
  };
  const sendDoc = (tipo) => {
    update((d) => {
      const ex = d.docs.find((x) => x.oppId === op.id && x.tipoOpp === tipo);
      if (ex) { ex.status = 'Recebido'; ex.historico.unshift({ data: TODAY, autor: scope.autor, acao: 'Nova versão enviada' }); ex.versoes.unshift({ v: `v${ex.versoes.length + 1}`, data: TODAY, autor: scope.autor, nota: 'Reenvio' }); }
      else d.docs.push(normalizeDoc({ id: `${op.id}-DOC${Date.now() % 10000}`, nome: `${tipo} — ${op.cliente.nome}`, grupo: 'Documentos pessoais dos clientes', categoria: 'Documentos do cliente', status: 'Recebido', data: TODAY, resp: scope.autor, versao: 'v1', tamanho: '0,4 MB', visibilidade: 'interno' }, { oppId: op.id, clienteId: op.clienteId, imovelId: op.imovelId, tipoOpp: tipo, autorCorretorId: op.corretorId, perfis: [...GROUP_PERFIS['Documentos pessoais dos clientes'], 'Corretor'] }));
    });
    toast('Documento enviado', `${tipo} · upload simulado, aguardando análise.`);
  };
  const checks = saleChecks(db, op);
  return (
    <Drawer open={!!op} onClose={onClose} title={`${op.id} · ${op.cliente.nome}`} footer={admin && op.status === 'Ganha' ? <button className="btn ghost sm" onClick={() => setCancel(true)}><Ban size={14} />Cancelar venda</button> : op.status === 'Ativa' && (
      <div className="row gap-s wrap" style={{ width: '100%' }}>
        <button className="btn ghost sm" onClick={() => setEdit(true)}><Pencil size={14} />Editar</button>
        {admin && <button className="btn ghost sm" onClick={() => setCancel(true)}><Ban size={14} />Encerrar</button>}
        {admin && op.etapa >= 6 && <button className="btn pri sm push" onClick={() => setSale(true)}><BadgeCheck size={15} />Confirmar venda</button>}
      </div>
    )}>
      <div className="stack-m">
        <div className="row gap-s wrap">{oppBadge(op)}<span className="pill t-mute">{op.origem}</span><span className="pill t-mute">{stages[op.etapa]}</span></div>
        <div className="op-sum">
          <div><span>Valor</span><b>{fmtBRL(op.valor)}</b></div>
          <div><span>Corretor</span><b>{brokerName(db, op.corretorId)}</b></div>
          <div><span>Criado em</span><b>{fmtDate(op.criadoEm)}</b></div>
          <div><span>Última interação</span><b>{fmtDate(op.ultimaInteracao)}</b></div>
        </div>
        <div className="c inner">
          <div className="row gap"><Avatar name={op.cliente.nome} size={40} /><div className="grow"><b>{op.cliente.nome}</b><span className="xs muted block">{op.cliente.tel}{op.cliente.email ? ` · ${op.cliente.email}` : ''}</span>{op.cliente.renda > 0 && <span className="xs muted block">Renda familiar declarada: {fmtBRL(op.cliente.renda)}</span>}</div></div>
          {op.clienteId && <span className="xs ok-t">Comprador com acesso ao portal ({op.clienteId})</span>}
        </div>
        {im ? (
          <div className="op-im"><span className="thumb"><HouseArt phase={13} f={1} variant="frente" label={false} /></span><div className="grow"><b>{im.id} · {im.empreendimento}</b><span className="xs muted block">{im.unidade} · {im.modelo} · {im.area.toLocaleString('pt-BR')} m²</span></div><Pill>{im.status}</Pill></div>
        ) : <div className="note"><Home size={14} />Nenhum imóvel vinculado. Edite a oportunidade para vincular uma unidade disponível.</div>}

        {op.status === 'Ativa' && (
          <div>
            <span className="lbl">Etapa do funil</span>
            <select className="sel" value={op.etapa} onChange={(e) => run((d) => moveOpp(d, op.id, Number(e.target.value), scope.autor, admin), 'Etapa atualizada', stages[Number(e.target.value)])}>
              {stages.slice(0, 7).map((s, i) => <option key={s} value={i}>{i + 1}. {s}</option>)}
            </select>
          </div>
        )}
        {op.proxima && op.status === 'Ativa' && <div className={`note ${op.proxima.data < TODAY ? 'warnnote' : ''}`}><CalendarClock size={14} />Próxima ação: <b>{op.proxima.txt}</b> · {fmtDate(op.proxima.data)}</div>}

        {/* Reserva */}
        {op.status !== 'Perdida' && (
          <section className="op-sec">
            <div className="row between"><b>Reserva do imóvel</b>{op.reserva ? <Pill>{op.reserva.status}</Pill> : <span className="xs muted">Não solicitada</span>}</div>
            {op.reserva && <span className="xs muted">{op.reserva.status} em {fmtDate(op.reserva.data)} por {op.reserva.por}{op.reserva.motivo ? ` · ${op.reserva.motivo}` : ''}</span>}
            {op.status === 'Ativa' && (!op.reserva || ['Recusada', 'Cancelada'].includes(op.reserva.status)) && (
              <button className="btn ghost sm" onClick={() => run((d) => requestReserva(d, op.id, scope.autor), 'Reserva solicitada', 'A administração foi avisada para aprovar.')} disabled={op.etapa < RESERVA_MIN_STAGE || !im}><KeyRound size={14} />Solicitar reserva</button>
            )}
            {op.status === 'Ativa' && (op.etapa < RESERVA_MIN_STAGE || !im) && !op.reserva && <span className="xs muted">Disponível a partir de "{stages[RESERVA_MIN_STAGE]}" com imóvel vinculado.</span>}
            {admin && op.reserva?.status === 'Solicitada' && (
              <div className="row gap-s"><button className="btn pri sm" onClick={() => run((d) => decideReserva(d, op.id, true, scope.autor), 'Reserva aprovada', `Unidade ${op.imovelId} agora está reservada.`)}><CheckCircle2 size={14} />Aprovar reserva</button><button className="btn ghost sm" onClick={() => setRefuse(true)}><XCircle size={14} />Recusar</button></div>
            )}
          </section>
        )}

        {/* Documentação */}
        <section className="op-sec">
          <div className="row between"><b>Documentação do comprador</b>{op.docsValidados ? <Pill tone="ok">Validada</Pill> : <span className="xs muted">{docs.filter((x) => x.tipoOpp && x.status === 'Aprovado').length}/{OPP_DOC_TYPES.length} aprovados</span>}</div>
          {OPP_DOC_TYPES.map((t) => {
            const dc = docs.find((x) => x.tipoOpp === t);
            return (
              <div key={t} className="docrow row between gap-s">
                <span className="sm grow">{t}</span>
                {dc ? <Pill tone={DOC_TONE[dc.status]}>{dc.status}</Pill> : <Pill tone="bad">Pendente</Pill>}
                {dc && <button className="ib sm" onClick={() => setView(dc)} aria-label="Ver documento"><Eye size={14} /></button>}
                {op.status === 'Ativa' && (!dc || dc.status !== 'Aprovado') && !admin && <button className="ib sm" onClick={() => sendDoc(t)} aria-label="Enviar documento"><Upload size={14} /></button>}
                {admin && dc && dc.status !== 'Aprovado' && <button className="ib sm" onClick={() => { update((d) => setDocStatus(d, dc.id, 'Aprovado', scope.autor)); toast('Documento aprovado', t); }} aria-label="Aprovar documento"><CheckCircle2 size={14} /></button>}
                {admin && !dc && op.status === 'Ativa' && <button className="ib sm" onClick={() => sendDoc(t)} aria-label="Registrar recebimento"><Upload size={14} /></button>}
              </div>
            );
          })}
          {admin && op.status === 'Ativa' && !op.docsValidados && <button className="btn ghost sm" onClick={() => run((d) => validateDocs(d, op.id, scope.autor), 'Documentação validada', 'Pronta para confirmar a venda.')}><BadgeCheck size={14} />Validar documentação</button>}
          {docs.filter((x) => !x.tipoOpp).map((x) => <button key={x.id} className="docrow row gap-s unbtn" onClick={() => setView(x)}><FileText size={15} /><span className="sm grow">{x.nome}</span><Pill tone={DOC_TONE[x.status]}>{x.status}</Pill></button>)}
        </section>

        {admin && op.status === 'Ativa' && op.etapa >= 5 && (
          <section className="op-sec">
            <b>Para concluir a venda</b>
            {checks.map((c) => <span key={c.txt} className={`sm row gap-s ${c.ok ? 'ok-t' : 'muted'}`}>{c.ok ? <CheckCircle2 size={15} /> : <Clock size={15} />}{c.txt}</span>)}
          </section>
        )}

        {/* Atividades */}
        <section className="op-sec">
          <b>Atividades e histórico</b>
          {op.status === 'Ativa' && (
            <div className="row gap-s">
              <select className="sel sm" value={note.tipo} onChange={(e) => setNote({ ...note, tipo: e.target.value })} aria-label="Tipo de atividade">{['Ligação', 'WhatsApp', 'Visita', 'E-mail', 'Nota'].map((t) => <option key={t}>{t}</option>)}</select>
              <input className="ticket-in grow" value={note.txt} onChange={(e) => setNote({ ...note, txt: e.target.value })} placeholder="Registrar interação…" aria-label="Descrição da atividade" onKeyDown={(e) => e.key === 'Enter' && addNote()} />
              <button className="btn pri sm" onClick={addNote} aria-label="Registrar"><Send size={14} /></button>
            </div>
          )}
          <ul className="feed">{op.atividades.map((a, i) => <li key={i}><i /><div><b>{a.tipo} · {a.txt}</b><span>{fmtDate(a.data)} · {a.autor}</span></div></li>)}</ul>
        </section>
        {op.obs && <div className="note"><FileText size={14} />{op.obs}</div>}
      </div>
      <OppForm open={edit} onClose={() => setEdit(false)} edit={op} scope={scope} />
      <DocViewer doc={view} onClose={() => setView(null)} />
      <SaleModal open={sale} onClose={() => setSale(false)} op={op} scope={scope} />
      <CancelModal open={cancel} onClose={() => setCancel(false)} op={op} scope={scope} />
      <ReasonModal open={refuse} onClose={() => setRefuse(false)} title="Recusar reserva" onOk={(m) => run((d) => decideReserva(d, op.id, false, scope.autor, m), 'Reserva recusada', 'O corretor verá o motivo.')} />
    </Drawer>
  );
}

function ReasonModal({ open, onClose, title, onOk }) {
  const [m, setM] = useState('');
  useEffect(() => { if (open) setM(''); }, [open]);
  return (
    <Modal open={open} onClose={onClose} title={title} footer={<><button className="btn ghost" onClick={onClose}>Voltar</button><button className="btn pri" disabled={m.trim().length < 4} onClick={() => { onOk(m); onClose(); }}>Confirmar</button></>}>
      <Field label="Motivo *"><textarea rows={3} value={m} onChange={(e) => setM(e.target.value)} /></Field>
    </Modal>
  );
}

function SaleModal({ open, onClose, op, scope }) {
  const { db, update, toast } = useStore();
  const [f, setF] = useState({ valor: '', sinal: 10, entrada: 10, parcelas: 6 });
  useEffect(() => { if (open) setF({ valor: String(op.valor), sinal: 10, entrada: 10, parcelas: 6 }); }, [open]);
  const checks = saleChecks(db, op);
  const ok = checks.every((c) => c.ok);
  const cor = db.corretores.find((c) => c.id === op.corretorId);
  const v = Number(f.valor) || 0;
  const confirm = () => {
    let r; update((d) => { r = confirmSale(d, op.id, scope.autor, { valor: v, sinal: Number(f.sinal), entrada: Number(f.entrada), parcelas: Number(f.parcelas) }); });
    if (!r.ok) return toast('Venda não confirmada', r.msg, 'error');
    toast('Venda confirmada', `Imóvel vendido, recebimentos e comissão registrados. Portal liberado para ${op.cliente.nome.split(' ')[0]} (${r.clienteId}).`); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={`Confirmar venda · ${op.id}`} wide footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" disabled={!ok} onClick={confirm}><BadgeCheck size={16} />Confirmar venda</button></>}>
      <div className="stack-m">
        <div className="checks">{checks.map((c) => <div key={c.txt} className="checkrow"><span className={c.ok ? 'ok-t' : 'bad-t'}>{c.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}</span><span>{c.txt}</span></div>)}</div>
        <div className="form-g">
          <Field label="Valor da venda (R$)"><input inputMode="decimal" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value })} /></Field>
          <Field label="Sinal (%)"><input type="number" min="0" max="50" value={f.sinal} onChange={(e) => setF({ ...f, sinal: e.target.value })} /></Field>
          <Field label="Entrada parcelada (%)"><input type="number" min="0" max="50" value={f.entrada} onChange={(e) => setF({ ...f, entrada: e.target.value })} /></Field>
          <Field label="Parcelas da entrada"><input type="number" min="1" max="24" value={f.parcelas} onChange={(e) => setF({ ...f, parcelas: e.target.value })} /></Field>
        </div>
        <div className="op-sum">
          <div><span>Sinal</span><b>{fmtBRL(v * f.sinal / 100)}</b></div>
          <div><span>Entrada</span><b>{f.parcelas}× {fmtBRL(v * f.entrada / 100 / Math.max(1, f.parcelas))}</b></div>
          <div><span>Repasse do financiamento</span><b>{fmtBRL(v * (100 - f.sinal - f.entrada) / 100)}</b></div>
          <div><span>Comissão ({cor?.pct}%)</span><b>{fmtBRL(v * (cor?.pct || 0) / 100)}</b></div>
        </div>
        <p className="note"><AlertTriangle size={14} />Ao confirmar: o imóvel passa a "Vendido", os recebimentos previstos e a comissão (em aprovação) são lançados no financeiro gerencial e o comprador recebe acesso ao portal. Registro gerencial: nenhuma cobrança, emissão fiscal ou pagamento real é feito.</p>
      </div>
    </Modal>
  );
}

function CancelModal({ open, onClose, op, scope }) {
  const { update, toast } = useStore();
  const [m, setM] = useState(''); const [c, setC] = useState('');
  useEffect(() => { if (open) { setM(''); setC(''); } }, [open]);
  const sale = op.status === 'Ganha';
  const go = () => { update((d) => cancelDeal(d, op.id, scope.autor, m)); toast(sale ? 'Venda cancelada' : 'Oportunidade encerrada', 'Imóvel, financeiro, comissão e portal atualizados.', 'info'); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={sale ? 'Cancelar venda' : 'Encerrar oportunidade'} footer={<><button className="btn ghost" onClick={onClose}>Voltar</button><button className="btn pri" disabled={m.trim().length < 4 || c !== 'CANCELAR'} onClick={go}><Ban size={15} />Confirmar</button></>}>
      <div className="stack-m">
        <p className="sm">Esta ação libera o imóvel, marca a oportunidade como perdida{sale ? ', cancela os recebimentos ainda não realizados e a comissão não paga, e suspende o acesso do comprador ao portal' : ' e cancela a reserva, se houver'}.</p>
        <Field label="Motivo *"><textarea rows={2} value={m} onChange={(e) => setM(e.target.value)} /></Field>
        <Field label='Autorização: digite "CANCELAR"'><input value={c} onChange={(e) => setC(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}
export { CancelModal };

// ================= IMÓVEIS =================
export function ImovelCard({ u, onOpen, actions }) {
  const { db } = useStore();
  return (
    <article className="c imcard">
      <button className="imcard-img unbtn" onClick={() => onOpen(u.id)} aria-label={`Ver ${u.id}`}><HouseArt phase={13} f={1} variant={u.destaque ? 'lateral' : 'frente'} /><span className="code">{u.id}</span><Pill className="on-img">{u.status}</Pill></button>
      <div className="imcard-b">
        <div><h3>{u.empreendimento}</h3><span className="muted sm">{u.unidade} · {u.modelo}</span></div>
        <b className="num">{fmtBRL(u.valor)}</b>
        <div className="imfeat"><span><Ruler size={13} />{u.area.toLocaleString('pt-BR')} m²</span><span><BedDouble size={13} />{u.quartos} quartos</span><span><Bath size={13} />{u.banheiros}</span></div>
        {u.corretorId && <span className="xs muted">Corretor: {brokerName(db, u.corretorId)}</span>}
        {actions}
      </div>
    </article>
  );
}

export function ImovelDetail({ id, onClose, children }) {
  const { db } = useStore();
  const u = id && db.imoveis.find((x) => x.id === id);
  const [ph, setPh] = useState(0);
  useEffect(() => setPh(0), [id]);
  if (!u) return <Drawer open={false} onClose={onClose} title="" />;
  const ob = u.obraId && db.obras.find((o) => o.id === u.obraId);
  return (
    <Drawer open={!!u} onClose={onClose} title={`${u.id} · ${u.unidade}`}>
      <div className="stack-m">
        <div className="imgal"><HouseArt phase={13} f={1} variant={u.fotos[ph]?.variant || 'frente'} /></div>
        <div className="row gap-s">{u.fotos.map((p, k) => <button key={k} className={`hthumb ${ph === k ? 'on' : ''}`} onClick={() => setPh(k)}><HouseArt phase={13} f={1} variant={p.variant} label={false} /><span>{['Fachada', 'Lateral', 'Implantação'][k]}</span></button>)}</div>
        <div className="row between"><div><b className="num">{fmtBRL(u.valor)}</b><span className="xs muted block">{u.empreendimento} · {u.modelo}</span></div><Pill>{u.status}</Pill></div>
        <div className="cl-specs">
          <div><MapPin size={16} /><span>Endereço</span><b>{u.endereco.split(' — ')[0]}</b></div>
          <div><Ruler size={16} /><span>Área construída</span><b>{u.area.toLocaleString('pt-BR')} m²</b></div>
          <div><BedDouble size={16} /><span>Quartos</span><b>{u.quartos}</b></div>
          <div><Bath size={16} /><span>Banheiros</span><b>{u.banheiros}</b></div>
        </div>
        <div><span className="lbl">Características</span><div className="chips wrapc">{u.caracteristicas.map((c) => <span key={c} className="chip">{c}</span>)}</div></div>
        <div><span className="lbl">Disponibilidade</span><p className="sm">{u.disponibilidade}</p>{ob && <p className="xs muted">Obra vinculada: {ob.id} · {ob.status}</p>}</div>
        <div className="c inner"><span className="lbl" style={{ margin: 0 }}>Planta baixa ilustrativa</span><FloorPlan quartos={u.quartos} /></div>
        {children}
        <p className="xs muted">Imagens e planta ilustrativas, sem escala. Valores demonstrativos.</p>
      </div>
    </Drawer>
  );
}

function ImovelForm({ open, onClose, edit }) {
  const { db, update, toast } = useStore();
  const blank = { empreendimento: 'Residencial Horizonte', unidade: '', endereco: '', valor: '', area: '52.4', quartos: '2', banheiros: '1', modelo: 'Casa Certa 2Q', status: 'Disponível', corretorId: '', disponibilidade: 'Construção sob encomenda após a venda · prazo estimado de 12 meses', caracteristicas: '' };
  const [f, setF] = useState(blank); const [err, setErr] = useState({});
  useEffect(() => { if (open) { setErr({}); setF(edit ? { ...edit, valor: String(edit.valor), area: String(edit.area), quartos: String(edit.quartos), banheiros: String(edit.banheiros), corretorId: edit.corretorId || '', caracteristicas: edit.caracteristicas.join(', ') } : blank); } }, [open]);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const emps = [...new Set(db.imoveis.map((u) => u.empreendimento))];
  const save = () => {
    const er = {};
    if (f.unidade.trim().length < 3) er.unidade = 'Identifique a unidade (quadra/lote).';
    if (f.endereco.trim().length < 6) er.endereco = 'Informe o endereço.';
    if (!(Number(f.valor) > 10000)) er.valor = 'Valor de venda inválido.';
    if (!(Number(f.area) > 10)) er.area = 'Área inválida.';
    if (edit && edit.status === 'Vendido' && f.status !== 'Vendido') er.status = 'Unidade vendida: cancele a venda pelo CRM.';
    setErr(er); if (Object.keys(er).length) return;
    update((d) => {
      const data = { empreendimento: f.empreendimento, unidade: f.unidade, endereco: f.endereco.includes('Arapiraca') ? f.endereco : `${f.endereco} — ${f.empreendimento}, Arapiraca/AL`, valor: Number(f.valor), area: Number(f.area), quartos: Number(f.quartos), banheiros: Number(f.banheiros), modelo: f.modelo, status: f.status, corretorId: f.corretorId || null, disponibilidade: f.disponibilidade, caracteristicas: f.caracteristicas.split(',').map((x) => x.trim()).filter(Boolean) };
      if (edit) Object.assign(d.imoveis.find((u) => u.id === edit.id), data);
      else { const n = d.imoveis.length + 1; d.imoveis.push({ id: `UN-${900 + n}`, obraId: null, fotos: [{ variant: 'frente' }, { variant: 'lateral' }, { variant: 'geral' }], destaque: false, ...data }); }
    });
    toast(edit ? 'Imóvel atualizado' : 'Imóvel cadastrado', 'Disponível no catálogo dos corretores conforme a situação.'); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={edit ? `Editar ${edit.id}` : 'Novo imóvel'} wide footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" onClick={save}>Salvar</button></>}>
      <div className="form-g">
        <Field label="Empreendimento"><select value={f.empreendimento} onChange={s('empreendimento')}>{emps.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Identificação da unidade *" error={err.unidade}><input value={f.unidade} onChange={s('unidade')} placeholder="Quadra B · Lote 18" /></Field>
        <Field label="Endereço *" error={err.endereco}><input value={f.endereco} onChange={s('endereco')} /></Field>
        <Field label="Valor de venda (R$) *" error={err.valor}><input inputMode="decimal" value={f.valor} onChange={s('valor')} /></Field>
        <Field label="Modelo"><select value={f.modelo} onChange={s('modelo')}>{['Casa Certa 2Q', 'Casa Certa 2Q Plus', 'Casa Certa 3Q'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Área construída (m²) *" error={err.area}><input inputMode="decimal" value={f.area} onChange={s('area')} /></Field>
        <Field label="Quartos"><input type="number" min="1" value={f.quartos} onChange={s('quartos')} /></Field>
        <Field label="Banheiros"><input type="number" min="1" value={f.banheiros} onChange={s('banheiros')} /></Field>
        <Field label="Situação" error={err.status}><select value={f.status} onChange={s('status')}>{['Disponível', 'Reservado', 'Vendido'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Corretor responsável"><select value={f.corretorId} onChange={s('corretorId')}><option value="">Não se aplica</option>{db.corretores.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></Field>
        <Field label="Disponibilidade"><input value={f.disponibilidade} onChange={s('disponibilidade')} /></Field>
        <Field label="Características" hint="Separe por vírgulas"><input value={f.caracteristicas} onChange={s('caracteristicas')} /></Field>
      </div>
      <p className="xs muted" style={{ marginTop: 10 }}>Fotos e planta: ilustrações geradas a partir do modelo (upload real depende de armazenamento em produção).</p>
    </Modal>
  );
}

export function ImoveisView({ admin, onInterest, onReserve }) {
  const { db, toast } = useStore();
  const [q, setQ] = useState(''); const [emp, setEmp] = useState('Todos'); const [st, setSt] = useState(admin ? 'Todos' : 'Disponível');
  const [open, setOpen] = useState(null); const [form, setForm] = useState(false); const [edit, setEdit] = useState(null);
  const emps = [...new Set(db.imoveis.map((u) => u.empreendimento))];
  const list = db.imoveis.filter((u) => (emp === 'Todos' || u.empreendimento === emp) && (st === 'Todos' || u.status === st) && `${u.id} ${u.unidade} ${u.empreendimento} ${u.modelo}`.toLowerCase().includes(q.toLowerCase()));
  const share = async (u) => {
    const txt = `${u.empreendimento} · ${u.unidade}\n${u.modelo} · ${u.area.toLocaleString('pt-BR')} m² · ${u.quartos} quartos\n${fmtBRL(u.valor)}\n${u.caracteristicas.join(' · ')}\nLARCERTO — Sua conquista, acompanhada de perto.`;
    try { await navigator.clipboard.writeText(txt); toast('Material copiado', 'Ficha do imóvel pronta para colar no WhatsApp.'); } catch { toast('Não foi possível copiar', 'Seu navegador bloqueou a área de transferência.', 'error'); }
  };
  const ficha = (u) => { const ok = downloadBlob(makePdf(`Ficha comercial ${u.id}`, [`${u.empreendimento} - ${u.unidade}`, u.endereco, `${u.modelo} - ${u.area} m2 - ${u.quartos} quartos - ${u.banheiros} banheiro(s)`, `Valor: ${fmtBRL(u.valor)}`, `Situacao: ${u.status}`, ...u.caracteristicas]), `ficha-${slug(u.id)}.pdf`); toast(ok ? 'Ficha em PDF gerada' : 'Download bloqueado', ok ? 'Documento demonstrativo.' : 'Abra o app fora da visualização para baixar.', ok ? 'success' : 'error'); };
  const counts = ['Disponível', 'Reservado', 'Vendido'].map((s) => [s, db.imoveis.filter((u) => u.status === s).length]);
  return (
    <div className="stack-l">
      <div className="bento">
        {counts.map(([s, n]) => <button key={s} className={`c span4 kpi unbtn ${st === s ? 'sel-k' : ''}`} onClick={() => setSt(st === s ? 'Todos' : s)}><span className="k-l">{s === 'Disponível' ? 'Unidades disponíveis' : s === 'Reservado' ? 'Reservadas' : 'Vendidas'}</span><b className="k-n">{n}</b></button>)}
      </div>
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar unidade, modelo…" aria-label="Buscar imóveis" /></div>
        <select value={emp} onChange={(e) => setEmp(e.target.value)} aria-label="Empreendimento"><option>Todos</option>{emps.map((x) => <option key={x}>{x}</option>)}</select>
        <Seg value={st} onChange={setSt} options={['Todos', 'Disponível', 'Reservado', 'Vendido']} size="sm" label="Situação" />
        {admin && <button className="btn pri push" onClick={() => { setEdit(null); setForm(true); }}><Plus size={16} />Novo imóvel</button>}
      </div>
      {!list.length ? <div className="c"><Empty icon={Building2} title="Nenhuma unidade encontrada" action={<button className="btn ghost sm" onClick={() => { setQ(''); setEmp('Todos'); setSt('Todos'); }}>Limpar filtros</button>} /></div> : (
        <div className="imgrid">
          {list.map((u) => (
            <ImovelCard key={u.id} u={u} onOpen={setOpen} actions={admin ? (
              <div className="row gap-s"><button className="btn ghost sm grow" onClick={() => setOpen(u.id)}>Detalhes</button><button className="btn ghost sm" onClick={() => { setEdit(u); setForm(true); }} aria-label="Editar"><Pencil size={14} /></button></div>
            ) : (
              <div className="row gap-s wrap">
                {u.status === 'Disponível' && <button className="btn pri sm grow" onClick={() => onInterest(u.id)}><UserPlus size={14} />Interessado</button>}
                {u.status === 'Disponível' && <button className="btn ghost sm" onClick={() => onReserve(u.id)}><KeyRound size={14} />Reservar</button>}
                <button className="ib sm" onClick={() => share(u)} aria-label="Copiar material"><Share2 size={14} /></button>
              </div>
            )} />
          ))}
        </div>
      )}
      <ImovelDetail id={open} onClose={() => setOpen(null)}>
        {open && <div className="row gap-s wrap">
          <button className="btn ghost sm" onClick={() => ficha(db.imoveis.find((x) => x.id === open))}><FileText size={14} />Ficha em PDF</button>
          <button className="btn ghost sm" onClick={() => share(db.imoveis.find((x) => x.id === open))}><Share2 size={14} />Copiar material</button>
          {!admin && db.imoveis.find((x) => x.id === open)?.status === 'Disponível' && <button className="btn pri sm" onClick={() => { const id = open; setOpen(null); onInterest(id); }}><UserPlus size={14} />Cadastrar interessado</button>}
        </div>}
      </ImovelDetail>
      {admin && <ImovelForm open={form} onClose={() => setForm(false)} edit={edit} />}
    </div>
  );
}

// ================= DASHBOARD COMERCIAL =================
export function CrmDashboard({ opps, title = 'Dashboard comercial', broker }) {
  const { db } = useStore();
  const k = crmKpis(db, opps);
  const ganhas = opps.filter((o) => o.status === 'Ganha');
  const months = Array.from({ length: 15 }).map((_, i) => { const d = new Date(2025, 9 + i, 1); return iso(d).slice(0, 7); });
  let acc = 0;
  const evo = months.map((m) => { const v = ganhas.filter((o) => o.venda?.startsWith(m)).reduce((a, o) => a + o.valor, 0); acc += v; return { m: pd(m + '-01').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', ''), VGV: v, Acumulado: acc }; });
  const brokers = db.corretores.filter((c) => opps.some((o) => o.corretorId === c.id)).map((c) => { const mine = opps.filter((o) => o.corretorId === c.id); const g = mine.filter((o) => o.status === 'Ganha'); return { n: c.nome.split(' ')[0], VGV: g.reduce((a, o) => a + o.valor, 0), vendas: g.length, ativas: mine.filter((o) => o.status === 'Ativa').length }; }).sort((a, b) => b.VGV - a.VGV);
  const origem = ORIGENS.map((o, i) => ({ o, n: opps.filter((x) => x.origem === o).length, fill: ORIGEM_C[i] })).filter((x) => x.n);
  const funnel = CRM_STAGES.map((s, i) => ({ s, n: opps.filter((o) => o.etapaMax >= i).length }));
  const ano = db.config.ano;
  const vgvAno = ganhas.filter((o) => o.venda?.startsWith(ano)).reduce((a, o) => a + o.valor, 0);
  const meta = db.config.metaAnual;
  return (
    <div className="stack-l">
      <div className="bento">
        <section className="c lime span4 hero-k">
          <span className="k-l">VGV — Valor Geral de Vendas</span>
          <div className="k-big sm">{fmtK(k.vgv).replace('R$ ', '')}<sup>R$</sup></div>
          <p className="k-sub">{k.vendidos} imóveis vendidos · ticket médio {fmtK(k.ticket)}</p>
          {!broker && <><div className="row between sm"><span>Meta {ano}: {fmtK(meta)}</span><b>{Math.round((vgvAno / meta) * 100)}%</b></div><Bar value={(vgvAno / meta) * 100} tone="deep" h={10} label="Meta comercial" /><span className="xs">Realizado no ano: {fmtK(vgvAno)}</span></>}
        </section>
        <section className="c deep span4">
          <span className="k-l">Funil</span>
          <div className="quad">
            <div className="qd"><b>{k.total}</b><span>Total de leads</span></div>
            <div className="qd"><b>{k.novosMes}</b><span>Novos no mês</span></div>
            <div className="qd"><b>{k.negociacao}</b><span>Negociações em andamento</span></div>
            <div className="qd"><b>{k.conversao.toFixed(0)}%</b><span>Taxa de conversão</span></div>
          </div>
        </section>
        <section className="c span4 trio">
          <div><Target size={18} /><b>{fmtK(k.pipeline).replace('R$ ', '')}</b><span>Pipeline ativo (R$)</span></div>
          <div><Percent size={18} /><b>{k.conversaoLeads.toFixed(0)}%</b><span>Leads que viraram venda</span></div>
          <div><KeyRound size={18} /><b>{opps.filter((o) => o.reserva?.status === 'Solicitada').length}</b><span>Reservas aguardando aprovação</span></div>
        </section>
        <section className="c span8">
          <div className="c-h"><div><h3>Evolução das vendas</h3><p className="muted sm">VGV mensal e acumulado</p></div></div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <ComposedChart data={evo} margin={{ top: 6, right: 6, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} interval={1} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<Tip money />} cursor={{ fill: 'var(--hover)' }} />
                <RBar dataKey="VGV" fill={LIME} radius={[6, 6, 0, 0]} />
                <Line type="stepAfter" dataKey="Acumulado" stroke="var(--lime-ink)" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="c span4">
          <div className="c-h"><h3>Origem dos leads</h3></div>
          <div className="dist">{origem.map((x) => <div key={x.o}><span>{x.o}</span><div className="dist-b"><i style={{ width: (x.n / Math.max(...origem.map((y) => y.n))) * 100 + '%', background: x.fill }} /></div><b>{x.n}</b></div>)}</div>
        </section>
        <section className="c span6">
          <div className="c-h"><h3>Conversão por etapa</h3><span className="muted xs">oportunidades que chegaram a cada etapa</span></div>
          <div className="funnel">{funnel.map((x, i) => <div key={x.s}><span>{i + 1}. {x.s}</span><div className="fb"><i style={{ width: (x.n / Math.max(1, funnel[0].n)) * 100 + '%' }} /></div><b>{x.n}</b><em>{funnel[0].n ? Math.round((x.n / funnel[0].n) * 100) : 0}%</em></div>)}</div>
        </section>
        {!broker && (
          <section className="c span6">
            <div className="c-h"><h3>Desempenho por corretor</h3></div>
            <div style={{ height: 230 }}>
              <ResponsiveContainer>
                <BarChart data={brokers} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid horizontal={false} stroke="var(--line)" />
                  <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <YAxis type="category" dataKey="n" tickLine={false} axisLine={false} tick={{ fill: 'var(--ink)', fontSize: 12 }} width={60} />
                  <Tooltip content={<Tip money />} cursor={{ fill: 'var(--hover)' }} />
                  <RBar dataKey="VGV" fill={LIME} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="legend">{brokers.map((b) => <span key={b.n}>{b.n}: {b.vendas} venda(s) · {b.ativas} ativa(s)</span>)}</div>
          </section>
        )}
      </div>
    </div>
  );
}

// ================= PIPELINE (visões da mesma base) =================
export function PipelineView({ scope, opps, stages, presetBroker }) {
  const { db, update, toast } = useStore();
  const [q, setQ] = useState(''); const [br, setBr] = useState(presetBroker || 'Todos'); const [or, setOr] = useState('Todas'); const [st, setSt] = useState('Ativa');
  const [open, setOpen] = useState(null); const [form, setForm] = useState(false); const [view, setView] = useState('kanban');
  useEffect(() => { if (presetBroker) setBr(presetBroker); }, [presetBroker]);
  const list = opps.filter((o) => (st === 'Todas' || o.status === st) && (br === 'Todos' || o.corretorId === br) && (or === 'Todas' || o.origem === or) && `${o.id} ${o.cliente.nome} ${o.imovelId || ''}`.toLowerCase().includes(q.toLowerCase()));
  const move = (id, etapa) => { let r; update((d) => { r = moveOpp(d, id, etapa, scope.autor, scope.kind === 'admin'); }); if (!r.ok) toast('Movimento não permitido', r.msg, 'error'); else toast('Oportunidade movida', stages[etapa]); };
  return (
    <div className="stack-l">
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente, código, unidade…" aria-label="Buscar oportunidades" /></div>
        {scope.kind === 'admin' && <select value={br} onChange={(e) => setBr(e.target.value)} aria-label="Corretor"><option value="Todos">Todos os corretores</option>{db.corretores.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>}
        <select value={or} onChange={(e) => setOr(e.target.value)} aria-label="Origem"><option>Todas</option>{ORIGENS.map((o) => <option key={o}>{o}</option>)}</select>
        <Seg value={st} onChange={setSt} options={[{ v: 'Ativa', l: 'Ativas' }, { v: 'Ganha', l: 'Ganhas' }, { v: 'Perdida', l: 'Perdidas' }, { v: 'Todas', l: 'Todas' }]} size="sm" label="Status" />
        <div className="row gap-s push">
          <Seg value={view} onChange={setView} options={[{ v: 'kanban', l: 'Kanban', icon: LayoutGrid }, { v: 'lista', l: 'Lista', icon: LayoutList }]} size="sm" label="Visualização" />
          <button className="btn pri" onClick={() => setForm(true)}><Plus size={16} />Novo lead</button>
        </div>
      </div>
      {!list.length ? <div className="c"><Empty icon={Users} title="Nenhuma oportunidade" text="Ajuste os filtros ou cadastre um novo lead." /></div> : view === 'kanban' ? (
        <Kanban opps={list} stages={stages} onOpen={setOpen} onMove={move} showBroker={scope.kind === 'admin'} />
      ) : (
        <div className="c pad0 scroll">
          <table className="tbl stack">
            <thead><tr><th>Cliente</th><th>Imóvel</th><th>Valor</th>{scope.kind === 'admin' && <th>Corretor</th>}<th>Origem</th><th>Etapa</th><th>Próxima ação</th><th>Status</th></tr></thead>
            <tbody>{list.map((o) => <tr key={o.id} className="clk" onClick={() => setOpen(o.id)}><td><b>{o.cliente.nome}</b><span className="xs muted block">{o.id}</span></td><td>{o.imovelId || '—'}</td><td>{fmtBRL(o.valor)}</td>{scope.kind === 'admin' && <td>{brokerName(db, o.corretorId)}</td>}<td>{o.origem}</td><td>{stages[o.etapa]}</td><td>{o.proxima ? `${o.proxima.txt} · ${fmtShort(o.proxima.data)}` : '—'}</td><td>{oppBadge(o)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="xs muted">Arraste os cards entre colunas (desktop) ou abra o card para mudar a etapa. "Venda concluída" é confirmada pela administração.</p>
      <OppDrawer id={open} onClose={() => setOpen(null)} scope={scope} />
      <OppForm open={form} onClose={() => setForm(false)} scope={scope} onCreated={setOpen} />
    </div>
  );
}

// ================= CORRETORES (administração) =================
function CorretoresView({ onPipeline }) {
  const { db, update, toast } = useStore();
  const [add, setAdd] = useState(false); const [f, setF] = useState({ nome: '', creci: '', email: '', tel: '', imobiliaria: 'Autônomo(a)', pct: db.config.comissaoPadrao }); const [err, setErr] = useState({});
  const save = () => {
    const e = {};
    if (f.nome.trim().length < 3) e.nome = 'Informe o nome.'; if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'E-mail inválido.'; if (f.creci.trim().length < 4) e.creci = 'Informe o registro CRECI.';
    if (!(Number(f.pct) > 0 && Number(f.pct) <= 10)) e.pct = 'Entre 0,5% e 10%.';
    setErr(e); if (Object.keys(e).length) return;
    update((d) => { d.corretores.push({ id: `CR-${String(d.corretores.length + 1).padStart(2, '0')}`, ...f, pct: Number(f.pct), ativo: true, desde: TODAY, meta: 2 }); });
    toast('Corretor cadastrado', 'Convite de acesso simulado.'); setAdd(false);
  };
  return (
    <div className="stack-l">
      <div className="c row between wrap gap">
        <div><b>Regra padrão de comissão</b><p className="xs muted">Aplicada a novos corretores. Cada corretor pode ter um percentual próprio. A comissão nasce "em aprovação" e só é paga após validação da administração.</p></div>
        <div className="row gap-s"><input className="ticket-in" style={{ width: 90 }} type="number" step="0.5" min="0.5" max="10" value={db.config.comissaoPadrao} onChange={(e) => update((d) => { d.config.comissaoPadrao = Number(e.target.value); })} aria-label="Comissão padrão (%)" /><span>% do valor de venda</span></div>
      </div>
      <div className="toolbar"><span className="muted sm">{db.corretores.filter((c) => c.ativo).length} corretores ativos</span><button className="btn pri push" onClick={() => { setErr({}); setAdd(true); }}><UserPlus size={16} />Novo corretor</button></div>
      <div className="cgrid">
        {db.corretores.map((c) => {
          const mine = db.opps.filter((o) => o.corretorId === c.id); const g = mine.filter((o) => o.status === 'Ganha');
          const com = db.comissoes.filter((x) => x.corretorId === c.id && x.status !== 'Cancelada');
          return (
            <article key={c.id} className="c ccard">
              <div className="row gap"><Avatar name={c.nome} size={46} /><div className="grow"><h3>{c.nome}</h3><span className="muted xs">{c.creci} · {c.imobiliaria}</span></div><button className={`toggle ${c.ativo ? 'on' : ''}`} onClick={() => update((d) => { const x = d.corretores.find((k) => k.id === c.id); x.ativo = !x.ativo; })} aria-pressed={c.ativo}><i />{c.ativo ? 'Ativo' : 'Inativo'}</button></div>
              <div className="op-sum">
                <div><span>Leads</span><b>{mine.length}</b></div><div><span>Em andamento</span><b>{mine.filter((o) => o.status === 'Ativa').length}</b></div>
                <div><span>Vendas · VGV</span><b>{g.length} · {fmtK(g.reduce((a, o) => a + o.valor, 0))}</b></div><div><span>Comissões</span><b>{fmtK(com.reduce((a, x) => a + x.valor, 0))}</b></div>
              </div>
              <div className="row between gap-s"><label className="row gap-s sm">Comissão <input className="ticket-in" style={{ width: 76, minHeight: 36 }} type="number" step="0.5" value={c.pct} onChange={(e) => update((d) => { d.corretores.find((k) => k.id === c.id).pct = Number(e.target.value); })} aria-label={`Comissão de ${c.nome}`} />%</label><button className="btn ghost sm" onClick={() => onPipeline(c.id)}>Ver pipeline<ChevronRight size={14} /></button></div>
              <span className="xs muted">{c.email} · {c.tel}</span>
            </article>
          );
        })}
      </div>
      <Modal open={add} onClose={() => setAdd(false)} title="Novo corretor parceiro" footer={<><button className="btn ghost" onClick={() => setAdd(false)}>Cancelar</button><button className="btn pri" onClick={save}>Cadastrar</button></>}>
        <div className="form-g">
          <Field label="Nome *" error={err.nome}><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Field>
          <Field label="CRECI *" error={err.creci}><input value={f.creci} onChange={(e) => setF({ ...f, creci: e.target.value })} /></Field>
          <Field label="E-mail *" error={err.email}><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Telefone"><input value={f.tel} onChange={(e) => setF({ ...f, tel: e.target.value })} /></Field>
          <Field label="Imobiliária"><input value={f.imobiliaria} onChange={(e) => setF({ ...f, imobiliaria: e.target.value })} /></Field>
          <Field label="Comissão (%) *" error={err.pct}><input type="number" step="0.5" value={f.pct} onChange={(e) => setF({ ...f, pct: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  );
}

// ================= APROVAÇÕES =================
function Aprovacoes({ scope }) {
  const { db } = useStore();
  const [open, setOpen] = useState(null);
  const res = db.opps.filter((o) => o.status === 'Ativa' && o.reserva?.status === 'Solicitada');
  const docs = db.opps.filter((o) => o.status === 'Ativa' && o.reserva?.status === 'Aprovada');
  const Row = ({ o, txt }) => { const im = db.imoveis.find((u) => u.id === o.imovelId); return <button className="alert-row" onClick={() => setOpen(o.id)}><span className="al-i s-warn"><KeyRound size={16} /></span><div><b>{o.cliente.nome} · {im?.id}</b><span>{txt} · {brokerName(db, o.corretorId)} · {fmtBRL(o.valor)}</span></div><ChevronRight size={16} /></button>; };
  return (
    <div className="bento">
      <section className="c span6"><div className="c-h"><h3>Reservas aguardando aprovação</h3><Pill tone="warn">{res.length}</Pill></div>{res.map((o) => <Row key={o.id} o={o} txt={`Solicitada em ${fmtShort(o.reserva.data)}`} />)}{!res.length && <Empty title="Nenhuma reserva pendente" />}</section>
      <section className="c span6"><div className="c-h"><h3>Documentação e confirmação de venda</h3><Pill tone="info">{docs.length}</Pill></div>{docs.map((o) => <Row key={o.id} o={o} txt={o.docsValidados ? 'Pronta para confirmar a venda' : 'Validar documentação'} />)}{!docs.length && <Empty title="Nada pendente" />}</section>
      <OppDrawer id={open} onClose={() => setOpen(null)} scope={scope} />
    </div>
  );
}

// ================= MÓDULO CRM (administração) =================
export function CrmModule() {
  const { db, role } = useStore();
  const [tab, setTab] = useState('dash');
  const [broker, setBroker] = useState(null);
  const scope = { kind: 'admin', autor: 'Helena Rocha', role };
  const pend = db.opps.filter((o) => o.status === 'Ativa' && o.reserva && ['Solicitada', 'Aprovada'].includes(o.reserva.status)).length;
  return (
    <div className="stack-l">
      <Tabs value={tab} onChange={setTab} tabs={[{ v: 'dash', l: 'Dashboard comercial', icon: TrendingUp }, { v: 'pipe', l: 'Pipeline consolidado', icon: LayoutGrid, n: db.opps.filter((o) => o.status === 'Ativa').length }, { v: 'apr', l: 'Aprovações', icon: BadgeCheck, n: pend }, { v: 'imo', l: 'Imóveis', icon: Building2, n: db.imoveis.length }, { v: 'cor', l: 'Corretores', icon: Users }]} />
      {tab === 'dash' && <CrmDashboard opps={db.opps} />}
      {tab === 'pipe' && <PipelineView scope={scope} opps={db.opps} stages={CRM_STAGES} presetBroker={broker} />}
      {tab === 'apr' && <Aprovacoes scope={scope} />}
      {tab === 'imo' && <ImoveisView admin />}
      {tab === 'cor' && <CorretoresView onPipeline={(id) => { setBroker(id); setTab('pipe'); }} />}
    </div>
  );
}
