import React from 'react';
import { SYM, SYM_VB, LET, LET_VB } from './logo-paths.js';

// ---------- Marca oficial (vetores extraídos do arquivo de identidade) ----------
export function Symbol({ color = '#BEFA0D', size = 28, className }) {
  return (
    <svg viewBox={SYM_VB} height={size} className={className} aria-hidden="true" style={{ display: 'block' }}>
      {SYM.map((d, i) => <path key={i} d={d} fill={color} fillRule="evenodd" />)}
    </svg>
  );
}
export function Lettering({ lar = '#FCFCEF', certo = '#BEFA0D', size = 26 }) {
  return (
    <svg viewBox={LET_VB} height={size} aria-label="Larcerto" role="img" style={{ display: 'block' }}>
      {LET.map(([k, d], i) => <path key={i} d={d} fill={k === 'w' ? lar : certo} fillRule="evenodd" />)}
    </svg>
  );
}
export function Logo({ dark = true, size = 26, descritor = false, symbol = true }) {
  const lar = dark ? '#FCFCEF' : '#01282A';
  const sym = dark ? '#BEFA0D' : '#01282A';
  const certo = dark ? '#BEFA0D' : '#00522C';
  return (
    <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: size * 0.45 }}>
      {symbol && <Symbol color={sym} size={size * 1.02} />}
      <Lettering lar={lar} certo={certo} size={size} />
      {descritor && <span className="logo-desc" style={{ color: dark ? 'rgba(252,252,239,.7)' : 'rgba(1,40,42,.7)' }}>Construtora &amp;<br />Incorporadora</span>}
    </div>
  );
}

// ---------- Ilustração demonstrativa da mesma residência em fases ----------
// phase = índice da etapa atual (0..12), 13 = concluída; f = fração da etapa atual
const lv = (p, f, k) => (p > k ? 1 : p === k ? f : 0);

