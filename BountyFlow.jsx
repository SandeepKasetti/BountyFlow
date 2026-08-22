import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Wallet, ChevronDown, ChevronRight, ArrowRight, Check, CheckCircle2,
  Clock, X, ExternalLink, Copy, Zap, Shield, FileCheck, TrendingUp,
  Plus, Search, Sparkles, AlertCircle, Loader2, LogOut, RefreshCw,
  Link2, Ban, ArrowUpRight, Menu, ArrowLeft, Users
} from 'lucide-react';

/* =========================================================================
   BountyFlow — proof-first micro-work bounty platform on Monad
   Single-file React prototype. Mock wallet + mock chain state only.
   ========================================================================= */

/* ---------------------------- design tokens ---------------------------- */
const T = {
  bg: '#07101A',
  bgElevated: '#0B1622',
  panel: 'rgba(255,255,255,0.035)',
  panelBorder: 'rgba(255,255,255,0.08)',
  panelBorderHover: 'rgba(255,255,255,0.16)',
  violet: '#4DA3FF',
  violetSoft: 'rgba(77,163,255,0.14)',
  violetLine: 'rgba(77,163,255,0.35)',
  cyan: '#5FE3D0',
  cyanSoft: 'rgba(95,227,208,0.13)',
  warm: '#F2F7FC',
  muted: '#8FA6BF',
  mutedDim: '#5E748B',
  green: '#3FDD8B',
  greenSoft: 'rgba(63,221,139,0.13)',
  amber: '#F0B65C',
  amberSoft: 'rgba(240,182,92,0.13)',
  red: '#F17272',
  redSoft: 'rgba(241,114,114,0.13)',
};

const FONT = (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
    .bf-root { font-family: 'Inter', -apple-system, sans-serif; color-scheme: dark; }
    .bf-display { font-family: 'Space Grotesk', 'Inter', sans-serif; letter-spacing: -0.025em; }
    .bf-mono { font-family: 'IBM Plex Mono', ui-monospace, monospace; }
    .bf-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
    .bf-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.14); border-radius: 999px; }
    .bf-root input::placeholder, .bf-root textarea::placeholder { color: rgba(160,181,204,0.42); }
    .bf-root input:focus, .bf-root textarea:focus {
      border-color: rgba(77,163,255,0.58) !important;
      box-shadow: 0 0 0 4px rgba(77,163,255,0.09), 0 0 28px rgba(77,163,255,0.08);
    }
    @keyframes bf-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.38; } }
    @keyframes bf-spin { to { transform: rotate(360deg); } }
    @keyframes bf-fade-up { from { opacity: 0; transform: translateY(10px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @keyframes bf-glow { 0%,100% { box-shadow: 0 0 0 0 rgba(77,163,255,0), 0 14px 36px rgba(0,0,0,.18); } 50% { box-shadow: 0 0 30px 3px rgba(77,163,255,.22), 0 18px 46px rgba(0,0,0,.28); } }
    .bf-fade-up { animation: bf-fade-up 0.35s cubic-bezier(.2,.8,.2,1) both; }
    .bf-spin { animation: bf-spin 0.9s linear infinite; }
    .bf-pulse { animation: bf-pulse 1.6s ease-in-out infinite; }
    .bf-glow { animation: bf-glow 2.4s ease-in-out infinite; }
    .bf-tap:active { transform: scale(0.98); }
  `}</style>
);

/* ---------------------------- mock constants ---------------------------- */
const NETWORK = 'Monad Testnet';
const ESCROW_CONTRACT = '0x4F2A9C71B0E83D5F1A6C0294B7D3E8F19A0C55E';
const CREATOR_ADDR = '0x71C93a4F2B8D1e6C9A0F42A1';
const WORKER_ADDR = '0x93B8f1A62C7D4E9012348B21';

const STATUS_META = {
  open: { label: 'Open · Funded', short: 'OPEN', color: T.cyan, soft: T.cyanSoft },
  accepted: { label: 'Accepted', short: 'ACCEPTED', color: T.violet, soft: T.violetSoft },
  submitted: { label: 'Submitted', short: 'SUBMITTED', color: T.amber, soft: T.amberSoft },
  paid: { label: 'Paid', short: 'PAID', color: T.green, soft: T.greenSoft },
  cancelled: { label: 'Cancelled', short: 'CANCELLED', color: T.red, soft: T.redSoft },
};

function shorten(addr) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}
function randHash() {
  const chars = 'abcdef0123456789';
  let h = '0x';
  for (let i = 0; i < 64; i++) h += chars[Math.floor(Math.random() * chars.length)];
  return h;
}
function fmtTime(ts) {
  return new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const NOW = Date.now();
const DAY = 86400000;

const SEED_BOUNTIES = [
  {
    id: 'bf-1042',
    title: 'Build a responsive portfolio landing page',
    description: 'Design and build a single-page portfolio site with a hero section, project grid, and contact form. Must be fully responsive and load fast.',
    skills: ['React', 'Tailwind CSS', 'Responsive Design'],
    reward: 12,
    deadline: NOW + 5 * DAY,
    proofRequirement: 'Public link to the deployed page',
    status: 'open',
    creator: CREATOR_ADDR,
    worker: null,
    proofLink: null,
    timeline: [
      { event: 'Bounty created', ts: NOW - 2 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'MON funded', ts: NOW - 2 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
    ],
  },
  {
    id: 'bf-1043',
    title: 'Audit a small Python authentication module',
    description: 'Review ~300 lines of Python handling password hashing and session tokens. Flag vulnerabilities and suggest concrete fixes.',
    skills: ['Python', 'Security', 'Code Review'],
    reward: 8,
    deadline: NOW + 3 * DAY,
    proofRequirement: 'Public link to the written audit report',
    status: 'open',
    creator: CREATOR_ADDR,
    worker: null,
    proofLink: null,
    timeline: [
      { event: 'Bounty created', ts: NOW - 1 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'MON funded', ts: NOW - 1 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
    ],
  },
  {
    id: 'bf-1044',
    title: 'Create a cybersecurity awareness infographic',
    description: 'One-page infographic covering phishing, password hygiene, and 2FA for a general office audience. Print and web friendly.',
    skills: ['Graphic Design', 'Illustration'],
    reward: 5,
    deadline: NOW + 4 * DAY,
    proofRequirement: 'Public link to the final image file',
    status: 'accepted',
    creator: CREATOR_ADDR,
    worker: WORKER_ADDR,
    proofLink: null,
    timeline: [
      { event: 'Bounty created', ts: NOW - 3 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'MON funded', ts: NOW - 3 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'Worker accepted', ts: NOW - 1 * DAY, addr: WORKER_ADDR, hash: randHash() },
    ],
  },
  {
    id: 'bf-1045',
    title: 'Write API docs for a small REST service',
    description: 'Document 9 endpoints (auth, users, orders) in a clear reference format with example requests and responses.',
    skills: ['Technical Writing', 'REST APIs'],
    reward: 10,
    deadline: NOW + 1 * DAY,
    proofRequirement: 'Public link to the hosted documentation',
    status: 'submitted',
    creator: CREATOR_ADDR,
    worker: WORKER_ADDR,
    proofLink: 'https://docs-preview.example.dev/api-ref-v1',
    timeline: [
      { event: 'Bounty created', ts: NOW - 4 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'MON funded', ts: NOW - 4 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'Worker accepted', ts: NOW - 3 * DAY, addr: WORKER_ADDR, hash: randHash() },
      { event: 'Proof submitted', ts: NOW - 5 * 3600000, addr: WORKER_ADDR, hash: randHash() },
    ],
  },
  {
    id: 'bf-1046',
    title: 'Set up CI pipeline for a Node monorepo',
    description: 'Configure lint, test, and build steps to run on every pull request across three packages in a Node/TypeScript monorepo.',
    skills: ['DevOps', 'Node.js', 'CI/CD'],
    reward: 15,
    deadline: NOW - 1 * DAY,
    proofRequirement: 'Public link to the passing pipeline run',
    status: 'paid',
    creator: CREATOR_ADDR,
    worker: WORKER_ADDR,
    proofLink: 'https://ci.example.dev/runs/8841',
    timeline: [
      { event: 'Bounty created', ts: NOW - 8 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'MON funded', ts: NOW - 8 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'Worker accepted', ts: NOW - 7 * DAY, addr: WORKER_ADDR, hash: randHash() },
      { event: 'Proof submitted', ts: NOW - 6 * DAY, addr: WORKER_ADDR, hash: randHash() },
      { event: 'Payment released', ts: NOW - 5 * DAY, addr: CREATOR_ADDR, hash: randHash() },
    ],
  },
  {
    id: 'bf-1047',
    title: 'Record a 60-second product demo voiceover',
    description: 'Professional voiceover for a product walkthrough video, script provided. Deliver as a clean WAV file.',
    skills: ['Voiceover', 'Audio Editing'],
    reward: 6,
    deadline: NOW - 2 * DAY,
    proofRequirement: 'Public link to the audio file',
    status: 'cancelled',
    creator: CREATOR_ADDR,
    worker: null,
    proofLink: null,
    timeline: [
      { event: 'Bounty created', ts: NOW - 6 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'MON funded', ts: NOW - 6 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'Cancelled', ts: NOW - 4 * DAY, addr: CREATOR_ADDR, hash: randHash() },
      { event: 'Escrow refunded', ts: NOW - 4 * DAY + 60000, addr: CREATOR_ADDR, hash: randHash() },
    ],
  },
];

/* ------------------------------ primitives ------------------------------ */

function GlassPanel({ children, className = '', hover = false, style = {} }) {
  return (
    <div
      className={`rounded-[22px] ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(145deg, rgba(255,255,255,0.085), rgba(255,255,255,0.035) 45%, rgba(255,255,255,0.022))',
        border: `1px solid ${T.panelBorder}`,
        backdropFilter: 'blur(24px) saturate(145%)',
        WebkitBackdropFilter: 'blur(24px) saturate(145%)',
        boxShadow: '0 18px 55px rgba(0,0,0,0.20), inset 0 1px 0 rgba(255,255,255,0.09)',
        transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
        ...style,
      }}
      onMouseEnter={hover ? (e) => {
        e.currentTarget.style.borderColor = T.panelBorderHover;
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 24px 70px rgba(0,0,0,0.28), 0 0 35px rgba(77,163,255,0.07), inset 0 1px 0 rgba(255,255,255,0.12)';
      } : undefined}
      onMouseLeave={hover ? (e) => {
        e.currentTarget.style.borderColor = T.panelBorder;
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 18px 55px rgba(0,0,0,0.20), inset 0 1px 0 rgba(255,255,255,0.09)';
      } : undefined}
    >
      {children}
    </div>
  );
}

