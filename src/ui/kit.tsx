import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Info, X, XCircle } from 'lucide-react';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
const VARIANT: Record<Variant, string> = {
  primary: 'bg-primary text-primary-fg hover:brightness-110 shadow-sm shadow-primary/20',
  accent: 'bg-gradient-to-r from-primary to-accent text-white hover:brightness-110 shadow-sm shadow-accent/20',
  secondary: 'border border-line bg-panel2 text-fg hover:border-primary/60',
  ghost: 'text-muted hover:bg-panel2 hover:text-fg',
  danger: 'border border-err/40 bg-err/10 text-err hover:bg-err/20',
};

export function Button({ variant = 'secondary', size = 'md', icon, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md'; icon?: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3.5 text-sm',
        VARIANT[variant],
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" title={label} aria-label={label} {...rest} className={cx('inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-panel2 hover:text-fg disabled:opacity-40', className)}>
      {children}
    </button>
  );
}

export function Card({ title, icon, actions, children, className, subtitle, collapsible, defaultOpen = true }: { title?: ReactNode; icon?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; subtitle?: ReactNode; collapsible?: boolean; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={cx('rounded-xl border border-line bg-panel', className)}>
      {title && (
        <header className="flex items-center gap-2 border-b border-line px-4 py-3">
          {icon && <span className="text-primary">{icon}</span>}
          <div className="min-w-0 flex-1">
            {collapsible ? (
              <button type="button" className="flex items-center gap-1 text-left text-sm font-semibold" onClick={() => setOpen(!open)} aria-expanded={open}>
                {title}
                <ChevronDown size={15} className={cx('transition', !open && '-rotate-90')} />
              </button>
            ) : (
              <h3 className="text-sm font-semibold">{title}</h3>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          {actions}
        </header>
      )}
      {(!collapsible || open) && <div className="p-4">{children}</div>}
    </section>
  );
}

export function Field({ label, hint, children, className, required }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string; required?: boolean }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 block text-xs font-medium text-muted">
        {label}
        {required && <span className="text-err"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

export function TextInput({ value, onChange, placeholder, className, type = 'text', ...rest }: { value: string | number | undefined; onChange: (v: string) => void; placeholder?: string; className?: string; type?: string; min?: number; max?: number; step?: number; 'aria-label'?: string; list?: string }) {
  return <input type={type} className={cx('input', className)} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function TextArea({ value, onChange, placeholder, rows = 4, className, ...rest }: { value: string | undefined; onChange: (v: string) => void; placeholder?: string; rows?: number; className?: string; 'aria-label'?: string; spellCheck?: boolean }) {
  return <textarea className={cx('input', className)} rows={rows} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function Select<T extends string>({ value, onChange, options, className, placeholder, ...rest }: { value: T | ''; onChange: (v: T) => void; options: readonly (T | { value: T; label: string })[]; className?: string; placeholder?: string; 'aria-label'?: string }) {
  return (
    <select className={cx('input pr-8', className)} value={value} onChange={(e) => onChange(e.target.value as T)} {...rest}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? o : o.label;
        return (
          <option key={v} value={v}>
            {l}
          </option>
        );
      })}
    </select>
  );
}

/** Ô chọn kèm gợi ý nhưng cho phép tự nhập */
export function ComboInput({ value, onChange, options, placeholder }: { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) {
  const id = useId();
  return (
    <>
      <input className="input" list={id} value={value} placeholder={placeholder ?? 'Chọn hoặc tự nhập'} onChange={(e) => onChange(e.target.value)} />
      <datalist id={id}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode; disabled?: boolean }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-2.5 rounded-lg py-1 text-sm', disabled && 'cursor-not-allowed opacity-60')}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-5 w-9 rounded-full bg-line transition peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
      </span>
      <span className="min-w-0">
        <span className="block leading-snug">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Check({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm">
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--c-primary)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="leading-snug">{label}</span>
    </label>
  );
}

export function Chips<T extends string>({ options, value, onChange, multiple }: { options: readonly { id: T; label: string }[]; value: T[]; onChange: (v: T[]) => void; multiple?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(multiple ? (on ? value.filter((x) => x !== o.id) : [...value, o.id]) : [o.id])}
            className={cx('rounded-full border px-3 py-1 text-xs transition', on ? 'border-primary bg-primary/15 text-fg' : 'border-line text-muted hover:border-primary/50 hover:text-fg')}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Badge({ tone = 'neutral', children, className }: { tone?: 'neutral' | 'primary' | 'ok' | 'warn' | 'err' | 'accent'; children: ReactNode; className?: string }) {
  const t = { neutral: 'bg-panel2 text-muted border-line', primary: 'bg-primary/12 text-primary border-primary/30', ok: 'bg-ok/12 text-ok border-ok/30', warn: 'bg-warn/12 text-warn border-warn/30', err: 'bg-err/12 text-err border-err/30', accent: 'bg-accent/12 text-accent border-accent/30' }[tone];
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium', t, className)}>{children}</span>;
}

export function Notice({ tone = 'info', title, children, className }: { tone?: 'info' | 'warn' | 'err' | 'ok'; title?: ReactNode; children?: ReactNode; className?: string }) {
  const Icon = { info: Info, warn: AlertTriangle, err: XCircle, ok: CheckCircle2 }[tone];
  const c = { info: 'border-primary/30 bg-primary/8 text-fg', warn: 'border-warn/35 bg-warn/8', err: 'border-err/35 bg-err/8', ok: 'border-ok/35 bg-ok/8' }[tone];
  const ic = { info: 'text-primary', warn: 'text-warn', err: 'text-err', ok: 'text-ok' }[tone];
  return (
    <div className={cx('flex gap-2.5 rounded-lg border px-3 py-2.5 text-sm', c, className)} role={tone === 'err' ? 'alert' : undefined}>
      <Icon size={16} className={cx('mt-0.5 shrink-0', ic)} />
      <div className="min-w-0">
        {title && <div className="font-medium">{title}</div>}
        {children && <div className="text-[13px] text-muted">{children}</div>}
      </div>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: readonly { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cx('flex gap-1 overflow-x-auto rounded-lg border border-line bg-panel2 p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cx('flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition', value === t.id ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:text-fg')}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" className={cx('anim-in flex max-h-[90vh] w-full flex-col rounded-xl border border-line bg-panel shadow-2xl outline-none', wide ? 'max-w-4xl' : 'max-w-lg')}>
        <header className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          <IconButton label="Đóng" onClick={onClose}>
            <X size={16} />
          </IconButton>
        </header>
        <div className="overflow-y-auto p-4">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-4 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
      {icon && <div className="mb-3 text-muted">{icon}</div>}
      <div className="text-sm font-medium">{title}</div>
      {children && <div className="mt-1 max-w-md text-xs text-muted">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, icon, actions }: { title: ReactNode; description?: ReactNode; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start gap-3">
      {icon && <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-accent/25 text-primary">{icon}</div>}
      <div className="min-w-0 flex-1">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Progress({ value, max = 100, tone }: { value: number; max?: number; tone?: 'ok' | 'warn' | 'err' | 'primary' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const c = tone ?? (pct >= 75 ? 'ok' : pct >= 50 ? 'warn' : 'err');
  const bg = { ok: 'bg-ok', warn: 'bg-warn', err: 'bg-err', primary: 'bg-primary' }[c];
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-panel2" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className={cx('h-full rounded-full transition-all', bg)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Grid({ children, cols = 2, className }: { children: ReactNode; cols?: 2 | 3 | 4; className?: string }) {
  const c = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[cols];
  return <div className={cx('grid grid-cols-1 gap-3', c, className)}>{children}</div>;
}
