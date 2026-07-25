# Plan: Migrate remaining 8 views from mock data to API

## Summary
Migrate TiposHabitacionView, DashboardView, ReservasView, NuevaReservaView, CajaView, ComprasView, VentasView, and ReportesView from importing `data.ts` mock data to using React Query + API service clients.

## Pattern (established by PersonalView, ClientesView, etc.)
1. Replace `import { X } from "@/lib/hotel/data"` with `import { getX } from "@/lib/hotel/api/x"` + `import type { XDTO } from "@/lib/hotel/types"`
2. Add `import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"`
3. Replace `useState(initialData)` with `useQuery({ queryKey: ["x"], queryFn: getX })`
4. Replace `setX(...)` mutation logic with `useMutation` + `queryClient.invalidateQueries`
5. `branches` → `getSucursales()` (or inline a static 3-element array for branch name display)
6. `formatSol` → define inline helper (small function, avoids importing from data.ts)
7. `seedCaract` → `getCaracteristicas()` via useQuery
8. Types: use DTO types from `types.ts` or define local interfaces that match

## View-by-view changes

### 1. TiposHabitacionView
**Current imports from data.ts:** `tiposHabitacion as seedTipos`, `caracteristicas as seedCaract`, `branches`, `formatSol`
**Changes:**
- Import `getTiposHabitacion`, `createTipoHabitacion`, `updateTipoHabitacion`, `deleteTipoHabitacion` from API
- Import `getCaracteristicas` from API
- Import `getSucursales` from API
- Define local `formatSol` helper
- Use `useQuery` for tipos, caracteristicas, sucursales
- Use `useMutation` for create/update/delete
- Remove `initialTipos` const and `seedTipos`/`seedCaract`/`branches` imports
- `branches[branchIndex]` → `sucursales[branchIndex]` from useQuery
- `TipoHabitacion` interface stays local (matches DTO closely, adds `caracteristicas: string[]`)
- **Note:** TipoHabitacionDTO doesn't have `caracteristicas` field. The Prisma model doesn't have a relation to Caracteristica either. The form uses `seedCaract` (now from API) for toggling characteristic names. We store characteristic names as a string array on the local TipoHabitacion interface but the DB model doesn't support this yet. For now, we'll keep the characteristics toggle in the form but won't persist them (the DB doesn't have a join table). Alternatively, we could add a `caracteristicas` JSON field to TipoHabitacion. Let's keep it simple: the form shows characteristics for selection, but they're not persisted. The card displays them from the initial mock seed. **Decision: skip characteristics persistence for now, just show the form toggle from API data. The card won't show characteristics from DB since they aren't stored.**

### 2. DashboardView
**Current imports from data.ts:** `alerts`, `branches`, `formatSol`, `habitaciones`, `ingresosData`, `ocupacionPorTipo`, `reservas`, `EstadoHabitacion`
**Changes:**
- Import `getHabitaciones` from API, `getReservas` from API, `getSucursales` from API
- Define local `formatSol` helper
- Define local `EstadoHabitacion` type (or import from types.ts)
- `branches` → fetch sucursales
- `habitaciones` → useQuery
- `reservas` → useQuery
- `ingresosData` → compute from reservas (sum by month) or keep as static mock for now
- `ocupacionPorTipo` → compute from habitaciones + tipos or keep as static mock
- `alerts` → compute from habitaciones (rooms needing attention) or keep as static mock

### 3. ReservasView
**Current imports from data.ts:** `reservas as initialReservas`, `formatSol`, `ReservaEstado`
**Changes:**
- Import `getReservas`, `updateReserva` from API
- Import `ReservaEstado` from types.ts
- Define local `formatSol` helper
- Use `useQuery` for reservas, `useMutation` for check-in/check-out/cancel
- Remove `initialReservas` and `ReservaEstado` type import from data.ts

### 4. NuevaReservaView
**Current imports from data.ts:** `habitaciones`, `tiposHabitacion`, `huespedes`, `formatSol`
**Changes:**
- Import `getHabitaciones`, `getTiposHabitacion`, `getHuespedes` from API
- Import `createReserva` from API
- Define local `formatSol` helper
- Use `useQuery` for all three, `useMutation` for create
- Remove all data.ts imports

### 5. CajaView
**Current imports from data.ts:** `movimientosCaja`, `formatSol`
**Changes:**
- Import `getMovimientosCaja`, `createMovimientoCaja` from API
- Define local `formatSol` helper
- Use `useQuery` for movimientos, `useMutation` for create
- Remove data.ts imports

### 6. ComprasView
**Current imports from data.ts:** `compras as seedCompras`, `branches`, `productos`, `formatSol`
**Changes:**
- Import `getCompras`, `createCompra`, `updateCompra` from API
- Import `getProductos` from API
- Import `getSucursales` from API
- Define local `formatSol` helper
- Use `useQuery` for all, `useMutation` for create/update
- Remove data.ts imports

### 7. VentasView
**Current imports from data.ts:** `servicios`, `productos`, `huespedes`, `branches`, `formatSol`, `MetodoPago`
**Changes:**
- Import `getServicios`, `getProductos`, `getHuespedes` from API
- Import `getSucursales` from API
- Import `MetodoPago` from types.ts
- Define local `formatSol` helper
- Use `useQuery` for all, `useMutation` for create
- Remove data.ts imports

### 8. ReportesView
**Current imports from data.ts:** `ingresosData`, `ocupacionPorTipo`, `reservas`, `formatSol`, `ReservaEstado`
**Changes:**
- Import `getReservas` from API
- Import `getHabitaciones` from API
- Import `ReservaEstado` from types.ts
- Define local `formatSol` helper
- Use `useQuery` for reservas and habitaciones
- Compute `ingresosData` and `ocupacionPorTipo` from real data or keep as static mock
- Remove data.ts imports

## Important notes
- `formatSol` is a tiny helper (1 line). Rather than creating a shared utility file, define it inline in each view or create a small `src/lib/hotel/format.ts` utility.
- `branches` in data.ts is just 3 hardcoded objects. In migrated views, fetch `getSucursales()` and map to the same shape, OR keep a local static array for views that only need branch names for display.
- The `TipoHabitacion` interface in TiposHabitacionView has `caracteristicas: string[]` which doesn't exist in the DB. The form shows characteristic toggles fetched from API, but they won't persist. This is acceptable for now.
- Some views use `branches[branchIndex]` for display - need to handle index bounds.

## Execution order
Start with simpler views (fewer data dependencies), then tackle complex ones:
1. CajaView (1 data dep)
2. TiposHabitacionView (3 data deps, but straightforward)
3. ReservasView (1 data dep)
4. ComprasView (3 data deps)
5. VentasView (4 data deps)
6. NuevaReservaView (3 data deps + create mutation)
7. DashboardView (multiple computed fields)
8. ReportesView (aggregated data)

## Verification
After each view migration, run `npx next build --webpack` to verify no compilation errors. After all views are done, confirm `data.ts` is no longer imported by any file (except possibly type re-exports like `RolUsuario`).
