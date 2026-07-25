import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  // ── DELETE en orden correcto (hijos primero) ──
  await db.compraItem.deleteMany();
  await db.pagoCompra.deleteMany();
  await db.documentoPago.deleteMany();
  await db.compra.deleteMany();
  await db.consumo.deleteMany();
  await db.ventaItem.deleteMany();
  await db.venta.deleteMany();
  await db.tareaHabitacion.deleteMany();
  await db.habitacionCaracteristica.deleteMany();
  await db.reserva.deleteMany();
  await db.arqueo.deleteMany();
  await db.movimientoCaja.deleteMany();
  await db.producto.deleteMany();
  await db.habitacion.deleteMany();
  await db.tipoHabitacion.deleteMany();
  await db.caracteristica.deleteMany();
  await db.categoria.deleteMany();
  await db.unidadMedida.deleteMany();
  await db.proveedor.deleteMany();
  await db.servicio.deleteMany();
  await db.personalLimpieza.deleteMany();
  await db.usuario.deleteMany();
  await db.sucursal.deleteMany();
  await db.empresa.deleteMany();
  await db.rol.deleteMany();
  await db.configuracion.deleteMany();
  await db.comprobante.deleteMany();
  await db.metodoPago.deleteMany();
  await db.tarifa.deleteMany();
  await db.temporada.deleteMany();
  await db.impuesto.deleteMany();
  await db.caja.deleteMany();
  await db.huesped.deleteMany();
  await db.cliente.deleteMany();

  console.log("🗑️  Base de datos limpiada");

  // ── Roles ──
  const rolSuperAdmin = await db.rol.create({ data: { nombre: "SUPER_ADMIN", descripcion: "Acceso total al sistema" } });
  const rolAdminHotel = await db.rol.create({ data: { nombre: "ADMIN_HOTEL", descripcion: "Administrador del hotel" } });
  const rolRecepcionista = await db.rol.create({ data: { nombre: "RECEPCIONISTA", descripcion: "Gestión de reservas y atención al huésped" } });
  const rolVentas = await db.rol.create({ data: { nombre: "VENTAS", descripcion: "Punto de venta y facturación" } });
  const rolCompras = await db.rol.create({ data: { nombre: "COMPRAS", descripcion: "Gestión de compras e inventario" } });
  const rolMantenimiento = await db.rol.create({ data: { nombre: "MANTENIMIENTO", descripcion: "Tareas de limpieza y mantenimiento" } });

  // ── Empresa ──
  const empresa = await db.empresa.create({
    data: {
      ruc: "20123456789",
      nombreComercial: "Hotel Paraíso",
      razonSocial: "Hotel Paraíso S.A.C.",
      email: "contacto@hotelparaiso.com",
      telefono: "012345678",
      direccionFiscal: "Av. Principal 123, Lima",
    },
  });

  // ── Sucursal ──
  const sucursal = await db.sucursal.create({
    data: {
      id: "suc-central",
      empresaId: empresa.id,
      nombre: "Sucursal Central",
      ciudad: "Lima",
      direccion: "Av. Principal 123, Miraflores",
      telefono: "012345678",
      email: "central@hotelparaiso.com",
    },
  });

  // ── Usuario admin ──
  const passwordHash = await bcrypt.hash("admin123", 10);
  await db.usuario.create({
    data: {
      nombre: "Administrador",
      correo: "admin@hotelparaiso.com",
      password: passwordHash,
      rolId: rolSuperAdmin.id,
      fecha: new Date().toISOString().split("T")[0],
    },
  });

  // ── Impuesto ──
  const impuesto = await db.impuesto.create({ data: { nombre: "IGV", porcentaje: 18, activo: true } });

  // ── Configuración ──
  await db.configuracion.create({
    data: {
      moneda: "PEN",
      impuestoId: impuesto.id,
      checkIn: "14:00",
      checkOut: "12:00",
      cancelacionDias: 1,
      cancelacionPenalidad: 50,
      formatoFecha: "DD/MM/YYYY",
      zonaHoraria: "America/Lima",
    },
  });

  // ── Comprobantes ──
  await db.comprobante.createMany({
    data: [
      { codigo: "BOLETA", nombre: "Boleta de Venta", serie: "B001", numeracion: 1, activo: true },
      { codigo: "FACTURA", nombre: "Factura", serie: "F001", numeracion: 1, activo: true },
    ],
  });

  // ── Métodos de pago ──
  await db.metodoPago.createMany({
    data: [
      { nombre: "Efectivo", estado: "Activo" },
      { nombre: "Tarjeta Débito", estado: "Activo" },
      { nombre: "Tarjeta Crédito", estado: "Activo" },
      { nombre: "Yape", estado: "Activo" },
      { nombre: "Transferencia Bancaria", estado: "Activo" },
    ],
  });

  // ── Categorías ──
  const catBebidas = await db.categoria.create({ data: { nombre: "Bebidas" } });
  const catSnacks = await db.categoria.create({ data: { nombre: "Snacks" } });
  const catLimpieza = await db.categoria.create({ data: { nombre: "Limpieza" } });
  const catMinibar = await db.categoria.create({ data: { nombre: "Minibar" } });

  // ── Unidades de medida ──
  const undUnidad = await db.unidadMedida.create({ data: { nombre: "Unidad", abreviatura: "UN" } });
  const undLitro = await db.unidadMedida.create({ data: { nombre: "Litro", abreviatura: "LT" } });

  // ── Características ──
  await db.caracteristica.createMany({
    data: [
      { nombre: "WiFi Gratuito" },
      { nombre: "TV Cable" },
      { nombre: "Aire Acondicionado" },
      { nombre: "Agua Caliente" },
      { nombre: "Balcón" },
      { nombre: "Vista al Mar" },
      { nombre: "Caja Fuerte" },
      { nombre: "Mini Bar" },
    ],
  });
  const chars = await db.caracteristica.findMany();
  const [wifi, tv, ac, agua, balcon, vista, cajaFuerte, miniBar] = chars;

  // ── Tipos de habitación ──
  const tipoSuite = await db.tipoHabitacion.create({
    data: {
      nombre: "Suite Presidencial",
      descripcion: "Amplia suite con sala de estar, jacuzzi y vista panorámica",
      capacidadAdultos: 3,
      capacidadMenores: 2,
      numCamas: 2,
      banoPrivado: true,
      precioBase: 450,
      imagen: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    },
  });
  const tipoDoble = await db.tipoHabitacion.create({
    data: {
      nombre: "Habitación Doble",
      descripcion: "Habitación con dos camas, ideal para parejas o amigos",
      capacidadAdultos: 2,
      capacidadMenores: 1,
      numCamas: 2,
      banoPrivado: true,
      precioBase: 200,
      imagen: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
    },
  });
  const tipoSimple = await db.tipoHabitacion.create({
    data: {
      nombre: "Habitación Simple",
      descripcion: "Habitación individual con baño privado",
      capacidadAdultos: 1,
      capacidadMenores: 0,
      numCamas: 1,
      banoPrivado: true,
      precioBase: 120,
      imagen: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
    },
  });

  // ── Habitaciones ──
  async function crearHabitacion(numero: string, piso: number, tipoId: string, charIds: string[]) {
    const hab = await db.habitacion.create({
      data: { numero, piso, tipoId, estado: "DISPONIBLE" },
    });
    for (const charId of charIds) {
      await db.habitacionCaracteristica.create({
        data: { habitacionId: hab.id, caracteristicaId: charId },
      });
    }
  }

  await crearHabitacion("501", 5, tipoSuite.id, [wifi.id, tv.id, ac.id, vista.id, cajaFuerte.id, miniBar.id]);
  await crearHabitacion("502", 5, tipoSuite.id, [wifi.id, tv.id, ac.id, vista.id, balcon.id, miniBar.id]);
  await crearHabitacion("301", 3, tipoDoble.id, [wifi.id, tv.id, ac.id]);
  await crearHabitacion("302", 3, tipoDoble.id, [wifi.id, tv.id, ac.id, balcon.id]);
  await crearHabitacion("401", 4, tipoDoble.id, [wifi.id, tv.id, ac.id, vista.id]);
  await crearHabitacion("402", 4, tipoDoble.id, [wifi.id, tv.id, ac.id]);
  await crearHabitacion("101", 1, tipoSimple.id, [wifi.id, tv.id]);
  await crearHabitacion("102", 1, tipoSimple.id, [wifi.id, tv.id, ac.id]);
  await crearHabitacion("201", 2, tipoSimple.id, [wifi.id, tv.id, agua.id]);
  await crearHabitacion("202", 2, tipoSimple.id, [wifi.id, tv.id, ac.id, agua.id]);

  // ── Productos ──
  await db.producto.createMany({
    data: [
      { nombre: "Agua Mineral 500ml", codigo: "P001", categoriaId: catBebidas.id, unidadId: undUnidad.id, stock: 100, stockMinimo: 20, precioCompra: 1.5, precio: 5 },
      { nombre: "Gaseosa Coca-Cola 355ml", codigo: "P002", categoriaId: catBebidas.id, unidadId: undUnidad.id, stock: 80, stockMinimo: 15, precioCompra: 2.5, precio: 7 },
      { nombre: "Cerveza Corona 330ml", codigo: "P003", categoriaId: catMinibar.id, unidadId: undUnidad.id, stock: 50, stockMinimo: 10, precioCompra: 4, precio: 12 },
      { nombre: "Papas Lays 100g", codigo: "P004", categoriaId: catSnacks.id, unidadId: undUnidad.id, stock: 60, stockMinimo: 10, precioCompra: 3, precio: 8 },
      { nombre: "Chocolate Donofrio", codigo: "P005", categoriaId: catSnacks.id, unidadId: undUnidad.id, stock: 40, stockMinimo: 10, precioCompra: 2.5, precio: 7 },
      { nombre: "Jabón Líquido", codigo: "P006", categoriaId: catLimpieza.id, unidadId: undLitro.id, stock: 20, stockMinimo: 5, precioCompra: 8, precio: 18 },
      { nombre: "Shampoo 200ml", codigo: "P007", categoriaId: catLimpieza.id, unidadId: undUnidad.id, stock: 30, stockMinimo: 5, precioCompra: 6, precio: 15 },
      { nombre: "Jugo Natural de Naranja", codigo: "P008", categoriaId: catBebidas.id, unidadId: undLitro.id, stock: 25, stockMinimo: 5, precioCompra: 3, precio: 10 },
    ],
  });

  // ── Proveedores ──
  await db.proveedor.createMany({
    data: [
      { ruc: "20567890123", razonSocial: "Distribuidora ABC S.A.C.", nombreComercial: "Distribuidora ABC", contacto: "Carlos López", telefono: "987654321", email: "carlos@distabc.com", direccion: "Av. Industrial 555, Lima" },
      { ruc: "20678901234", razonSocial: "Bebidas del Perú S.A.C.", nombreComercial: "Bebidas del Perú", contacto: "María García", telefono: "976543210", email: "maria@bebidasperu.com", direccion: "Jr. Comercio 200, Lima" },
      { ruc: "20789012345", razonSocial: "Limpieza Total E.I.R.L.", nombreComercial: "Limpieza Total", contacto: "José Martínez", telefono: "965432109", email: "jose@limpiezatotal.com", direccion: "Calle Los Olivos 100, Lima" },
    ],
  });

  // ── Servicios ──
  await db.servicio.createMany({
    data: [
      { nombre: "Desayuno Buffet", descripcion: "Desayuno buffet variado 7:00–10:00", precio: 25, estado: "Activo" },
      { nombre: "Cena", descripcion: "Cena de 3 tiempos", precio: 45, estado: "Activo" },
      { nombre: "Almuerzo Ejecutivo", descripcion: "Menú ejecutivo de lunes a viernes", precio: 35, estado: "Activo" },
      { nombre: "Servicio a la Habitación 24h", descripcion: "Room service las 24 horas", precio: 0, estado: "Activo" },
      { nombre: "Lavandería", descripcion: "Servicio de lavandería y planchado", precio: 30, estado: "Activo" },
      { nombre: "Transporte Aeropuerto", descripcion: "Traslado ida/vuelta al aeropuerto", precio: 60, estado: "Activo" },
    ],
  });

  // ── Personal de limpieza ──
  await db.personalLimpieza.createMany({
    data: [
      { nombre: "Ana Torres", documento: "12345678", telefono: "987654001", estado: "Activo", fecha: new Date().toISOString().split("T")[0] },
      { nombre: "Pedro Ramírez", documento: "23456789", telefono: "987654002", estado: "Activo", fecha: new Date().toISOString().split("T")[0] },
      { nombre: "Lucía Fernández", documento: "34567890", telefono: "987654003", estado: "Activo", fecha: new Date().toISOString().split("T")[0] },
    ],
  });

  // ── Cajas ──
  await db.caja.createMany({
    data: [
      { nombre: "Caja Principal", sucursal: "Sucursal Central", tipo: "PRINCIPAL", estado: "Activo" },
      { nombre: "Caja Recepción", sucursal: "Sucursal Central", tipo: "AUXILIAR", estado: "Activo" },
    ],
  });

  // ── Tarifas básicas ──
  await db.tarifa.createMany({
    data: [
      { tipo: tipoSuite.nombre, temporada: "TEMPORADA_BAJA", precio: 380, sucursal: "Sucursal Central", estado: "Activo" },
      { tipo: tipoSuite.nombre, temporada: "TEMPORADA_ALTA", precio: 450, sucursal: "Sucursal Central", estado: "Activo" },
      { tipo: tipoDoble.nombre, temporada: "TEMPORADA_BAJA", precio: 160, sucursal: "Sucursal Central", estado: "Activo" },
      { tipo: tipoDoble.nombre, temporada: "TEMPORADA_ALTA", precio: 200, sucursal: "Sucursal Central", estado: "Activo" },
      { tipo: tipoSimple.nombre, temporada: "TEMPORADA_BAJA", precio: 90, sucursal: "Sucursal Central", estado: "Activo" },
      { tipo: tipoSimple.nombre, temporada: "TEMPORADA_ALTA", precio: 120, sucursal: "Sucursal Central", estado: "Activo" },
    ],
  });

  console.log("✅ Base de datos poblada con datos maestros");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());