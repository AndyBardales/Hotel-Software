# Task 6 — DashboardView builder

## Task
Build the DASHBOARD view for Hotel PE: `src/components/hotel/views/app/DashboardView.tsx`.

## Work Log
- Read infrastructure: `worklog.md`, `src/lib/hotel/store.ts` (useNav: goApp, branchIndex, rol), `src/lib/hotel/data.ts` (reservas, ingresosData, ocupacionPorTipo, alerts, habitaciones, branches, formatSol, types ReservaEstado/EstadoHabitacion), `src/components/hotel/ui.tsx` (StatCard, ReservaEstadoBadge, HpButton, SectionCard, PageHeader, EmptyState, DataTable), `src/app/globals.css` (flame-*, ink-*, hp-*, font-display, font-mono-tok, scrollbar-thin).
- Confirmed recharts 2.15.4 + framer-motion 12.23.2 installed.
- Created single file `src/components/hotel/views/app/DashboardView.tsx` (`"use client"`, returns `<div className="space-y-6">` wrapper — no sidebar/header, rendered inside AppShell).
- Built 4 rows: (1) 4 StatCards in 1/2/4 responsive grid with thin progress bar under Ocupación card; (2) lg:grid-cols-3 with recharts BarChart (col-span-2, flame-600 bars, custom formatSol tooltip) + PieChart donut (innerRadius 50, centered 78% label, color legend); (3) lg:grid-cols-3 with compact reservas table (col-span-2, clickable rows → goApp('reservas')) + alerts panel (colored left borders, icon circles); (4) room map grid with state-colored tiles + legend chips.
- Used framer-motion staggered entrance (initial opacity:0 y:16 → animate opacity:1 y:0, delays 0–0.48s).
- Self-caught a missing `CartesianGrid` import before lint; fixed. `bun run lint` passes with 0 errors. Dev server compiles cleanly.

## Output
- `src/components/hotel/views/app/DashboardView.tsx` (single file, ~480 lines).
- Exported: `DashboardView` (named export).
- Dependencies: recharts, framer-motion, lucide-react, `@/lib/utils` (cn), `@/lib/hotel/store` (useNav), `@/lib/hotel/data`, `@/components/hotel/ui`.

## Notes for downstream agents
- The component reads `branchIndex` from the store and displays `branches[branchIndex].nombre` in the PageHeader description — keep branchIndex in sync when wiring the AppShell branch selector.
- Room tile colors override ui.tsx's HabitacionEstadoBadge (MANTENIMIENTO → slate per spec, not warning).
- Navigation hooks: table rows + "Ver todas" button call `goApp('reservas')`. No other navigation wired.
- No other files were touched.
