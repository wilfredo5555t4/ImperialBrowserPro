import { createClient } from '@supabase/supabase-js';
const sbUrl = import.meta.env.VITE_SUPABASE_URL || '';
const sbKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = sbUrl && sbKey ? createClient(sbUrl, sbKey) : null;

import React, { useMemo, useState } from 'react';
import { Check, Compass, Copy, ExternalLink, FileCode2, Folder, Globe, Mic, Play, Search, Terminal, Volume2 } from 'lucide-react';
import fleetData from './data/fleetIndex.json';

const BOOKMARKS = [
  { label: 'GitHub Wilfredo', url: 'https://github.com' },
  { label: 'Vercel Dashboard', url: 'https://vercel.com' },
  { label: 'Supabase Studio', url: 'https://supabase.com' },
  { label: 'Bóveda Local :3000', url: 'http://127.0.0.1:3000' },
  { label: 'DuckDuckGo Web', url: 'https://duckduckgo.com' },
];

export default function App() {
  const [tab, setTab] = useState<'browser' | 'commands' | 'files'>('browser');
  const [urlInput, setUrlInput] = useState('https://duckduckgo.com');
  const [activeUrl, setActiveUrl] = useState('https://duckduckgo.com');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');

  const [clipVault, setClipVault] = useState<{ label: string; kind: string; bytes: number; data: string } | null>(null);
  const handleUnlimitedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    const isTxt = f.type.startsWith('text/') || /\.(ts|tsx|js|py|json|md|sql|html|css|sh)$/i.test(f.name);
    rd.onload = () => {
      const data = String(rd.result || '');
      setClipVault({ label: f.name, kind: isTxt ? 'code' : 'media', bytes: data.length, data });
      if (supabase) { void supabase.from('cisner_master_executions').insert({ department: 'IMPERIAL BROWSER CLIPBOARD', order_prompt: f.name, output_result: data.slice(0, 8000), steps_completed: 8 }); }
      if (isTxt) setQuery(f.name);
    };
    if (isTxt) rd.readAsText(f); else rd.readAsDataURL(f);
    e.target.value = '';
  };
  const copyUnlimitedVault = () => {
    if (!clipVault) return;
    try { navigator.clipboard?.writeText(clipVault.data); } catch {}
    setCopied('vault');
    setTimeout(() => setCopied(''), 1400);
  };
  // UNLIMITED_CLIPBOARD_VAULT

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-SV';
      window.speechSynthesis.speak(u);
    }
  };

  const toggleVoiceSearch = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = 'es-SV';
    rec.onresult = (e: any) => {
      const tr = e.results?.[0]?.[0]?.transcript || '';
      if (tr) {
        setQuery(tr);
        const u = 'https://duckduckgo.com' + encodeURIComponent(tr);
        setUrlInput(u);
        setActiveUrl(u);
        speak(`Buscando ${tr} en tu navegador, comandos y archivos.`);
      }
    };
    rec.start();
  };

  const navigate = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const target = /^https?:\/\//i.test(clean)
      ? clean
      : clean.includes('.') && !clean.includes(' ')
      ? `https://${clean}`
      : 'https://duckduckgo.com' + encodeURIComponent(clean);
    setUrlInput(target);
    setActiveUrl(target);
  };

  const copyCmd = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 1400);
  };

  const filteredCommands = useMemo(() => {
    const q = query.toLowerCase();
    return fleetData.commands.filter((c) => !q || c.title.toLowerCase().includes(q) || c.cmd.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
  }, [query]);

  const filteredFiles = useMemo(() => {
    const q = query.toLowerCase();
    return fleetData.files.filter((f) => !q || f.file.toLowerCase().includes(q) || f.project.toLowerCase().includes(q)).slice(0, 120);
  }, [query]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-3 sm:p-5">
      <div className="max-w-6xl mx-auto space-y-4">
        <header className="rounded-2xl border border-cyan-500/40 bg-slate-900/90 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <Compass className="w-8 h-8 text-cyan-400" />
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400">
                Navegador Propio · Índice Global ({fleetData.projects.length} Proyectos · {fleetData.files.length} Archivos)
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white">Imperial Browser Pro · Centro de Control Web</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs font-extrabold">
            <button onClick={() => setTab('browser')} className={`px-3.5 h-9 rounded-xl inline-flex items-center gap-1.5 ${tab === 'browser' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Globe className="w-4 h-4" /><span>Navegador</span></button>
            <button onClick={() => setTab('commands')} className={`px-3.5 h-9 rounded-xl inline-flex items-center gap-1.5 ${tab === 'commands' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Terminal className="w-4 h-4" /><span>Comandos ({fleetData.commands.length})</span></button>
            <button onClick={() => setTab('files')} className={`px-3.5 h-9 rounded-xl inline-flex items-center gap-1.5 ${tab === 'files' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Folder className="w-4 h-4" /><span>Archivos ({fleetData.files.length})</span></button>
            <button onClick={toggleVoiceSearch} className="px-3 h-9 rounded-xl bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center gap-1"><Mic className="w-4 h-4" /><span>Voz</span></button>
          </div>
        </header>

        {/* Barra Portapapeles Ilimitado Interno (Código, Fotos y Videos sin límite) */}
        <div className="rounded-2xl border border-violet-500/40 bg-violet-950/20 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-violet-300">
            📦 Portapapeles Ilimitado Interno: {clipVault ? `${clipVault.label} (${Math.max(1, Math.round(clipVault.bytes / 1024))} KB · ${clipVault.kind.toUpperCase()})` : 'Listo para código masivo, fotos y videos sin límite'}
          </span>
          <div className="flex items-center gap-2">
            <label className="px-3 h-8 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold inline-flex items-center cursor-pointer">
              <span>+ Cargar Código/Foto/Video Sin Límite</span>
              <input type="file" onChange={handleUnlimitedUpload} className="hidden" />
            </label>
            {clipVault && (
              <button onClick={copyUnlimitedVault} className="px-3 h-8 rounded-lg bg-emerald-600 text-white font-bold">
                {copied === 'vault' ? '✓ Copiado Ilimitado' : 'Copiar Todo'}
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3 flex flex-col sm:flex-row gap-2">
          <div className="flex-1 flex items-center gap-2 bg-black/80 border border-slate-700 rounded-xl px-3">
            <Search className="w-4 h-4 text-cyan-400 shrink-0" />
            <input type="text" value={tab === 'browser' ? urlInput : query} onChange={(e) => (tab === 'browser' ? setUrlInput(e.target.value) : setQuery(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter' && tab === 'browser') navigate(urlInput); }} placeholder={tab === 'browser' ? 'Escribe URL o búsqueda web...' : 'Filtra tus 152 proyectos, archivos y comandos al instante...'} className="w-full h-10 bg-transparent text-xs text-white focus:outline-none" />
          </div>
          {tab === 'browser' && <button onClick={() => navigate(urlInput)} className="px-5 h-10 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black inline-flex items-center justify-center gap-1.5"><Play className="w-3.5 h-3.5" /><span>Navegar</span></button>}
        </div>

        {tab === 'browser' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {BOOKMARKS.map((b) => (<button key={b.label} onClick={() => navigate(b.url)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-[11px] font-bold text-cyan-300">{b.label}</button>))}
              <a href={activeUrl} target="_blank" rel="noopener noreferrer" className="ml-auto px-3 py-1.5 rounded-lg bg-slate-800 text-[11px] font-bold text-white inline-flex items-center gap-1"><span>Abrir Externa</span><ExternalLink className="w-3 h-3" /></a>
            </div>
            <iframe src={activeUrl} title="Imperial Browser" className="w-full h-[65vh] rounded-2xl border border-slate-800 bg-white" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
          </div>
        )}

        {tab === 'commands' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredCommands.map((c, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase text-violet-400">{c.cat}</span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => speak(c.title)} className="text-slate-400 hover:text-white"><Volume2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => copyCmd(String(idx), c.cmd)} className="px-2.5 py-1 rounded bg-violet-600 text-white text-[10px] font-bold inline-flex items-center gap-1">{copied === String(idx) ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}<span>{copied === String(idx) ? 'Copiado' : 'Copiar'}</span></button>
                  </div>
                </div>
                <div className="text-xs font-bold text-white">{c.title}</div>
                <pre className="p-2 rounded bg-black text-[11px] font-mono text-cyan-300 overflow-x-auto">{c.cmd}</pre>
              </div>
            ))}
          </div>
        )}

        {tab === 'files' && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 divide-y divide-slate-800 max-h-[65vh] overflow-y-auto">
            {filteredFiles.map((f, idx) => (
              <div key={idx} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileCode2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-bold text-amber-300 shrink-0">[{f.project}]</span>
                  <span className="truncate font-mono text-slate-300">{f.file}</span>
                </div>
                <button onClick={() => copyCmd(`f-${idx}`, `~/${f.project}/${f.file}`)} className="px-2.5 py-1 rounded bg-slate-800 text-[10px] font-bold text-slate-300 shrink-0">{copied === `f-${idx}` ? '✓ Ruta' : 'Copiar Ruta'}</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
