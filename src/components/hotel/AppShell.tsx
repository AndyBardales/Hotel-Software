"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useNav, rolAccess, rolLabels, type AppPage } from "@/lib/hotel/store";
import { useQuery } from "@tanstack/react-query";
import { getSucursales } from "@/lib/hotel/api/sucursales";
import { getProductos } from "@/lib/hotel/api/productos";
import {
  Home, Calendar, Bed, Users, Wallet, UserCog, ShoppingCart,
  BarChart3, Settings, Sun, Moon, Banknote, ChevronDown, Menu, X, Package,
  Bell, Search, LogOut, Building2, ChevronRight, Shield, Wrench, AlertTriangle, type LucideIcon,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useTheme } from "@/lib/theme-provider";
import { RolBadge } from "./ui";

interface NavItem {
  page: AppPage;
  label: string;
  icon: LucideIcon;
  children?: { page: AppPage; label: string }[];
}

const navItems: NavItem[] = [
  { page: "dashboard", label: "Dashboard", icon: Home },
  {
    page: "reservas", label: "Reservas", icon: Calendar,
    children: [
      { page: "reservas", label: "Lista de Reservas" },
      { page: "reservas-nueva", label: "Nueva Reserva" },
    ],
  },
  {
    page: "rooms-tipos", label: "Alojamiento", icon: Bed,
    children: [
      { page: "rooms", label: "Habitaciones" },
      { page: "rooms-tipos", label: "Tipos de Habitación" },
      { page: "rooms-tarifas", label: "Tarifas" },
      { page: "caracteristicas", label: "Características" },
    ],
  },
  { page: "clientes", label: "Clientes", icon: Users },
  {
    page: "inventario-productos", label: "Inventario", icon: Package,
    children: [
      { page: "inventario-productos", label: "Productos" },
      { page: "inventario-alertas", label: "Alertas de Stock" },
      { page: "inventario-categorias", label: "Categorías" },
      { page: "inventario-unidades", label: "Unidades" },
    ],
  },
  {
    page: "caja", label: "Caja", icon: Wallet,
    children: [
      { page: "caja", label: "Movimientos" },
      { page: "caja-cajas", label: "Cajas" },
    ],
  },
  {
    page: "compras", label: "Compras", icon: ShoppingCart,
    children: [
      { page: "compras", label: "Órdenes de Compra" },
      { page: "compras-proveedores", label: "Proveedores" },
    ],
  },
  { page: "ventas", label: "Ventas", icon: Banknote },
  { page: "reportes", label: "Reportes", icon: BarChart3 },
  {
    page: "mantenimiento-tareas", label: "Mantenimiento", icon: Wrench,
    children: [
      { page: "mantenimiento-tareas", label: "Tareas de Habitación" },
      { page: "mantenimiento-personal", label: "Personal de Limpieza" },
    ],
  },
  { page: "temporadas", label: "Temporadas", icon: Sun },
  { page: "settings", label: "Configuración", icon: Settings },
  { page: "admin", label: "Administración", icon: Shield },
];