function StatusBadge({ status, size = 'md' }) {
  const m = STATUS_META[status];
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium tracking-wide uppercase ${pad}`}
      style={{ background: m.soft, color: m.color, border: `1px solid ${m.color}33` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} />
      {m.label}
    </span>
  );
}

function NetworkBadge({ compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${compact ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-xs'}`}
      style={{ background: T.cyanSoft, color: T.cyan, border: `1px solid ${T.cyan}2E` }}
    >
      <span className="w-1.5 h-1.5 rounded-full bf-pulse" style={{ background: T.cyan }} />
      {NETWORK}
    </span>
  );
}

function PrimaryButton({ children, onClick, disabled, className = '', icon: Icon, full = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`bf-tap inline-flex items-center justify-center gap-2 rounded-xl font-medium text-sm px-5 py-3 transition-all ${full ? 'w-full' : ''} ${className}`}
      style={{
        background: disabled ? 'rgba(77,163,255,0.25)' : `linear-gradient(180deg, ${T.violet}, #287FE0)`,
        color: disabled ? '#6E86A5' : '#0A0912',
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 1px 0 rgba(255,255,255,0.25) inset, 0 8px 20px -8px rgba(77,163,255,0.55)',
      }}
    >
      {Icon && <Icon size={16} strokeWidth={2.25} />}
      {children}
    </button>
  );
}

function SecondaryButton({ children, onClick, className = '', icon: Icon, full = false }) {
  return (
    <button
      onClick={onClick}
      className={`bf-tap inline-flex items-center justify-center gap-2 rounded-xl font-medium text-sm px-5 py-3 transition-colors ${full ? 'w-full' : ''} ${className}`}
      style={{ background: 'transparent', color: T.warm, border: `1px solid ${T.panelBorder}` }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = T.panelBorderHover)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = T.panelBorder)}
    >
      {Icon && <Icon size={16} strokeWidth={2.25} />}
      {children}
    </button>
  );
}

function DangerGhostButton({ children, onClick, full = false }) {
  return (
    <button
      onClick={onClick}
      className={`bf-tap inline-flex items-center justify-center gap-2 rounded-xl font-medium text-sm px-5 py-3 transition-colors ${full ? 'w-full' : ''}`}
      style={{ background: T.redSoft, color: T.red, border: `1px solid ${T.red}33` }}
    >
      {children}
    </button>
  );
}

/* --------------------------- lifecycle stepper --------------------------- */
/* Signature element: a glowing "escrow rail" — the chain motif made literal. */

