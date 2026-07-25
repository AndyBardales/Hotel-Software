"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  Check, ChevronRight, ChevronLeft, Search, X, TrendingUp, TrendingDown,
  Bell, Home, Calendar, Bed, Users, Wallet, UserCog, ShoppingCart,
  BarChart3, Settings, Sun, Banknote, ArrowUpRight, ArrowDownRight,
  type LucideIcon,
} from "lucide-react";
import type {
  ReservaEstado, EstadoHabitacion, RolUsuario,
} from "@/lib/hotel/types";
import { rolLabels, rolColors } from "@/lib/hotel/store";

/* ------------------------------------------------------------------ */
/* StatusBadge — handles reserva, habitación, transacción & rol states */
/* ------------------------------------------------------------------ */
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
        warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
        error: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        errorDark: "bg-red-900/30 text-red-300",
        info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        neutral: "bg-slate-100 text-slate-600 dark:bg-ink-800 dark:text-slate-400",
        flame: "bg-flame-200 text-flame-600 dark:bg-flame-900/30 dark:text-flame-400",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
);

export function StatusBadge({
  tone,
  children,
  className,
}: {
  tone: VariantProps<typeof badgeVariants>["tone"];
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn(badgeVariants({ tone }), className)}>{children}</span>;
}

const reservaEstadoConfig: Record<
  ReservaEstado,
  { tone: VariantProps<typeof badgeVariants>["tone"]; label: string }
> = {
  PENDIENTE: { tone: "warning", label: "Pendiente" },
  CONFIRMADA: { tone: "info", label: "Confirmada" },
  CHECK_IN: { tone: "success", label: "Check-In" },
  CHECK_OUT: { tone: "neutral", label: "Check-Out" },
  CANCELADA: { tone: "error", label: "Cancelada" },
  NO_SHOW: { tone: "errorDark", label: "No-Show" },
};

export function ReservaEstadoBadge({ estado }: { estado: ReservaEstado }) {
  const cfg = reservaEstadoConfig[estado];
  return <StatusBadge tone={cfg.tone}>{cfg.label}</StatusBadge>;
}

const habEstadoConfig: Record<
  EstadoHabitacion,
  { tone: VariantProps<typeof badgeVariants>["tone"]; label: string }
> = {
  DISPONIBLE: { tone: "success", label: "Disponible" },
  OCUPADA: { tone: "error", label: "Ocupada" },
  RESERVADA: { tone: "info", label: "Reservada" },
  LIMPIEZA: { tone: "warning", label: "Limpieza" },
  MANTENIMIENTO: { tone: "warning", label: "Mantenimiento" },
};

export function HabitacionEstadoBadge({ estado }: { estado: string }) {
  const cfg = habEstadoConfig[estado as EstadoHabitacion] ?? { tone: "neutral" as const, label: estado };
  return <StatusBadge tone={cfg.tone}>{cfg.label}</StatusBadge>;
}

export function RolBadge({ rol }: { rol: RolUsuario }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", rolColors[rol])}>
      {rolLabels[rol]}
    </span>
  );
}

export function EstadoBadge({ estado }: { estado: string }) {
  const tone: VariantProps<typeof badgeVariants>["tone"] =
    estado === "Activo" || estado === "PAGADA" ? "success"
    : estado === "Inactivo" || estado === "CANCELADA" ? "error"
    : estado === "PENDIENTE" ? "warning" : "neutral";
  return <StatusBadge tone={tone}>{estado}</StatusBadge>;
}

