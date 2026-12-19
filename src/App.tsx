import { Suspense, useEffect, useState } from 'react';
import { ChevronsLeft, ChevronsRight, Menu, Moon, Sun, WifiOff, X, Sparkles, Loader2 } from 'lucide-react';
import { ROUTES, ROUTE_MAP, GROUPS } from './routes';
import { navigate, useRoute } from './lib/router';
import { setSettings, useSettings } from './store/settings';
import { Toaster } from './ui/toast';
import { ConfirmHost } from './ui/confirm';
import { ShareHost } from './ui/share';
import { cx, IconButton } from './ui/kit';
import { ErrorBoundary } from './ui/ErrorBoundary';

function useOnline() {
  const [on, setOn] = useState(navigator.onLine);
  useEffect(() => {
    const f = () => setOn(navigator.onLine);
    window.addEventListener('online', f);
    window.addEventListener('offline', f);
    return () => {
      window.removeEventListener('online', f);
      window.removeEventListener('offline', f);
    };
  }, []);
  return on;
}

const MOBILE_TABS = ['home', 'smart', 'library', 'history'];

export default function App() {
  const route = useRoute();
  const settings = useSettings();
  const online = useOnline();
  const [drawer, setDrawer] = useState(false);
  const def = ROUTE_MAP.get(route) ?? ROUTE_MAP.get('home')!;
  const Page = def.page;
  const collapsed = settings.sidebarCollapsed;
  useEffect(() => {
    document.title = `${def.label} – PROMPT MASTER AI`;
    setDrawer(false);
    window.scrollTo(0, 0);
  }, [def]);

  const nav = (mobile: boolean) => (
    <nav aria-label="Điều hướng chính" className="flex-1 overflow-y-auto px-2 pb-4">
      {GROUPS.map((g) => (
        <div key={g} className="mt-3">
          {(!collapsed || mobile) && <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted/70">{g}</div>}
          {ROUTES.filter((r) => r.group === g).map((r) => {
            const active = r.id === def.id;
            return (
              <a
                key={r.id}
                href={`#/${r.id}`}
                title={collapsed && !mobile ? r.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition',
                  active ? 'bg-gradient-to-r from-primary/20 to-accent/10 font-medium text-fg' : 'text-muted hover:bg-panel2 hover:text-fg',
                  collapsed && !mobile && 'justify-center px-0',
                )}
              >
                <r.icon size={17} className={cx('shrink-0', active ? 'text-primary' : '')} />
                {(!collapsed || mobile) && <span className="truncate">{r.label}</span>}
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const brand = (
    <a href="#/home" className="flex items-center gap-2.5 px-4 py-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
        <Sparkles size={17} />
      </span>
      {!collapsed && (
        <span className="leading-tight">
          <span className="block text-sm font-bold tracking-tight">PROMPT MASTER AI</span>
          <span className="block text-[10px] text-muted">Trợ lý kiến tạo câu lệnh • v1.0</span>
        </span>
      )}
    </a>
  );

  return (
    <div className="flex min-h-full">
      <aside className={cx('sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-panel lg:flex', collapsed ? 'w-[68px]' : 'w-64')}>
        {brand}
        {nav(false)}
        <div className="border-t border-line p-2">
          <button type="button" onClick={() => setSettings({ sidebarCollapsed: !collapsed })} className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-muted hover:bg-panel2 hover:text-fg">
            {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Thu gọn</>}
          </button>
        </div>
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="anim-in absolute left-0 top-0 flex h-full w-72 flex-col bg-panel shadow-2xl">
            <div className="flex items-center justify-between pr-2">
              <a href="#/home" className="flex items-center gap-2.5 px-4 py-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-white"><Sparkles size={17} /></span>
                <span className="text-sm font-bold">PROMPT MASTER AI</span>
              </a>
              <IconButton label="Đóng menu" onClick={() => setDrawer(false)}><X size={18} /></IconButton>
            </div>
            {nav(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-bg/85 px-3 backdrop-blur lg:px-6">
          <IconButton label="Mở menu" className="lg:hidden" onClick={() => setDrawer(true)}><Menu size={18} /></IconButton>
          <def.icon size={18} className="hidden text-primary sm:block" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{def.label}</div>
            <div className="hidden truncate text-[11px] text-muted sm:block">{def.desc}</div>
          </div>
          {!online && <span className="hidden items-center gap-1 rounded-md bg-warn/15 px-2 py-1 text-[11px] text-warn sm:inline-flex"><WifiOff size={12} /> Ngoại tuyến — chức năng tạo câu lệnh vẫn hoạt động</span>}
          <span className="hidden rounded-md border border-ok/30 bg-ok/10 px-2 py-1 text-[11px] text-ok md:inline">Xử lý cục bộ • Không cần API Key</span>
          <IconButton label={settings.theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} onClick={() => setSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}>
            {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </IconButton>
        </header>
        <main className="flex-1 px-3 pb-24 pt-4 lg:px-6 lg:pb-8">
          <ErrorBoundary key={def.id}>
            <Suspense fallback={<div className="flex items-center gap-2 p-8 text-sm text-muted"><Loader2 size={16} className="animate-spin" /> Đang tải…</div>}>
              <Page />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-panel/95 backdrop-blur lg:hidden">
        {MOBILE_TABS.map((id) => {
          const r = ROUTE_MAP.get(id)!;
          return (
            <button key={id} type="button" onClick={() => navigate(id)} className={cx('flex flex-col items-center gap-0.5 py-2 text-[10px]', def.id === id ? 'text-primary' : 'text-muted')}>
              <r.icon size={18} />
              <span className="max-w-full truncate px-1">{r.label.replace('Tạo Prompt thông minh', 'Tạo Prompt').replace('Thư viện Prompt', 'Thư viện')}</span>
            </button>
          );
        })}
        <button type="button" onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 py-2 text-[10px] text-muted">
          <Menu size={18} />
          <span>Thêm</span>
        </button>
      </nav>

      <Toaster />
      <ConfirmHost />
      <ShareHost />
    </div>
  );
}
