// Mock data for Hotel PE — single source of truth for the demo SPA

export type ReservaEstado =
  | "PENDIENTE"
  | "CONFIRMADA"
  | "CHECK_IN"
  | "CHECK_OUT"
  | "CANCELADA"
  | "NO_SHOW";

export type RolUsuario =
  | "SUPER_ADMIN"
  | "ADMIN_HOTEL"
  | "RECEPCIONISTA"
  | "VENTAS"
  | "COMPRAS"
  | "MANTENIMIENTO";

export type EstadoHabitacion = "DISPONIBLE" | "OCUPADO" | "LIMPIEZA" | "MANTENIMIENTO";

export type MetodoPago =
  | "EFECTIVO"
  | "TARJETA_CREDITO"
  | "TARJETA_DEBITO"
  | "TRANSFERENCIA"
  | "PAYPAL"
  | "PLIN"
  | "YAPE"
  | "OTRO";

export const branches = [
  { id: "suc-1", nombre: "Hotel PE Miraflores", ciudad: "Lima", direccion: "Av. Malecón Cisneros 800" },
  { id: "suc-2", nombre: "Hotel PE Cusco", ciudad: "Cusco", direccion: "Calle Plaza de Armas 120" },
  { id: "suc-3", nombre: "Hotel PE Arequipa", ciudad: "Arequipa", direccion: "Calle Mercaderes 310" },
];

export const usuariosStaff = [
  { id: "u1", nombre: "Carlos Mendoza", correo: "carlos@hotelpe.com", rol: "SUPER_ADMIN" as RolUsuario, sucursal: "Todas", estado: "Activo", fecha: "2024-01-15" },
  { id: "u2", nombre: "Ana Quispe", correo: "ana@hotelpe.com", rol: "ADMIN_HOTEL" as RolUsuario, sucursal: "Miraflores", estado: "Activo", fecha: "2024-02-20" },
  { id: "u3", nombre: "Luis Fernández", correo: "luis@hotelpe.com", rol: "RECEPCIONISTA" as RolUsuario, sucursal: "Miraflores", estado: "Activo", fecha: "2024-03-10" },
  { id: "u4", nombre: "María Rojas", correo: "maria@hotelpe.com", rol: "RECEPCIONISTA" as RolUsuario, sucursal: "Cusco", estado: "Activo", fecha: "2024-04-05" },
  { id: "u5", nombre: "Diego Salazar", correo: "diego@hotelpe.com", rol: "VENTAS" as RolUsuario, sucursal: "Miraflores", estado: "Activo", fecha: "2024-05-18" },
  { id: "u6", nombre: "Patricia Núñez", correo: "patricia@hotelpe.com", rol: "COMPRAS" as RolUsuario, sucursal: "Arequipa", estado: "Inactivo", fecha: "2024-06-22" },
  { id: "u7", nombre: "Jorge Tapia", correo: "jorge@hotelpe.com", rol: "MANTENIMIENTO" as RolUsuario, sucursal: "Cusco", estado: "Activo", fecha: "2024-07-30" },
];

export const tiposHabitacion = [
  {
    id: "th1",
    nombre: "Suite Presidencial",
    descripcion: "Amplia suite con vista al mar, jacuzzi y sala privada.",
    capacidadAdultos: 2,
    capacidadMenores: 2,
    numCamas: 1,
    banoPrivado: true,
    precioBase: 480,
    caracteristicas: ["Vista al mar", "Jacuzzi", "Minibar", "TV 65\"", "Aire acondicionado", "Wifi"],
    estado: "Activo",
    imagen: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
  },
  {
    id: "th2",
    nombre: "Habitación Doble Deluxe",
    descripcion: "Dos camas matrimoniales con balcón privado y escritorio.",
    capacidadAdultos: 2,
    capacidadMenores: 2,
    numCamas: 2,
    banoPrivado: true,
    precioBase: 260,
    caracteristicas: ["Balcón", "Escritorio", "TV 50\"", "Caja fuerte", "Wifi"],
    estado: "Activo",
    imagen: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
  },
  {
    id: "th3",
    nombre: "Habitación Simple",
    descripcion: "Cómoda habitación individual ideal para viajeros de negocios.",
    capacidadAdultos: 1,
    capacidadMenores: 0,
    numCamas: 1,
    banoPrivado: true,
    precioBase: 120,
    caracteristicas: ["Escritorio", "TV 40\"", "Wifi", "Caja fuerte"],
    estado: "Activo",
    imagen: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80",
  },
  {
    id: "th4",
    nombre: "Habitación Familiar",
    descripcion: "Espacio amplio para familias con zona de estar y cocina pequeña.",
    capacidadAdultos: 4,
    capacidadMenores: 3,
    numCamas: 3,
    banoPrivado: true,
    precioBase: 340,
    caracteristicas: ["Cocina", "Zona estar", "2 baños", "TV 55\"", "Wifi"],
    estado: "Activo",
    imagen: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80",
  },
  {
    id: "th5",
    nombre: "Suite Ejecutiva",
    descripcion: "Suite moderna con sala de reuniones y vista panorámica.",
    capacidadAdultos: 2,
    capacidadMenores: 1,
    numCamas: 1,
    banoPrivado: true,
    precioBase: 380,
    caracteristicas: ["Sala reuniones", "Vista panorámica", "Minibar", "Cafetera", "Wifi"],
    estado: "Inactivo",
    imagen: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
  },
];

