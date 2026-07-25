# Hotel Paraíso — Sistema de Gestión Hotelera

Sistema web completo para la administración de un hotel: reservas, habitaciones, ventas, compras, caja, personal, limpieza y más.

---

## Tecnologías

| Capa          | Tecnología                                                                   |
|---------------|------------------------------------------------------------------------------|
| Frontend      | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion |
| UI            | Radix UI (componentes headless), shadcn/ui, Lucide React (iconos)            |
| Estado        | TanStack React Query (server state), Zustand (cliente)                       |
| Backend       | Next.js API Routes (REST), NextAuth v4 (autenticación)                       |
| Base de datos | MySQL, Prisma ORM                                                            |
| Utilidades    | date-fns, recharts, zod, react-hook-form, sonner (toasts)                    |

---

## Credenciales por defecto (seed)

| Rol         | Correo                  | Contraseña |
|-------------|-------------------------|------------|
| SUPER_ADMIN | admin@hotelparaiso.com  | admin123   |

---

## Requisitos

- **Node.js** 18+
- **MySQL** 8+ corriendo en `localhost:3306`
- Opcional: **Bun** (para ejecutar scripts)

## Instalación

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd proyecto-hotel

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
# Editar .env con tu conexión MySQL:
# DATABASE_URL="mysql://usuario:password@localhost:3306/hotel_pe"
# NEXTAUTH_SECRET="<generar una>"
# NEXTAUTH_URL="http://localhost:3000"

# 4. Inicializar BD (migraciones + seed)
npm run db:reset

