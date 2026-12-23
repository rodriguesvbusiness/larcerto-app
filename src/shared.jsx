import React, { useState, useRef, useEffect } from 'react';
import { Maximize2, Minimize2, WifiOff, Radio, ChevronLeft, ChevronRight, FileText, Download, ShieldCheck } from 'lucide-react';
import { HouseArt, Symbol } from './art.jsx';
import { STAGES, obraProgress, currentStageIdx, stageProgress } from './data.js';
import { Modal, useTick, fmtDate, Pill, useStore } from './ui.jsx';
import { downloadDoc } from './docs.jsx';
import { docLabel, DOC_TONE } from './biz.js';

export const phaseOf = (o) => {
  const p = obraProgress(o);
  if (p >= 100) return { phase: 13, f: 1 };
  const i = currentStageIdx(o);
  return { phase: i, f: Math.max(0.15, stageProgress(o.etapas[i], o.pesosIguais) / 100) };
};

export function ObraImg({ o, variant = 'frente', className, label = true }) {
  const { phase, f } = phaseOf(o);
  return <HouseArt phase={phase} f={f} variant={variant} className={className} label={label} />;
}

const tones = ['dia', 'dia', 'tarde'];
export function CamFeed({ cam, o, big, angle }) {
  const t = useTick(1000);
  const now = new Date(t);
  const { phase, f } = phaseOf(o);
  const h = now.getHours();
  const tone = h >= 18 || h < 6 ? 'noite' : h >= 16 ? 'tarde' : 'dia';
  const v = angle || cam.variant;
  return (
    <div className={`cam ${big ? 'big' : ''} ${cam.online ? '' : 'off'}`}>
      <HouseArt phase={phase} f={f} variant={v} tone={tone} label={false} />
      {cam.online ? (
        <>
          <div className="cam-grain" />
          <div className="cam-top"><span className="rec"><i />SIMULAÇÃO</span><span className="cam-ts">{now.toLocaleDateString('pt-BR')} {now.toLocaleTimeString('pt-BR')}</span></div>
          <div className="cam-bot"><span>{cam.nome}</span><span>{o.id}</span></div>
        </>
      ) : (
        <div className="cam-offline"><WifiOff size={big ? 30 : 20} /><b>Câmera indisponível</b><span>Última imagem em {cam.ultima ? new Date(cam.ultima).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</span></div>
      )}
    </div>
  );
}

export function CamModal({ open, onClose, cam, o, admin }) {
  const [angle, setAngle] = useState(null);
  const [hist, setHist] = useState(null);
  const ref = useRef(null);
  const [fs, setFs] = useState(false);
  useEffect(() => { setAngle(null); setHist(null); }, [cam?.id]);
  if (!cam) return null;
  const toggleFs = async () => {
    try {
      if (!document.fullscreenElement) { await ref.current.requestFullscreen(); setFs(true); } else { await document.exitFullscreen(); setFs(false); }
    } catch { setFs(!fs); }
  };
  const history = Array.from({ length: 6 }).map((_, i) => ({ id: i, label: i === 0 ? 'Hoje 07:00' : `${i * 2} dias atrás`, back: i }));
  const { phase, f } = phaseOf(o);
  return (
    <Modal open={open} onClose={onClose} title={`${cam.nome} · ${o.id}`} wide>
      <div ref={ref} className={`cam-stage ${fs ? 'fs' : ''}`}>
        {hist == null ? <CamFeed cam={cam} o={o} big angle={angle} /> : (
          <div className="cam big"><HouseArt phase={Math.max(1, phase - (hist > 3 ? 1 : 0))} f={Math.max(0.1, f - hist * 0.08)} variant={angle || cam.variant} label={false} /><div className="cam-top"><span className="rec hist">HISTÓRICO</span><span className="cam-ts">{history[hist].label}</span></div></div>
        )}
        <button className="ib cam-fs" onClick={toggleFs} aria-label="Tela cheia">{fs ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
      </div>
      <p className="note"><Radio size={14} /> Transmissão <b>simulada</b> com imagem ilustrativa. Em produção, o vídeo virá de um serviço de streaming protegido, sem expor endereços, credenciais ou links diretos das câmeras.</p>
      <div className="cam-ctrl">
        <div>
          <span className="lbl">Ângulo</span>
          <div className="chips">
            {[['frente', 'Frontal'], ['lateral', 'Lateral'], ['geral', 'Visão geral']].map(([v, l]) => <button key={v} className={`chip ${(angle || cam.variant) === v ? 'on' : ''}`} onClick={() => { setAngle(v); setHist(null); }}>{l}</button>)}
          </div>
        </div>
        <div>
          <span className="lbl">Histórico de imagens</span>
          <div className="hist scroll">
            {history.map((h) => (
              <button key={h.id} className={`hthumb ${hist === h.id ? 'on' : ''}`} onClick={() => setHist(h.id === 0 && hist === 0 ? null : h.id)}>
                <HouseArt phase={Math.max(1, phase - (h.back > 3 ? 1 : 0))} f={Math.max(0.1, f - h.back * 0.08)} variant={angle || cam.variant} label={false} />
                <span>{h.label}</span>
              </button>
            ))}
          </div>
        </div>
        {admin && (
          <div>
            <span className="lbl">Disponibilidade (últimos 30 dias)</span>
            <div className="uptime">{Array.from({ length: 30 }).map((_, i) => <i key={i} className={(!cam.online && i > 26) || (cam.disponibilidade < 95 && i % 9 === 4) ? 'down' : ''} />)}</div>
            <small className="muted">{cam.disponibilidade.toLocaleString('pt-BR')}% online · {cam.online ? 'Conectada' : 'Sem sinal desde ' + (cam.ultima ? new Date(cam.ultima).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—')}</small>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function DocViewer({ doc, onClose, client }) {
  const { db, toast } = useStore();
  if (!doc) return null;
  const o = db.obras.find((x) => x.id === doc.obraId);
  return (
    <Modal open={!!doc} onClose={onClose} title={doc.nome} wide footer={
      <>
        <span className="muted sm">Visualização demonstrativa · {doc.tamanho}</span>
        <button className="btn pri" onClick={() => downloadDoc(doc, db, toast)}><Download size={16} />Baixar</button>
      </>
    }>
      <div className="docpage">
        <div className="docpage-h"><Symbol color="#01282A" size={22} /><span>LARCERTO · Construtora &amp; Incorporadora</span><span className="muted">{doc.versao}</span></div>
        <h4>{doc.nome}</h4>
        <p className="muted sm">{o?.nome} · {o?.id} · {o?.lote} · Emitido em {fmtDate(doc.data)}</p>
        <div className="docwm">DOCUMENTO DEMONSTRATIVO</div>
        {[92, 88, 95, 60, 0, 90, 84, 97, 70, 0, 93, 40].map((w, i) => (w ? <span key={i} className="docline" style={{ width: w + '%' }} /> : <br key={i} />))}
        <div className="docsig"><span /><span /></div>
      </div>
      <div className="row gap wrap" style={{ marginTop: 12 }}>
        <Pill tone={DOC_TONE[doc.status]}>{docLabel(doc)}</Pill>
        <span className="pill t-mute">{doc.grupo || doc.categoria}</span>
        {!client && <span className={`pill ${doc.visibilidade === 'cliente' ? 't-lime' : 't-mute'}`}><ShieldCheck size={12} />{doc.visibilidade === 'cliente' ? 'Visível ao cliente' : 'Somente interno'}</span>}
      </div>
    </Modal>
  );
}

export function Compare({ a, b, o }) {
  const [x, setX] = useState(50);
  return (
    <div className="compare">
      <div className="cmp-img"><HouseArt phase={b.phase} f={b.f} variant="frente" label={false} /></div>
      <div className="cmp-img top" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}><HouseArt phase={a.phase} f={a.f} variant="frente" label={false} /></div>
      <div className="cmp-line" style={{ left: x + '%' }}><span><ChevronLeft size={14} /><ChevronRight size={14} /></span></div>
      <span className="cmp-tag l">Antes · {fmtDate(a.data)}</span>
      <span className="cmp-tag r">Depois · {fmtDate(b.data)}</span>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label="Comparar antes e depois" />
    </div>
  );
}

export function PhotoModal({ list, index, onClose, setIndex }) {
  useEffect(() => {
    if (index == null) return;
    const k = (e) => { if (e.key === 'ArrowRight') setIndex(Math.min(list.length - 1, index + 1)); if (e.key === 'ArrowLeft') setIndex(Math.max(0, index - 1)); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [index, list.length]);
  if (index == null || !list[index]) return null;
  const p = list[index];
  return (
    <Modal open onClose={onClose} title={p.legenda} wide>
      <div className="photo-big"><HouseArt phase={p.phase} f={p.f} variant={p.variant} /></div>
      <div className="row between" style={{ marginTop: 12 }}>
        <button className="btn ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronLeft size={16} />Anterior</button>
        <span className="muted sm">{fmtDate(p.data)} · {STAGES.find((s) => s.key === p.etapa)?.nome} · {index + 1}/{list.length}</span>
        <button className="btn ghost" disabled={index === list.length - 1} onClick={() => setIndex(index + 1)}>Próxima<ChevronRight size={16} /></button>
      </div>
    </Modal>
  );
}

export const docIcon = FileText;