function NavGroup({ item }: { item: NavItem }) {
  const { appPage, goApp, rol, sidebarCollapsed } = useNav();
  const access = rolAccess[rol] ?? rolAccess["ADMIN_HOTEL"] ?? [];
  const hasAccess = access.includes(item.page);
  const isActive =
    item.children
      ? item.children.some((c) => c.page === appPage)
      : appPage === item.page;
  const [open, setOpen] = React.useState(isActive);

  if (!hasAccess) return null;

  if (!item.children) {
    return (
      <button
        onClick={() => goApp(item.page)}
        className={cn(
          "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
          isActive
            ? "bg-flame-600 text-white shadow-lg shadow-flame-600/20"
            : "text-slate-300 hover:bg-ink-800 hover:text-white",
          sidebarCollapsed && "justify-center px-0"
        )}
        title={sidebarCollapsed ? item.label : undefined}
      >
        {isActive && !sidebarCollapsed && (
          <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-flame-400" />
        )}
        <item.icon className="h-5 w-5 shrink-0" strokeWidth={2} />
        {!sidebarCollapsed && <span>{item.label}</span>}
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={() => !sidebarCollapsed && setOpen((o) => !o)}
        className={cn(
          "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          isActive ? "text-white" : "text-slate-300 hover:bg-ink-800 hover:text-white",
          sidebarCollapsed && "justify-center px-0"
        )}
        title={sidebarCollapsed ? item.label : undefined}
      >
        <item.icon className="h-5 w-5 shrink-0" strokeWidth={2} />
        {!sidebarCollapsed && (
          <>
            <span className="flex-1 text-left">{item.label}</span>
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
            />
          </>
        )}
      </button>
      {!sidebarCollapsed && open && (
        <div className="ml-4 mt-1 space-y-0.5 border-l border-ink-700 pl-3">
          {item.children.map((child) => {
            const childActive = appPage === child.page;
            if (!access.includes(child.page)) return null;
            return (
              <button
                key={child.page}
                onClick={() => goApp(child.page)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  childActive
                    ? "bg-flame-600/20 text-flame-400"
                    : "text-slate-400 hover:bg-ink-800 hover:text-white"
                )}
              >
                <ChevronRight className="h-3 w-3" />
                {child.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SidebarContent() {
  const { rol, sidebarCollapsed, user } = useNav();
  return (
    <div className="flex h-full flex-col bg-ink-950">
      {/* Logo */}
      <div className={cn("flex items-center gap-3 border-b border-ink-800 px-5 py-5", sidebarCollapsed && "justify-center px-0")}>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-flame-500 to-flame-600 shadow-lg shadow-flame-600/30">
          <Bed className="h-6 w-6 text-white" strokeWidth={2.2} />
        </div>
        {!sidebarCollapsed && (
          <div>
            <p className="font-display text-lg font-bold leading-none text-white">Hotel PE</p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-flame-400">Grupo LP</p>
          </div>
        )}
      </div>

      {/* User card */}
      {!sidebarCollapsed && user && (
        <div className="mx-3 mt-4 rounded-xl border border-ink-800 bg-ink-900/60 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-flame-500 to-flame-600 font-display text-sm font-bold text-white">
              {user.name.split(" ").slice(0, 2).map((s) => s[0]).join("").toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-400">{rolLabels[rol]}</p>
            </div>
          </div>
          <div className="mt-2 flex justify-center">
            <RolBadge rol={rol} />
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin px-3 py-4" aria-label="Navegación principal">
        {navItems.map((item) => (
          <NavGroup key={item.page} item={item} />
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="space-y-1 border-t border-ink-800 p-3">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-red-900/30 hover:text-red-300",
            sidebarCollapsed && "justify-center px-0"
          )}
          title={sidebarCollapsed ? "Cerrar Sesión" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" strokeWidth={2} />
          {!sidebarCollapsed && <span>Cerrar Sesión</span>}
        </button>
      </div>
    </div>
  );
}

function ThemeToggle() {
  const { resolved, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-9 w-9" />;
  return (
    <button
      onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-ink-800"
      aria-label="Cambiar tema"
    >
      {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    sidebarCollapsed, toggleSidebar, mobileSidebarOpen, setMobileSidebar,
    rol, user, branchIndex, setBranch, appPage,
  } = useNav();

  const { data: branches = [] } = useQuery({
    queryKey: ["sucursales"],
    queryFn: getSucursales,
  });

  const { data: alertasProductos = [] } = useQuery({
    queryKey: ["productos"],
    queryFn: getProductos,
    refetchInterval: 30_000,
  });
  const lowStockCount = alertasProductos.filter((p) => p.stock <= p.stockMinimo).length;

  const [branchOpen, setBranchOpen] = React.useState(false);
  const availableBranches = user?.sucursalId
    ? branches.filter((b) => b.id === user.sucursalId)
    : branches;
  const branch = availableBranches[branchIndex] ?? availableBranches[0];

  const pageLabels: Record<AppPage, string> = {
    dashboard: "Dashboard",
    reservas: "Reservas",
    "reservas-nueva": "Nueva Reserva",
    rooms: "Habitaciones",
    "rooms-tipos": "Tipos de Habitación",
    "rooms-tarifas": "Tarifas",
    caracteristicas: "Características",
    clientes: "Clientes",
    caja: "Caja",
    "caja-cajas": "Cajas",
    "inventario-productos": "Productos",
    "inventario-alertas": "Alertas de Stock",
    "inventario-categorias": "Categorías",
    "inventario-unidades": "Unidades",
    settings: "Configuración",
    compras: "Compras",
    "compras-proveedores": "Proveedores",
    ventas: "Ventas",
    reportes: "Reportes",
    temporadas: "Temporadas",
    staff: "Personal",
    "mantenimiento-tareas": "Tareas de Habitación",
    "mantenimiento-personal": "Personal de Limpieza",
    admin: "Administración",
  };

  return (
    <div className="flex min-h-screen bg-bg-light">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden transition-all duration-300 lg:block",
          sidebarCollapsed ? "w-20" : "w-72"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileSidebar(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-in">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main */}
      <div className={cn("flex min-h-screen flex-1 flex-col", sidebarCollapsed ? "lg:pl-20" : "lg:pl-72")}>
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md dark:border-ink-700 dark:bg-ink-900/80 sm:px-6">
          <button
            onClick={() => setMobileSidebar(true)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-ink-800 lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            onClick={toggleSidebar}
            className="hidden h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-ink-800 lg:flex"
            aria-label="Colapsar menú"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-1.5 text-sm sm:flex">
            <span className="text-slate-400 dark:text-slate-500">App</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
            <span className="font-semibold text-ink-900 dark:text-slate-100">{pageLabels[appPage]}</span>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {/* Theme toggle */}
            <ThemeToggle />

            {/* Branch selector */}
            {rol === "SUPER_ADMIN" ? (
              <div className="relative">
                <button
                  onClick={() => setBranchOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-900 transition-colors hover:bg-slate-50 dark:border-ink-700 dark:bg-ink-800 dark:text-slate-100 dark:hover:bg-ink-700"
                >
                  <Building2 className="h-4 w-4 text-flame-600" />
                  <span className="hidden sm:inline">{branch?.ciudad ?? "Sucursal"}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
                {branchOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setBranchOpen(false)} />
                    <div className="absolute right-0 z-20 mt-1 w-56 animate-fade-in overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-ink-700 dark:bg-ink-800">
                      {availableBranches.map((b, i) => (
                        <button
                          key={b.id}
                          onClick={() => { setBranch(i); setBranchOpen(false); }}
                          className={cn(
                            "flex w-full items-start gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-flame-50 dark:hover:bg-ink-700",
                            i === branchIndex && "bg-flame-50 dark:bg-ink-700"
                          )}
                        >
                          <Building2 className="mt-0.5 h-3.5 w-3.5 text-flame-600" />
                          <div>
                            <p className="font-semibold text-ink-900 dark:text-slate-100">{b.ciudad}</p>
                            <p className="text-slate-400 dark:text-slate-400">{b.nombre}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-ink-800 dark:text-slate-300 sm:flex">
                <Building2 className="h-4 w-4 text-flame-600" />
                {branch?.ciudad ?? "Sucursal"}
              </div>
            )}

            <button
              onClick={() => { if (lowStockCount > 0) goApp("inventario-alertas"); }}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-ink-800"
              aria-label="Notificaciones"
            >
              <Bell className="h-5 w-5" strokeWidth={2} />
              {lowStockCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-flame-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-ink-900">
                  {lowStockCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-flame-600 focus:px-4 focus:py-2 focus:text-white">
            Saltar al contenido
          </a>
          {children}
        </main>
      </div>
    </div>
  );
}