function House({ p, f }) {
  const L = (k) => lv(p, f, k);
  const terreno = L(1), fund = L(2), estr = L(3), alv = L(4), cob = L(5), rev = L(8), pint = L(9), acab = L(10), fim = p >= 11 ? 1 : 0;
  const wallTop = 120, base = 200, wallH = 80;
  const brick = 'url(#brick)';
  const wallFill = pint > 0.5 ? '#F2F0E4' : rev > 0.5 ? '#D8D4C8' : brick;
  const sideFill = pint > 0.5 ? '#0E4A3A' : rev > 0.5 ? '#CFCABD' : brick;
  const hA = wallH * alv;
  return (
    <g>
      {/* lote / terreno */}
      {terreno > 0 && <rect x="70" y="196" width="300" height="22" fill={fim ? '#9DB57A' : '#B89C74'} opacity={fim ? 1 : 0.85} />}
      {terreno > 0 && !fund && (
        <g stroke="#01282A" strokeWidth="1.2" strokeDasharray="4 3" fill="none" opacity=".7">
          <rect x="104" y="192" width="242" height="10" />
          {[104, 170, 230, 290, 346].map((x) => <line key={x} x1={x} y1="186" x2={x} y2="204" strokeDasharray="0" strokeWidth="2.4" stroke="#7A5A34" />)}
        </g>
      )}
      {/* fundação */}
      {fund > 0 && <rect x="104" y="198" width={242 * Math.min(1, fund)} height="9" fill="#9A9A96" />}
      {fund > 0 && fund < 1 && [120, 150, 180, 210, 240].map((x) => <line key={x} x1={x} y1="190" x2={x} y2="198" stroke="#6B4A2E" strokeWidth="1.5" />)}
      {/* paredes */}
      {alv > 0 && (
        <g>
          <rect x="110" y={base - hA} width="180" height={hA} fill={wallFill} />
          <rect x="290" y={base - Math.min(hA, 60)} width="50" height={Math.min(hA, 60)} fill={sideFill} />
          {/* vãos */}
          {hA > 22 && <rect x="226" y={Math.max(base - hA, 150)} width="26" height={base - Math.max(base - hA, 150)} fill={acab > 0.4 ? '#7B5434' : '#2A2622'} opacity={acab > 0.4 ? 1 : 0.55} />}
          {hA > 30 && <rect x="132" y={Math.max(base - hA, 140)} width="46" height={Math.min(30, base - 30 - Math.max(base - hA, 140))} fill={acab > 0.4 ? '#1E4B4C' : '#2A2622'} opacity={acab > 0.4 ? 0.9 : 0.55} />}
          {hA > 25 && <rect x="302" y={Math.max(base - hA, 162)} width="24" height={Math.min(16, base - 22 - Math.max(base - hA, 162))} fill={acab > 0.4 ? '#1E4B4C' : '#2A2622'} opacity={acab > 0.4 ? 0.9 : 0.55} />}
          {acab > 0.4 && (
            <g stroke="#F2F0E4" strokeWidth="1.6" fill="none">
              <line x1="155" y1="140" x2="155" y2="170" /><rect x="132" y="140" width="46" height="30" stroke="#E6E2D3" />
              <rect x="302" y="162" width="24" height="16" stroke="#E6E2D3" />
              <circle cx="246" cy="176" r="1.6" fill="#E6C77A" stroke="none" />
            </g>
          )}
        </g>
      )}
      {/* estrutura */}
      {estr > 0 && alv < 1 && (
        <g fill="#A3A39F">
          {[108, 168, 228, 284, 336].map((x, i) => <rect key={x} x={x} y={base - (i === 4 ? 60 : wallH) * Math.min(1, estr * 1.2)} width="6" height={(i === 4 ? 60 : wallH) * Math.min(1, estr * 1.2)} />)}
          {estr > 0.8 && <rect x="108" y={wallTop - 4} width="182" height="6" />}
          {estr > 0.8 && <rect x="284" y="138" width="58" height="5" />}
        </g>
      )}
      {/* cobertura */}
      {cob > 0 && (
        <g>
          {cob < 0.6 ? (
            <g stroke="#8A5A2B" strokeWidth="2.2" fill="none">
              <polyline points="100,122 200,78 300,122" />
              {[130, 160, 200, 240, 270].map((x) => <line key={x} x1={x} y1={122} x2={x} y2={122 - (44 * (1 - Math.abs(x - 200) / 100))} />)}
            </g>
          ) : (
            <g>
              <polygon points="96,124 200,76 304,124" fill="#B45A3C" />
              <polygon points="96,124 200,76 304,124" fill="url(#tiles)" opacity=".5" />
              <rect x="94" y="121" width="212" height="5" fill="#8E4430" />
            </g>
          )}
          <rect x="288" y="136" width="58" height="6" fill={pint > 0.5 ? '#01282A' : '#9A9A96'} />
        </g>
      )}
      {/* andaime */}
      {p >= 3 && p <= 9 && p < 13 && (
        <g stroke="#3F6B5A" strokeWidth="1.6" opacity=".9">
          <line x1="86" y1="200" x2="86" y2="110" /><line x1="104" y1="200" x2="104" y2="110" />
          {[180, 155, 130].map((y) => <line key={y} x1="82" y1={y} x2="108" y2={y} />)}
          <line x1="86" y1="180" x2="104" y2="155" /><line x1="86" y1="155" x2="104" y2="130" />
        </g>
      )}
      {/* acabamento externo e paisagismo */}
      {fim > 0 && (
        <g>
          <rect x="226" y="200" width="26" height="18" fill="#D7D2C2" />
          <circle cx="92" cy="192" r="12" fill="#2F6B3F" /><circle cx="104" cy="196" r="8" fill="#3E7F4B" />
          <circle cx="356" cy="190" r="14" fill="#2F6B3F" /><circle cx="342" cy="196" r="7" fill="#3E7F4B" />
          <rect x="60" y="214" width="320" height="4" fill="#C9C3AF" />
          <rect x="290" y="128" width="4" height="10" fill="#BEFA0D" />
        </g>
      )}
      {/* materiais no canteiro */}
      {p >= 2 && p < 11 && (
        <g>
          <rect x="356" y="186" width="22" height="14" fill="#C77A50" /><rect x="358" y="178" width="18" height="8" fill="#C77A50" />
          <polygon points="40,200 52,184 66,200" fill="#C9B48A" />
        </g>
      )}
    </g>
  );
}