export const habitaciones = [
  { id: "h101", numero: "101", piso: 1, tipoId: "th2", estado: "DISPONIBLE" as EstadoHabitacion },
  { id: "h102", numero: "102", piso: 1, tipoId: "th2", estado: "OCUPADO" as EstadoHabitacion },
  { id: "h103", numero: "103", piso: 1, tipoId: "th3", estado: "DISPONIBLE" as EstadoHabitacion },
  { id: "h104", numero: "104", piso: 1, tipoId: "th3", estado: "LIMPIEZA" as EstadoHabitacion },
  { id: "h201", numero: "201", piso: 2, tipoId: "th4", estado: "DISPONIBLE" as EstadoHabitacion },
  { id: "h202", numero: "202", piso: 2, tipoId: "th4", estado: "OCUPADO" as EstadoHabitacion },
  { id: "h301", numero: "301", piso: 3, tipoId: "th1", estado: "DISPONIBLE" as EstadoHabitacion },
  { id: "h302", numero: "302", piso: 3, tipoId: "th5", estado: "MANTENIMIENTO" as EstadoHabitacion },
  { id: "h401", numero: "401", piso: 4, tipoId: "th5", estado: "DISPONIBLE" as EstadoHabitacion },
  { id: "h402", numero: "402", piso: 4, tipoId: "th1", estado: "OCUPADO" as EstadoHabitacion },
];

export const temporadas = [
  { id: "t1", nombre: "Verano 2026", inicio: "2026-01-01", fin: "2026-03-15", sucursal: "Todas", estado: "próxima" },
  { id: "t2", nombre: "Semana Santa 2026", inicio: "2026-03-25", fin: "2026-04-05", sucursal: "Todas", estado: "próxima" },
  { id: "t3", nombre: "Temporada Alta Cusco", inicio: "2025-06-01", fin: "2025-08-31", sucursal: "Cusco", estado: "activa" },
  { id: "t4", nombre: "Fiestas Patrias", inicio: "2025-07-20", fin: "2025-07-31", sucursal: "Todas", estado: "activa" },
  { id: "t5", nombre: "Año Nuevo 2025", inicio: "2024-12-25", fin: "2025-01-05", sucursal: "Todas", estado: "pasada" },
];

export const tarifas = [
  { id: "ta1", tipo: "Suite Presidencial", temporada: "Temporada Alta Cusco", precio: 620, sucursal: "Cusco", estado: "Activo" },
  { id: "ta2", tipo: "Habitación Doble Deluxe", temporada: "Temporada Alta Cusco", precio: 340, sucursal: "Cusco", estado: "Activo" },
  { id: "ta3", tipo: "Habitación Simple", temporada: "Fiestas Patrias", precio: 180, sucursal: "Todas", estado: "Activo" },
  { id: "ta4", tipo: "Habitación Familiar", temporada: "Verano 2026", precio: 460, sucursal: "Todas", estado: "Inactivo" },
  { id: "ta5", tipo: "Suite Ejecutiva", temporada: "Semana Santa 2026", precio: 520, sucursal: "Todas", estado: "Activo" },
];

export const caracteristicas = [
  { id: "c1", nombre: "Vista al mar", estado: "Activo" },
  { id: "c2", nombre: "Jacuzzi", estado: "Activo" },
  { id: "c3", nombre: "Minibar", estado: "Activo" },
  { id: "c4", nombre: "Caja fuerte", estado: "Activo" },
  { id: "c5", nombre: "Cocina", estado: "Activo" },
  { id: "c6", nombre: "Balcón", estado: "Inactivo" },
  { id: "c7", nombre: "Aire acondicionado", estado: "Activo" },
  { id: "c8", nombre: "Pet friendly", estado: "Inactivo" },
];

