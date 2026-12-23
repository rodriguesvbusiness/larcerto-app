import React, { useMemo, useState, useEffect } from 'react';
import { Search, Upload, Eye, Download, FolderOpen, Folder, LayoutGrid, LayoutList, History, ShieldCheck, FileText, FileImage, Plus, Lock, Users, Link2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { TODAY } from './data.js';
import { DOC_GROUPS, DOC_STATUS, DOC_TONE, DOC_PROFILES, GROUP_PERFIS, allDocs, canSeeDoc, findDocRef, normalizeDoc, docLabel, brokerName } from './biz.js';
import { useStore, Pill, Modal, Drawer, Empty, Field, Seg, fmtDate, makePdf, downloadBlob, slug } from './ui.jsx';
import { Symbol } from './art.jsx';

// arquivos enviados nesta sessão (não persistem após recarregar: em produção, armazenamento privado com links temporários)
const BLOBS = new Map();
const docLines = (d, db) => [
  `Documento: ${d.nome}`, `Categoria: ${d.grupo}`, `Status: ${docLabel(d)}`, `Versao: ${d.versoes?.[0]?.v || d.versao}`, `Data de inclusao: ${fmtDate(d.data)}`, `Responsavel: ${d.resp}`,
  d.obraId ? `Obra: ${d.obraId}` : '', d.imovelId ? `Imovel: ${d.imovelId}` : '', d.clienteId ? `Cliente: ${db.clientes.find((c) => c.id === d.clienteId)?.nome || d.clienteId}` : '', d.oppId ? `Oportunidade: ${d.oppId}` : '',
  '', 'Conteudo ilustrativo gerado pelo prototipo.',
].filter((x) => x !== '');
export function docBlob(d, db) { return BLOBS.get(d.id) || makePdf(d.nome, docLines(d, db)); }
export function downloadDoc(d, db, toast) {
  const b = BLOBS.get(d.id);
  const ok = downloadBlob(docBlob(d, db), b ? d.arquivo || `${slug(d.nome)}` : `${slug(d.nome)}.pdf`);
  toast(ok ? 'Download iniciado' : 'Download bloqueado', ok ? (b ? d.arquivo : 'PDF demonstrativo gerado no navegador.') : 'Abra o app fora da visualização para baixar.', ok ? 'success' : 'error');
}

function Preview({ d }) {
  const { db } = useStore();
  const [url, setUrl] = useState(null);
  const blob = BLOBS.get(d.id);
  useEffect(() => { const b = docBlob(d, db); const u = URL.createObjectURL(b); setUrl(u); return () => URL.revokeObjectURL(u); }, [d.id, d.versoes?.length]);
  const isImg = blob && blob.type.startsWith('image/');
  const isPdf = !blob || blob.type === 'application/pdf';
  return (
    <div className="dprev">
      {url && isImg && <img src={url} alt={d.nome} />}
      {url && isPdf && <object data={url} type="application/pdf" aria-label={d.nome}><FakePage d={d} /></object>}
      {url && !isImg && !isPdf && <FakePage d={d} note={`Arquivo ${d.arquivo} — pré-visualização indisponível para este formato.`} />}
    </div>
  );
}
function FakePage({ d, note }) {
  return (
    <div className="docpage">
      <div className="docpage-h"><Symbol color="#01282A" size={22} /><span>LARCERTO · Construtora &amp; Incorporadora</span><span className="muted">{d.versoes?.[0]?.v}</span></div>
      <h4>{d.nome}</h4>
      <p className="muted sm">{d.grupo} · {fmtDate(d.data)}</p>
      <div className="docwm">DOCUMENTO DEMONSTRATIVO</div>
      {note && <p className="sm">{note}</p>}
      {[92, 88, 95, 60, 0, 90, 84, 97, 70].map((w, i) => (w ? <span key={i} className="docline" style={{ width: w + '%' }} /> : <br key={i} />))}
    </div>
  );
}

// ---------- detalhe ----------
function DocDetail({ id, onClose, ctx }) {
  const { db, update, toast } = useStore();
  const d = id && allDocs(db).find((x) => x.id === id);
  const [ver, setVer] = useState(false);
  const staff = ctx.kind === 'staff';
  const canEdit = staff && ['Administrador', 'Gestor de obras', 'Engenheiro', 'Atendimento', 'Comercial', 'Financeiro'].includes(ctx.role);
  if (!d) return <Drawer open={false} onClose={onClose} title="" />;
  const mut = (fn, msg) => { update((x) => { const ref = findDocRef(x, d.id); fn(ref); }); toast(msg); };
  const setStatus = (s) => mut((r) => { r.historico.unshift({ data: TODAY, autor: ctx.autor, acao: `Status: ${r.status} → ${s}` }); r.status = s; r.nota = ''; }, `Status: ${s}`);
  const togglePerfil = (p) => mut((r) => { r.perfis = r.perfis.includes(p) ? r.perfis.filter((x) => x !== p) : [...r.perfis, p]; r.historico.unshift({ data: TODAY, autor: ctx.autor, acao: `Visibilidade: ${p} ${r.perfis.includes(p) ? 'liberado' : 'removido'}` }); }, 'Visibilidade atualizada');
  const toggleCliente = () => {
    update((x) => {
      const r = findDocRef(x, d.id); r.visibilidade = r.visibilidade === 'cliente' ? 'interno' : 'cliente';
      r.historico.unshift({ data: TODAY, autor: ctx.autor, acao: r.visibilidade === 'cliente' ? 'Publicado no portal do cliente' : 'Removido do portal do cliente' });
      if (r.visibilidade === 'cliente' && r.obraId) x.notifs.unshift({ id: 'N' + Date.now(), obraId: r.obraId, data: TODAY, tipo: 'doc', titulo: 'Um novo documento está disponível', texto: `"${r.nome}" foi publicado no seu portal.`, lida: false });
    });
    toast(d.visibilidade === 'cliente' ? 'Removido do portal do cliente' : 'Publicado no portal do cliente');
  };
  const sensitive = ['Documentos financeiros', 'Documentos pessoais dos clientes'].includes(d.grupo);
  const links = [d.obraId && `Obra ${d.obraId}`, d.imovelId && `Imóvel ${d.imovelId}`, d.clienteId && `Cliente ${db.clientes.find((c) => c.id === d.clienteId)?.nome || d.clienteId}`, d.oppId && `Oportunidade ${d.oppId}`].filter(Boolean);
  return (
    <Drawer open={!!d} onClose={onClose} title={d.nome} footer={<><button className="btn ghost" onClick={() => downloadDoc(d, db, toast)}><Download size={15} />Baixar</button>{(canEdit || ctx.kind === 'corretor') && <button className="btn pri" onClick={() => setVer(true)}><Upload size={15} />Nova versão</button>}</>}>
      <div className="stack-m">
        <Preview d={d} />
        <div className="row gap-s wrap"><Pill tone={DOC_TONE[d.status]}>{d.status}</Pill>{d.nota && <span className="pill t-mute">{d.nota}</span>}<span className="pill t-mute">{d.grupo}</span><span className="pill t-mute">{d.versoes[0].v}</span></div>
        <div className="op-sum">
          <div><span>Incluído em</span><b>{fmtDate(d.data)}</b></div><div><span>Responsável</span><b>{d.resp}</b></div>
          <div><span>Tamanho</span><b>{d.tamanho}</b></div><div><span>Vínculos</span><b>{links.join(' · ') || '—'}</b></div>
        </div>
        {canEdit && (
          <div><span className="lbl">Status</span><Seg value={d.status} onChange={setStatus} options={DOC_STATUS} size="sm" label="Status do documento" /></div>
        )}
        {staff && (
          <section className="op-sec">
            <b className="row gap-s"><ShieldCheck size={15} />Visibilidade por perfil</b>
            {sensitive && <span className="xs warn-t">Documento {d.grupo === 'Documentos financeiros' ? 'financeiro' : 'pessoal'}: compartilhe apenas com quem precisa.</span>}
            <div className="chips wrapc">{DOC_PROFILES.map((p) => <button key={p} className={`chip ${d.perfis.includes(p) || p === 'Administrador' ? 'on' : ''}`} disabled={!canEdit || p === 'Administrador'} onClick={() => togglePerfil(p)}>{p}</button>)}</div>
            {(d.obraId || d.clienteId) && <div className="row between"><span className="sm">Portal do cliente</span><button className={`toggle ${d.visibilidade === 'cliente' ? 'on' : ''}`} disabled={!canEdit} onClick={toggleCliente} aria-pressed={d.visibilidade === 'cliente'}><i />{d.visibilidade === 'cliente' ? 'Visível' : 'Oculto'}</button></div>}
            <span className="xs muted">Regra demonstrativa aplicada no navegador. Em produção, validada no servidor.</span>
          </section>
        )}
        <section className="op-sec"><b className="row gap-s"><FileText size={15} />Versões</b>{d.versoes.map((v, i) => <div key={i} className="docrow row between"><span className="sm"><b>{v.v}</b> · {v.nota}</span><span className="xs muted">{fmtDate(v.data)} · {v.autor}</span></div>)}</section>
        <section className="op-sec"><b className="row gap-s"><History size={15} />Histórico de alterações</b><ul className="feed">{d.historico.map((h, i) => <li key={i}><i /><div><b>{h.acao}</b><span>{fmtDate(h.data)} · {h.autor}</span></div></li>)}</ul></section>
      </div>
      <UploadDoc open={ver} onClose={() => setVer(false)} ctx={ctx} versionOf={d} />
    </Drawer>
  );
}

// ---------- upload ----------
export function UploadDoc({ open, onClose, ctx, versionOf, preset = {} }) {
  const { db, update, toast } = useStore();
  const blank = { nome: '', grupo: preset.grupo || 'Documentos comerciais', status: 'Recebido', obraId: preset.obraId || '', imovelId: preset.imovelId || '', clienteId: preset.clienteId || '', oppId: preset.oppId || '', nota: '' };
  const [f, setF] = useState(blank); const [file, setFile] = useState(null); const [err, setErr] = useState(''); const [prog, setProg] = useState(null);
  useEffect(() => { if (open) { setF(blank); setFile(null); setErr(''); setProg(null); } }, [open]);
  const pick = (fl) => { if (!fl) return; setFile(fl); setErr(''); if (!f.nome && !versionOf) setF((x) => ({ ...x, nome: fl.name.replace(/\.[^.]+$/, '') })); };
  const corretor = ctx.kind === 'corretor';
  const myOpps = corretor ? db.opps.filter((o) => ctx.oppIds.includes(o.id)) : db.opps;
  const send = () => {
    if (!versionOf && f.nome.trim().length < 3) return setErr('Informe o nome do documento.');
    if (file && file.size > 15 * 1024 * 1024) return setErr('Arquivo acima de 15 MB. Envio recusado (limite demonstrativo).');
    if (corretor && !versionOf && !f.oppId) return setErr('Vincule o documento a uma das suas oportunidades.');
    setErr(''); setProg(0);
    let p = 0;
    const t = setInterval(() => {
      p += 22 + Math.random() * 25; setProg(Math.min(100, p));
      if (p < 100) return;
      clearInterval(t);
      const id = versionOf ? versionOf.id : `DC-${Date.now() % 1000000}`;
      if (file) BLOBS.set(id, file);
      update((d) => {
        if (versionOf) {
          const r = findDocRef(d, id); const v = `v${r.versoes.length + 1}`;
          r.versoes.unshift({ v, data: TODAY, autor: ctx.autor, nota: f.nota || 'Nova versão' }); r.historico.unshift({ data: TODAY, autor: ctx.autor, acao: `Nova versão ${v} enviada` });
          r.status = corretor ? 'Recebido' : r.status; if (file) { r.arquivo = file.name; r.tamanho = `${(file.size / 1048576).toFixed(1).replace('.', ',')} MB`; }
        } else {
          const op = d.opps.find((o) => o.id === f.oppId);
          const doc = normalizeDoc({ id, nome: f.nome, grupo: f.grupo, categoria: f.grupo, status: f.status, data: TODAY, resp: ctx.autor, versao: 'v1', tamanho: file ? `${(file.size / 1048576).toFixed(1).replace('.', ',')} MB` : '0,5 MB', visibilidade: 'interno' }, {
            obraId: f.obraId || null, imovelId: f.imovelId || op?.imovelId || null, clienteId: f.clienteId || op?.clienteId || null, oppId: f.oppId || null, arquivo: file?.name, autorCorretorId: corretor ? ctx.corretorId : undefined,
            perfis: corretor ? [...GROUP_PERFIS[f.grupo], 'Corretor'].filter((x, i, a) => a.indexOf(x) === i) : GROUP_PERFIS[f.grupo],
          });
          if (doc.obraId) d.obras.find((o) => o.id === doc.obraId).docs.unshift(doc); else d.docs.unshift(doc);
        }
      });
      toast(versionOf ? 'Nova versão registrada' : 'Documento enviado', file ? `${file.name} · disponível nesta sessão (armazenamento real depende do backend).` : 'Registro demonstrativo sem arquivo.');
      setTimeout(onClose, 200);
    }, 200);
  };
  return (
    <Modal open={open} onClose={onClose} title={versionOf ? `Nova versão · ${versionOf.nome}` : 'Enviar documento'} wide footer={<><button className="btn ghost" onClick={onClose}>Cancelar</button><button className="btn pri" onClick={send} disabled={prog != null}><Upload size={16} />Enviar</button></>}>
      <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
        <input type="file" hidden accept=".pdf,image/*,.doc,.docx,.xls,.xlsx,.dwg" onChange={(e) => pick(e.target.files[0])} />
        <Upload size={22} /><b>{file ? file.name : 'Arraste um arquivo ou clique para escolher'}</b><span className="muted xs">PDF ou imagem são pré-visualizados · até 15 MB</span>
      </label>
      {versionOf ? (
        <Field label="Nota da versão"><input value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} placeholder="Ex.: revisão assinada" /></Field>
      ) : (
        <div className="form-g">
          <Field label="Nome do documento *"><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></Field>
          <Field label="Categoria"><select value={f.grupo} onChange={(e) => setF({ ...f, grupo: e.target.value })}>{(corretor ? ['Documentos pessoais dos clientes', 'Documentos comerciais', 'Contratos'] : DOC_GROUPS).map((g) => <option key={g}>{g}</option>)}</select></Field>
          {!corretor && <Field label="Status"><select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{DOC_STATUS.map((s) => <option key={s}>{s}</option>)}</select></Field>}
          {!corretor && <Field label="Obra"><select value={f.obraId} onChange={(e) => setF({ ...f, obraId: e.target.value })}><option value="">Nenhuma</option>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.nome}</option>)}</select></Field>}
          {!corretor && <Field label="Imóvel"><select value={f.imovelId} onChange={(e) => setF({ ...f, imovelId: e.target.value })}><option value="">Nenhum</option>{db.imoveis.map((u) => <option key={u.id} value={u.id}>{u.id} · {u.unidade}</option>)}</select></Field>}
          {!corretor && <Field label="Cliente"><select value={f.clienteId} onChange={(e) => setF({ ...f, clienteId: e.target.value })}><option value="">Nenhum</option>{db.clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></Field>}
          <Field label={corretor ? 'Oportunidade *' : 'Oportunidade comercial'}><select value={f.oppId} onChange={(e) => setF({ ...f, oppId: e.target.value })}><option value="">Nenhuma</option>{myOpps.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.cliente.nome}</option>)}</select></Field>
        </div>
      )}
      {!versionOf && <p className="xs muted" style={{ marginTop: 8 }}><Lock size={12} /> Visibilidade inicial pela categoria: {GROUP_PERFIS[f.grupo].join(', ')}{corretor ? ' e você' : ''}. Não é publicado ao cliente automaticamente.</p>}
      {err && <p className="errbox"><AlertTriangle size={15} />{err}</p>}
      {prog != null && <div className="upl"><div className="bar"><i style={{ width: prog + '%' }} /></div><span className="xs muted">{Math.round(prog)}%</span></div>}
    </Modal>
  );
}

