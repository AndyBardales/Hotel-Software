"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Wrench, CalendarClock, CheckCircle2, UserCheck, Eye, Play, X,
} from "lucide-react";
import { getTareas, updateTarea } from "@/lib/hotel/api/tareas";
import { getPersonalLimpieza } from "@/lib/hotel/api/personal-limpieza";
import type { TareaHabitacionDTO, PersonalLimpiezaDTO } from "@/lib/hotel/types";
import {
  PageHeader, HpButton, StatCard, DataTable, EstadoBadge, SearchBar, EmptyState, SectionCard,
  type Column,
} from "@/components/hotel/ui";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const estadoTareaColors: Record<string, string> = {
  PENDIENTE: "bg-amber-100 text-amber-700 border-amber-200",
  EN_PROGRESO: "bg-blue-100 text-blue-700 border-blue-200",
  COMPLETADA: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

function TareaEstadoBadge({ estado }: { estado: string }) {
  const cls = estadoTareaColors[estado] ?? "bg-slate-100 text-slate-600";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {estado === "PENDIENTE" ? "Pendiente"
        : estado === "EN_PROGRESO" ? "En Progreso"
        : estado === "COMPLETADA" ? "Completada"
        : estado}
    </span>
  );
}

function AsignarPersonalDialog({
  open,
  onOpenChange,
  tarea,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tarea: TareaHabitacionDTO | null;
  onConfirm: (tareaId: string, personalLimpiezaId: string) => void;
}) {
  const [personalLimpiezaId, setPersonalLimpiezaId] = React.useState("");
  const { data: personal = [] } = useQuery({
    queryKey: ["personal-limpieza"],
    queryFn: getPersonalLimpieza,
  });
  const activos = personal.filter((p) => p.estado === "Activo");

  React.useEffect(() => {
    if (open) {
      setPersonalLimpiezaId(tarea?.personalLimpiezaId ?? "");
    }
  }, [open, tarea]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar Personal</DialogTitle>
          <DialogDescription>
            Selecciona el personal de limpieza para la tarea en habitación{" "}
            <strong>{tarea?.habitacion?.numero}</strong>
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Select value={personalLimpiezaId} onValueChange={setPersonalLimpiezaId}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar personal..." />
            </SelectTrigger>
            <SelectContent>
              {activos.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
              ))}
              {activos.length === 0 && (
                <SelectItem value="_none" disabled>No hay personal disponible</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton
            disabled={!personalLimpiezaId}
            onClick={() => { if (tarea) onConfirm(tarea.id, personalLimpiezaId); }}
          >
            Asignar
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CompletarTareaDialog({
  open,
  onOpenChange,
  tarea,
  onConfirm,
  loading,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tarea: TareaHabitacionDTO | null;
  onConfirm: (tareaId: string) => void;
  loading: boolean;
}) {
  if (!tarea) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Completar Tarea</DialogTitle>
          <DialogDescription>
            ¿Estás segura de que deseas marcar como completada la tarea de{" "}
            <strong>{tarea.tipo === "LIMPIEZA" ? "limpieza" : "mantenimiento"}</strong>{" "}
            de la habitación <strong>{tarea.habitacion?.numero}</strong>?
            <br /><br />
            La habitación pasará a estado <strong>Disponible</strong> automáticamente.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="success" loading={loading} onClick={() => onConfirm(tarea.id)}>
            <CheckCircle2 className="h-4 w-4" />
            Completar
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetalleTareaDialog({
  open,
  onOpenChange,
  tarea,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tarea: TareaHabitacionDTO | null;
}) {
  if (!tarea) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Detalle de Tarea</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2 text-sm">
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-500">Habitación</span>
            <span className="font-semibold text-ink-900">{tarea.habitacion?.numero} (Piso {tarea.habitacion?.piso})</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-500">Tipo</span>
            <span className="font-semibold text-ink-900">{tarea.tipo === "LIMPIEZA" ? "Limpieza" : "Mantenimiento"}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-500">Estado</span>
            <TareaEstadoBadge estado={tarea.estado} />
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-500">Personal</span>
            <span className="font-semibold text-ink-900">{tarea.personalLimpieza?.nombre ?? "—"}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-500">Creada</span>
            <span className="text-ink-900">{new Date(tarea.fechaCreacion).toLocaleString("es-PE")}</span>
          </div>
          {tarea.fechaAsignacion && (
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Asignada</span>
              <span className="text-ink-900">{new Date(tarea.fechaAsignacion).toLocaleString("es-PE")}</span>
            </div>
          )}
          {tarea.fechaCompletada && (
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Completada</span>
              <span className="text-ink-900">{new Date(tarea.fechaCompletada).toLocaleString("es-PE")}</span>
            </div>
          )}
          {tarea.descripcion && (
            <div className="flex justify-between pb-2">
              <span className="text-slate-500">Descripción</span>
              <span className="text-ink-900 text-right max-w-[200px]">{tarea.descripcion}</span>
            </div>
          )}
        </div>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cerrar</HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function MantenimientoView() {
  const queryClient = useQueryClient();
  const [filtroTipo, setFiltroTipo] = React.useState("TODAS");
  const [filtroEstado, setFiltroEstado] = React.useState("TODOS");
  const [search, setSearch] = React.useState("");

  const [asignarOpen, setAsignarOpen] = React.useState(false);
  const [completarOpen, setCompletarOpen] = React.useState(false);
  const [detalleOpen, setDetalleOpen] = React.useState(false);
  const [selectedTarea, setSelectedTarea] = React.useState<TareaHabitacionDTO | null>(null);

  const { data: tareas = [], isLoading } = useQuery({
    queryKey: ["tareas-habitacion"],
    queryFn: () => getTareas(),
  });

  const asignarMut = useMutation({
    mutationFn: ({ id, personalLimpiezaId }: { id: string; personalLimpiezaId: string }) =>
      updateTarea(id, { personalLimpiezaId, estado: "EN_PROGRESO" } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tareas-habitacion"] });
      toast.success("Personal asignado correctamente");
      setAsignarOpen(false);
    },
    onError: () => toast.error("Error al asignar personal"),
  });

  const completarMut = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/habitaciones/tareas/${id}/completar`, { method: "PUT" });
      if (!res.ok) throw new Error("Error al completar");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tareas-habitacion"] });
      toast.success("Tarea completada. Habitación disponible.");
      setCompletarOpen(false);
    },
    onError: () => toast.error("Error al completar tarea"),
  });

  const filtered = React.useMemo(() => {
    let items = tareas;
    if (filtroTipo !== "TODAS") items = items.filter((t) => t.tipo === filtroTipo);
    if (filtroEstado !== "TODOS") items = items.filter((t) => t.estado === filtroEstado);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (t) =>
          t.habitacion?.numero.toLowerCase().includes(q) ||
          t.personalLimpieza?.nombre?.toLowerCase().includes(q),
      );
    }
    return items;
  }, [tareas, filtroTipo, filtroEstado, search]);

  const stats = React.useMemo(() => {
    const pendientes = tareas.filter((t) => t.estado === "PENDIENTE").length;
    const enCurso = tareas.filter((t) => t.estado === "EN_PROGRESO").length;
    const hoy = new Date();
    const hoyStr = hoy.toISOString().slice(0, 10);
    const completadasHoy = tareas.filter(
      (t) => t.estado === "COMPLETADA" && t.fechaCompletada?.startsWith(hoyStr),
    ).length;
    return { pendientes, enCurso, completadasHoy };
  }, [tareas]);

  const columns: Column<TareaHabitacionDTO>[] = [
    {
      key: "habitacion",
      header: "Habitación",
      sortable: true,
      render: (r) => (
        <span className="font-semibold text-ink-900">
          {r.habitacion?.numero ?? "—"} <span className="text-xs text-slate-400">P{r.habitacion?.piso}</span>
        </span>
      ),
    },
    {
      key: "tipo",
      header: "Tipo",
      sortable: true,
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-sm">
          {r.tipo === "LIMPIEZA" ? "Limpieza" : "Mantenimiento"}
        </span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      render: (r) => <TareaEstadoBadge estado={r.estado} />,
    },
    {
      key: "personalLimpieza",
      header: "Personal",
      sortable: true,
      render: (r) => (
        <span className="text-sm text-ink-900">{r.personalLimpieza?.nombre ?? "—"}</span>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      className: "text-right",
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <HpButton
            variant="ghost"
            size="sm"
            icon={Eye}
            onClick={() => { setSelectedTarea(r); setDetalleOpen(true); }}
          >
            Ver
          </HpButton>
          {r.estado === "PENDIENTE" && (
            <HpButton
              variant="soft"
              size="sm"
              icon={UserCheck}
              onClick={() => { setSelectedTarea(r); setAsignarOpen(true); }}
            >
              Asignar
            </HpButton>
          )}
          {(r.estado === "EN_PROGRESO" || r.estado === "PENDIENTE") && (
            <HpButton
              variant="success"
              size="sm"
              icon={CheckCircle2}
              onClick={() => { setSelectedTarea(r); setCompletarOpen(true); }}
            >
              Completar
            </HpButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Limpieza y Mantenimiento"
        breadcrumb={["App", "Mantenimiento", "Tareas de Habitación"]}
        description="Gestiona las tareas de limpieza y mantenimiento de habitaciones"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Wrench}
          label="Pendientes"
          value={String(stats.pendientes)}
          tone="warning"
        />
        <StatCard
          icon={Play}
          label="En curso"
          value={String(stats.enCurso)}
          tone="info"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completadas hoy"
          value={String(stats.completadasHoy)}
          tone="success"
        />
      </div>

      <SectionCard>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Tipo:</span>
            <Select value={filtroTipo} onValueChange={setFiltroTipo}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TODAS">Todas</SelectItem>
                <SelectItem value="LIMPIEZA">Limpieza</SelectItem>
                <SelectItem value="MANTENIMIENTO">Mantenimiento</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Estado:</span>
            <Select value={filtroEstado} onValueChange={setFiltroEstado}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TODOS">Todos</SelectItem>
                <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                <SelectItem value="EN_PROGRESO">En Progreso</SelectItem>
                <SelectItem value="COMPLETADA">Completada</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar habitación o personal..." className="flex-1 min-w-[200px]" />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          emptyMessage="No hay tareas registradas"
          pageSize={10}
        />
      </SectionCard>

      <AsignarPersonalDialog
        open={asignarOpen}
        onOpenChange={setAsignarOpen}
        tarea={selectedTarea}
        onConfirm={(tareaId, personalLimpiezaId) => asignarMut.mutate({ id: tareaId, personalLimpiezaId })}
      />

      <CompletarTareaDialog
        open={completarOpen}
        onOpenChange={setCompletarOpen}
        tarea={selectedTarea}
        onConfirm={(id) => completarMut.mutate(id)}
        loading={completarMut.isPending}
      />

      <DetalleTareaDialog
        open={detalleOpen}
        onOpenChange={setDetalleOpen}
        tarea={selectedTarea}
      />
    </div>
  );
}
