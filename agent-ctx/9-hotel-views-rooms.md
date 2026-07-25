# Task 9 — HABITACIONES Admin Views + TEMPORADAS

## Agent
hotel-views-rooms (subagent)

## Task
Build 4 admin view files for the Hotel PE SPA, rendered inside AppShell:
- `src/components/hotel/views/app/TiposHabitacionView.tsx`
- `src/components/hotel/views/app/TarifasView.tsx`
- `src/components/hotel/views/app/CaracteristicasView.tsx`
- `src/components/hotel/views/app/TemporadasView.tsx`

## Reference Context (from previous agents)
- `/agent-ctx/10-a-hotel-views-ops.md` — established ComprasView pattern (PageHeader + filters + DataTable + Dialog/AlertDialog + sonner toast, form-on-Dialog with `initial` prop for create/edit reuse).
- `src/lib/hotel/store.ts` — `useNav` store exposes `branchIndex`, `rol`.
- `src/lib/hotel/data.ts` — `tiposHabitacion`, `tarifas`, `caracteristicas`, `temporadas`, `branches`, `formatSol`.
- `src/components/hotel/ui.tsx` — `PageHeader`, `HpButton` (7 variants × 4 sizes), `EstadoBadge` (Activo/Inactivo/PENDIENTE), `StatusBadge` (tone-based), `DataTable<T>` (sortable + paginated, `Column<T>` interface), `SearchBar` (debounced), `EmptyState`.
- shadcn primitives available: dialog, alert-dialog, input, label, textarea, switch, select.

## Work Log
- Inspected infrastructure and ComprasView to follow the established patterns (filter chips component, form dialog with `initial` prop for edit reuse, AlertDialog deletes with "no se puede deshacer" messaging).
- **TiposHabitacionView** (21 KB): Card-grid layout (1/2/3 cols) with framer-motion stagger. Each card: h-44 image with gradient overlay + top-left numCamas/baño chips + top-right EstadoBadge; body with nombre (font-display), 2-line clamp descripcion, Users capacity row, numCamas+banoPrivado row, caracteristicas chips (max 5 + "+N" overflow), precioBase (font-mono-tok flame-600 "S/ xxx / noche"); footer Editar (Pencil ghost) + Eliminar (Trash2 danger→AlertDialog). Filters: SearchBar + sucursal select + estado chips. New/Edit form dialog with multi-select caracteristica chips (toggle, flame-600 active).
- **TarifasView** (17 KB): DataTable with 6 columns (Tipo, Temporada, Sucursal, Precio/noche, Estado, Acciones). Summary strip "{n} tarifas · {activas} activas · {inactivas} inactivas". 4-column filter toolbar (sucursal + tipo + temporada + estado chips). Form dialog with selects pulled from tiposHabitacion and temporadas.
- **CaracteristicasView** (9 KB): Clean simple DataTable. SearchBar + 3 columns (Nombre with Sparkles icon, Estado, Acciones). Form dialog minimal (nombre + estado Switch).
- **TemporadasView** (18 KB): Grid 1/2 cards with visual timeline bar. Each card: header (CalendarDays icon + nombre + sucursal chip + StatusBadge) → timeline bar (bg-slate-100 track + gradient fill: emerald for activa, flame for próxima, slate for pasada; live progress for activa season based on current date within range) → inicio/fin labels (DD MMM via date-fns es locale) → duration (differenceInCalendarDays + 1) → footer Editar/Eliminar. Filters: sucursal select + estado chips (Todas/Activa/Próxima/Finalizada). Form dialog with date inputs + live duration preview chip. Estado auto-recomputed on create/edit from date comparison.
- All deletes use shadcn AlertDialog with "no se puede deshacer" messaging + danger action button. All submits use `toast.success` from sonner. Plain `<img loading="lazy">` for tipo images. date-fns v4 with es locale for date formatting.
- Removed unused `cn` import from CaracteristicasView to keep lint clean.

## Verification
- `bun run lint` → exit 0 (no errors, no warnings)
- Dev server (`dev.log`) shows continuous successful compiles after file writes (no errors)

## Stage Summary
All 4 view files created successfully and lint-clean. Each follows the Hotel PE design system (flame-600 primary, hp-* semantic colors, font-mono-tok for prices/codes, font-display for headings). Cards use consistent hover-lift + shadow. Dialogs are reusable for create+edit via `initial` prop. Ready to wire into AppShell view router using appPage values: `rooms-tipos`, `rooms-tarifas`, `caracteristicas`, `temporadas`.

## Files Written (4)
- `/home/z/my-project/src/components/hotel/views/app/TiposHabitacionView.tsx`
- `/home/z/my-project/src/components/hotel/views/app/TarifasView.tsx`
- `/home/z/my-project/src/components/hotel/views/app/CaracteristicasView.tsx`
- `/home/z/my-project/src/components/hotel/views/app/TemporadasView.tsx`
