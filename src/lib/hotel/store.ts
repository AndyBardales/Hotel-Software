"use client";

import { create } from "zustand";

export type AppPage =
  | "dashboard"
  | "reservas"
  | "reservas-nueva"
  | "rooms"
  | "rooms-tipos"
  | "rooms-tarifas"
  | "caracteristicas"
  | "clientes"
  | "caja"
  | "caja-cajas"
  | "staff"
  | "settings"
  | "compras"
  | "compras-proveedores"
  | "ventas"
  | "inventario-productos"
  | "inventario-alertas"
  | "inventario-categorias"
  | "inventario-unidades"
  | "reportes"
  | "temporadas"
  | "admin"
  | "mantenimiento-tareas"
  | "mantenimiento-personal";

export type PublicPage = "home" | "habitaciones" | "detalle" | "reservar" | "registro-cliente" | "ingreso-cliente";
export type AuthPage = "login" | "register" | "token";
export type View = "public" | "auth" | "app";
export type RolNombre = "SUPER_ADMIN" | "ADMIN_HOTEL" | "RECEPCIONISTA" | "VENTAS" | "COMPRAS" | "MANTENIMIENTO";

interface UserInfo {
  id: string;
  name: string;
  email: string;
  rolNombre: RolNombre;
  empresaId: string | null;
  sucursalId: string | null;
}

export interface ClientInfo {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  tipoDoc: string;
  documento: string | null;
}

interface NavState {
  view: View;
  appPage: AppPage;
  publicPage: PublicPage;
  authPage: AuthPage;
  rol: RolNombre;
  branchIndex: number;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  selectedRoomType: string;
  selectedRoom: string;
  user: UserInfo | null;
  cliente: ClientInfo | null;
  setView: (v: View) => void;
  goApp: (p: AppPage) => void;
  goPublic: (p: PublicPage) => void;
  goAuth: (p: AuthPage) => void;
  setUser: (u: UserInfo | null) => void;
  setBranch: (i: number) => void;
  toggleSidebar: () => void;
  setMobileSidebar: (open: boolean) => void;
  setSelectedRoomType: (id: string) => void;
  setSelectedRoom: (id: string) => void;
  setCliente: (c: ClientInfo | null) => void;
  logoutCliente: () => void;
}

export const useNav = create<NavState>((set) => ({
  view: "public",
  appPage: "dashboard",
  publicPage: "home",
  authPage: "login",
  rol: "SUPER_ADMIN",
  branchIndex: 0,
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  selectedRoomType: "th1",
  selectedRoom: "h301",
  user: null,
  cliente: null,
  setView: (v) => set({ view: v }),
  goApp: (p) => set({ view: "app", appPage: p, mobileSidebarOpen: false }),
  goPublic: (p) => set({ view: "public", publicPage: p }),
  goAuth: (p) => set({ view: "auth", authPage: p }),
  setUser: (u) => set({ user: u, rol: u?.rolNombre ?? "SUPER_ADMIN" }),
  setBranch: (i) => set({ branchIndex: i }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setMobileSidebar: (open) => set({ mobileSidebarOpen: open }),
  setSelectedRoomType: (id) => set({ selectedRoomType: id }),
  setSelectedRoom: (id) => set({ selectedRoom: id }),
  setCliente: (c) => {
    if (c) sessionStorage.setItem("cliente", JSON.stringify(c));
    else sessionStorage.removeItem("cliente");
    set({ cliente: c });
  },
  logoutCliente: () => {
    sessionStorage.removeItem("cliente");
    set({ cliente: null });
  },
}));

export const rolLabels: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN_HOTEL: "Admin Hotel",
  RECEPCIONISTA: "Recepcionista",
  VENTAS: "Ventas",
  COMPRAS: "Compras",
  MANTENIMIENTO: "Mantenimiento",
};

export const rolColors: Record<string, string> = {
  SUPER_ADMIN: "bg-flame-600 text-white",
  ADMIN_HOTEL: "bg-hp-info text-white",
  RECEPCIONISTA: "bg-hp-success text-white",
  VENTAS: "bg-purple-600 text-white",
  COMPRAS: "bg-hp-warning text-white",
  MANTENIMIENTO: "bg-slate-600 text-white",
};

export const rolAccess: Record<string, AppPage[]> = {
  SUPER_ADMIN: [
    "dashboard", "reservas", "reservas-nueva", "rooms", "rooms-tipos", "rooms-tarifas",
    "caracteristicas", "clientes", "caja", "caja-cajas", "settings", "compras",
    "compras-proveedores", "ventas", "inventario-productos", "inventario-alertas", "inventario-categorias",
    "inventario-unidades", "reportes", "temporadas", "admin", "mantenimiento-tareas", "mantenimiento-personal",
  ],
  ADMIN_HOTEL: [
    "dashboard", "reservas", "reservas-nueva", "rooms", "rooms-tipos", "rooms-tarifas",
    "caracteristicas", "clientes", "caja", "caja-cajas", "compras", "compras-proveedores", "ventas",
    "inventario-productos", "inventario-alertas", "inventario-categorias", "inventario-unidades", "reportes", "temporadas", "mantenimiento-tareas", "mantenimiento-personal",
  ],
  RECEPCIONISTA: ["dashboard", "reservas", "reservas-nueva", "clientes", "caja", "rooms-tipos"],
  VENTAS: ["dashboard", "ventas", "clientes"],
  COMPRAS: ["dashboard", "compras", "compras-proveedores", "inventario-productos", "inventario-alertas", "inventario-categorias", "inventario-unidades", "settings"],
  MANTENIMIENTO: ["mantenimiento-tareas", "mantenimiento-personal", "rooms-tipos", "rooms-tarifas", "caracteristicas", "temporadas", "settings"],
};