// ---------- central ----------
export function DocsCenter({ ctx, obraId, title }) {
  const { db } = useStore();
  const [q, setQ] = useState(''); const [grupo, setGrupo] = useState('Todas'); const [cli, setCli] = useState('Todos'); const [obra, setObra] = useState(obraId || 'Todas'); const [st, setSt] = useState('Todos');
  const [mode, setMode] = useState('lista'); const [pasta, setPasta] = useState('categoria'); const [open, setOpen] = useState(null); const [up, setUp] = useState(false);
  const visible = useMemo(() => allDocs(db).filter((d) => canSeeDoc(d, ctx)), [db, ctx.role, ctx.kind]);
  const scoped = visible.filter((d) => !obraId || d.obraId === obraId);
  const list = scoped.filter((d) => (grupo === 'Todas' || d.grupo === grupo) && (cli === 'Todos' || d.clienteId === cli) && (obra === 'Todas' || d.obraId === obra) && (st === 'Todos' || d.status === st) && `${d.nome} ${d.obraId || ''} ${d.oppId || ''} ${d.imovelId || ''}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => (a.data < b.data ? 1 : -1));
  const hidden = allDocs(db).filter((d) => !obraId || d.obraId === obraId).length - scoped.length;
  const folders = pasta === 'categoria' ? DOC_GROUPS.map((g) => [g, scoped.filter((d) => d.grupo === g).length, () => setGrupo(grupo === g ? 'Todas' : g), grupo === g])
    : pasta === 'obra' ? db.obras.map((o) => [`${o.id} · ${o.nome}`, scoped.filter((d) => d.obraId === o.id).length, () => setObra(obra === o.id ? 'Todas' : o.id), obra === o.id])
      : db.clientes.map((c) => [c.nome, scoped.filter((d) => d.clienteId === c.id).length, () => setCli(cli === c.id ? 'Todos' : c.id), cli === c.id]);
  const clientsWithDocs = db.clientes.filter((c) => scoped.some((d) => d.clienteId === c.id));
  const icon = (d) => (BLOBS.get(d.id)?.type?.startsWith('image/') ? FileImage : FileText);
  return (
    <div className="stack-l">
      <div className="toolbar">
        <div className="search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar arquivos" aria-label="Pesquisar documentos" /></div>
        <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option>Todos</option>{DOC_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        {!obraId && <select value={obra} onChange={(e) => setObra(e.target.value)} aria-label="Obra"><option>Todas</option>{db.obras.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}</select>}
        {clientsWithDocs.length > 0 && <select value={cli} onChange={(e) => setCli(e.target.value)} aria-label="Cliente"><option value="Todos">Todos os clientes</option>{clientsWithDocs.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>}
        <div className="row gap-s push">
          <Seg value={mode} onChange={setMode} options={[{ v: 'lista', l: 'Lista', icon: LayoutList }, { v: 'grade', l: 'Grade', icon: LayoutGrid }]} size="sm" label="Visualização" />
          <button className="btn pri" onClick={() => setUp(true)}><Upload size={16} />Enviar</button>
        </div>
      </div>
      <div className="docs-l">
        {!obraId && (
          <aside className="c folders">
            <Seg value={pasta} onChange={setPasta} options={[{ v: 'categoria', l: 'Categorias' }, ...(ctx.kind === 'staff' ? [{ v: 'obra', l: 'Obras' }, { v: 'cliente', l: 'Clientes' }] : [])]} size="sm" label="Organizar pastas" />
            <div className="flist">
              <button className={grupo === 'Todas' && obra === 'Todas' && cli === 'Todos' ? 'on' : ''} onClick={() => { setGrupo('Todas'); setObra('Todas'); setCli('Todos'); }}><FolderOpen size={16} /><span>Todos os documentos</span><em>{scoped.length}</em></button>
              {folders.filter(([, n]) => n > 0 || pasta === 'categoria').map(([l, n, fn, on]) => <button key={l} className={on ? 'on' : ''} onClick={fn}><Folder size={16} /><span>{l}</span><em>{n}</em></button>)}
            </div>
            {hidden > 0 && <p className="xs muted"><Lock size={12} /> {hidden} documento(s) restrito(s) a outros perfis.</p>}
          </aside>
        )}
        <div className="grow">
          {!list.length ? <div className="c"><Empty icon={FolderOpen} title="Nenhum documento" text="Ajuste a pesquisa, os filtros ou envie um arquivo." /></div> : mode === 'lista' ? (
            <div className="c pad0 scroll">
              <table className="tbl stack">
                <thead><tr><th>Documento</th><th>Categoria</th><th>Vínculo</th><th>Inclusão</th><th>Versão</th><th>Responsável</th><th>Status</th><th>Acesso</th><th /></tr></thead>
                <tbody>{list.map((d) => <tr key={d.id} className="clk" onClick={() => setOpen(d.id)}><td><b>{d.nome}</b><span className="xs muted block">{d.tamanho}</span></td><td>{d.grupo}</td><td className="xs">{[d.obraId, d.imovelId, d.oppId].filter(Boolean).join(' · ') || '—'}</td><td>{fmtDate(d.data)}</td><td>{d.versoes[0].v}</td><td>{d.resp}</td><td><Pill tone={DOC_TONE[d.status]}>{d.status}</Pill></td><td className="xs">{d.visibilidade === 'cliente' ? <span className="ok-t">Equipe + cliente</span> : <span className="muted">{d.perfis.length} perfis</span>}</td><td><Eye size={16} /></td></tr>)}</tbody>
              </table>
            </div>
          ) : (
            <div className="dgrid">
              {list.map((d) => { const I = icon(d); return (
                <button key={d.id} className="c dcard" onClick={() => setOpen(d.id)}>
                  <span className="dc-ic"><I size={26} /></span>
                  <b>{d.nome}</b><span className="xs muted">{d.grupo}</span>
                  <div className="row between"><Pill tone={DOC_TONE[d.status]}>{d.status}</Pill><span className="xs muted">{d.versoes[0].v} · {fmtDate(d.data)}</span></div>
                </button>
              ); })}
            </div>
          )}
        </div>
      </div>
      <DocDetail id={open} onClose={() => setOpen(null)} ctx={ctx} />
      <UploadDoc open={up} onClose={() => setUp(false)} ctx={ctx} preset={{ obraId: obraId || '' }} />
    </div>
  );
}
