# Task 7-8 — Reservas Views (ReservasView + NuevaReservaView)

## Task
Build RESERVAS views for Hotel PE multitenant hotel SaaS — reservations list/management page + 3-step new-reservation wizard. Client-side view switching via Zustand (`useNav`). Two view files only, rendered inside AppShell.

## Agent
reservas-views-agent

## Files Created
1. `src/components/hotel/views/app/ReservasView.tsx` — reservations list & management page.
2. `src/components/hotel/views/app/NuevaReservaView.tsx` — 3-step new-reservation wizard.

## Work Log

### ReservasView.tsx
- `PageHeader`: title "Reservas", breadcrumb `["App","Reservas"]`, description "Gestiona todas las reservas de la sucursal". Actions: outline "Exportar" (Download, → `toast.info`) + primary "Nueva Reserva" (Plus, → `goApp('reservas-nueva')`).
- Filters toolbar (rounded white card, p-4):
  - 12-col responsive grid: SearchBar (col-span-5, filters by `huesped` OR `documento`), "Ingreso desde" date input (col-span-2), "Ingreso hasta" date input (col-span-2), "N° habitación" text input (col-span-3). All ISO-string compares (lexicographic for date range).
  - Estado chip row: 7 toggle pills (`Todos`, `Pendiente`, `Confirmada`, `Check-In`, `Check-Out`, `Cancelada`, `No-Show`). Active = `bg-flame-600 text-white`. "Todos" toggles to empty set; specific chips toggle membership in `Set<ReservaEstado>`; empty set = all states shown.
- Local copy of `reservas` in `useState` so estado mutations are reflected without reload.
- `DataTable` with 9 columns:
  1. ID Reserva — `font-mono-tok` flame-600, sortable
  2. Huésped — full name from `r.huesped`, sortable
  3. Documento — `font-mono-tok` xs, sortable
  4. Habitación — `font-mono-tok` semibold numero + small `StatusBadge` (neutral tone) with tipo name
  5. Fechas — `formatDM(ingreso) → formatDM(salida)` in mono xs with `→` arrow
  6. Ad / Men — `"4 / 2"` format, adultos bold
  7. Total — `formatSol` mono semibold, sortable
  8. Estado — `ReservaEstadoBadge`
  9. Acciones — inline `HpButton` icon buttons per state-machine:
     - PENDIENTE → Check (success ghost) + X (danger ghost)
     - CONFIRMADA → LogIn (success) + X (danger ghost)
     - CHECK_IN → LogOut (dark)
     - CHECK_OUT / CANCELADA / NO_SHOW → Eye (ghost)
- State transitions: `mutate(id, nuevo, msg)` updates local list + fires `toast.success`. Each action uses unique toast message (`"Reserva {id} confirmada"`, `"Check-In realizado · {id}"`, `"Check-Out realizado · {id}"`, `"Viendo reserva {id}"`).
- Cancelar uses shadcn `AlertDialog` (controlled via `cancelTarget: string | null`): title "¿Cancelar reserva?", description with mono reserva ID, "No, mantener" cancel + red "Sí, cancelar reserva" action (`bg-hp-error`).
- Below table: summary strip `"Total: {n} reservas · Suma totales: {formatSol(suma)}"` — only shown when `filtered.length > 0`.
- Empty state: `EmptyState` with `Search` icon, title "No se encontraron reservas", description, primary CTA "Nueva Reserva".
- Entrance: framer-motion fade-up (opacity 0→1, y 16→0, 0.3s).

### NuevaReservaView.tsx (3-step wizard)
- `PageHeader`: title "Nueva Reserva", breadcrumb `["App","Reservas","Nueva"]`, description, action "Volver" ghost with ArrowLeft → `goApp('reservas')`.
- `Stepper` (from ui.tsx) with `["Seleccionar habitación", "Datos del huésped", "Confirmar"]`, tracking `step` (0/1/2). Wrapped in white card.
- AnimatePresence `mode="wait"` with x-axis slide transitions between steps.
- Single `form: FormState` object across all steps: `habitacionId, tipoDoc, documento, nombre, apellido, telefono, email, ingreso, salida, adultos, menores, comentarios, origen, huespedExistenteId`.

**Step 0 — Seleccionar habitación:**
- `SectionCard` with action containing two `Select` filters: tipo (all `tiposHabitacion` + "Todos los tipos") and piso (1-4 + "Todos").
- Filters `habitaciones` by `estado === 'DISPONIBLE'` + tipo + piso.
- Responsive grid (`grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4`) of room cards:
  - Each card: `font-mono-tok` large numero, piso, tipo nombre, capacidad (`adultos+menores` pax + camas), `font-mono-tok` flame-600 precio (`formatSol(tipo.precioBase) / noche`), `HabitacionEstadoBadge`.
  - "Seleccionar" primary button → sets `form.habitacionId` + `setStep(1)` + toast.
  - Selected card highlighted with `border-flame-600 ring-2 ring-flame-600/30` + button switches to dark variant with Check icon ("Seleccionada").
  - Empty state message when no rooms match filters.