export function HouseArt({ phase = 13, f = 1, variant = 'frente', tone = 'dia', cam = false, className, label = true, style }) {
  const id = React.useId().replace(/:/g, '');
  const sky = tone === 'tarde' ? ['#F4D9B0', '#F8EEDB'] : tone === 'noite' ? ['#0F2A3A', '#2A4752'] : ['#CFE3DE', '#EEF3E9'];
  const tf = variant === 'lateral' ? 'translate(400,0) scale(-1,1) translate(10,6)' : variant === 'geral' ? 'translate(80,58) scale(.62)' : '';
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={className} style={{ display: 'block', width: '100%', height: '100%', ...style }} role="img" aria-label="Imagem ilustrativa demonstrativa da residência">
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
        <pattern id="brick" width="14" height="8" patternUnits="userSpaceOnUse"><rect width="14" height="8" fill="#C4703F" /><path d="M0 0H14M0 4H14M7 0V4M0 4V8M14 4V8" stroke="#A85A30" strokeWidth=".8" /></pattern>
        <pattern id="tiles" width="10" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 Q5 0 10 6" stroke="#7E3A26" fill="none" strokeWidth=".8" /></pattern>
      </defs>
      <rect width="400" height="250" fill={`url(#s${id})`} />
      <circle cx={variant === 'lateral' ? 70 : 330} cy="48" r="16" fill={tone === 'noite' ? '#E8E4C8' : '#FFF6D6'} opacity=".8" />
      <path d="M0 150 Q80 128 160 146 T400 140 V250 H0Z" fill="#B9CDBE" opacity=".55" />
      <rect y="210" width="400" height="40" fill="#A9B79A" />
      <rect y="226" width="400" height="24" fill="#6F7570" />
      <g stroke="#E9E4D0" strokeWidth="2" strokeDasharray="14 10"><line x1="0" y1="238" x2="400" y2="238" /></g>
      {variant === 'geral' && (
        <g>
          <g transform="translate(-118,78) scale(.55)"><House p={13} f={1} /></g>
          <g transform="translate(262,78) scale(.55)"><House p={Math.max(2, phase - 3)} f={0.6} /></g>
        </g>
      )}
      <g transform={tf}><House p={phase} f={f} /></g>
      {tone === 'noite' && <rect width="400" height="250" fill="#04121A" opacity=".35" />}
      {cam && <rect width="400" height="250" fill="url(#scan)" opacity=".0" />}
      {label && <g><rect x="144" y="228" width="112" height="15" rx="7.5" fill="rgba(1,40,42,.78)" /><text x="200" y="238.6" textAnchor="middle" fontSize="7.4" fill="#FCFCEF" fontFamily="DM Sans, sans-serif" letterSpacing=".3">Imagem demonstrativa</text></g>}
    </svg>
  );
}

// Planta baixa ilustrativa
export function FloorPlan({ quartos = 2 }) {
  const rooms = quartos >= 3
    ? [['Sala', 0, 0, 46, 44], ['Cozinha', 46, 0, 30, 30], ['Serviço', 76, 0, 24, 30], ['Banheiro', 46, 30, 22, 22], ['Quarto 1', 0, 44, 40, 36], ['Quarto 2', 40, 52, 30, 28], ['Quarto 3', 70, 30, 30, 50]]
    : [['Sala', 0, 0, 50, 44], ['Cozinha', 50, 0, 30, 34], ['Serviço', 80, 0, 20, 34], ['Banheiro', 50, 34, 22, 22], ['Quarto 1', 0, 44, 50, 36], ['Quarto 2', 72, 34, 28, 46], ['Circulação', 50, 56, 22, 24]];
  return (
    <svg viewBox="-4 -4 108 90" style={{ width: '100%', display: 'block' }} role="img" aria-label="Planta ilustrativa">
      {rooms.map(([n, x, y, w, h]) => (
        <g key={n}>
          <rect x={x} y={y} width={w} height={h} fill="var(--card2)" stroke="var(--ink)" strokeWidth="1.2" />
          <text x={x + w / 2} y={y + h / 2 + 1.5} textAnchor="middle" fontSize="4.2" fill="var(--muted)" fontFamily="DM Sans, sans-serif">{n}</text>
        </g>
      ))}
      <rect x="20" y="-1.2" width="12" height="2.4" fill="var(--lime)" />
    </svg>
  );
}

export function Diamonds({ color = 'rgba(190,250,13,.08)' }) {
  return (
    <svg className="diamonds" width="100%" height="100%" aria-hidden="true">
      <defs><pattern id="dpat" width="44" height="44" patternUnits="userSpaceOnUse"><rect x="16" y="16" width="12" height="12" transform="rotate(45 22 22)" fill={color} /></pattern></defs>
      <rect width="100%" height="100%" fill="url(#dpat)" />
    </svg>
  );
}
