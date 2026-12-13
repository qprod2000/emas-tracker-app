import React, { useEffect, useState } from 'react';
import { FolderOpen, Menu, MessageSquare, Music, PanelLeftClose, PanelLeftOpen, Server, TrendingUp, X } from 'lucide-react';

// Kerangka halaman CloudHub (sama dengan halaman muka server.adua.my.id):
// sidebar kiri gelap dengan logo CloudHub di atas, menu milik servis di
// tengah, pintasan ke semua layanan di bawah; bisa dilipat jadi rel ikon.

export const HUB_URL = 'https://server.adua.my.id';

export const SERVICES = [
  { id: 'ai-chat', name: 'AI Chat', url: 'https://aichat.adua.my.id', icon: MessageSquare, color: 'text-indigo-400' },
  { id: 'nas-player', name: 'NAS Player', url: 'https://play.adua.my.id', icon: Music, color: 'text-cyan-400' },
  { id: 'emas-tracker', name: 'Emas Tracker', url: 'https://emas-tracker-app.vercel.app', icon: TrendingUp, color: 'text-amber-400' },
  { id: 'explorer', name: 'Explorer', url: 'https://file-explorer.adua.my.id', icon: FolderOpen, color: 'text-sky-400' },
] as const;

const KEY = 'cloudhub:sidebar-collapsed';

export function HubLogo({ subtitle, compact }: { subtitle: string; compact?: boolean }) {
  return (
    <a href={HUB_URL} title="Kembali ke CloudHub (server.adua.my.id)" className="flex items-center gap-2.5 group min-w-0">
      <span className="w-8 h-8 shrink-0 rounded-lg bg-indigo-600 border border-indigo-400/40 flex items-center justify-center shadow-lg shadow-indigo-600/20 group-hover:bg-indigo-500 transition-colors">
        <Server className="w-4 h-4 text-white" />
      </span>
      {!compact && (
        <span className="flex flex-col min-w-0">
          <span className="leading-none text-lg font-bold text-white tracking-tight">CloudHub</span>
          <span className="text-[10px] text-slate-400 font-mono leading-tight mt-0.5 truncate">{subtitle}</span>
        </span>
      )}
    </a>
  );
}

const iconBtn = 'p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800';

type Props = {
  serviceId: (typeof SERVICES)[number]['id'];
  subtitle: string;
  // Menu milik servis; `collapsed` = sedang tampil sebagai rel ikon.
  sidebar: (collapsed: boolean) => React.ReactNode;
  children: React.ReactNode;
};

export function CloudHubShell({ serviceId, subtitle, sidebar, children }: Props) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, collapsed ? '1' : '0');
    } catch {
      // abaikan
    }
  }, [collapsed]);

  const services = (rail: boolean) => (
    <div className={rail ? 'flex flex-col items-center gap-1.5' : 'px-2 pb-3'}>
      {!rail && <div className="px-3 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Layanan</div>}
      {SERVICES.map((s) => {
        const active = s.id === serviceId;
        const Icon = s.icon;
        return rail ? (
          <a
            key={s.id}
            href={s.url}
            title={s.name}
            aria-label={s.name}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
              active ? 'bg-slate-800 border-slate-600' : 'bg-slate-900 border-slate-800 hover:border-slate-600'
            }`}
          >
            <Icon className={`w-4 h-4 ${s.color}`} />
          </a>
        ) : (
          <a
            key={s.id}
            href={s.url}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              active ? 'bg-slate-800/80 text-white font-medium' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Icon className={`w-4 h-4 ${s.color}`} />
            {s.name}
          </a>
        );
      })}
    </div>
  );

  const full = (desktop: boolean) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-slate-800/90">
        <HubLogo subtitle={subtitle} />
        {desktop ? (
          <button type="button" onClick={() => setCollapsed(true)} title="Lipat sidebar" aria-label="Lipat sidebar" className={iconBtn}>
            <PanelLeftClose className="w-4 h-4" />
          </button>
        ) : (
          <button type="button" onClick={() => setDrawer(false)} aria-label="Tutup" className={iconBtn}>
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {/* Di laci mobile, memilih menu langsung menutup laci. */}
      <div
        className="flex-1 overflow-y-auto"
        onClick={(e) => !desktop && (e.target as HTMLElement).closest('button, a') && setDrawer(false)}
      >
        {sidebar(false)}
      </div>
      <div className="border-t border-slate-800/90">{services(false)}</div>
    </div>
  );

  const rail = (
    <div className="flex flex-col items-center h-full py-4 gap-2">
      <HubLogo subtitle={subtitle} compact />
      <div className="w-8 border-t border-slate-800 my-1" />
      <button type="button" onClick={() => setCollapsed(false)} title="Buka sidebar" aria-label="Buka sidebar" className={iconBtn}>
        <PanelLeftOpen className="w-4 h-4" />
      </button>
      <div className="flex-1 overflow-y-auto flex flex-col items-center gap-1.5 pt-1">{sidebar(true)}</div>
      <div className="w-8 border-t border-slate-800 my-1" />
      {services(true)}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 border-r border-slate-800/90 bg-slate-950 transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-72'
        }`}
      >
        {collapsed ? rail : full(true)}
      </aside>

      {/* Mobile: bilah atas + laci */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur">
        <button type="button" onClick={() => setDrawer(true)} aria-label="Buka menu" className={iconBtn}>
          <Menu className="w-5 h-5" />
        </button>
        <HubLogo subtitle={subtitle} />
      </div>
      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-slate-950 border-r border-slate-800">{full(false)}</aside>
        </div>
      )}

      <div className={`transition-[padding] duration-200 ${collapsed ? 'lg:pl-16' : 'lg:pl-72'}`}>{children}</div>
    </div>
  );
}
