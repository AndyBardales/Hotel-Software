# Task 10-a — Operational Views (Clientes, Caja, Personal)

## Agent
hotel-views-ops (subagent)

## Task
Build three operational view files for the Hotel PE admin SPA:
- `src/components/hotel/views/app/ClientesView.tsx` (Huéspedes)
- `src/components/hotel/views/app/CajaView.tsx` (Arqueo & movimientos)
- `src/components/hotel/views/app/PersonalView.tsx` (Usuarios & roles)

Each renders inside AppShell, switches via Zustand `useNav`, and uses the existing Hotel PE design system (`HpButton`, `PageHeader`, `DataTable`, `SearchBar`, `StatCard`, `RolBadge`, `EstadoBadge`) plus shadcn `Dialog`, `AlertDialog`, `Input`, `Label`, `Switch`, `Select`.

## Work Log
- Inspected infrastructure: `src/lib/hotel/store.ts` (useNav, rolLabels, rolColors), `src/lib/hotel/data.ts` (huespedes, movimientosCaja, usuariosStaff, formatSol, types), `src/components/hotel/ui.tsx` (all reusable components + Column<T>), and shadcn primitives (dialog, alert-dialog, select).
- **ClientesView**: PageHeader with "Nuevo Huésped" → Dialog form (tipoDoc select DNI/CE/PASAPORTE, documento, nombre, apellido, teléfono, email) with real-time validation (DNI 8 digits, CE/PASAPORTE patterns, email regex). SearchBar filters by nombre+apellido OR documento. 3 StatCards above table (Total, Nuevos este mes, Con reservas activas). DataTable columns: Documento (font-mono-tok), Tipo Doc (colored badge), Nombre, Apellido, Teléfono (icon+mono), Email (icon), Fecha registro (DD/MM/YYYY mono), Acciones (Editar pencil, Eliminar trash2 → AlertDialog soft-delete).
- **CajaView**: PageHeader with "Nuevo Movimiento" (primary, Plus) + "Cerrar Arqueo" (danger outline, Lock) buttons. 4-card grid: (1) Estado arqueo with "Abierta" success badge + ARQ-045 mono + fecha apertura + monto S/500 + usuario Luis Fernández, (2) Ingresos (emerald tone, ArrowDownToLine icon, formatSol sum), (3) Egresos (red tone, ArrowUpFromLine icon), (4) Balance (flame gradient, formatSol(ingresos-egresos), caja total). Filters: tipo chips (Todos/Ingreso/Egreso) + SearchBar by concepto. DataTable: Fecha (mono text-xs), Concepto, Caja chip, Arqueo mono, Tipo badge (ingreso→success with ArrowDownToLine, egreso→error with ArrowUpFromLine), Monto mono semibold green/red with +/- sign. New movimiento dialog has tipo toggle (ingreso/egreso buttons), monto (number with Banknote icon), concepto, caja select. Cerrar arqueo AlertDialog confirms balance.
- **PersonalView**: PageHeader with "Nuevo Usuario" → Dialog form (nombre, correo, contraseña with KeyRound icon, rol select all 6 roles, sucursal select, estado Switch). Roles legend strip at top with all 6 role color chips. Filters: SearchBar (nombre/correo) + rol select (Todos + 6 roles) + sucursal select. DataTable: Usuario (avatar initials circle in role color + nombre + email small), Rol (RolBadge), Sucursal (chip with Building2 icon), Estado (EstadoBadge Activo/Inactivo), Fecha registro (mono DD/MM/YYYY), Acciones (Editar, Eliminar→AlertDialog soft-delete).
- Removed all unused imports (`formatSol`, `RolUsuario` in ClientesView; `Search`, `branches` in others; `IdCard` icon).
- `bun run lint` passes clean with no errors. Dev server shows successful compiles.

## Stage Summary
All three operational views created successfully and lint-clean. Each follows the Hotel PE design system (flame-600 primary, hp-success/warning/error semantic colors, font-mono-tok for codes, font-display for headings). All dialogs use shadcn primitives with consistent validation, loading states, and sonner toast feedback. Deletes use AlertDialog with soft-delete messaging per spec. Ready to be wired into the AppShell view router in `src/app/page.tsx`.

Files written (3):
- `/home/z/my-project/src/components/hotel/views/app/ClientesView.tsx`
- `/home/z/my-project/src/components/hotel/views/app/CajaView.tsx`
- `/home/z/my-project/src/components/hotel/views/app/PersonalView.tsx`
