import React, { useState, useEffect, useMemo } from 'react';
import {
  Home, HardHat, Video, FolderOpen, UserRound, Bell, ChevronLeft, ChevronRight, ChevronDown, CheckCircle2, Circle, Clock, CalendarDays, Images, ListChecks, MessageCircle,
  Maximize2, Minimize2, Eye, Download, Wallet, Upload, FileText, AlertCircle, Sun, Moon, LogOut, Send, Phone, Key, ShieldCheck, Sparkles, Ruler, BedDouble, MapPin, Wrench, ArrowLeft, Building2, GitCompare, Lock,
} from 'lucide-react';
import { STAGES, TODAY, stageProgress, obraProgress, currentStageIdx, stageState, pd, addDays, CLIENT_DOC_GROUP } from './data.js';
import { useStore, Pill, Bar, Ring, Modal, Empty, Field, Seg, Avatar, fmtDate, fmtShort, fmtLong, DemoTag, cap, fmtBRL } from './ui.jsx';
import { Logo, Symbol, HouseArt, FloorPlan, Diamonds } from './art.jsx';
import { ObraImg, CamFeed, Compare, PhotoModal, DocViewer, phaseOf } from './shared.jsx';
import { docLabel, isDocPending, DOC_TONE, finStatus, allDocs, normalizeDoc, GROUP_PERFIS } from './biz.js';
import { downloadDoc } from './docs.jsx';

const SAY = { 'Concluída': 'Concluída', 'Em andamento': 'Em andamento', Próxima: 'Próxima etapa', Futura: 'Etapa futura' };
const nextFriday = () => { const d = pd(TODAY); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); return d; };