# 5. Iniciar servidor de desarrollo
npm run dev
```

> El comando `npm run db:reset` ejecuta `prisma migrate reset --force`, que purga la BD, aplica todas las migraciones y ejecuta el seed automáticamente.

## Uso

```bash
npm run dev        # http://localhost:3000
npm run build      # Producción
npm run start      # Iniciar servidor producción
npm run lint       # ESLint
```

---

## Estructura del proyecto

```
src/
├── app/
│   ├── api/              # 65+ endpoints REST
│   ├── (auth)/           # Login / Register
│   ├── (app)/            # Panel principal del hotel
│   └── page.tsx          # Punto de entrada
├── components/
│   ├── hotel/
│   │   ├── views/
│   │   │   ├── app/      # 24 vistas del panel (Dashboard, Reservas, etc.)
│   │   │   └── public/   # 7 vistas del portal público
│   │   ├── layout/       # Sidebar, Header, Providers
│   │   └── ui/           # Componentes reutilizables
│   └── ui/               # shadcn/ui components
├── lib/
│   ├── db.ts             # Instancia de Prisma
│   ├── hotel/
│   │   ├── api/          # 30 archivos de llamadas fetch
│   │   └── types.ts      # Tipos compartidos
│   └── auth.ts           # Config de NextAuth
└── hooks/                # Custom hooks
```

---

## API — Endpoints

### Autenticación
| Método | Ruta                         | Descripción                |
|--------|------------------------------|----------------------------|
| GET    | `/api/auth/[...nextauth]`    | NextAuth (login, sesión)   |
| POST   | `/api/auth/cliente/login`    | Login cliente portal       |
| POST   | `/api/auth/cliente/register` | Registro cliente portal    |

### Módulo Hotel (app)
| Método | Ruta                                        | Descripción                       |
|--------|---------------------------------------------|-----------------------------------|
| GET    | `/api/ventas`                               | Listar ventas                     |
| POST   | `/api/ventas`                               | Crear venta                       |
| GET    | `/api/ventas/[id]`                          | Obtener venta                     |
| PUT    | `/api/ventas/[id]`                          | Anular venta                      |
| POST   | `/api/ventas/[id]/comprobante`              | Generar comprobante (Boleta/Factura) |
| GET    | `/api/reservas`                             | Listar reservas                   |
| POST   | `/api/reservas`                             | Crear reserva                     |
| GET    | `/api/reservas/[id]`                        | Obtener reserva                   |
| PUT    | `/api/reservas/[id]`                        | Actualizar/check-in/check-out     |
| GET    | `/api/reservas/[id]/consumos`               | Consumos de una reserva           |
| POST   | `/api/reservas/[id]/consumos`               | Agregar consumo                   |
| DELETE | `/api/reservas/[id]/consumos/[consumoId]`   | Eliminar consumo                  |
| GET    | `/api/compras`                              | Listar compras                    |
| POST   | `/api/compras`                              | Crear compra                      |
| GET    | `/api/compras/[id]`                         | Obtener compra                    |
| POST   | `/api/compras/[id]/documentos`              | Generar documento de compra       |
| POST   | `/api/compras/[id]/pagos`                   | Registrar pago de compra          |
| GET    | `/api/habitaciones`                         | Listar habitaciones               |
| POST   | `/api/habitaciones`                         | Crear habitación                  |
| GET    | `/api/habitaciones/[id]`                    | Obtener habitación                |
| PUT    | `/api/habitaciones/[id]`                    | Actualizar habitación             |
| GET    | `/api/habitaciones/tareas`                  | Listar tareas de limpieza         |
| POST   | `/api/habitaciones/tareas`                  | Crear tarea                       |
| POST   | `/api/habitaciones/tareas/[id]/completar`   | Completar tarea                   |
| GET    | `/api/huespedes`                            | Listar huéspedes                  |
| POST   | `/api/huespedes`                            | Crear huésped                     |
| PUT    | `/api/huespedes/[id]`                       | Actualizar huésped                |
| GET    | `/api/productos`                            | Listar productos                  |
| POST   | `/api/productos`                            | Crear producto                    |
| GET    | `/api/productos/[id]`                       | Obtener producto                  |
| PUT    | `/api/productos/[id]`                       | Actualizar producto               |
| GET    | `/api/proveedores`                          | Listar proveedores                |
| POST   | `/api/proveedores`                          | Crear proveedor                   |
| PUT    | `/api/proveedores/[id]`                     | Actualizar proveedor              |
| GET    | `/api/cajas`                                | Listar cajas                      |
| POST   | `/api/cajas`                                | Crear caja                        |
| GET    | `/api/arqueos`                              | Listar arqueos                    |
| POST   | `/api/arqueos`                              | Abrir/cerrar arqueo               |
| GET    | `/api/movimientos-caja`                     | Listar movimientos                |
| POST   | `/api/movimientos-caja`                     | Registrar movimiento              |
| GET    | `/api/tipos-habitacion`                     | Listar tipos de habitación        |
| POST   | `/api/tipos-habitacion`                     | Crear tipo                        |
| PUT    | `/api/tipos-habitacion/[id]`                | Actualizar tipo                   |
| GET    | `/api/servicios`                            | Listar servicios                  |
| POST   | `/api/servicios`                            | Crear servicio                    |
| PUT    | `/api/servicios/[id]`                       | Actualizar servicio               |
| GET    | `/api/personal-limpieza`                    | Listar personal limpieza          |
| POST   | `/api/personal-limpieza`                    | Crear personal                    |
| PUT    | `/api/personal-limpieza/[id]`               | Actualizar personal               |
| GET    | `/api/usuarios`                             | Listar usuarios                   |
| POST   | `/api/usuarios`                             | Crear usuario                     |
| PUT    | `/api/usuarios/[id]`                        | Actualizar usuario                |
| GET    | `/api/categorias`                           | Listar categorías                 |
| POST   | `/api/categorias`                           | Crear categoría                   |
| GET    | `/api/unidades-medida`                      | Listar unidades de medida         |
| POST   | `/api/unidades-medida`                      | Crear unidad                      |
| GET    | `/api/tarifas`                              | Listar tarifas                    |
| POST   | `/api/tarifas`                              | Crear tarifa                      |
| GET    | `/api/temporadas`                           | Listar temporadas                 |
| POST   | `/api/temporadas`                           | Crear temporada                   |
| GET    | `/api/comprobantes`                         | Listar tipos de comprobante       |
| POST   | `/api/comprobantes`                         | Crear comprobante                 |
| GET    | `/api/impuestos`                            | Listar impuestos                  |
| POST   | `/api/impuestos`                            | Crear impuesto                    |
| GET    | `/api/metodos-pago`                         | Listar métodos de pago            |
| POST   | `/api/metodos-pago`                         | Crear método de pago              |
| GET    | `/api/configuracion`                        | Obtener configuración             |
| PUT    | `/api/configuracion`                        | Actualizar configuración          |
| GET    | `/api/empresas`                             | Listar empresas                   |
| POST   | `/api/empresas`                             | Crear empresa                     |
| GET    | `/api/sucursales`                           | Listar sucursales                 |
| POST   | `/api/sucursales`                           | Crear sucursal                    |
| GET    | `/api/roles`                                | Listar roles                      |
| POST   | `/api/roles`                                | Crear rol                         |
| GET    | `/api/caracteristicas`                      | Listar características            |
| POST   | `/api/caracteristicas`                      | Crear característica              |
| GET    | `/api/reportes`                             | Reportes del dashboard            |

### API Pública (portal clientes)
| Método | Ruta                                  | Descripción                        |
|--------|---------------------------------------|------------------------------------|
| GET    | `/api/public/empresas`                | Info de la empresa                 |
| GET    | `/api/public/tipos-habitacion`        | Tipos de habitación disponibles    |
| GET    | `/api/public/habitaciones`            | Habitaciones disponibles           |
| POST   | `/api/public/reservas`                | Crear reserva desde portal         |

---

## Funcionalidades del sistema

### Panel Administrativo (`/app`)
- **Dashboard** — Resumen con tarjetas de ingresos, ocupación, próximos check-ins/outs, gráficos de ingresos mensuales y ocupación semanal
- **Reservas** — CRUD completo, check-in / check-out, consumos de huéspedes (productos/servicios)
- **Ventas** — Crear ventas con items (productos/servicios), generar Boleta o Factura, anular ventas
- **Compras** — Registrar compras a proveedores con items, pagos parciales/totales, generar documentos
- **Habitaciones** — Gestionar habitaciones, asignar características, ver estado (disponible/ocupada/mantenimiento)
- **Tipos de Habitación** — Configurar precios base, capacidades, imágenes
- **Tarifas** — Precios por temporada para cada tipo de habitación
- **Temporadas** — Definir temporadas alta/baja con fechas
- **Caja** — Arqueos (apertura/cierre), registro de movimientos (ingresos/egresos)
- **Productos** — Inventario con stock mínimo, alertas de stock bajo
- **Proveedores** — Catálogo de proveedores
- **Huéspedes** — Registro y búsqueda de huéspedes
- **Personal** — Usuarios del sistema con roles (Admin, Recepción, Limpieza)
- **Personal de Limpieza** — Personal asignado a tareas de limpieza
- **Tareas de Habitación** — Asignar y completar tareas de limpieza
- **Servicios** — Catálogo de servicios (desayuno, lavandería, etc.)
- **Configuración** — Impuesto (IGV), check-in/out, moneda, formato de fecha
- **Reportes** — Estadísticas y gráficos
- **Mantenimiento** — CRUD de tablas auxiliares (comprobantes, métodos de pago, impuestos, etc.)

### Portal Público (`/`)
- Landing page con tipos de habitación y tarifas
- Búsqueda de disponibilidad por fechas
- Registro/login de clientes
- Formulario de reserva online

---

## Datos maestros (seed)

El archivo `prisma/seed.ts` inserta automáticamente:

| Tabla               | Registros |
|---------------------|-----------|
| Roles               | 3 (ADMIN, RECEPCION, LIMEPIEZA) |
| Empresa             | 1 (Hotel Paraíso S.A.C.) |
| Sucursal            | 1 (Sucursal Central) |
| Usuario admin       | 1 (admin@hotelparaiso.com) |
| Impuesto            | 1 (IGV 18%) |
| Configuración       | 1 fila predeterminada |
| Comprobantes        | 2 (Boleta B001, Factura F001) |
| Métodos de pago     | 5 (Efectivo, Tarjeta Débito, etc.) |
| Categorías          | 4 (Bebidas, Snacks, Limpieza, Minibar) |
| Unidades de medida  | 3 (UN, LT, KG) |
| Características     | 8 (WiFi, TV, A/C, etc.) |
| Tipos de habitación | 3 (Suite, Doble, Simple) |
| Habitaciones        | 10 (distribuidas en pisos 1-5) |
| Productos           | 8 (agua, gaseosa, cerveza, snacks, etc.) |
| Proveedores         | 3 |
| Servicios           | 6 (desayuno, cena, lavandería, etc.) |
| Personal limpieza   | 3 |
| Cajas               | 2 (Principal, Recepción) |
| Tarifas             | 6 (por tipo/temporada) |

---

## Licencia

Proyecto privado — uso interno.