**Step 1 — Datos del huésped:**
- Existing-huésped banner: emerald-tinted alert with `UserCheck` icon + "Nuevo huésped" toggle to clear form (preserves habitacion + fechas + pax).
- `SectionCard "Datos del huésped"` (2-col grid):
  - N° documento: `Input` bound to `form.documento` with autocomplete dropdown. Typing filters `huespedes` by documento OR `nombre + apellido`. Clicking a match pre-fills all guest fields + sets `huespedExistenteId`. Uses `onMouseDown` + `preventDefault` to fire before blur closes the dropdown.
  - Tipo documento (DNI / CE / PASAPORTE).
  - Nombre, Apellido, Teléfono, Email — each with inline error shown when `submitAttempted && errors[k]`.
- `SectionCard "Estadía y huéspedes"` (2-col grid):
  - Fecha ingreso (date input, min=today), Fecha salida (date input, min=ingreso or today).
  - Adultos `InputNumber` (min=1, max=tipo.capacidadAdultos), Menores `InputNumber` (min=0, max=tipo.capacidadMenores). Labels show max in muted text.
  - Live price calc panel (bg-flame-50): `"{noches} noches × {formatSol(precioNoche)} / noche"` left + `Subtotal {formatSol(subtotal)}` right (font-mono-tok flame-600 xl bold).
- Buttons: "Anterior" ghost (ArrowLeft) → step 0; "Siguiente" primary (Check) → calls `onNextFromStep1` which validates: if valid, advance; else `setSubmitAttempted(true)` + `toast.error("Completa los campos requeridos")`.
- Validation (`validateStep1`): documento required + type-specific patterns (DNI 8 digits, CE 9-12 alphanumeric, PASAPORTE 6-12 alphanumeric), nombre/apellido required, telefono required + 7-9 digits, email required + regex, ingreso required, salida required + > ingreso, adultos ≥ 1.

**Step 2 — Confirmar:**
- `SectionCard "Resumen de la reserva"` with 2×2 grid of summary blocks, each with a small uppercase header (Bed / Users / Calendar / Wallet icons) and bordered inner card:
  1. Habitación: N° {numero} (mono bold), tipo nombre, piso + camas.
  2. Huésped: full name, tipoDoc + documento (mono), email · teléfono.
  3. Estadía: `formatDM(ingreso) → formatDM(salida)`, noches + adultos + menores count.
  4. Precio: desglose `{formatSol(precioNoche)} × {noches} noches = {formatSol(subtotal)}` + Total row.
- Below grid: `Select` "Origen de la reserva" (Web / Teléfono / Walk-in / Agencia) + `Textarea` "Comentarios" (3 rows). 3-col grid: origen (col-span-1) + comentarios (col-span-2).
- Buttons: "Anterior" ghost + "Crear Reserva" success (Check icon, loading state). On mobile Crear is `w-full`, on desktop `w-auto`.
- `onCreate`: `setCreating(true)` → 1.2s timeout → `setCreating(false)` + `toast.success("Reserva creada exitosamente")` + `goApp('reservas')`.

**InputNumber component:** inline minus / value / plus with `type="button"` (prevents form submit), disabled state when at min/max, numeric input also accepts typed digits (clamped to range), `font-mono-tok`-style centered value.

### Cross-cutting
- Imports limited to: `@/lib/hotel/{data, store}`, `@/components/hotel/ui`, shadcn `@/components/ui/{input, label, textarea, select, alert-dialog}`, framer-motion, lucide-react, sonner, date-fns (`differenceInCalendarDays`), `@/lib/utils` (`cn`).
- `bun run lint` passes with zero errors. `bunx tsc --noEmit` shows no errors in either new file. Dev server compiles cleanly (`✓ Compiled in ~250ms`).
- Spanish UI throughout. Design system: flame-600 primary, hp-success/warning/error semantic colors, font-mono-tok for IDs/codes/amounts, font-display for titles.
- No other files modified.

## Stage Summary
- Two view files complete and lint-clean, ready to be wired into AppShell view router in `src/app/page.tsx`. `appPage === 'reservas'` → `<ReservasView />`; `appPage === 'reservas-nueva'` → `<NuevaReservaView />`.
- ReservasView manages local list state (so estado transitions mutate visibly), supports search + multi-estado chips + date-range + habitacion filters, and exposes inline state-machine actions per row with AlertDialog for destructive cancels.
- NuevaReservaView provides a polished 3-step wizard with room selection (auto-advance on pick), guest autocomplete + form validation, live price calc, and a confirmation summary + create flow with loading state and toast feedback.
- Both views follow existing hotel/ui patterns (`SectionCard`, `PageHeader`, `HpButton`, `DataTable`, `Stepper`, `EmptyState`, `ReservaEstadoBadge`, `HabitacionEstadoBadge`, `StatusBadge`, `SearchBar`) and consume the shared mock data exactly as specified.
