import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { Eye, EyeOff, ArrowRight, Building2, Smartphone, BriefcaseBusiness, KeyRound, RotateCcw, ShieldCheck, Sun, Moon, Mail, CheckCircle2 } from 'lucide-react';
import { buildDB, migrate } from './biz.js';
import { Store, Toasts, Modal, Field, Seg } from './ui.jsx';
import { Logo, Diamonds, HouseArt } from './art.jsx';
import { AdminApp } from './admin.jsx';
import { ClientApp } from './client.jsx';
import { CorretorApp } from './corretor.jsx';
import './styles.css';

const KEY = 'larcerto-digital-demo-v1';
const load = () => { try { const s = localStorage.getItem(KEY); if (s) { const d = JSON.parse(s); if (d && (d.v === 1 || d.v === 2)) return migrate(d); } } catch { /* sem storage */ } return buildDB(); };

function Login({ onEnter, mode, setMode, reset }) {
  const [perfil, setPerfil] = useState('equipe');
  const [email, setEmail] = useState('helena@larcerto.demo');
  const [pw, setPw] = useState('demo1234');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState(false);
  const [recMail, setRecMail] = useState('');
  const [recSent, setRecSent] = useState(false);
  const [recErr, setRecErr] = useState('');
  const swap = (p) => { setPerfil(p); setEmail(p === 'equipe' ? 'helena@larcerto.demo' : p === 'corretor' ? 'andre@parceiro.demo' : 'mariana@cliente.demo'); setErr({}); };
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = 'Informe um e-mail válido.';
    if (pw.length < 4) er.pw = 'Informe sua senha.';
    setErr(er); if (Object.keys(er).length) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onEnter(perfil); }, 900);
  };
  return (
    <div className="login">
      <section className="login-art">
        <Diamonds color="rgba(190,250,13,.07)" />
        <Logo dark size={30} descritor />
        <div className="login-hero">
          <span className="eyebrow">LARCERTO Digital</span>
          <h1>Sua conquista,<br />acompanhada de perto.</h1>
          <p className="lora">Transparência em cada etapa da obra, do primeiro tijolo à entrega das chaves.</p>
        </div>
        <div className="login-house"><HouseArt phase={4} f={0.9} variant="frente" label={false} /><span>Imagem demonstrativa</span></div>
        <div className="login-foot"><span>Arapiraca · AL</span><span>Construtora &amp; Incorporadora</span></div>
      </section>
      <section className="login-form">
        <button className="ib login-theme" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')} aria-label="Alternar tema">{mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <form onSubmit={submit} className="lform" noValidate>
          <div className="only-m"><Logo dark={mode === 'dark'} size={24} /></div>
          <div>
            <span className={`envtag ${perfil}`}>{perfil === 'equipe' ? <><Building2 size={14} />Ambiente: Gestão LARCERTO</> : perfil === 'corretor' ? <><BriefcaseBusiness size={14} />Ambiente: LARCERTO Parceiros</> : <><Smartphone size={14} />Ambiente: Portal do cliente</>}</span>
            <h2>Entrar</h2>
            <p className="muted">Acesse a plataforma LARCERTO Digital.</p>
          </div>
          <div className="demo-sel">
            <span className="lbl">Seletor de demonstração</span>
            <Seg value={perfil} onChange={swap} options={[{ v: 'equipe', l: 'Equipe', icon: Building2 }, { v: 'corretor', l: 'Corretor', icon: BriefcaseBusiness }, { v: 'cliente', l: 'Cliente', icon: Smartphone }]} label="Perfil de demonstração" />
            <span className="xs muted">Três perfis demonstrativos para apresentar o produto. Não é autenticação real.</span>
          </div>
          <Field label="E-mail" error={err.email}><div className="inp-i"><Mail size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" id="lg-email" /></div></Field>
          <Field label="Senha" error={err.pw}>
            <div className="inp-i"><KeyRound size={17} /><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
          </Field>
          <div className="row between"><label className="checkrow sm"><input type="checkbox" defaultChecked /><span>Manter conectado</span></label><button type="button" className="link" onClick={() => { setRec(true); setRecSent(false); setRecMail(email); setRecErr(''); }}>Esqueci meu acesso</button></div>
          <button className="btn pri big full" disabled={loading}>{loading ? <span className="spin" /> : null}{loading ? 'Entrando…' : 'Entrar'}{!loading && <ArrowRight size={18} />}</button>
          <div className="lnote"><ShieldCheck size={15} /><span>Protótipo demonstrativo com dados fictícios. Em produção: autenticação segura, autorização validada no servidor e LGPD.</span></div>
          <button type="button" className="link sm" onClick={reset}><RotateCcw size={13} />Restaurar dados de demonstração</button>
        </form>
      </section>
      <Modal open={rec} onClose={() => setRec(false)} title="Recuperar acesso" footer={!recSent && <><button className="btn ghost" onClick={() => setRec(false)}>Cancelar</button><button className="btn pri" onClick={() => { if (!/^\S+@\S+\.\S+$/.test(recMail)) return setRecErr('E-mail inválido.'); setRecSent(true); }}>Enviar instruções</button></>}>
        {recSent ? <div className="center stack-s"><CheckCircle2 size={36} className="ok-t" /><b>Instruções enviadas</b><p className="sm muted">Se {recMail} estiver cadastrado, você receberá um link temporário. (Simulação: nenhum e-mail foi enviado.)</p></div> : (
          <Field label="E-mail cadastrado" error={recErr}><input type="email" value={recMail} onChange={(e) => setRecMail(e.target.value)} /></Field>
        )}
      </Modal>
    </div>
  );
}

