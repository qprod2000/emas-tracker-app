import React, { useEffect, useState } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen, Server, X } from 'lucide-react';
import { HubPanels, HubRail, SERVICES, type ServiceId } from '../hubkit/HubPanels';
import { HUB_URL } from '../hubkit/hubData';
import type { HubStorage } from '../hubkit/hubData';
import '../hubkit/hubkit.css';

// Kerangka halaman CloudHub, mengikuti sidebar halaman muka server.adua.my.id:
// logo CloudHub di atas, menu milik servis, lalu Layanan Aktif, Penyimpanan
// dan Uptime 24 jam (hubkit/). Bisa dilipat jadi rel ikon.

export { HUB_URL, SERVICES };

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
  serviceId: ServiceId;
  subtitle: string;
  // Menu milik servis; `collapsed` = sedang tampil sebagai rel ikon.
  sidebar: (collapsed: boolean) => React.ReactNode;
  // Angka penyimpanan langsung (Explorer); default dari server.adua.my.id.
  storage?: HubStorage | null;
  onStorageClick?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
};

export function CloudHubShell({ serviceId, subtitle, sidebar, storage, onStorageClick, children }: Props) {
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
        onClick={(e) => {
          const t = (e.target as HTMLElement).closest('button, a');
          if (!desktop && t && !t.closest('.hk-head')) setDrawer(false);
        }}
      >
        {sidebar(false)}
        <div className="border-t border-slate-800/90 mt-1">
          <HubPanels current={serviceId} storage={storage} onStorageClick={onStorageClick} />
        </div>
      </div>
    </div>
  );

  const rail = (
    <div className="flex flex-col items-center h-full py-4 gap-2">
      <HubLogo subtitle={subtitle} compact />
      <div className="w-8 border-t border-slate-800 my-1" />
      <button type="button" onClick={() => setCollapsed(false)} title="Buka sidebar" aria-label="Buka sidebar" className={iconBtn}>
        <PanelLeftOpen className="w-4 h-4" />
      </button>
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-1.5 pt-1 w-full">
        {sidebar(true)}
        <div className="w-8 border-t border-slate-800 my-2 shrink-0" />
        <HubRail current={serviceId} storage={storage} onExpand={() => setCollapsed(false)} />
      </div>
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