/* ------------------------------------------------------------------ */
/* Button — Hotel PE variant system                                     */
/* ------------------------------------------------------------------ */
const hpButton = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary: "bg-flame-600 text-white hover:bg-flame-500 shadow-sm hover:shadow-md hover:shadow-flame-500/20",
        success: "bg-hp-success text-white hover:bg-emerald-600 shadow-sm",
        danger: "bg-hp-error text-white hover:bg-red-700 shadow-sm",
        ghost: "bg-transparent text-ink-800 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-ink-800",
        outline: "border border-slate-300 bg-white text-ink-800 hover:bg-slate-50 hover:border-slate-400 dark:border-ink-700 dark:bg-ink-800 dark:text-slate-100 dark:hover:bg-ink-700 dark:hover:border-ink-600",
        dark: "bg-ink-900 text-white hover:bg-ink-800",
        soft: "bg-flame-50 text-flame-600 hover:bg-flame-100 dark:bg-flame-900/20 dark:text-flame-400 dark:hover:bg-flame-900/30",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface HpButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof hpButton> {
  icon?: LucideIcon;
  loading?: boolean;
}

export const HpButton = React.forwardRef<HTMLButtonElement, HpButtonProps>(
  ({ className, variant, size, icon: Icon, loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(hpButton({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          Icon && <Icon className="h-4 w-4" strokeWidth={2} />
        )}
        {children}
      </button>
    );
  }
);
HpButton.displayName = "HpButton";

/* ------------------------------------------------------------------ */
/* StatCard — dashboard metric card                                     */
/* ------------------------------------------------------------------ */
export const StatCard = React.memo(function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  trend,
  tone = "flame",
  subtitle,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
  tone?: "flame" | "success" | "info" | "warning" | "purple";
  subtitle?: string;
}) {
  const toneMap = {
    flame: "bg-flame-50 text-flame-600",
    success: "bg-emerald-50 text-emerald-600",
    info: "bg-blue-50 text-blue-600",
    warning: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-ink-700 dark:bg-ink-800">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", toneMap[tone])}>
          <Icon className="h-6 w-6" strokeWidth={2} />
        </div>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
              trend === "up" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"
            )}
          >
            {trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {delta}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="font-display text-3xl font-bold tracking-tight text-ink-900 dark:text-slate-100">{value}</p>
        <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {subtitle && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>}
      </div>
      <div className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-gradient-to-br from-flame-50 to-transparent opacity-0 transition-opacity group-hover:opacity-100 dark:from-flame-500/10" />
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* SearchBar — debounced search                                         */
/* ------------------------------------------------------------------ */
export function SearchBar({
  value,
  onChange,
  placeholder = "Buscar...",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [local, setLocal] = React.useState(value);
  React.useEffect(() => setLocal(value), [value]);
  React.useEffect(() => {
    const t = setTimeout(() => onChange(local), 350);
    return () => clearTimeout(t);
  }, [local, onChange]);
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={2} />
      <input
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-9 text-sm text-ink-900 placeholder:text-slate-400 transition-colors focus:border-flame-600 focus:outline-none focus:ring-2 focus:ring-flame-600/20 dark:border-ink-700 dark:bg-ink-800 dark:text-slate-100 dark:placeholder:text-slate-500"
      />
      {local && (
        <button
          onClick={() => setLocal("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-ink-700 dark:hover:text-slate-300"
          aria-label="Limpiar búsqueda"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PageHeader — admin page title + breadcrumb + actions                 */
/* ------------------------------------------------------------------ */
export function PageHeader({
  title,
  breadcrumb,
  description,
  actions,
}: {
  title: string;
  breadcrumb: string[];
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500" aria-label="Breadcrumb">
          {breadcrumb.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              <span className={i === breadcrumb.length - 1 ? "font-medium text-slate-600 dark:text-slate-300" : ""}>{b}</span>
            </span>
          ))}
        </nav>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-slate-100 sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stepper — multi-step flow                                            */
/* ------------------------------------------------------------------ */
export function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div className="w-full">
      <div className="flex items-center">
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-300",
                    done && "border-hp-success bg-hp-success text-white",
                    active && "border-flame-600 bg-flame-600 text-white shadow-lg shadow-flame-600/30 scale-110",
                    !done && !active && "border-slate-300 bg-white text-slate-400 dark:border-ink-700 dark:bg-ink-800 dark:text-slate-500"
                  )}
                >
                  {done ? <Check className="h-5 w-5" strokeWidth={3} /> : i + 1}
                </div>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block",
                    active ? "text-flame-600" : done ? "text-emerald-600" : "text-slate-400 dark:text-slate-500"
                  )}
                >
                  {step}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="mx-2 h-0.5 flex-1 rounded-full bg-slate-200">
                  <div
                    className={cn("h-full rounded-full bg-hp-success transition-all duration-500", done ? "w-full" : "w-0")}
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

/* ------------------------------------------------------------------ */
/* DataTable — generic sortable table with pagination                   */
/* ------------------------------------------------------------------ */
export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

export const DataTable = React.memo(function DataTable<T extends { id?: string }>({
  columns,
  data,
  pageSize = 8,
  emptyMessage = "No hay registros para mostrar",
}: {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
  emptyMessage?: string;
}) {
  const [page, setPage] = React.useState(1);
  const [sortKey, setSortKey] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");

  React.useEffect(() => setPage(1), [data.length]);

  const sorted = React.useMemo(() => {
    if (!sortKey) return data;
    const copy = [...data];
    copy.sort((a: any, b: any) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") return sortDir === "asc" ? av - bv : bv - av;
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [data, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageData = sorted.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-ink-700 dark:bg-ink-800">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-flame-50/60 dark:border-ink-700 dark:bg-flame-900/20">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn("px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-flame-600 dark:text-flame-400", col.className)}
                >
                  {col.sortable ? (
                    <button
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-flame-500"
                    >
                      {col.header}
                      <span className="text-slate-400 dark:text-slate-500">
                        {sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
                      </span>
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-ink-700">
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                    {emptyMessage}
                  </div>
                </td>
              </tr>
            ) : (
              pageData.map((row, index) => (
                <tr key={row.id ?? `row-${index}`} className="transition-colors hover:bg-flame-50/40 dark:hover:bg-flame-900/10">
                  {columns.map((col) => (
                    <td key={col.key} className={cn("px-4 py-3 text-ink-900 dark:text-slate-100", col.className)}>
                      {col.render ? col.render(row) : (row as any)[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 dark:border-ink-700 dark:bg-ink-900/60 sm:flex-row">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Mostrando <span className="font-semibold text-ink-900 dark:text-slate-100">{pageData.length}</span> de{" "}
          <span className="font-semibold text-ink-900 dark:text-slate-100">{sorted.length}</span> registros
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:bg-white disabled:opacity-40 dark:border-ink-700 dark:text-slate-400 dark:hover:bg-ink-700"
            aria-label="Página anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {Array.from({ length: totalPages }).slice(0, 5).map((_, i) => {
            const p = i + 1;
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  "flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors",
                  page === p ? "bg-flame-600 text-white" : "border border-slate-300 text-slate-600 hover:bg-white dark:border-ink-700 dark:text-slate-400 dark:hover:bg-ink-700"
                )}
              >
                {p}
              </button>
            );
          })}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:bg-white disabled:opacity-40 dark:border-ink-700 dark:text-slate-400 dark:hover:bg-ink-700"
            aria-label="Página siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* EmptyState                                                          */
/* ------------------------------------------------------------------ */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-ink-700 dark:bg-ink-800">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-flame-50 text-flame-500 dark:bg-flame-900/20 dark:text-flame-400">
        <Icon className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SectionCard — wrapper card with title                                */
/* ------------------------------------------------------------------ */
export const SectionCard = React.memo(function SectionCard({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white shadow-sm dark:border-ink-700 dark:bg-ink-800", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-ink-700">
          <div>
            {title && <h3 className="font-display text-base font-semibold text-ink-900 dark:text-slate-100">{title}</h3>}
            {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </div>
  );
});

/* Re-export icons used in nav for convenience */
export {
  Bell, Home, Calendar, Bed, Users, Wallet, UserCog, ShoppingCart,
  BarChart3, Settings, Sun, Banknote, ArrowUpRight, ArrowDownRight,
};
