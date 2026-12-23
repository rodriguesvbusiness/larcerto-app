import React, { createContext, useContext, useEffect, useState } from 'react';
import { X, Check, AlertTriangle, Info, Inbox } from 'lucide-react';
import { pd } from './data.js';

export const Store = createContext(null);
export const useStore = () => useContext(Store);

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const fmtBRL = (v) => brl.format(v || 0);
export const fmtK = (v) => (Math.abs(v) >= 1000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : fmtBRL(v));
export const fmtDate = (s) => (s ? pd(s.slice(0, 10)).toLocaleDateString('pt-BR') : '—');
export const fmtShort = (s) => (s ? pd(s.slice(0, 10)).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '') : '—');
export const fmtLong = (s) => (s ? pd(s.slice(0, 10)).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—');
export const fmtMonth = (s) => (s ? pd(s.slice(0, 10)).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : '—');
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const pct = (v) => `${Math.round(v)}%`;

export const statusTone = (s) => ({
  'Em construção': 'ok', 'Em atraso': 'bad', Planejamento: 'mute', 'Em vistoria': 'info', Concluída: 'lime', Entregue: 'deep',
  Concluído: 'lime', 'Em andamento': 'ok', 'Aguardando conferência': 'warn', Pendente: 'mute', Próxima: 'info', Futura: 'mute', Atrasada: 'bad',
  Pago: 'ok', 'A vencer': 'warn', Aprovado: 'ok', Assinado: 'ok', Válido: 'ok', Conferido: 'ok', Emitido: 'ok', 'Em análise': 'warn', 'Em elaboração': 'mute', 'Aguardando assinatura': 'warn',
  Ativo: 'ok', 'Em assinatura': 'warn', Inativo: 'mute', Aberto: 'warn', Respondido: 'info', 'Em atendimento': 'info', Cancelado: 'mute', Cancelada: 'mute',
  Ativa: 'ok', Ganha: 'lime', Perdida: 'bad', Solicitada: 'warn', Recusada: 'bad', Disponível: 'ok', Reservado: 'warn', Vendido: 'deep',
  'Em aprovação': 'warn', Aprovada: 'info', Paga: 'ok', Estimada: 'mute', Recebido: 'info', Atrasado: 'bad', Previsto: 'mute',
}[s] || 'mute');

export function Pill({ children, tone, dot = true, className = '' }) {
  const t = tone || statusTone(children);
  return <span className={`pill t-${t} ${className}`}>{dot && <i />}{children}</span>;
}

export function Bar({ value, tone = 'lime', h = 8, label }) {
  return (
    <div className={`bar b-${tone}`} style={{ height: h }} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label || 'Progresso'}>
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Ring({ value, size = 120, stroke = 12, track = 'var(--track)', color = 'var(--lime)', children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-h"><h3>{title}</h3><button className="ib" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div>
        <div className="modal-b">{children}</div>
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>
  );
}

export function Drawer({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <div className={`drawer-wrap ${open ? 'on' : ''}`} aria-hidden={!open}>
      <div className="drawer-bg" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label={title}>
        <div className="modal-h"><h3>{title}</h3><button className="ib" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div>
        <div className="drawer-b">{open && children}</div>
        {footer && open && <div className="modal-f">{footer}</div>}
      </aside>
    </div>
  );
}

export function Toasts({ list }) {
  return (
    <div className="toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast to-${t.type}`}>
          <span className="to-i">{t.type === 'error' ? <AlertTriangle size={16} /> : t.type === 'info' ? <Info size={16} /> : <Check size={16} />}</span>
          <div><b>{t.title}</b>{t.text && <p>{t.text}</p>}</div>
        </div>
      ))}
    </div>
  );
}

export function Empty({ title = 'Nada por aqui', text, icon: I = Inbox, action }) {
  return (
    <div className="empty">
      <span className="empty-i"><I size={22} /></span>
      <b>{title}</b>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="skel-wrap">
      <div className="bento">
        {[0, 1, 2, 3].map((i) => <div key={i} className="c span3 skel" style={{ height: 132 }} />)}
        <div className="c span8 skel" style={{ height: 300 }} />
        <div className="c span4 skel" style={{ height: 300 }} />
        {Array.from({ length: rows }).map((_, i) => <div key={'r' + i} className="c span12 skel" style={{ height: 56 }} />)}
      </div>
    </div>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <label className={`field ${error ? 'err' : ''}`}>
      <span className="field-l">{label}</span>
      {children}
      {error ? <span className="field-e">{error}</span> : hint ? <span className="field-h">{hint}</span> : null}
    </label>
  );
}

export function Seg({ value, onChange, options, size, label }) {
  return (
    <div className={`seg ${size || ''}`} role="tablist" aria-label={label}>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.v;
        const l = typeof o === 'string' ? o : o.l;
        return <button type="button" key={v} role="tab" aria-selected={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{o.icon && <o.icon size={15} />}{l}</button>;
      })}
    </div>
  );
}

export function Tabs({ value, onChange, tabs }) {
  return (
    <div className="tabs scroll" role="tablist">
      {tabs.map((t) => (
        <button type="button" key={t.v} role="tab" aria-selected={value === t.v} className={value === t.v ? 'on' : ''} onClick={() => onChange(t.v)}>
          {t.icon && <t.icon size={15} />}{t.l}{t.n != null && <em>{t.n}</em>}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name, size = 36, tone }) {
  const ini = name.split(' ').filter((w) => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  const hues = ['#BEFA0D', '#9AD7B4', '#E9D58C', '#B8C9F2', '#F2B8A8'];
  const bg = tone || hues[name.length % hues.length];
  return <span className="avatar" style={{ width: size, height: size, background: bg, fontSize: size * 0.36 }} aria-hidden="true">{ini}</span>;
}

export function useTick(ms = 1000) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return t;
}

export function DemoTag({ children = 'Dados demonstrativos' }) {
  return <span className="demotag">{children}</span>;
}

// PDF mínimo (texto) gerado no navegador — usado para download e visualização demonstrativos
const pdfEsc = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, ' ').replace(/([()\\])/g, '\\$1');
export function makePdf(title, lines = []) {
  const body = ['BT /F1 18 Tf 56 780 Td (' + pdfEsc(title) + ') Tj ET', 'BT /F1 9 Tf 56 760 Td (LARCERTO Digital - documento demonstrativo, dados ficticios) Tj ET']
    .concat(lines.slice(0, 40).map((l, i) => `BT /F1 11 Tf 56 ${728 - i * 18} Td (${pdfEsc(l)}) Tj ET`)).join('\n');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}
export function downloadBlob(blob, name) {
  try {
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); return true;
  } catch { return false; }
}
export const slug = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
export const toCsv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
