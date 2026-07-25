"use client";

import dynamic from "next/dynamic";
import { useNav, rolAccess } from "@/lib/hotel/store";
import { AppShell } from "@/components/hotel/AppShell";
import type { AppPage } from "@/lib/hotel/store";
import { SessionLoader } from "@/components/SessionLoader";

const PublicPortal = dynamic(() => import("@/components/hotel/views/public/PublicPortal"), { ssr: false });
const AuthView = dynamic(() => import("@/components/hotel/views/auth/AuthView").then((m) => ({ default: m.AuthView })), { ssr: false });
const DashboardView = dynamic(() => import("@/components/hotel/views/app/DashboardView").then((m) => ({ default: m.DashboardView })), { ssr: false });
const ReservasView = dynamic(() => import("@/components/hotel/views/app/ReservasView"), { ssr: false });
const NuevaReservaView = dynamic(() => import("@/components/hotel/views/app/NuevaReservaView"), { ssr: false });
const RoomsView = dynamic(() => import("@/components/hotel/views/app/RoomsView"), { ssr: false });
const TiposHabitacionView = dynamic(() => import("@/components/hotel/views/app/TiposHabitacionView"), { ssr: false });
const TarifasView = dynamic(() => import("@/components/hotel/views/app/TarifasView"), { ssr: false });
const CaracteristicasView = dynamic(() => import("@/components/hotel/views/app/CaracteristicasView"), { ssr: false });
const ClientesView = dynamic(() => import("@/components/hotel/views/app/ClientesView"), { ssr: false });
const CajaView = dynamic(() => import("@/components/hotel/views/app/CajaView"), { ssr: false });
const CajasCrudView = dynamic(() => import("@/components/hotel/views/app/CajasCrudView"), { ssr: false });
const PersonalView = dynamic(() => import("@/components/hotel/views/app/PersonalView"), { ssr: false });
const ConfiguracionView = dynamic(() => import("@/components/hotel/views/app/ConfiguracionView"), { ssr: false });
const ComprasView = dynamic(() => import("@/components/hotel/views/app/ComprasView"), { ssr: false });
const ProveedoresCrudView = dynamic(() => import("@/components/hotel/views/app/ProveedoresCrudView"), { ssr: false });
const ProductosCrudView = dynamic(() => import("@/components/hotel/views/app/ProductosCrudView"), { ssr: false });
const StockAlertasView = dynamic(() => import("@/components/hotel/views/app/StockAlertasView"), { ssr: false });
const CategoriasCrudView = dynamic(() => import("@/components/hotel/views/app/CategoriasCrudView"), { ssr: false });
const UnidadesCrudView = dynamic(() => import("@/components/hotel/views/app/UnidadesCrudView"), { ssr: false });
const VentasView = dynamic(() => import("@/components/hotel/views/app/VentasView"), { ssr: false });
const ReportesView = dynamic(() => import("@/components/hotel/views/app/ReportesView"), { ssr: false });
const TemporadasView = dynamic(() => import("@/components/hotel/views/app/TemporadasView"), { ssr: false });
const AdminView = dynamic(() => import("@/components/hotel/views/app/AdminView"), { ssr: false });
const MantenimientoView = dynamic(() => import("@/components/hotel/views/app/MantenimientoView"), { ssr: false });
const PersonalLimpiezaView = dynamic(() => import("@/components/hotel/views/app/PersonalLimpiezaView"), { ssr: false });

const appViews: Record<AppPage, React.ComponentType> = {
  dashboard: DashboardView,
  reservas: ReservasView,
  "reservas-nueva": NuevaReservaView,
  rooms: RoomsView,
  "rooms-tipos": TiposHabitacionView,
  "rooms-tarifas": TarifasView,
  caracteristicas: CaracteristicasView,
  clientes: ClientesView,
  caja: CajaView,
  "caja-cajas": CajasCrudView,
  staff: PersonalView,
  settings: ConfiguracionView,
  compras: ComprasView,
  "compras-proveedores": ProveedoresCrudView,
  "inventario-productos": ProductosCrudView,
  "inventario-alertas": StockAlertasView,
  "inventario-categorias": CategoriasCrudView,
  "inventario-unidades": UnidadesCrudView,
  ventas: VentasView,
  reportes: ReportesView,
  temporadas: TemporadasView,
  admin: AdminView,
  "mantenimiento-tareas": MantenimientoView,
  "mantenimiento-personal": PersonalLimpiezaView,
};

function AppRouter() {
  const { appPage, rol } = useNav();
  const access = rolAccess[rol] ?? rolAccess["ADMIN_HOTEL"] ?? [];
  const effectivePage: AppPage = access.includes(appPage) ? appPage : "dashboard";
  const View = appViews[effectivePage] ?? DashboardView;
  return (
    <AppShell>
      <div key={effectivePage} className="animate-fade-in">
        <View />
      </div>
    </AppShell>
  );
}

export default function Home() {
  const { view } = useNav();

  return (
    <SessionLoader>
      {view === "public" && <PublicPortal />}
      {view === "auth" && <AuthView />}
      {view === "app" && <AppRouter />}
    </SessionLoader>
  );
}