function LifecycleStepper({ status, compact = false }) {
  const cancelled = status === 'cancelled';
  const steps = cancelled
    ? [{ key: 'open', label: 'Open' }, { key: 'cancelled', label: 'Cancelled' }]
    : [
        { key: 'open', label: 'Open' },
        { key: 'accepted', label: 'Accepted' },
        { key: 'submitted', label: 'Submitted' },
        { key: 'paid', label: 'Paid' },
      ];
  const order = cancelled ? ['open', 'cancelled'] : ['open', 'accepted', 'submitted', 'paid'];
  const activeIdx = order.indexOf(status);
  const activeColor = cancelled ? T.red : status === 'paid' ? T.green : T.violet;

  return (
    <div className={`w-full ${compact ? '' : 'py-1'}`}>
      <div className="flex items-center">
        {steps.map((s, i) => {
          const done = i < activeIdx;
          const current = i === activeIdx;
          const reached = i <= activeIdx;
          return (
            <React.Fragment key={s.key}>
              <div className="flex flex-col items-center" style={{ minWidth: compact ? 0 : 56 }}>
                <div
                  className={`rounded-full flex items-center justify-center ${compact ? 'w-5 h-5' : 'w-8 h-8'} ${current ? 'bf-glow' : ''}`}
                  style={{
                    background: reached ? (current ? activeColor : `${activeColor}CC`) : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${reached ? activeColor : T.panelBorder}`,
                  }}
                >
                  {done ? (
                    <Check size={compact ? 11 : 14} color="#0A0912" strokeWidth={3} />
                  ) : (
                    <span
                      className={compact ? 'text-[9px]' : 'text-[11px]'}
                      style={{ color: current ? '#0A0912' : T.mutedDim, fontWeight: 600 }}
                    >
                      {i + 1}
                    </span>
                  )}
                </div>
                {!compact && (
                  <span
                    className="mt-2 text-[11px] font-medium text-center"
                    style={{ color: current ? T.warm : reached ? T.muted : T.mutedDim }}
                  >
                    {s.label}
                  </span>
                )}
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-[2px] mx-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: i < activeIdx ? '100%' : '0%', background: activeColor }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------- toast -------------------------------- */

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [toast]);
  if (!toast) return null;
  const tone = toast.type === 'error' ? { c: T.red, bg: T.redSoft, Icon: AlertCircle } : toast.type === 'success' ? { c: T.green, bg: T.greenSoft, Icon: CheckCircle2 } : { c: T.cyan, bg: T.cyanSoft, Icon: Zap };
  const IconC = tone.Icon;
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] bf-fade-up px-4 w-full max-w-md">
      <div
        className="flex items-start gap-3 rounded-xl px-4 py-3 shadow-2xl"
        style={{ background: '#0B1622', border: `1px solid ${tone.c}40` }}
      >
        <div className="mt-0.5" style={{ color: tone.c }}><IconC size={16} /></div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium" style={{ color: T.warm }}>{toast.title}</p>
          {toast.detail && <p className="text-xs mt-0.5" style={{ color: T.muted }}>{toast.detail}</p>}
        </div>
        <button onClick={onClose} style={{ color: T.mutedDim }}><X size={15} /></button>
      </div>
    </div>
  );
}

/* --------------------------- transaction modal --------------------------- */
/* Every write action funnels through this: confirm -> pending -> confirmed|failed */

function TransactionModal({ tx, onClose, onConfirmed }) {
  const [step, setStep] = useState('confirm'); // confirm | pending | confirmed | failed
  const [hash, setHash] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setStep('confirm');
    setHash(null);
  }, [tx?.key]);

  if (!tx) return null;

  function handleConfirm() {
    setStep('pending');
    const willFail = attempt === 0 && tx.simulateFailureChance && Math.random() < tx.simulateFailureChance;
    setTimeout(() => {
      if (willFail) {
        setStep('failed');
      } else {
        const h = randHash();
        setHash(h);
        setStep('confirmed');
      }
    }, 1400);
  }

  function handleRetry() {
    setAttempt((a) => a + 1);
    setStep('confirm');
  }

  function handleDone() {
    onConfirmed({ hash });
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0" style={{ background: 'rgba(3,10,17,0.76)', backdropFilter: 'blur(3px)' }} onClick={step === 'pending' ? undefined : onClose} />
      <div
        className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-6 bf-fade-up bf-scroll"
        style={{
          background: 'rgba(11,22,34,0.88)',
          border: `1px solid ${T.panelBorder}`,
          backdropFilter: 'blur(28px) saturate(150%)',
          WebkitBackdropFilter: 'blur(28px) saturate(150%)',
          boxShadow: '0 28px 90px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.08)'
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="bf-display text-base font-semibold" style={{ color: T.warm }}>{tx.title}</h3>
          {step !== 'pending' && (
            <button onClick={onClose} style={{ color: T.mutedDim }}><X size={18} /></button>
          )}
        </div>

        {step === 'confirm' && (
          <>
            <div className="rounded-xl p-4 mb-5 space-y-2.5" style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.panelBorder}` }}>
              {tx.rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between text-sm">
                  <span style={{ color: T.muted }}>{r.label}</span>
                  <span className="bf-mono" style={{ color: T.warm }}>{r.value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs mb-5" style={{ color: T.mutedDim }}>Confirm this action in your wallet to broadcast it to {NETWORK}.</p>
            <PrimaryButton onClick={handleConfirm} icon={Shield} full>Confirm in Wallet</PrimaryButton>
          </>
        )}

        {step === 'pending' && (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: T.violetSoft, border: `1px solid ${T.violet}44` }}>
              <Loader2 size={22} className="bf-spin" style={{ color: T.violet }} />
            </div>
            <p className="text-sm font-medium" style={{ color: T.warm }}>Transaction pending</p>
            <p className="text-xs mt-1" style={{ color: T.mutedDim }}>Waiting for confirmation on {NETWORK}…</p>
          </div>
        )}

        {step === 'confirmed' && (
          <div className="bf-fade-up">
            <div className="flex flex-col items-center py-4 text-center mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" style={{ background: T.greenSoft, border: `1px solid ${T.green}44` }}>
                <Check size={22} strokeWidth={3} style={{ color: T.green }} />
              </div>
              <p className="text-sm font-semibold" style={{ color: T.warm }}>Transaction confirmed</p>
            </div>
            <div className="rounded-xl p-4 mb-5 space-y-2.5" style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.panelBorder}` }}>
              {tx.rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between text-sm">
                  <span style={{ color: T.muted }}>{r.label}</span>
                  <span className="bf-mono" style={{ color: T.warm }}>{r.value}</span>
                </div>
              ))}
              <div className="pt-2.5" style={{ borderTop: `1px solid ${T.panelBorder}` }}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span style={{ color: T.muted }}>Tx hash</span>
                  <button className="flex items-center gap-1 bf-mono text-xs" style={{ color: T.cyan }} onClick={() => navigator.clipboard?.writeText(hash)}>
                    {shorten(hash)} <Copy size={11} />
                  </button>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: T.muted }}>Timestamp</span>
                  <span className="text-xs" style={{ color: T.warm }}>{fmtTime(Date.now())}</span>
                </div>
              </div>
            </div>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="flex items-center justify-center gap-1.5 text-xs font-medium mb-4"
              style={{ color: T.cyan }}
            >
              View on Explorer <ExternalLink size={12} />
            </a>
            <PrimaryButton onClick={handleDone} full>Done</PrimaryButton>
          </div>
        )}

        {step === 'failed' && (
          <div className="bf-fade-up">
            <div className="flex flex-col items-center py-4 text-center mb-5">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" style={{ background: T.redSoft, border: `1px solid ${T.red}44` }}>
                <X size={22} strokeWidth={3} style={{ color: T.red }} />
              </div>
              <p className="text-sm font-semibold" style={{ color: T.warm }}>Transaction failed</p>
              <p className="text-xs mt-1 max-w-xs" style={{ color: T.mutedDim }}>
                The network rejected this transaction due to congestion on {NETWORK}. No funds were moved. You can retry now.
              </p>
            </div>
            <div className="flex gap-3">
              <SecondaryButton onClick={onClose} full>Cancel</SecondaryButton>
              <PrimaryButton onClick={handleRetry} icon={RefreshCw} full>Retry</PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------- navbar -------------------------------- */

function WalletMenu({ wallet, onConnect, onDisconnect, onSwitchRole }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!wallet.connected) {
    return (
      <button
        onClick={onConnect}
        className="bf-tap inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
        style={{ background: `linear-gradient(180deg, ${T.violet}, #287FE0)`, color: '#0A0912' }}
      >
        <Wallet size={15} strokeWidth={2.25} />
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="bf-tap inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium"
        style={{ background: T.panel, border: `1px solid ${T.panelBorder}`, color: T.warm }}
      >
        <span className="w-2 h-2 rounded-full" style={{ background: T.green }} />
        <span className="bf-mono text-xs">{shorten(wallet.address)}</span>
        <ChevronDown size={14} style={{ color: T.mutedDim }} />
      </button>
      {open && (
        <div
          className="absolute right-0 mt-2 w-64 rounded-xl p-2 z-50 bf-fade-up"
          style={{ background: '#0D1A28', border: `1px solid ${T.panelBorder}`, boxShadow: '0 12px 32px rgba(0,0,0,0.5)' }}
        >
          <div className="px-3 py-2.5 mb-1">
            <p className="text-[10px] uppercase tracking-wide" style={{ color: T.mutedDim }}>Connected as</p>
            <p className="text-sm font-medium mt-0.5" style={{ color: T.warm }}>{wallet.role === 'creator' ? 'Creator Wallet' : 'Worker Wallet'}</p>
            <p className="bf-mono text-xs mt-0.5" style={{ color: T.muted }}>{shorten(wallet.address)}</p>
          </div>
          <div className="h-px my-1" style={{ background: T.panelBorder }} />
          <button
            onClick={() => { onSwitchRole('creator'); setOpen(false); }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm"
            style={{ color: wallet.role === 'creator' ? T.violet : T.muted, background: wallet.role === 'creator' ? T.violetSoft : 'transparent' }}
          >
            Creator Wallet {wallet.role === 'creator' && <Check size={14} />}
          </button>
          <button
            onClick={() => { onSwitchRole('worker'); setOpen(false); }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm"
            style={{ color: wallet.role === 'worker' ? T.violet : T.muted, background: wallet.role === 'worker' ? T.violetSoft : 'transparent' }}
          >
            Worker Wallet {wallet.role === 'worker' && <Check size={14} />}
          </button>
          <div className="h-px my-1" style={{ background: T.panelBorder }} />
          <button
            onClick={() => { onDisconnect(); setOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
            style={{ color: T.red }}
          >
            <LogOut size={14} /> Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

function Navbar({ view, setView, wallet, onConnect, onDisconnect, onSwitchRole }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = [
    { key: 'list', label: 'Explore Bounties' },
    { key: 'create', label: 'Create Bounty' },
    { key: 'my', label: 'My Bounties' },
  ];
  return (
    <div className="sticky top-0 z-40 px-3 sm:px-5 pt-3" style={{ background: 'transparent' }}>
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between rounded-[20px]"
        style={{
          background: 'rgba(9,20,31,0.72)',
          backdropFilter: 'blur(24px) saturate(150%)',
          WebkitBackdropFilter: 'blur(24px) saturate(150%)',
          border: `1px solid ${T.panelBorder}`,
          boxShadow: '0 18px 45px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.08)'
        }}>
        <div className="flex items-center gap-8">
          <button onClick={() => setView('home')} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.cyan})` }}>
              <Zap size={14} strokeWidth={2.5} color="#0A0912" />
            </div>
            <span className="bf-display font-semibold text-[15px]" style={{ color: T.warm }}>BountyFlow</span>
          </button>
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <button
                key={l.key}
                onClick={() => setView(l.key)}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ color: view === l.key ? T.warm : T.muted, background: view === l.key ? 'rgba(255,255,255,0.05)' : 'transparent' }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <NetworkBadge compact />
          <WalletMenu wallet={wallet} onConnect={onConnect} onDisconnect={onDisconnect} onSwitchRole={onSwitchRole} />
        </div>
        <button className="sm:hidden" onClick={() => setMobileOpen((o) => !o)} style={{ color: T.warm }}>
          <Menu size={22} />
        </button>
      </div>
      {mobileOpen && (
        <div className="sm:hidden px-4 pb-4 flex flex-col gap-2 bf-fade-up">
          {links.map((l) => (
            <button
              key={l.key}
              onClick={() => { setView(l.key); setMobileOpen(false); }}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium"
              style={{ color: view === l.key ? T.warm : T.muted, background: view === l.key ? 'rgba(255,255,255,0.05)' : 'transparent' }}
            >
              {l.label}
            </button>
          ))}
          <div className="flex items-center justify-between mt-2 pt-3" style={{ borderTop: `1px solid ${T.panelBorder}` }}>
            <NetworkBadge compact />
            <WalletMenu wallet={wallet} onConnect={onConnect} onDisconnect={onDisconnect} onSwitchRole={onSwitchRole} />
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------- home --------------------------------- */

function HomeView({ setView }) {
  const steps = [
    { label: 'Describe', icon: Sparkles },
    { label: 'Fund', icon: Wallet },
    { label: 'Accept', icon: Users },
    { label: 'Prove', icon: Link2 },
    { label: 'Release', icon: CheckCircle2 },
  ];
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 relative">
      <div className="absolute -top-8 right-4 sm:right-16 w-64 h-64 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(77,163,255,0.55), rgba(95,227,208,0.16) 45%, transparent 70%)' }} />
      <div className="max-w-2xl bf-fade-up relative">
        <div
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium mb-6"
          style={{ background: T.violetSoft, color: T.violet, border: `1px solid ${T.violet}33` }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: T.violet }} /> Live on Monad Testnet
        </div>
        <h1 className="bf-display font-semibold leading-[1.05] text-[42px] sm:text-[56px]" style={{ color: T.warm }}>
          BountyFlow
        </h1>
        <p className="bf-display text-lg sm:text-xl mt-3" style={{ color: T.warm, opacity: 0.9 }}>
          Fund small tasks. Prove the work. Release payment on-chain.
        </p>
        <p className="text-sm sm:text-base mt-4 max-w-lg" style={{ color: T.muted }}>
          Turn a plain-English work request into a transparent Monad bounty — escrowed the moment it's funded, released the moment the proof checks out.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <PrimaryButton onClick={() => setView('create')} icon={Plus}>Create a Bounty</PrimaryButton>
          <SecondaryButton onClick={() => setView('list')} icon={Search}>Explore Bounties</SecondaryButton>
        </div>
      </div>

      {/* lifecycle visualization — signature rail */}
      <GlassPanel className="mt-14 p-5 sm:p-7 bf-fade-up">
        <p className="text-[11px] uppercase tracking-wider font-medium mb-5" style={{ color: T.mutedDim }}>The escrow lifecycle</p>
        <div className="flex items-center">
          {steps.map((s, i) => (
            <React.Fragment key={s.label}>
              <div className="flex flex-col items-center gap-2" style={{ minWidth: 0 }}>
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center"
                  style={{ background: T.violetSoft, border: `1px solid ${T.violet}44` }}
                >
                  <s.icon size={17} style={{ color: T.violet }} />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-center" style={{ color: T.muted }}>{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px mx-1 sm:mx-2" style={{ background: `linear-gradient(90deg, ${T.violet}55, ${T.cyan}33)` }} />
              )}
            </React.Fragment>
          ))}
        </div>
      </GlassPanel>

      {/* trust section */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 bf-fade-up">
        {[
          { icon: Zap, label: 'Monad Testnet' },
          { icon: Shield, label: 'On-chain escrow' },
          { icon: Link2, label: 'Public proof' },
          { icon: TrendingUp, label: 'Transparent history' },
        ].map((t) => (
          <GlassPanel key={t.label} className="px-4 py-3.5 flex items-center gap-2.5">
            <t.icon size={15} style={{ color: T.cyan }} />
            <span className="text-xs font-medium" style={{ color: T.muted }}>{t.label}</span>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ create bounty ------------------------------ */

const SKILL_GUESS_MAP = [
  { kw: ['landing page', 'website', 'responsive', 'react', 'frontend', 'ui'], skills: ['React', 'Tailwind CSS', 'Responsive Design'] },
  { kw: ['audit', 'security', 'vulnerab', 'auth'], skills: ['Security', 'Code Review'] },
  { kw: ['infographic', 'design', 'illustration', 'logo'], skills: ['Graphic Design', 'Illustration'] },
  { kw: ['api', 'docs', 'documentation'], skills: ['Technical Writing', 'REST APIs'] },
  { kw: ['python', 'script', 'automation'], skills: ['Python', 'Automation'] },
  { kw: ['ci', 'pipeline', 'devops', 'deploy'], skills: ['DevOps', 'CI/CD'] },
];

function guessDraft(input) {
  const lower = input.toLowerCase();
  let skills = ['General', 'Attention to Detail'];
  for (const g of SKILL_GUESS_MAP) {
    if (g.kw.some((k) => lower.includes(k))) { skills = g.skills; break; }
  }
  const firstSentence = input.split(/[.!\n]/)[0].trim();
  const title = firstSentence.length > 62 ? firstSentence.slice(0, 59) + '…' : (firstSentence || 'New micro-task bounty');
  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    description: input.trim(),
    skills,
    reward: 10,
    deadline: NOW + 7 * DAY,
    proofRequirement: 'Public link to the completed work',
  };
}

function CreateBountyView({ wallet, onRequireWallet, onFund, setView }) {
  const [input, setInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState(null);
  const [confirming, setConfirming] = useState(false);

  function handleGenerate() {
    if (!input.trim()) return;
    setGenerating(true);
    setDraft(null);
    setTimeout(() => {
      setDraft(guessDraft(input));
      setGenerating(false);
    }, 950);
  }

  function updateDraft(field, value) {
    setDraft((d) => ({ ...d, [field]: value }));
  }

  function handleFundClick() {
    if (!wallet.connected || wallet.role !== 'creator') {
      onRequireWallet('creator');
      return;
    }
    setConfirming(true);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="bf-display text-2xl sm:text-3xl font-semibold" style={{ color: T.warm }}>Create a bounty</h1>
      <p className="text-sm mt-2" style={{ color: T.muted }}>Describe the work in plain English. AI drafts the structure — you stay in control of funding.</p>

      <GlassPanel className="p-5 sm:p-6 mt-6">
        <label className="text-sm font-medium block mb-2.5" style={{ color: T.warm }}>What do you need done?</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Create a simple landing page for my cybersecurity project with a responsive layout."
          rows={4}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none bf-scroll"
          style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.panelBorder}`, color: T.warm }}
        />
        <div className="flex justify-end mt-4">
          <PrimaryButton onClick={handleGenerate} disabled={!input.trim() || generating} icon={generating ? undefined : Sparkles}>
            {generating ? (<><Loader2 size={16} className="bf-spin" /> Generating…</>) : 'Generate Draft'}
          </PrimaryButton>
        </div>
      </GlassPanel>

      {draft && (
        <div className="mt-6 bf-fade-up">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium mb-4"
            style={{ background: T.cyanSoft, color: T.cyan, border: `1px solid ${T.cyan}33` }}
          >
            <Sparkles size={12} /> AI-assisted draft — review before funding
          </div>

          <GlassPanel className="p-5 sm:p-6 space-y-5">
            <Field label="Title">
              <input value={draft.title} onChange={(e) => updateDraft('title', e.target.value)} className="bf-input" style={inputStyle} />
            </Field>
            <Field label="Task description">
              <textarea value={draft.description} onChange={(e) => updateDraft('description', e.target.value)} rows={3} className="bf-scroll" style={{ ...inputStyle, resize: 'none' }} />
            </Field>
            <Field label="Skills">
              <input
                value={draft.skills.join(', ')}
                onChange={(e) => updateDraft('skills', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                style={inputStyle}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Reward (MON)">
                <input type="number" min={1} value={draft.reward} onChange={(e) => updateDraft('reward', Number(e.target.value) || 0)} style={inputStyle} />
              </Field>
              <Field label="Deadline">
                <input
                  type="date"
                  value={new Date(draft.deadline).toISOString().slice(0, 10)}
                  onChange={(e) => updateDraft('deadline', new Date(e.target.value).getTime())}
                  style={inputStyle}
                />
              </Field>
            </div>
            <Field label="Proof requirement">
              <input value={draft.proofRequirement} onChange={(e) => updateDraft('proofRequirement', e.target.value)} style={inputStyle} />
            </Field>
          </GlassPanel>

          <GlassPanel className="p-5 sm:p-6 mt-4 flex items-center justify-between">
            <div>
              <p className="text-xs" style={{ color: T.mutedDim }}>Reward</p>
              <p className="bf-display text-2xl font-semibold mt-0.5" style={{ color: T.warm }}>{draft.reward} <span style={{ color: T.cyan, fontSize: 16 }}>MON</span></p>
            </div>
            <PrimaryButton onClick={handleFundClick} icon={Wallet}>Fund Bounty</PrimaryButton>
          </GlassPanel>

          {confirming && (
            <GlassPanel className="p-5 sm:p-6 mt-4 bf-fade-up">
              <p className="text-sm font-medium mb-4" style={{ color: T.warm }}>Confirm before funding</p>
              <div className="space-y-2.5 text-sm">
                <Row label="Reward" value={`${draft.reward} MON`} />
                <Row label="Network" value={NETWORK} mono />
                <Row label="Escrow destination" value={shorten(ESCROW_CONTRACT)} mono />
                <Row label="Creator wallet" value={shorten(wallet.address)} mono />
              </div>
              <div className="flex gap-3 mt-5">
                <SecondaryButton onClick={() => setConfirming(false)} full>Back</SecondaryButton>
                <PrimaryButton
                  full
                  onClick={() => {
                    onFund(draft);
                    setConfirming(false);
                    setDraft(null);
                    setInput('');
                  }}
                >
                  Proceed to Wallet
                </PrimaryButton>
              </div>
            </GlassPanel>
          )}
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.045)',
  border: `1px solid ${T.panelBorder}`,
  borderRadius: '13px',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.055)',
  padding: '10px 14px',
  fontSize: '14px',
  color: T.warm,
  outline: 'none',
};

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs font-medium block mb-1.5" style={{ color: T.muted }}>{label}</label>
      {children}
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between">
      <span style={{ color: T.muted }}>{label}</span>
      <span className={mono ? 'bf-mono' : ''} style={{ color: T.warm }}>{value}</span>
    </div>
  );
}

/* -------------------------------- bounty card -------------------------------- */

function BountyCard({ b, onOpen }) {
  const overdue = b.status === 'open' && b.deadline < NOW;
  return (
    <GlassPanel hover className="p-5 flex flex-col gap-4 cursor-pointer" style={{}}>
      <div onClick={() => onOpen(b.id)} className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <StatusBadge status={b.status} size="sm" />
          <div className="text-right shrink-0">
            <p className="bf-display text-lg font-semibold" style={{ color: T.warm }}>{b.reward} <span style={{ color: T.cyan, fontSize: 12 }}>MON</span></p>
          </div>
        </div>
        <div>
          <h3 className="text-[15px] font-semibold leading-snug" style={{ color: T.warm }}>{b.title}</h3>
          <p className="text-[13px] mt-1.5 leading-relaxed line-clamp-2" style={{ color: T.muted }}>{b.description}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {b.skills.map((s) => (
            <span key={s} className="text-[11px] px-2 py-1 rounded-md" style={{ background: 'rgba(255,255,255,0.04)', color: T.muted, border: `1px solid ${T.panelBorder}` }}>{s}</span>
          ))}
        </div>
        <div className="flex items-center justify-between text-[11px]" style={{ color: T.mutedDim }}>
          <span className="flex items-center gap-1.5"><FileCheck size={12} /> {b.proofRequirement}</span>
          {overdue ? <span style={{ color: T.red }}>Deadline passed</span> : <span>Due {fmtDate(b.deadline)}</span>}
        </div>
      </div>
      <button
        onClick={() => onOpen(b.id)}
        className="bf-tap flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium"
        style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${T.panelBorder}`, color: T.warm }}
      >
        Open Bounty <ArrowRight size={14} />
      </button>
    </GlassPanel>
  );
}

function EmptyState({ title, detail, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4">
      <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: T.violetSoft, border: `1px solid ${T.violet}33` }}>
        <Search size={18} style={{ color: T.violet }} />
      </div>
      <p className="text-sm font-medium" style={{ color: T.warm }}>{title}</p>
      <p className="text-xs mt-1.5 max-w-xs" style={{ color: T.mutedDim }}>{detail}</p>
      {action}
    </div>
  );
}

function BountyListView({ bounties, onOpen, title = 'Explore bounties', subtitle }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    return bounties.filter((b) => {
      const matchesQuery = !query || b.title.toLowerCase().includes(query.toLowerCase()) || b.skills.some((s) => s.toLowerCase().includes(query.toLowerCase()));
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [bounties, query, statusFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="bf-display text-2xl sm:text-3xl font-semibold" style={{ color: T.warm }}>{title}</h1>
          {subtitle && <p className="text-sm mt-1.5" style={{ color: T.muted }}>{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: T.mutedDim }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bounties…"
              className="pl-9 pr-3 py-2.5 rounded-xl text-sm outline-none w-full sm:w-56"
              style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.panelBorder}`, color: T.warm }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6 overflow-x-auto bf-scroll pb-1">
        {['all', 'open', 'accepted', 'submitted', 'paid', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium capitalize"
            style={{
              background: statusFilter === s ? T.violetSoft : 'transparent',
              color: statusFilter === s ? T.violet : T.muted,
              border: `1px solid ${statusFilter === s ? T.violet + '44' : T.panelBorder}`,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No bounties match" detail="Try a different search term or clear the status filter." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((b) => (<BountyCard key={b.id} b={b} onOpen={onOpen} />))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------- timeline -------------------------------- */

function BountyTimeline({ timeline }) {
  return (
    <div>
      {timeline.map((ev, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-2.5 h-2.5 rounded-full mt-1.5" style={{ background: i === timeline.length - 1 ? T.violet : T.mutedDim }} />
            {i < timeline.length - 1 && <div className="w-px flex-1 my-1" style={{ background: T.panelBorder }} />}
          </div>
          <div className={`pb-5 ${i === timeline.length - 1 ? '' : ''}`}>
            <p className="text-sm font-medium" style={{ color: T.warm }}>{ev.event}</p>
            <p className="text-xs mt-0.5" style={{ color: T.mutedDim }}>{fmtTime(ev.ts)} · <span className="bf-mono">{shorten(ev.addr)}</span></p>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="bf-mono text-[11px]" style={{ color: T.muted }}>{shorten(ev.hash)}</span>
              <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-1 text-[11px] font-medium" style={{ color: T.cyan }}>
                View Explorer <ExternalLink size={10} />
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ bounty detail ------------------------------ */

function BountyDetailView({ bounty, wallet, onBack, onRequireWallet, onAction }) {
  const [proofDraft, setProofDraft] = useState('');
  const [showProofForm, setShowProofForm] = useState(false);

  if (!bounty) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <EmptyState title="Bounty not found" detail="It may have been removed." action={<SecondaryButton onClick={onBack} className="mt-4">Back to list</SecondaryButton>} />
      </div>
    );
  }

  const m = STATUS_META[bounty.status];
  const overdue = bounty.status === 'open' && bounty.deadline < NOW;

  function requireRole(role, action) {
    if (!wallet.connected || wallet.role !== role) {
      onRequireWallet(role);
      return;
    }
    action();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm mb-6" style={{ color: T.muted }}>
        <ArrowLeft size={14} /> Back
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <StatusBadge status={bounty.status} />
          <h1 className="bf-display text-2xl sm:text-3xl font-semibold mt-3" style={{ color: T.warm }}>{bounty.title}</h1>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs" style={{ color: T.mutedDim }}>Escrowed reward</p>
          <p className="bf-display text-3xl font-semibold" style={{ color: T.warm }}>{bounty.reward} <span style={{ color: T.cyan, fontSize: 18 }}>MON</span></p>
        </div>
      </div>

      <GlassPanel className="p-5 sm:p-6 mb-5">
        <LifecycleStepper status={bounty.status} />
      </GlassPanel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <GlassPanel className="p-5 sm:p-6">
            <p className="text-xs uppercase tracking-wide font-medium mb-2" style={{ color: T.mutedDim }}>Task description</p>
            <p className="text-sm leading-relaxed" style={{ color: T.warm, opacity: 0.9 }}>{bounty.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-4">
              {bounty.skills.map((s) => (
                <span key={s} className="text-[11px] px-2 py-1 rounded-md" style={{ background: 'rgba(255,255,255,0.04)', color: T.muted, border: `1px solid ${T.panelBorder}` }}>{s}</span>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 mt-5 pt-5" style={{ borderTop: `1px solid ${T.panelBorder}` }}>
              <div>
                <p className="text-xs" style={{ color: T.mutedDim }}>Deadline</p>
                <p className="text-sm mt-1" style={{ color: overdue ? T.red : T.warm }}>{fmtDate(bounty.deadline)}{overdue ? ' · passed' : ''}</p>
              </div>
              <div>
                <p className="text-xs" style={{ color: T.mutedDim }}>Proof required</p>
                <p className="text-sm mt-1" style={{ color: T.warm }}>{bounty.proofRequirement}</p>
              </div>
              <div>
                <p className="text-xs" style={{ color: T.mutedDim }}>Creator</p>
                <p className="bf-mono text-sm mt-1" style={{ color: T.warm }}>{shorten(bounty.creator)}</p>
              </div>
              <div>
                <p className="text-xs" style={{ color: T.mutedDim }}>Worker</p>
                <p className="bf-mono text-sm mt-1" style={{ color: bounty.worker ? T.warm : T.mutedDim }}>{bounty.worker ? shorten(bounty.worker) : 'Not yet assigned'}</p>
              </div>
            </div>
            {bounty.proofLink && (
              <div className="mt-5 pt-5" style={{ borderTop: `1px solid ${T.panelBorder}` }}>
                <p className="text-xs mb-1.5" style={{ color: T.mutedDim }}>Submitted proof</p>
                <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-1.5 text-sm font-medium" style={{ color: T.cyan }}>
                  <Link2 size={13} /> {bounty.proofLink} <ExternalLink size={12} />
                </a>
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="p-5 sm:p-6">
            <p className="text-xs uppercase tracking-wide font-medium mb-4" style={{ color: T.mutedDim }}>Event history</p>
            <BountyTimeline timeline={bounty.timeline} />
          </GlassPanel>
        </div>

        <div className="space-y-5">
          <GlassPanel className="p-5 sm:p-6">
            <p className="text-xs uppercase tracking-wide font-medium mb-4" style={{ color: T.mutedDim }}>Next action</p>

            {bounty.status === 'open' && (
              <div className="space-y-2.5">
                {(!wallet.connected || wallet.role === 'worker') && (
                  <PrimaryButton full icon={Users} onClick={() => requireRole('worker', () => onAction('accept'))}>Accept Bounty</PrimaryButton>
                )}
                {(!wallet.connected || wallet.role === 'creator') && (
                  <DangerGhostButton full onClick={() => requireRole('creator', () => onAction('cancel'))}>
                    <Ban size={14} /> Cancel Bounty
                  </DangerGhostButton>
                )}
                {!wallet.connected && <p className="text-[11px] text-center mt-1" style={{ color: T.mutedDim }}>Connect a wallet to act on this bounty.</p>}
              </div>
            )}

            {bounty.status === 'accepted' && (
              wallet.connected && wallet.role === 'worker' ? (
                showProofForm ? (
                  <div className="space-y-3">
                    <input
                      value={proofDraft}
                      onChange={(e) => setProofDraft(e.target.value)}
                      placeholder="https://your-proof-link.dev"
                      style={inputStyle}
                    />
                    <PrimaryButton full icon={FileCheck} disabled={!proofDraft.trim()} onClick={() => onAction('submit', { proofLink: proofDraft })}>
                      Submit Proof
                    </PrimaryButton>
                  </div>
                ) : (
                  <PrimaryButton full icon={FileCheck} onClick={() => setShowProofForm(true)}>Submit Proof</PrimaryButton>
                )
              ) : (
                <SecondaryButton full onClick={() => onRequireWallet('worker')} icon={Users}>Switch to Worker Wallet</SecondaryButton>
              )
            )}

            {bounty.status === 'submitted' && (
              wallet.connected && wallet.role === 'creator' ? (
                <PrimaryButton full icon={CheckCircle2} onClick={() => onAction('approve')}>Approve & Release</PrimaryButton>
              ) : (
                <SecondaryButton full onClick={() => onRequireWallet('creator')} icon={Wallet}>Switch to Creator Wallet</SecondaryButton>
              )
            )}

            {bounty.status === 'paid' && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{ background: T.greenSoft, border: `1px solid ${T.green}33` }}>
                <CheckCircle2 size={16} style={{ color: T.green }} />
                <span className="text-sm font-medium" style={{ color: T.green }}>Payment Released</span>
              </div>
            )}

            {bounty.status === 'cancelled' && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{ background: T.redSoft, border: `1px solid ${T.red}33` }}>
                <Ban size={16} style={{ color: T.red }} />
                <span className="text-sm font-medium" style={{ color: T.red }}>Escrow Refunded</span>
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="p-5 sm:p-6">
            <p className="text-xs uppercase tracking-wide font-medium mb-3" style={{ color: T.mutedDim }}>Escrow details</p>
            <div className="space-y-2.5 text-sm">
              <Row label="Contract" value={shorten(ESCROW_CONTRACT)} mono />
              <Row label="Network" value={NETWORK} />
              <Row label="Held in escrow" value={bounty.status === 'paid' || bounty.status === 'cancelled' ? '0 MON' : `${bounty.reward} MON`} />
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- connect wallet sheet --------------------------- */

function ConnectSheet({ open, requestedRole, onClose, onConnect }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0" style={{ background: 'rgba(3,10,17,0.76)', backdropFilter: 'blur(3px)' }} onClick={onClose} />
      <div className="relative w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl p-6 bf-fade-up" style={{ background: '#0B1622', border: `1px solid ${T.panelBorder}` }}>
        <div className="flex items-center justify-between mb-1">
          <h3 className="bf-display text-base font-semibold" style={{ color: T.warm }}>Connect a wallet</h3>
          <button onClick={onClose} style={{ color: T.mutedDim }}><X size={18} /></button>
        </div>
        <p className="text-xs mb-5" style={{ color: T.mutedDim }}>
          {requestedRole ? `This action needs a ${requestedRole} wallet connected.` : 'Choose which mock wallet to connect for this session.'}
        </p>
        <div className="space-y-2.5">
          <button
            onClick={() => onConnect('creator')}
            className="bf-tap w-full flex items-center justify-between rounded-xl px-4 py-3.5"
            style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.panelBorder}` }}
          >
            <div className="text-left">
              <p className="text-sm font-medium" style={{ color: T.warm }}>Creator Wallet</p>
              <p className="bf-mono text-xs mt-0.5" style={{ color: T.mutedDim }}>{shorten(CREATOR_ADDR)}</p>
            </div>
            <ChevronRight size={16} style={{ color: T.mutedDim }} />
          </button>
          <button
            onClick={() => onConnect('worker')}
            className="bf-tap w-full flex items-center justify-between rounded-xl px-4 py-3.5"
            style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.panelBorder}` }}
          >
            <div className="text-left">
              <p className="text-sm font-medium" style={{ color: T.warm }}>Worker Wallet</p>
              <p className="bf-mono text-xs mt-0.5" style={{ color: T.mutedDim }}>{shorten(WORKER_ADDR)}</p>
            </div>
            <ChevronRight size={16} style={{ color: T.mutedDim }} />
          </button>
        </div>
        <p className="text-[11px] mt-4 text-center" style={{ color: T.mutedDim }}>Demo wallets for prototyping. No real funds involved.</p>
      </div>
    </div>
  );
}

/* ---------------------------------- app ---------------------------------- */

export default function App() {
  const [view, setView] = useState('home');
  const [bounties, setBounties] = useState(SEED_BOUNTIES);
  const [selectedId, setSelectedId] = useState(null);
  const [wallet, setWallet] = useState({ connected: false, role: 'creator', address: null });
  const [connectSheet, setConnectSheet] = useState({ open: false, role: null });
  const [tx, setTx] = useState(null);
  const [toast, setToast] = useState(null);

  const selectedBounty = bounties.find((b) => b.id === selectedId) || null;
  const myBounties = bounties.filter((b) => wallet.connected && (b.creator === wallet.address || b.worker === wallet.address));

  function connectWallet(role) {
    const address = role === 'creator' ? CREATOR_ADDR : WORKER_ADDR;
    setWallet({ connected: true, role, address });
    setConnectSheet({ open: false, role: null });
    setToast({ type: 'success', title: 'Wallet connected', detail: `${role === 'creator' ? 'Creator' : 'Worker'} wallet ${shorten(address)}` });
  }
  function disconnectWallet() {
    setWallet({ connected: false, role: 'creator', address: null });
    setToast({ type: 'info', title: 'Wallet disconnected' });
  }
  function switchRole(role) {
    const address = role === 'creator' ? CREATOR_ADDR : WORKER_ADDR;
    setWallet((w) => ({ ...w, role, address }));
    setToast({ type: 'info', title: `Switched to ${role} wallet`, detail: shorten(address) });
  }
  function requireWallet(role) {
    setConnectSheet({ open: true, role });
  }

  function openBounty(id) {
    setSelectedId(id);
    setView('detail');
  }

  // ---- fund flow from Create Bounty screen ----
  function handleFund(draft) {
    setTx({
      key: 'fund-' + Date.now(),
      title: 'Fund Bounty',
      simulateFailureChance: 0.12,
      rows: [
        { label: 'Reward', value: `${draft.reward} MON` },
        { label: 'Network', value: NETWORK },
        { label: 'Escrow destination', value: shorten(ESCROW_CONTRACT) },
        { label: 'From', value: shorten(wallet.address) },
      ],
      onConfirmed: ({ hash }) => {
        const id = 'bf-' + Math.floor(1000 + Math.random() * 9000);
        const t0 = Date.now();
        const newBounty = {
          id,
          title: draft.title || 'Untitled bounty',
          description: draft.description,
          skills: draft.skills,
          reward: draft.reward,
          deadline: draft.deadline,
          proofRequirement: draft.proofRequirement,
          status: 'open',
          creator: wallet.address,
          worker: null,
          proofLink: null,
          timeline: [
            { event: 'Bounty created', ts: t0, addr: wallet.address, hash: randHash() },
            { event: 'MON funded', ts: t0 + 1000, addr: wallet.address, hash },
          ],
        };
        setBounties((bs) => [newBounty, ...bs]);
        setToast({ type: 'success', title: 'Bounty funded', detail: `${draft.reward} MON escrowed on ${NETWORK}` });
        setSelectedId(id);
        setView('detail');
      },
    });
  }

  // ---- bounty detail actions ----
  function handleAction(kind, payload) {
    if (!selectedBounty) return;
    const b = selectedBounty;

    if (kind === 'accept') {
      setTx({
        key: 'accept-' + b.id,
        title: 'Accept Bounty',
        simulateFailureChance: 0.1,
        rows: [
          { label: 'Bounty', value: b.title.slice(0, 28) + (b.title.length > 28 ? '…' : '') },
          { label: 'Network', value: NETWORK },
          { label: 'Worker', value: shorten(wallet.address) },
        ],
        onConfirmed: ({ hash }) => {
          updateBounty(b.id, (nb) => {
            nb.status = 'accepted';
            nb.worker = wallet.address;
            nb.timeline.push({ event: 'Worker accepted', ts: Date.now(), addr: wallet.address, hash });
          });
          setToast({ type: 'success', title: 'Bounty accepted', detail: 'You can now submit proof of work.' });
        },
      });
    }

    if (kind === 'submit') {
      setTx({
        key: 'submit-' + b.id,
        title: 'Submit Proof',
        simulateFailureChance: 0.1,
        rows: [
          { label: 'Bounty', value: b.title.slice(0, 28) + (b.title.length > 28 ? '…' : '') },
          { label: 'Proof link', value: payload.proofLink.length > 26 ? payload.proofLink.slice(0, 24) + '…' : payload.proofLink },
          { label: 'Network', value: NETWORK },
        ],
        onConfirmed: ({ hash }) => {
          updateBounty(b.id, (nb) => {
            nb.status = 'submitted';
            nb.proofLink = payload.proofLink;
            nb.timeline.push({ event: 'Proof submitted', ts: Date.now(), addr: wallet.address, hash });
          });
          setToast({ type: 'success', title: 'Proof submitted', detail: 'Waiting on creator approval.' });
        },
      });
    }

    if (kind === 'approve') {
      setTx({
        key: 'approve-' + b.id,
        title: 'Approve & Release',
        simulateFailureChance: 0.1,
        rows: [
          { label: 'Reward', value: `${b.reward} MON` },
          { label: 'To', value: shorten(b.worker) },
          { label: 'Network', value: NETWORK },
        ],
        onConfirmed: ({ hash }) => {
          updateBounty(b.id, (nb) => {
            nb.status = 'paid';
            nb.timeline.push({ event: 'Payment released', ts: Date.now(), addr: wallet.address, hash });
          });
          setToast({ type: 'success', title: 'Payment released', detail: `${b.reward} MON sent to ${shorten(b.worker)}` });
        },
      });
    }

    if (kind === 'cancel') {
      setTx({
        key: 'cancel-' + b.id,
        title: 'Cancel Bounty',
        simulateFailureChance: 0.1,
        rows: [
          { label: 'Bounty', value: b.title.slice(0, 28) + (b.title.length > 28 ? '…' : '') },
          { label: 'Refund to', value: shorten(b.creator) },
          { label: 'Network', value: NETWORK },
        ],
        onConfirmed: ({ hash }) => {
          const t0 = Date.now();
          updateBounty(b.id, (nb) => {
            nb.status = 'cancelled';
            nb.timeline.push({ event: 'Cancelled', ts: t0, addr: wallet.address, hash });
            nb.timeline.push({ event: 'Escrow refunded', ts: t0 + 800, addr: wallet.address, hash: randHash() });
          });
          setToast({ type: 'info', title: 'Bounty cancelled', detail: 'Escrowed MON refunded to creator.' });
        },
      });
    }
  }

  function updateBounty(id, mutator) {
    setBounties((bs) => bs.map((b) => {
      if (b.id !== id) return b;
      const copy = { ...b, timeline: [...b.timeline] };
      mutator(copy);
      return copy;
    }));
  }

  let content;
  if (view === 'home') content = <HomeView setView={setView} />;
  else if (view === 'create') content = <CreateBountyView wallet={wallet} onRequireWallet={requireWallet} onFund={handleFund} setView={setView} />;
  else if (view === 'list') content = <BountyListView bounties={bounties} onOpen={openBounty} title="Explore bounties" subtitle="Every open task, escrowed and ready to accept." />;
  else if (view === 'my') content = wallet.connected
    ? <BountyListView bounties={myBounties} onOpen={openBounty} title="My bounties" subtitle={`Bounties tied to ${shorten(wallet.address)}`} />
    : (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <EmptyState
          title="Connect a wallet to see your bounties"
          detail="My Bounties shows tasks you've created or accepted."
          action={<div className="mt-4"><PrimaryButton onClick={() => requireWallet(null)} icon={Wallet}>Connect Wallet</PrimaryButton></div>}
        />
      </div>
    );
  else if (view === 'detail') content = (
    <BountyDetailView
      bounty={selectedBounty}
      wallet={wallet}
      onBack={() => setView('list')}
      onRequireWallet={requireWallet}
      onAction={handleAction}
    />
  );

  return (
    <div className="bf-root min-h-screen w-full" style={{ background: `radial-gradient(1100px 500px at 15% -8%, rgba(140,124,245,0.10), transparent), radial-gradient(900px 500px at 100% 0%, rgba(95,227,208,0.06), transparent), ${T.bg}` }}>
      {FONT}
      <Navbar view={view} setView={setView} wallet={wallet} onConnect={() => requireWallet(null)} onDisconnect={disconnectWallet} onSwitchRole={switchRole} />
      {content}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-center">
        <p className="text-[11px]" style={{ color: T.mutedDim }}>
          Demo build on {NETWORK}. Wallets and transactions shown here are simulated — no real MON moves. Ready for contract integration.
        </p>
      </div>

      <ConnectSheet
        open={connectSheet.open}
        requestedRole={connectSheet.role}
        onClose={() => setConnectSheet({ open: false, role: null })}
        onConnect={connectWallet}
      />
      <TransactionModal
        tx={tx}
        onClose={() => setTx(null)}
        onConfirmed={(result) => {
          const handler = tx?.onConfirmed;
          setTx(null);
          if (handler) handler(result);
        }}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