export function ClientApp() {
  const { db, update, mode, setMode, logout, clientCtx, setClientCtx, backToAdmin, toast } = useStore();
  const cli = db.clientes.find((c) => c.id === clientCtx.clienteId) || db.clientes[0];
  const obras = db.obras.filter((o) => cli.obras.includes(o.id));
  const [obraId, setObraId] = useState(clientCtx.obraId && cli.obras.includes(clientCtx.obraId) ? clientCtx.obraId : obras[0]?.id);
  const [tab, setTab] = useState('inicio');
  const [stack, setStack] = useState([]);
  const [sheet, setSheet] = useState(false);
  useEffect(() => { if (!cli.obras.includes(obraId)) setObraId(obras[0]?.id); }, [cli.id]);
  const o = obras.find((x) => x.id === obraId);
  const push = (s, arg) => { setStack([...stack, { s, arg }]); document.querySelector('.phone-scr')?.scrollTo(0, 0); };
  const pop = () => setStack(stack.slice(0, -1));
  const goTab = (t) => { setTab(t); setStack([]); document.querySelector('.phone-scr')?.scrollTo(0, 0); };
  const top = stack[stack.length - 1];
  const notifs = db.notifs.filter((n) => cli.obras.includes(n.obraId));
  const unread = notifs.filter((n) => !n.lida).length;
  const ctx = { o, cli, obras, push, pop, goTab, notifs, unread, setSheet };

  const inner = !cli.portal ? (
    <div className="cl-pad"><Empty icon={Lock} title="Acesso ao portal inativo" text="Seu acesso foi suspenso pela equipe LARCERTO. Fale com o atendimento." /></div>
  ) : !o ? (
    <div className="cl-pad"><Empty icon={Building2} title="Nenhum imóvel vinculado" text="Assim que seu contrato for ativado, sua obra aparece aqui." /></div>
  ) : top ? (
    <>
      {top.s === 'jornada' && <Jornada {...ctx} />}
      {top.s === 'checklist' && <ClChecklist {...ctx} />}
      {top.s === 'galeria' && <Evolucao {...ctx} />}
      {top.s === 'notifs' && <Notifs {...ctx} />}
      {top.s === 'atend' && <Atendimento {...ctx} />}
      {top.s === 'conquista' && <Conquista {...ctx} />}
      {top.s === 'fin' && <ClFinanceiro {...ctx} />}
    </>
  ) : (
    <>
      {tab === 'inicio' && <Inicio {...ctx} />}
      {tab === 'obra' && <MinhaObra {...ctx} />}
      {tab === 'cams' && <ClCams {...ctx} />}
      {tab === 'docs' && <ClDocs {...ctx} />}
      {tab === 'perfil' && <Perfil {...ctx} />}
    </>
  );

  return (
    <div className="cl-wrap">
      <aside className="cl-side">
        <Diamonds />
        <Logo dark size={24} />
        <h2>Portal do cliente</h2>
        <p className="lora">Sua conquista, acompanhada de perto.</p>
        <p className="sm op8">Experiência mobile-first. Mostra apenas informações autorizadas das obras deste cliente. Financeiro interno e dados de outros clientes não aparecem aqui.</p>
        <div className="side-card">
          <span className="lbl">Cliente de demonstração</span>
          <select value={cli.id} onChange={(e) => { setClientCtx({ clienteId: e.target.value, obraId: null }); setTab('inicio'); setStack([]); }} aria-label="Cliente de demonstração">
            {db.clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}{!c.portal ? ' (portal inativo)' : ''}</option>)}
          </select>
          <button className="btn lime sm full" onClick={backToAdmin}><Building2 size={15} />Voltar para a gestão</button>
          <button className="btn ghost-l sm full" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>{mode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}Tema {mode === 'dark' ? 'claro' : 'escuro'}</button>
        </div>
        <DemoTag>Protótipo · dados e imagens demonstrativos</DemoTag>
      </aside>
      <div className="phone">
        <div className="phone-notch" />
        <div className="phone-status"><span>9:41</span><span className="ps-r">●●● 5G</span></div>
        <div className="phone-scr">{inner}</div>
        {cli.portal && o && (
          <nav className="bnav cl-b" aria-label="Navegação do app">
            {[['inicio', 'Início', Home], ['obra', 'Minha obra', HardHat], ['cams', 'Câmeras', Video], ['docs', 'Documentos', FolderOpen], ['perfil', 'Perfil', UserRound]].map(([v, l, I]) => (
              <button key={v} className={tab === v && !top ? 'on' : ''} onClick={() => goTab(v)} aria-current={tab === v ? 'page' : undefined}><I size={21} /><span>{l}</span></button>
            ))}
          </nav>
        )}
        {sheet && obras.length > 1 && (
          <div className="sheet-wrap" onClick={() => setSheet(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <span className="grab" />
              <h3>Meus imóveis</h3>
              {obras.map((x) => (
                <button key={x.id} className={`imovel ${x.id === obraId ? 'on' : ''}`} onClick={() => { setObraId(x.id); setSheet(false); setStack([]); toast('Imóvel selecionado', x.nome, 'info'); }}>
                  <span className="thumb"><ObraImg o={x} label={false} /></span>
                  <div><b>{x.nome}</b><span>{x.lote} · {obraProgress(x)}%</span></div>
                  {x.id === obraId && <CheckCircle2 size={18} />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Head({ title, onBack, right }) {
  return (
    <div className="cl-head">
      {onBack ? <button className="ib" onClick={onBack} aria-label="Voltar"><ArrowLeft size={18} /></button> : <span />}
      <h2>{title}</h2>
      {right || <span style={{ width: 44 }} />}
    </div>
  );
}

function ObraSwitch({ o, obras, setSheet }) {
  if (obras.length < 2) return <span className="cl-sub">{o.nome} · {o.lote}</span>;
  return <button className="cl-switch" onClick={() => setSheet(true)}><span className="thumb s"><ObraImg o={o} label={false} /></span>{o.nome}<ChevronDown size={15} /></button>;
}

// ---------- INÍCIO ----------
function Inicio({ o, cli, obras, push, goTab, notifs, unread, setSheet }) {
  const p = obraProgress(o);
  const ci = currentStageIdx(o);
  const done = p >= 100;
  const lastPhoto = o.fotos.find((f) => f.autorizado);
  const docs = o.docs.filter((d) => d.visibilidade === 'cliente').sort((a, b) => (a.data < b.data ? 1 : -1)).slice(0, 3);
  const first = cli.nome.split(' ')[0];
  return (
    <div className="cl-pad stack-m">
      <div className="row between">
        <Avatar name={cli.nome} size={44} />
        <button className="ib dotted" onClick={() => push('notifs')} aria-label={`Notificações, ${unread} não lidas`}>{unread > 0 && <i className="badge">{unread}</i>}<Bell size={19} /></button>
      </div>
      <div>
        <h1 className="cl-h1">Olá, {first}.</h1>
        <p className="lora cl-lead">{done ? 'O seu lar chegou.' : 'Sua conquista está tomando forma.'}</p>
        <ObraSwitch o={o} obras={obras} setSheet={setSheet} />
      </div>

      {done ? (
        <button className="cl-hero lime conq" onClick={() => push('conquista')}>
          <Sparkles size={20} /><b className="cl-hero-t">O seu lar chegou.</b><span>Construção 100% concluída. Entrega das chaves {o.entrega ? `em ${fmtDate(o.entrega.data)}` : 'em agendamento'}.</span>
          <span className="cl-cta">Ver o momento da conquista<ChevronRight size={16} /></span>
        </button>
      ) : (
        <section className="cl-hero lime">
          <div className="row between"><span className="k-l">Progresso da construção</span><span className="pill t-deep"><i />{o.status === 'Em atraso' ? 'Em recuperação de prazo' : 'Dentro do previsto'}</span></div>
          <div className="row between end">
            <div className="k-big">{p}<sup>%</sup></div>
            <Ring value={p} size={92} stroke={10} track="rgba(1,40,42,.14)" color="#01282A"><HardHat size={22} /></Ring>
          </div>
          <Bar value={p} tone="deep" h={10} />
          <div className="cl-hero-g">
            <div><span>Etapa atual</span><b>{STAGES[ci].simples}</b></div>
            <div><span>Previsão estimada</span><b>{cap(pd(o.previsao).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }))}</b></div>
          </div>
        </section>
      )}

      <button className="cl-photo" onClick={() => push('galeria')}>
        <ObraImg o={o} />
        <div className="cl-photo-c"><span>Último registro fotográfico</span><b>{lastPhoto ? fmtLong(lastPhoto.data) : '—'}</b></div>
      </button>

      <div className="cl-duo">
        <div className="c"><Clock size={18} /><span>Próxima atualização</span><b>{done ? '—' : cap(nextFriday().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'short' }).replace('.', '').replace('-feira', ''))}</b></div>
        <div className="c"><ShieldCheck size={18} /><span>Status da obra</span><b>{o.status === 'Em atraso' ? 'Ajustando prazo' : o.status}</b></div>
      </div>

      <button className="c cl-row deep" onClick={() => goTab('cams')}>
        <div className="cl-cam-mini"><CamFeed cam={o.cams[0] || { nome: '—', online: false, variant: 'frente' }} o={o} /></div>
        <div className="grow"><b>Câmeras da obra</b><span>{o.cams.filter((c) => c.online).length ? 'Ver agora (simulado)' : 'Indisponível no momento'}</span></div><ChevronRight size={18} />
      </button>

      <div className="cl-duo">
        <button className="c cl-tile" onClick={() => push('jornada')}><ListChecks size={20} /><b>Jornada da construção</b><span>{o.etapas.filter((e) => stageProgress(e, o.pesosIguais) >= 100).length} de 13 etapas</span></button>
        <button className="c cl-tile" onClick={() => push('atend')}><MessageCircle size={20} /><b>Atendimento</b><span>Fale com a LARCERTO</span></button>
      </div>
      <div className="cl-duo">
        <button className="c cl-tile" onClick={() => push('fin')}><Wallet size={20} /><b>Meu financeiro</b><span>Parcelas e pagamentos</span></button>
        <button className="c cl-tile" onClick={() => push('galeria')}><Images size={20} /><b>Evolução da obra</b><span>Fotos semana a semana</span></button>
      </div>

      <section>
        <div className="row between cl-sec"><h3>Documentos recentes</h3><button className="link" onClick={() => goTab('docs')}>Ver todos</button></div>
        <div className="c cl-list">{docs.map((d) => <div key={d.id} className="cl-li"><FileText size={18} /><div className="grow"><b>{d.nome}</b><span>{fmtDate(d.data)}</span></div><Pill dot={false} tone={DOC_TONE[d.status]}>{docLabel(d)}</Pill></div>)}</div>
      </section>

      <section>
        <div className="row between cl-sec"><h3>Notificações</h3><button className="link" onClick={() => push('notifs')}>Ver todas</button></div>
        <div className="c cl-list">{notifs.filter((n) => n.obraId === o.id).slice(0, 2).map((n) => <div key={n.id} className={`cl-li ${n.lida ? '' : 'unread'}`}><Bell size={18} /><div className="grow"><b>{n.titulo}</b><span>{fmtShort(n.data)}</span></div></div>)}</div>
      </section>
    </div>
  );
}

// ---------- MINHA OBRA ----------
function MinhaObra({ o, obras, push, setSheet }) {
  const p = obraProgress(o);
  const fotos = o.fotos.filter((f) => f.autorizado);
  return (
    <div className="stack-m">
      <div className="cl-cover"><ObraImg o={o} /></div>
      <div className="cl-pad stack-m tight">
        <div><h1 className="cl-h2">{o.nome}</h1><ObraSwitch o={o} obras={obras} setSheet={setSheet} /></div>
        <div className="c cl-prog"><div className="row between"><span>Progresso físico</span><b className="num">{p}%</b></div><Bar value={p} h={10} /></div>
        <div className="cl-specs">
          <div><MapPin size={17} /><span>Endereço</span><b>{o.endereco.split(' — ')[0]}</b></div>
          <div><Building2 size={17} /><span>Modelo</span><b>{o.modelo}</b></div>
          <div><Ruler size={17} /><span>Área construída</span><b>{o.area.toLocaleString('pt-BR')} m²</b></div>
          <div><BedDouble size={17} /><span>Quartos</span><b>{o.quartos}</b></div>
          <div><CalendarDays size={17} /><span>Início da construção</span><b>{fmtDate(o.inicio)}</b></div>
          <div><Key size={17} /><span>Previsão de entrega</span><b>{fmtDate(o.previsao)}</b></div>
        </div>
        <div className="c"><div className="row between cl-sec"><h3>Planta ilustrativa</h3><span className="xs muted">Sem escala</span></div><FloorPlan quartos={o.quartos} /></div>
        <div className="c row gap"><Avatar name={o.engenheiro} size={44} tone="#BEFA0D" /><div className="grow"><span className="xs muted">Engenheiro responsável</span><b className="block">Eng. {o.engenheiro}</b><span className="xs muted">{o.crea}</span></div></div>
        <div className="cl-duo">
          <button className="c cl-tile" onClick={() => push('jornada')}><ListChecks size={20} /><b>Jornada</b><span>Etapa por etapa</span></button>
          <button className="c cl-tile" onClick={() => push('checklist')}><CheckCircle2 size={20} /><b>Atividades</b><span>Acompanhamento</span></button>
        </div>
        <div className="row between cl-sec"><h3>Galeria de imagens</h3><button className="link" onClick={() => push('galeria')}>Abrir</button></div>
        <div className="strip scroll">{fotos.slice(0, 6).map((f) => <button key={f.id} onClick={() => push('galeria')}><HouseArt phase={f.phase} f={f.f} variant={f.variant} label={false} /><span>{fmtShort(f.data)}</span></button>)}</div>
      </div>
    </div>
  );
}

// ---------- JORNADA ----------
function Jornada({ o, pop }) {
  const [open, setOpen] = useState(null);
  const [idx, setIdx] = useState(null);
  const sel = open != null ? o.etapas[open] : null;
  const fotos = sel ? o.fotos.filter((f) => f.autorizado && f.etapa === sel.key) : [];
  return (
    <div className="cl-pad stack-m">
      <Head title="Jornada da construção" onBack={pop} />
      <p className="lora cl-lead sm">Cada etapa, uma certeza.</p>
      <div className="legend"><span><i className="dot-d" />Concluída</span><span><i className="dot-a" />Em andamento</span><span><i className="dot-f" />Próximas</span></div>
      <ol className="journey">
        {o.etapas.map((e, i) => {
          const s = stageState(o, i); const v = stageProgress(e, o.pesosIguais);
          return (
            <li key={e.key} className={`j-${s === 'Concluída' ? 'd' : s === 'Em andamento' ? 'a' : 'f'}`}>
              <span className="j-dot">{s === 'Concluída' ? <CheckCircle2 size={16} /> : s === 'Em andamento' ? <HardHat size={14} /> : <Circle size={10} />}</span>
              <button className="j-card" onClick={() => setOpen(i)}>
                <div className="row between"><b>{STAGES[i].simples}</b><span className="j-s">{SAY[s]}</span></div>
                {s === 'Em andamento' && <><Bar value={v} h={6} tone="deep" /><span className="xs">{Math.round(v)}% desta etapa</span></>}
                <span className="xs muted">{e.fimReal ? `Concluída em ${fmtDate(e.fimReal)}` : `Previsão: ${fmtShort(e.fimPrev)}`}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <Modal open={open != null} onClose={() => setOpen(null)} title={open != null ? STAGES[open].simples : ''}>
        {sel && (
          <div className="stack-m">
            <p>{STAGES[open].desc}</p>
            <div className="c inner"><div className="row between"><span>Andamento</span><b>{Math.round(stageProgress(sel, o.pesosIguais))}%</b></div><Bar value={stageProgress(sel, o.pesosIguais)} /></div>
            <div className="dates2">
              <div><span>Previsto</span><b>{fmtShort(sel.inicioPrev)} – {fmtShort(sel.fimPrev)}</b><em>data planejada</em></div>
              <div className={sel.fimReal ? 'real' : ''}><span>Realizado</span><b>{sel.fimReal ? `Concluída em ${fmtShort(sel.fimReal)}` : sel.inicioReal ? `Iniciada em ${fmtShort(sel.inicioReal)}` : 'Ainda não iniciada'}</b><em>data efetiva</em></div>
            </div>
            {fotos.length > 0 && <div className="strip scroll">{fotos.map((f, k) => <button key={f.id} onClick={() => setIdx(k)}><HouseArt phase={f.phase} f={f.f} variant={f.variant} label={false} /><span>{fmtShort(f.data)}</span></button>)}</div>}
            {!fotos.length && <p className="xs muted">Imagens desta etapa aparecem aqui quando liberadas pela equipe.</p>}
          </div>
        )}
      </Modal>
      <PhotoModal list={fotos} index={idx} setIndex={setIdx} onClose={() => setIdx(null)} />
    </div>
  );
}

// ---------- CHECKLIST (leitura) ----------
function ClChecklist({ o, pop }) {
  const [si, setSi] = useState(() => currentStageIdx(o));
  const e = o.etapas[si];
  const items = e.tasks.filter((t) => t.publicado);
  return (
    <div className="cl-pad stack-m">
      <Head title="Atividades da obra" onBack={pop} />
      <div className="note"><Eye size={14} />Somente leitura. Atividades publicadas pela equipe técnica.</div>
      <div className="chips scroll">{o.etapas.map((x, i) => <button key={x.key} className={`chip ${si === i ? 'on' : ''}`} onClick={() => setSi(i)}>{STAGES[i].simples}</button>)}</div>
      <div className="c">
        <div className="row between"><h3>{STAGES[si].simples}</h3><b className="num">{Math.round(stageProgress(e, o.pesosIguais))}%</b></div>
        <Bar value={stageProgress(e, o.pesosIguais)} h={6} />
        <ul className="rlist">
          {items.map((t) => (
            <li key={t.id} className={t.status === 'Concluído' ? 'd' : t.status === 'Pendente' ? 'p' : 'a'}>
              {t.status === 'Concluído' ? <CheckCircle2 size={20} /> : t.status === 'Pendente' ? <Circle size={20} /> : <Clock size={20} />}
              <div><b>{t.titulo}.</b><span>{t.status === 'Concluído' ? `Concluído em ${fmtShort(t.concluidoEm)}` : t.status === 'Pendente' ? 'Pendente' : 'Em andamento'}</span></div>
            </li>
          ))}
          {!items.length && <Empty title="Nada publicado ainda" />}
        </ul>
      </div>
    </div>
  );
}

// ---------- EVOLUÇÃO FOTOGRÁFICA ----------
function Evolucao({ o, pop }) {
  const [et, setEt] = useState('todas');
  const [idx, setIdx] = useState(null);
  const [cmp, setCmp] = useState(false);
  const [pick, setPick] = useState([]);
  const all = o.fotos.filter((f) => f.autorizado);
  const list = all.filter((f) => et === 'todas' || f.etapa === et);
  const weeks = useMemo(() => {
    const g = {};
    list.forEach((f) => { const d = pd(f.data); const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = m.toISOString().slice(0, 10); (g[k] = g[k] || []).push(f); });
    return Object.entries(g).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [et, o.fotos]);
  const stagesWith = STAGES.filter((s) => all.some((f) => f.etapa === s.key));
  const sorted = [...pick].map((id) => all.find((f) => f.id === id)).sort((a, b) => (a.data > b.data ? 1 : -1));
  const togglePick = (f) => setPick(pick.includes(f.id) ? pick.filter((x) => x !== f.id) : [...pick.slice(-1), f.id]);
  return (
    <div className="cl-pad stack-m">
      <Head title="Evolução da obra" onBack={pop} right={<button className={`ib ${cmp ? 'on' : ''}`} onClick={() => { setCmp(!cmp); setPick([]); }} aria-label="Comparar antes e depois"><GitCompare size={18} /></button>} />
      <div className="chips scroll">
        <button className={`chip ${et === 'todas' ? 'on' : ''}`} onClick={() => setEt('todas')}>Todas</button>
        {stagesWith.map((s) => <button key={s.key} className={`chip ${et === s.key ? 'on' : ''}`} onClick={() => setEt(s.key)}>{s.simples}</button>)}
      </div>
      {cmp && (
        <div className="c stack-s">
          <b className="sm">Antes e depois</b>
          {sorted.length === 2 ? <Compare a={sorted[0]} b={sorted[1]} o={o} /> : <p className="xs muted">Toque em duas fotos para comparar ({pick.length}/2).</p>}
          {!pick.length && all.length > 1 && <button className="btn ghost sm" onClick={() => setPick([all[all.length - 1].id, all[0].id])}>Comparar primeira e mais recente</button>}
        </div>
      )}
      {!list.length && <Empty icon={Images} title="Sem imagens liberadas" />}
      {weeks.map(([w, fs]) => (
        <section key={w}>
          <span className="lbl">Semana de {fmtShort(w)}</span>
          <div className="cl-grid">
            {fs.map((f) => (
              <button key={f.id} className={`cl-ph ${pick.includes(f.id) ? 'picked' : ''}`} onClick={() => (cmp ? togglePick(f) : setIdx(list.indexOf(f)))}>
                <HouseArt phase={f.phase} f={f.f} variant={f.variant} label={false} />
                <span>{STAGES.find((s) => s.key === f.etapa).simples} · {fmtShort(f.data)}</span>
                {cmp && <i className="pk">{pick.includes(f.id) ? <CheckCircle2 size={18} /> : <Circle size={18} />}</i>}
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="xs muted center">Todas as imagens são ilustrações demonstrativas.</p>
      <PhotoModal list={list} index={idx} setIndex={setIdx} onClose={() => setIdx(null)} />
    </div>
  );
}

// ---------- CÂMERAS ----------
function ClCams({ o }) {
  const [i, setI] = useState(0);
  const [fs, setFs] = useState(false);
  const cam = o.cams[i];
  return (
    <div className={`cl-pad stack-m ${fs ? 'camfs' : ''}`}>
      <div><h1 className="cl-h2">Sua obra, sempre por perto.</h1><p className="sm muted">{o.nome} · {o.cams.length} ponto(s) de monitoramento</p></div>
      {!cam ? <Empty icon={Video} title="Sem câmeras nesta obra" /> : (
        <>
          <div className="cl-camv">
            <CamFeed cam={cam} o={o} big />
            <button className="ib cam-fs" onClick={() => setFs(!fs)} aria-label={fs ? 'Sair da tela cheia' : 'Tela cheia'}>{fs ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
          </div>
          <div className="row between">
            <div><b>{cam.nome}</b><span className="xs muted block">{cam.online ? `Atualizado agora · ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : `Última imagem: ${cam.ultima ? new Date(cam.ultima).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}`}</span></div>
            <span className={`pill ${cam.online ? 't-ok' : 't-bad'}`}><i />{cam.online ? 'Conectada' : 'Indisponível'}</span>
          </div>
          {!cam.online && <div className="errbox soft"><AlertCircle size={16} /><span>{o.status === 'Concluída' ? 'As câmeras foram desligadas após a conclusão da obra.' : 'Esta câmera está temporariamente indisponível. A equipe já foi avisada.'}</span></div>}
          <div className="camsel">
            {o.cams.map((c, k) => (
              <button key={c.id} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
                <HouseArt phase={phaseOf(o).phase} f={phaseOf(o).f} variant={c.variant} label={false} />
                <span>{c.nome}</span><i className={c.online ? 'on' : ''} />
              </button>
            ))}
          </div>
          <div className="note"><Video size={14} />Visualização simulada com imagens ilustrativas. Não é uma transmissão real.</div>
        </>
      )}
    </div>
  );
}

// ---------- DOCUMENTOS ----------
const CL_CATS = ['Contrato', 'Projeto do imóvel', 'Documentação', 'Comprovantes', 'Vistorias', 'Garantias', 'Manual do proprietário'];
function ClDocs({ o, cli }) {
  const { db, update, toast } = useStore();
  const [cat, setCat] = useState('Todos');
  const [view, setView] = useState(null);
  const [scope, setScope] = useState('obra');
  const docs = o.docs.filter((d) => d.visibilidade === 'cliente');
  const pessoais = allDocs(db).filter((d) => d.clienteId === cli.id && d.grupo === 'Documentos pessoais dos clientes');
  const pend = [...docs, ...pessoais].filter(isDocPending);
  const list = docs.filter((d) => cat === 'Todos' || CLIENT_DOC_GROUP[d.categoria] === cat);
  const send = (fl) => {
    if (!fl) return;
    if (fl.size > 15 * 1024 * 1024) return toast('Arquivo muito grande', 'Limite de 15 MB.', 'error');
    update((d) => { d.docs.unshift(normalizeDoc({ id: `CLD-${Date.now() % 1000000}`, nome: fl.name.replace(/\.[^.]+$/, ''), grupo: 'Documentos pessoais dos clientes', categoria: 'Documentos do cliente', status: 'Recebido', data: TODAY, resp: cli.nome, versao: 'v1', tamanho: `${(fl.size / 1048576).toFixed(1).replace('.', ',')} MB`, visibilidade: 'cliente' }, { clienteId: cli.id, arquivo: fl.name, perfis: GROUP_PERFIS['Documentos pessoais dos clientes'] })); });
    toast('Documento enviado', 'A equipe LARCERTO vai analisar. Envio demonstrativo.');
  };
  const Row = ({ d, sub }) => (
    <div className="cl-li">
      <span className="docic"><FileText size={18} /></span>
      <div className="grow"><b>{d.nome}</b><span>{fmtDate(d.data)} · {sub}</span></div>
      <Pill dot={false} tone={DOC_TONE[d.status]}>{docLabel(d)}</Pill>
      <button className="ib sm" onClick={() => setView(d)} aria-label={`Ver ${d.nome}`}><Eye size={16} /></button>
    </div>
  );
  return (
    <div className="cl-pad stack-m">
      <div><h1 className="cl-h2">Meus documentos</h1><p className="sm muted">{o.nome}</p></div>
      {pend.length > 0 && (
        <div className="c pend">
          <div className="row gap-s"><AlertCircle size={18} /><b>{pend.length} documento(s) precisam da sua atenção</b></div>
          {pend.map((d) => <button key={d.id} className="cl-li" onClick={() => setView(d)}><FileText size={18} /><div className="grow"><b>{d.nome}</b><span>{docLabel(d)}</span></div><ChevronRight size={16} /></button>)}
        </div>
      )}
      <Seg value={scope} onChange={setScope} options={[{ v: 'obra', l: 'Da obra' }, { v: 'pessoais', l: `Pessoais (${pessoais.length})` }]} size="sm" label="Tipo de documento" />
      {scope === 'obra' ? (
        <>
          <div className="chips scroll">{['Todos', ...CL_CATS].map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
          <div className="c cl-list">
            {list.map((d) => <Row key={d.id} d={d} sub={CLIENT_DOC_GROUP[d.categoria]} />)}
            {!list.length && <Empty icon={FolderOpen} title="Nenhum documento nesta categoria" text="Quando a equipe publicar, ele aparece aqui." />}
          </div>
        </>
      ) : (
        <>
          <label className="drop sm"><input type="file" hidden accept=".pdf,image/*" onChange={(e) => send(e.target.files[0])} /><Upload size={18} /><b>Enviar documento pessoal</b></label>
          <div className="c cl-list">
            {pessoais.map((d) => <Row key={d.id} d={d} sub="Pessoal" />)}
            {!pessoais.length && <Empty icon={FolderOpen} title="Nenhum documento pessoal" text="RG, comprovantes e demais documentos enviados aparecem aqui." />}
          </div>
          <p className="xs muted">Seus documentos pessoais são visíveis apenas para você e para a equipe autorizada da LARCERTO.</p>
        </>
      )}
      <DocViewer doc={view} onClose={() => setView(null)} client />
    </div>
  );
}

// ---------- FINANCEIRO INDIVIDUAL ----------
function ClFinanceiro({ o, cli, pop }) {
  const { db } = useStore();
  const ops = db.opps.filter((x) => x.status === 'Ganha' && x.clienteId === cli.id && db.imoveis.find((u) => u.id === x.imovelId)?.obraId === o.id);
  const op = ops[0];
  const parcelas = op ? db.lancamentos.filter((l) => l.oppId === op.id && l.tipo === 'receita' && l.status !== 'Cancelado').sort((a, b) => (a.vencimento > b.vencimento ? 1 : -1)) : [];
  const pago = parcelas.filter((l) => l.pagamento).reduce((a, l) => a + l.valor, 0);
  const aberto = parcelas.filter((l) => !l.pagamento);
  const prox = aberto[0];
  const total = op?.valor || 0;
  return (
    <div className="cl-pad stack-m">
      <Head title="Meu financeiro" onBack={pop} />
      {!op ? <Empty icon={Wallet} title="Sem plano de pagamento" text="O plano aparece aqui após a confirmação da compra." /> : (
        <>
          <section className="cl-hero lime">
            <span className="k-l">Valor do imóvel</span>
            <b className="cl-hero-t">{fmtBRL(total)}</b>
            <Bar value={(pago / total) * 100} tone="deep" h={10} label="Valor já pago" />
            <div className="cl-hero-g"><div><span>Já pago</span><b>{fmtBRL(pago)}</b></div><div><span>A pagar</span><b>{fmtBRL(total - pago)}</b></div></div>
          </section>
          {prox && <div className={`c row gap ${finStatus(prox) === 'Atrasado' ? 'pend' : ''}`}><CalendarDays size={20} /><div className="grow"><span className="xs muted">Próximo vencimento</span><b className="block">{prox.descricao.split(' — ')[0]} · {fmtBRL(prox.valor)}</b><span className="xs">{fmtDate(prox.vencimento)}{finStatus(prox) === 'Atrasado' ? ' · em atraso' : ''}</span></div></div>}
          <div className="c cl-list">
            {parcelas.map((l) => { const st = finStatus(l); return (
              <div key={l.id} className="cl-li"><span className={`docic ${st === 'Recebido' ? 'okic' : ''}`}>{st === 'Recebido' ? <CheckCircle2 size={18} /> : st === 'Atrasado' ? <AlertCircle size={18} /> : <Clock size={18} />}</span><div className="grow"><b>{l.descricao.split(' — ')[0]}</b><span>{st === 'Recebido' ? `Pago em ${fmtDate(l.pagamento)}` : `Vence em ${fmtDate(l.vencimento)}`}</span></div><b className="sm">{fmtBRL(l.valor)}</b></div>
            ); })}
          </div>
          <div className="note"><ShieldCheck size={14} />Informações demonstrativas. O repasse do financiamento é feito pelo banco na entrega. Boletos e pagamentos não são processados pelo app.</div>
        </>
      )}
    </div>
  );
}

// ---------- NOTIFICAÇÕES ----------
function Notifs({ pop, notifs, cli }) {
  const { db, update } = useStore();
  const [open, setOpen] = useState(null);
  const icon = { foto: Images, crono: CalendarDays, etapa: CheckCircle2, doc: FileText, vistoria: Key, atend: MessageCircle };
  const read = (n) => { setOpen(n); if (!n.lida) update((d) => { d.notifs.find((x) => x.id === n.id).lida = true; }); };
  return (
    <div className="cl-pad stack-m">
      <Head title="Notificações" onBack={pop} right={<button className="link" onClick={() => update((d) => d.notifs.forEach((n) => { if (cli.obras.includes(n.obraId)) n.lida = true; }))}>Ler todas</button>} />
      {!notifs.length && <Empty icon={Bell} title="Sem notificações" />}
      <div className="stack-s">
        {notifs.map((n) => { const I = icon[n.tipo] || Bell; const ob = db.obras.find((x) => x.id === n.obraId); return (
          <button key={n.id} className={`c notif ${n.lida ? '' : 'unread'}`} onClick={() => read(n)}>
            <span className="nic"><I size={18} /></span>
            <div className="grow"><b>{n.titulo}</b><span>{ob?.nome} · {fmtShort(n.data)}</span></div>
            {!n.lida && <i className="ndot" />}
          </button>
        ); })}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.titulo || ''}><p>{open?.texto}</p><p className="xs muted">{fmtLong(open?.data)}</p></Modal>
    </div>
  );
}

// ---------- ATENDIMENTO ----------
const ASSUNTOS = ['Minha obra', 'Cronograma', 'Documentação', 'Personalização', 'Financeiro contratual', 'Entrega das chaves'];
function Atendimento({ o, cli, pop }) {
  const { db, update, toast } = useStore();
  const [mode, setMode] = useState('lista');
  const [f, setF] = useState({ assunto: 'Minha obra', titulo: '', msg: '' });
  const [err, setErr] = useState({});
  const [sending, setSending] = useState(false);
  const [openT, setOpenT] = useState(null);
  const [wa, setWa] = useState(false);
  const tickets = db.tickets.filter((t) => t.clienteId === cli.id);
  const submit = () => {
    const e = {};
    if (f.titulo.trim().length < 4) e.titulo = 'Resuma sua solicitação.';
    if (f.msg.trim().length < 10) e.msg = 'Conte um pouco mais (mín. 10 caracteres).';
    setErr(e); if (Object.keys(e).length) return;
    setSending(true);
    setTimeout(() => {
      const id = `AT-${1043 + db.tickets.length}`;
      update((d) => { d.tickets.unshift({ id, clienteId: cli.id, obraId: o.id, assunto: f.assunto, titulo: f.titulo, data: TODAY, status: 'Aberto', msgs: [{ de: 'cliente', txt: f.msg, data: `${TODAY} ${new Date().toTimeString().slice(0, 5)}` }] }); d.activity.unshift({ t: `${TODAY} ${new Date().toTimeString().slice(0, 5)}`, txt: `${cli.nome.split(' ')[0]} abriu o atendimento ${id}`, obraId: o.id }); });
      setSending(false); setMode('lista'); setF({ assunto: 'Minha obra', titulo: '', msg: '' });
      toast('Solicitação enviada', `Protocolo ${id}. A equipe responde em até 1 dia útil.`);
    }, 800);
  };
  const t = openT && db.tickets.find((x) => x.id === openT);
  return (
    <div className="cl-pad stack-m">
      <Head title="Atendimento" onBack={mode === 'novo' ? () => setMode('lista') : pop} />
      {mode === 'lista' ? (
        <>
          <div className="c deep cl-help"><MessageCircle size={22} /><b>Como podemos ajudar?</b><span className="sm op8">Atendimento de seg. a sex., das 8h às 18h.</span>
            <div className="row gap-s"><button className="btn lime sm" onClick={() => setMode('novo')}><Send size={15} />Solicitar atendimento</button><button className="btn ghost-l sm" onClick={() => setWa(true)}><Phone size={15} />WhatsApp</button></div></div>
          <h3 className="cl-sec">Histórico</h3>
          {!tickets.length && <Empty title="Nenhuma solicitação" />}
          {tickets.map((x) => (
            <button key={x.id} className="c ticket-c" onClick={() => setOpenT(x.id)}>
              <div className="row between"><b>{x.titulo}</b><Pill>{x.status}</Pill></div>
              <span className="xs muted">{x.id} · {x.assunto} · {fmtShort(x.data)}</span>
            </button>
          ))}
        </>
      ) : (
        <div className="stack-m">
          <Field label="Assunto"><div className="chips wrapc">{ASSUNTOS.map((a) => <button key={a} type="button" className={`chip ${f.assunto === a ? 'on' : ''}`} onClick={() => setF({ ...f, assunto: a })}>{a}</button>)}</div></Field>
          <Field label="Resumo *" error={err.titulo}><input value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Dúvida sobre a pintura" /></Field>
          <Field label="Mensagem *" error={err.msg}><textarea rows={5} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} placeholder="Escreva sua mensagem" /></Field>
          <button className="btn pri full" onClick={submit} disabled={sending}>{sending ? <span className="spin" /> : <Send size={16} />}{sending ? 'Enviando…' : 'Enviar mensagem'}</button>
        </div>
      )}
      <Modal open={!!t} onClose={() => setOpenT(null)} title={t ? `${t.id} · ${t.titulo}` : ''}>
        {t && <><div className="row gap-s"><Pill>{t.status}</Pill><span className="xs muted">{t.assunto}</span></div><div className="msgs">{t.msgs.map((m, i) => <p key={i} className={m.de}>{m.txt}<span>{m.de === 'equipe' ? 'Equipe LARCERTO' : 'Você'} · {m.data}</span></p>)}</div></>}
      </Modal>
      <Modal open={wa} onClose={() => setWa(false)} title="Atalho para WhatsApp">
        <p>O atalho para WhatsApp aparece quando a LARCERTO configurar o número oficial de atendimento.</p>
        <p className="xs muted">No protótipo, nenhum número real está configurado e nenhuma mensagem é enviada.</p>
      </Modal>
    </div>
  );
}

// ---------- PERFIL ----------
function Perfil({ cli, obras, setSheet, push }) {
  const { mode, setMode, logout, backToAdmin, toast } = useStore();
  const [pref, setPref] = useState({ etapas: true, fotos: true, docs: true });
  return (
    <div className="cl-pad stack-m">
      <div className="center stack-s cl-prof"><Avatar name={cli.nome} size={76} /><h2 className="cl-h2">{cli.nome}</h2><span className="sm muted">{cli.email}</span></div>
      <div className="c cl-list">
        <button className="cl-li" onClick={() => (obras.length > 1 ? setSheet(true) : toast('Você possui 1 imóvel', obras[0]?.nome, 'info'))}><Home size={18} /><div className="grow"><b>Meus imóveis</b><span>{obras.length} vinculado(s)</span></div><ChevronRight size={16} /></button>
        <button className="cl-li" onClick={() => push('notifs')}><Bell size={18} /><div className="grow"><b>Notificações</b></div><ChevronRight size={16} /></button>
        <button className="cl-li" onClick={() => push('fin')}><Wallet size={18} /><div className="grow"><b>Meu financeiro</b><span>Parcelas e pagamentos</span></div><ChevronRight size={16} /></button>
        <button className="cl-li" onClick={() => push('atend')}><MessageCircle size={18} /><div className="grow"><b>Atendimento</b></div><ChevronRight size={16} /></button>
        <button className="cl-li" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>{mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}<div className="grow"><b>Tema {mode === 'dark' ? 'claro' : 'escuro'}</b></div></button>
      </div>
      <div className="c">
        <span className="lbl">Avisos que quero receber</span>
        {[['etapas', 'Etapas concluídas'], ['fotos', 'Novas fotos'], ['docs', 'Novos documentos']].map(([k, l]) => (
          <div key={k} className="row between docrow"><span className="sm">{l}</span><button className={`toggle ${pref[k] ? 'on' : ''}`} onClick={() => setPref({ ...pref, [k]: !pref[k] })} aria-pressed={pref[k]}><i />{pref[k] ? 'Sim' : 'Não'}</button></div>
        ))}
      </div>
      <div className="note"><ShieldCheck size={14} />Seus dados são tratados conforme a LGPD. Este protótipo usa apenas dados fictícios.</div>
      <button className="btn ghost full" onClick={backToAdmin}><Building2 size={16} />Voltar para a gestão (demo)</button>
      <button className="btn ghost full" onClick={logout}><LogOut size={16} />Sair</button>
    </div>
  );
}

// ---------- MOMENTO DA CONQUISTA ----------
function Conquista({ o, cli, pop }) {
  const { toast } = useStore();
  const [view, setView] = useState(null);
  const docs = o.docs.filter((d) => d.visibilidade === 'cliente');
  const find = (cat) => docs.find((d) => d.categoria === cat || d.nome.includes(cat));
  const e = o.entrega || {};
  const items = [['Manual do proprietário', find('Manual do proprietário'), Wrench], ['Garantias', find('Garantias'), ShieldCheck], ['Termo de recebimento', find('Termo de recebimento'), FileText]];
  return (
    <div className="conq-wrap">
      <div className="confetti" aria-hidden="true">{Array.from({ length: 18 }).map((_, i) => <i key={i} style={{ left: (i * 5.7) % 100 + '%', animationDelay: (i % 6) * 0.45 + 's', animationDuration: 3.8 + (i % 4) * 0.6 + 's' }} />)}</div>
      <div className="cl-pad stack-m">
        <Head title="" onBack={pop} />
        <div className="conq-h">
          <Symbol color="var(--lime)" size={34} />
          <h1>O seu lar chegou.</h1>
          <p className="lora">{cli.nome.split(' ')[0]}, cada parede desta casa foi erguida com a certeza do que foi combinado. Agora, ela é sua: um lugar para chamar de seu, para guardar histórias que só estão começando.</p>
        </div>
        <div className="conq-img"><HouseArt phase={13} f={1} variant="frente" /></div>
        <div className="c lime conq-date">
          <span className="k-l">Entrega das chaves</span>
          <b className="cl-hero-t">{e.data ? fmtLong(e.data) : 'Em agendamento'}</b>
          <span className="sm">{e.hora ? `às ${e.hora.replace(':', 'h')} · ${o.endereco.split(' — ')[0]}` : ''}</span>
          <button className="btn deep sm" onClick={() => toast('Agendamento confirmado', 'Lembrete criado (simulado).')}><CalendarDays size={15} />Confirmar presença</button>
        </div>
        <div className="c">
          <span className="lbl">Antes de receber as chaves</span>
          <p className="xs muted">A construção está 100% concluída. A liberação jurídica e a entrega efetiva seguem etapas próprias:</p>
          <ul className="rlist">
            <li className="d"><CheckCircle2 size={20} /><div><b>Construção concluída</b><span>Vistoria técnica aprovada</span></div></li>
            <li className={e.habite === 'Emitido' ? 'd' : 'a'}>{e.habite === 'Emitido' ? <CheckCircle2 size={20} /> : <Clock size={20} />}<div><b>Habite-se</b><span>{e.habite || 'Em andamento'}</span></div></li>
            <li className="a"><Clock size={20} /><div><b>Registro em cartório</b><span>{e.registro || 'Em andamento'}</span></div></li>
            <li className="a"><Clock size={20} /><div><b>Termo de recebimento</b><span>{e.termo || 'Aguardando'}</span></div></li>
          </ul>
        </div>
        <div className="c cl-list">
          {items.map(([l, d, I]) => <button key={l} className="cl-li" onClick={() => (d ? setView(d) : toast('Em preparação', `${l} será disponibilizado em breve.`, 'info'))}><I size={18} /><div className="grow"><b>{l}</b><span>{d ? docLabel(d) : 'Em preparação'}</span></div><ChevronRight size={16} /></button>)}
        </div>
        <div className="c deep cl-help"><Wrench size={20} /><b>Assistência pós-entrega</b><span className="sm op8">Garantia e suporte técnico depois da mudança. Estamos por perto.</span><button className="btn lime sm" onClick={() => toast('Assistência solicitada', 'Protocolo simulado criado.')}>Solicitar assistência</button></div>
        <p className="xs muted center">Imagens e datas demonstrativas.</p>
      </div>
      <DocViewer doc={view} onClose={() => setView(null)} client />
    </div>
  );
}