function App({ boot }) {
  const [db, setDb] = useState(load);
  const ref = useRef(db);
  const [screen, setScreen] = useState(boot.screen || 'login');
  const [mode, setModeS] = useState(boot.mode || (document.documentElement.dataset.theme === 'dark' ? 'dark' : document.documentElement.dataset.theme === 'light' ? 'light' : window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [role, setRole] = useState(boot.role || 'Administrador');
  const [clientCtx, setClientCtx] = useState(boot.clientCtx || { clienteId: 'CL-01', obraId: null });
  const [corretorId, setCorretorId] = useState(boot.corretorId || 'CR-01');
  const [toasts, setToasts] = useState([]);
  const setMode = (m) => setModeS(m);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* */ } }, [db]);
  useEffect(() => { document.body.dataset.mode = mode; }, [mode]);
  const snap = useRef({});
  snap.current = { screen, mode, role, clientCtx, corretorId };
  useEffect(() => { try { window.claude?.hot?.snapshot?.(() => snap.current); } catch { /* */ } }, []);

  const update = useCallback((fn) => { const d = structuredClone(ref.current); fn(d); ref.current = d; setDb(d); }, []);
  const toast = useCallback((title, text, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-2), { id, title, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);
  const reset = () => { const d = buildDB(); ref.current = d; setDb(d); toast('Dados restaurados', 'Base demonstrativa original carregada.'); };

  const store = {
    db, update, toast, mode, setMode, role, setRole, clientCtx, setClientCtx, corretorId, setCorretorId,
    logout: () => setScreen('login'),
    goClient: (clienteId, obraId) => { setClientCtx({ clienteId: typeof clienteId === 'string' ? clienteId : 'CL-01', obraId: obraId || null }); setScreen('client'); },
    backToAdmin: () => setScreen('admin'),
  };
  return (
    <Store.Provider value={store}>
      <div className="app" data-mode={mode}>
        {screen === 'login' && <Login mode={mode} setMode={setMode} reset={reset} onEnter={(p) => { if (p === 'cliente') { setClientCtx({ clienteId: 'CL-01', obraId: null }); setScreen('client'); } else if (p === 'corretor') { setCorretorId('CR-01'); setScreen('corretor'); } else setScreen('admin'); toast(p === 'cliente' ? 'Bem-vinda, Mariana' : p === 'corretor' ? 'Bem-vindo, André' : 'Bem-vinda, Helena', 'Sessão de demonstração iniciada.'); }} />}
        {screen === 'admin' && <AdminApp />}
        {screen === 'client' && <ClientApp />}
        {screen === 'corretor' && <CorretorApp />}
        <Toasts list={toasts} />
      </div>
    </Store.Provider>
  );
}

const start = (data) => createRoot(document.getElementById('root')).render(<App boot={data || {}} />);
const h = window.claude?.hot;
if (h?.ready) h.ready(start); else start(h?.data ?? {});