export const huespedes = [
  { id: "hg1", documento: "45678912", tipoDoc: "DNI", nombre: "Roberto", apellido: "García", telefono: "987654321", email: "roberto.garcia@email.com", fecha: "2025-01-12" },
  { id: "hg2", documento: "71234567", tipoDoc: "DNI", nombre: "Lucía", apellido: "Mamani", telefono: "987112233", email: "lucia.mamani@email.com", fecha: "2025-02-08" },
  { id: "hg3", documento: "12345678", tipoDoc: "DNI", nombre: "Fernando", apellido: "Castillo", telefono: "956789123", email: "fernando.castillo@email.com", fecha: "2025-03-15" },
  { id: "hg4", documento: "87654321", tipoDoc: "CE", nombre: "Emily", apellido: "Johnson", telefono: "999887766", email: "emily.j@email.com", fecha: "2025-04-20" },
  { id: "hg5", documento: "23456789", tipoDoc: "DNI", nombre: "Sofía", apellido: "Vargas", telefono: "945678912", email: "sofia.vargas@email.com", fecha: "2025-05-03" },
  { id: "hg6", documento: "34567890", tipoDoc: "DNI", nombre: "Miguel", apellido: "Torres", telefono: "934567891", email: "miguel.torres@email.com", fecha: "2025-06-18" },
  { id: "hg7", documento: "A12345678", tipoDoc: "PASAPORTE", nombre: "James", apellido: "Wilson", telefono: "923456789", email: "james.w@email.com", fecha: "2025-07-22" },
];

export const reservas = [
  { id: "RES-2025-0148", huesped: "Roberto García", documento: "45678912", habitacion: "201", tipo: "Familiar", ingreso: "2025-07-20", salida: "2025-07-25", adultos: 4, menores: 2, total: 1700, estado: "CONFIRMADA" as ReservaEstado },
  { id: "RES-2025-0149", huesped: "Lucía Mamani", documento: "71234567", habitacion: "102", tipo: "Doble Deluxe", ingreso: "2025-07-21", salida: "2025-07-23", adultos: 2, menores: 0, total: 520, estado: "CHECK_IN" as ReservaEstado },
  { id: "RES-2025-0150", huesped: "Fernando Castillo", documento: "12345678", habitacion: "301", tipo: "Suite Presidencial", ingreso: "2025-07-22", salida: "2025-07-26", adultos: 2, menores: 1, total: 2480, estado: "CHECK_IN" as ReservaEstado },
  { id: "RES-2025-0151", huesped: "Emily Johnson", documento: "87654321", habitacion: "402", tipo: "Suite Presidencial", ingreso: "2025-07-18", salida: "2025-07-21", adultos: 2, menores: 0, total: 1440, estado: "CHECK_OUT" as ReservaEstado },
  { id: "RES-2025-0152", huesped: "Sofía Vargas", documento: "23456789", habitacion: "103", tipo: "Simple", ingreso: "2025-07-25", salida: "2025-07-27", adultos: 1, menores: 0, total: 240, estado: "PENDIENTE" as ReservaEstado },
  { id: "RES-2025-0153", huesped: "Miguel Torres", documento: "34567890", habitacion: "202", tipo: "Familiar", ingreso: "2025-07-15", salida: "2025-07-18", adultos: 3, menores: 1, total: 1020, estado: "CANCELADA" as ReservaEstado },
  { id: "RES-2025-0154", huesped: "James Wilson", documento: "A12345678", habitacion: "101", tipo: "Doble Deluxe", ingreso: "2025-07-19", salida: "2025-07-20", adultos: 2, menores: 0, total: 260, estado: "NO_SHOW" as ReservaEstado },
  { id: "RES-2025-0155", huesped: "Roberto García", documento: "45678912", habitacion: "401", tipo: "Suite Ejecutiva", ingreso: "2025-07-28", salida: "2025-07-30", adultos: 2, menores: 0, total: 760, estado: "PENDIENTE" as ReservaEstado },
];

export const movimientosCaja = [
  { id: "mov1", fecha: "2025-07-22 09:15", monto: 520, tipo: "ingreso", concepto: "Pago reserva RES-2025-0149", caja: "Caja 1", arqueo: "ARQ-045" },
  { id: "mov2", fecha: "2025-07-22 10:42", monto: 180, tipo: "ingreso", concepto: "Venta desayunos buffet", caja: "Caja 1", arqueo: "ARQ-045" },
  { id: "mov3", fecha: "2025-07-22 11:30", monto: 250, tipo: "egreso", concepto: "Compra insumos lavandería", caja: "Caja 1", arqueo: "ARQ-045" },
  { id: "mov4", fecha: "2025-07-22 14:08", monto: 2480, tipo: "ingreso", concepto: "Pago reserva RES-2025-0150", caja: "Caja 1", arqueo: "ARQ-045" },
  { id: "mov5", fecha: "2025-07-22 16:20", monto: 90, tipo: "egreso", concepto: "Taxi aeropuerto huésped", caja: "Caja 1", arqueo: "ARQ-045" },
  { id: "mov6", fecha: "2025-07-21 18:00", monto: 340, tipo: "ingreso", concepto: "Servicio spa", caja: "Caja 1", arqueo: "ARQ-044" },
];

export const compras = [
  { id: "CMP-2025-0089", fecha: "2025-07-20", proveedor: "Distribuidora Andina SAC", total: 3450, estado: "PAGADA" },
  { id: "CMP-2025-0090", fecha: "2025-07-21", proveedor: "Lácteos del Valle", total: 890, estado: "PENDIENTE" },
  { id: "CMP-2025-0091", fecha: "2025-07-22", proveedor: "FreshFoods Perú", total: 2100, estado: "PENDIENTE" },
  { id: "CMP-2025-0092", fecha: "2025-07-18", proveedor: "Limpieza Total EIRL", total: 560, estado: "CANCELADA" },
  { id: "CMP-2025-0093", fecha: "2025-07-22", proveedor: "Bebidas del Sur", total: 1280, estado: "PAGADA" },
];

export const servicios = [
  { id: "sv1", nombre: "Desayuno Buffet", descripcion: "Buffet continental + criollo", precio: 45, estado: "Activo" },
  { id: "sv2", nombre: "Traslado Aeropuerto", descripcion: "Ida y vuelta privado", precio: 80, estado: "Activo" },
  { id: "sv3", nombre: "Spa & Masajes", descripcion: "Sesión de 60 minutos", precio: 150, estado: "Activo" },
  { id: "sv4", nombre: "Lavandería Express", descripcion: "Servicio 4 horas", precio: 35, estado: "Inactivo" },
  { id: "sv5", nombre: "Tour Guiado", descripcion: "City tour medio día", precio: 120, estado: "Activo" },
];

export const productos = [
  { id: "p1", nombre: "Agua mineral 500ml", categoria: "Bebidas", stock: 240, unidad: "und", precio: 4.5 },
  { id: "p2", nombre: "Cerveza Cusqueña", categoria: "Bebidas", stock: 96, unidad: "und", precio: 12 },
  { id: "p3", nombre: "Toalla de baño", categoria: "Lencería", stock: 45, unidad: "und", precio: 35 },
  { id: "p4", nombre: "Jabón corporal", categoria: "Amenities", stock: 320, unidad: "und", precio: 2.5 },
  { id: "p5", nombre: "Café molido 1kg", categoria: "Alimentos", stock: 18, unidad: "kg", precio: 48 },
  { id: "p6", nombre: "Shampoo botella", categoria: "Amenities", stock: 8, unidad: "und", precio: 6.5 },
];

export const ingresosData = [
  { dia: "Lun", valor: 4200 },
  { dia: "Mar", valor: 5100 },
  { dia: "Mié", valor: 3800 },
  { dia: "Jue", valor: 6200 },
  { dia: "Vie", valor: 8400 },
  { dia: "Sáb", valor: 9600 },
  { dia: "Dom", valor: 7300 },
];

export const ocupacionPorTipo = [
  { tipo: "Suite Presidencial", valor: 78, color: "#ea580c" },
  { tipo: "Doble Deluxe", valor: 92, color: "#059669" },
  { tipo: "Simple", valor: 54, color: "#2563eb" },
  { tipo: "Familiar", valor: 86, color: "#d97706" },
  { tipo: "Suite Ejecutiva", valor: 41, color: "#7c3aed" },
];

export const alerts = [
  { tipo: "warning", titulo: "Habitaciones por limpiar", detalle: "4 habitaciones requieren limpieza urgente", icon: "bed" },
  { tipo: "info", titulo: "Check-outs próximos", detalle: "3 check-outs programados para hoy 12:00", icon: "log-out" },
  { tipo: "error", titulo: "Pagos pendientes", detalle: "2 reservas confirmadas sin pago", icon: "credit-card" },
];

export function formatSol(n: number) {
  return `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
