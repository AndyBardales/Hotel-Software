/* ------------------------------------------------------------------ */
/* Shared domain types — migrated from data.ts                        */
/* ------------------------------------------------------------------ */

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

export type EstadoHabitacion = "DISPONIBLE" | "OCUPADA" | "LIMPIEZA" | "MANTENIMIENTO" | "RESERVADA";

export type MetodoPago =
  | "EFECTIVO"
  | "TARJETA_CREDITO"
  | "TARJETA_DEBITO"
  | "TRANSFERENCIA"
  | "PAYPAL"
  | "PLIN"
  | "YAPE"
  | "OTRO";

export type TipoDocumento = "DNI" | "CE" | "PASAPORTE";

/* ------------------------------------------------------------------ */
/* API response shapes (mirror Prisma models)                         */
/* ------------------------------------------------------------------ */

export interface SucursalDTO {
  id: string;
  empresaId: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  telefono: string | null;
  email: string | null;
  pais: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmpresaDTO {
  id: string;
  ruc: string;
  nombreComercial: string;
  razonSocial: string;
  email: string | null;
  telefono: string | null;
  sitioWeb: string | null;
  direccionFiscal: string | null;
  logo: string | null;
  createdAt: string;
  updatedAt: string;
  sucursales?: SucursalDTO[];
}

export interface CaracteristicaDTO {
  id: string;
  nombre: string;
  estado: string;
}

export interface ServicioDTO {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  estado: string;
  createdAt: string;
}

export interface HuespedDTO {
  id: string;
  documento: string;
  tipoDoc: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
  email: string | null;
  fecha: string;
  createdAt: string;
}

export interface TemporadaDTO {
  id: string;
  nombre: string;
  inicio: string;
  fin: string;
  sucursal: string;
  estado: string;
}

export interface ProductoDTO {
  id: string;
  codigo: string | null;
  nombre: string;
  descripcion: string | null;
  categoriaId: string;
  unidadId: string;
  stock: number;
  stockMinimo: number;
  precioCompra: number;
  precio: number;
  estado: string;
  createdAt: string;
}

export interface CategoriaDTO {
  id: string;
  nombre: string;
}

export interface UnidadMedidaDTO {
  id: string;
  nombre: string;
  abreviatura: string;
}

export interface MetodoPagoDTO {
  id: string;
  nombre: string;
  estado: string;
}

export interface TipoHabitacionDTO {
  id: string;
  nombre: string;
  descripcion: string | null;
  capacidadAdultos: number;
  capacidadMenores: number;
  numCamas: number;
  banoPrivado: boolean;
  precioBase: number;
  estado: string;
  imagen: string | null;
}

export interface UsuarioDTO {
  id: string;
  nombre: string;
  correo: string;
  rolId: string;
  empresaId: string | null;
  sucursalId: string | null;
  estado: string;
  fecha: string;
  createdAt: string;
  rolNombre?: string;
  empresaNombre?: string | null;
  sucursalNombre?: string | null;
}

export interface UsuarioCreateDTO {
  nombre: string;
  correo: string;
  password: string;
  rolId: string;
  empresaId?: string | null;
  sucursalId?: string | null;
  estado?: string;
  fecha: string;
}

export interface RolDTO {
  id: string;
  nombre: string;
  descripcion: string | null;
  createdAt: string;
}

export interface TarifaDTO {
  id: string;
  tipo: string;
  temporada: string;
  precio: number;
  sucursal: string;
  estado: string;
}

export interface HabitacionDTO {
  id: string;
  numero: string;
  piso: number;
  tipoId: string;
  estado: string;
  caracteristicas: string[];
}

export interface ClienteDTO {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  tipoDoc: string;
  documento: string | null;
  createdAt: string;
  estado: string;
}

export interface ClienteRegisterDTO {
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
}

export interface ClienteLoginDTO {
  email: string;
  password: string;
}

export interface ReservaDTO {
  id: string;
  huesped: string;
  documento: string;
  habitacion: string;
  tipo: string;
  ingreso: string;
  salida: string;
  adultos: number;
  menores: number;
  total: number;
  estado: string;
  clienteId: string | null;
  sucursalId: string | null;
  createdAt: string;
}

export interface ReservaPublicCreateDTO {
  huesped: string;
  documento: string;
  habitacionId: string;
  tipo: string;
  ingreso: string;
  salida: string;
  adultos: number;
  menores: number;
  total: number;
  sucursalId: string;
}

export interface CajaDTO {
  id: string;
  nombre: string;
  sucursal: string;
  tipo: string;
  estado: string;
  createdAt: string;
}

export interface ArqueoDTO {
  id: string;
  caja: string;
  montoInicial: number;
  montoEsperado: number | null;
  montoReal: number | null;
  diferencia: number | null;
  totalIngresos: number | null;
  totalEgresos: number | null;
  estado: string;
  fechaApertura: string;
  fechaCierre: string | null;
  usuarioId: string | null;
  usuarioNombre: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MovimientoCajaDTO {
  id: string;
  fecha: string;
  monto: number;
  tipo: string;
  concepto: string;
  caja: string;
  arqueo: string | null;
  createdAt: string;
}

export interface ProveedorDTO {
  id: string;
  ruc: string;
  razonSocial: string;
  nombreComercial: string | null;
  contacto: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  estado: string;
  createdAt: string;
}

export interface CompraItemDTO {
  id: string;
  compraId: string;
  productoId: string;
  nombre: string;
  cantidad: number;
  precio: number;
}

export interface PagoCompraDTO {
  id: string;
  compraId: string;
  metodoPagoId: string;
  monto: number;
  referencia: string | null;
  tarjetaMarca: string | null;
  tarjetaUltimos: string | null;
  codigoAut: string | null;
  voucher: string | null;
  cuotas: number | null;
  fecha: string;
  createdAt: string;
}

export interface DocumentoPagoDTO {
  id: string;
  compraId: string;
  tipo: string;
  serie: string;
  numero: string;
  ruc: string | null;
  razonSocial: string | null;
  total: number;
  createdAt: string;
}

export interface CompraDTO {
  id: string;
  fecha: string;
  proveedor: string;
  subtotal: number;
  igv: number;
  total: number;
  saldo: number;
  estado: string;
  sucursal?: string;
  items?: CompraItemDTO[];
  pagos?: PagoCompraDTO[];
  documentos?: DocumentoPagoDTO[];
  createdAt: string;
}

export interface ImpuestoDTO {
  id: string;
  nombre: string;
  porcentaje: number;
  activo: boolean;
  createdAt: string;
}

export interface ComprobanteDTO {
  id: string;
  codigo: string;
  nombre: string;
  serie: string;
  numeracion: number;
  activo: boolean;
  createdAt: string;
}

export interface PersonalLimpiezaDTO {
  id: string;
  nombre: string;
  documento: string;
  telefono: string | null;
  estado: string;
  fecha: string;
}

export interface TareaHabitacionDTO {
  id: string;
  habitacionId: string;
  tipo: string;
  descripcion: string | null;
  personalLimpiezaId: string | null;
  estado: string;
  fechaCreacion: string;
  fechaAsignacion: string | null;
  fechaCompletada: string | null;
  habitacion?: { numero: string; piso: number; estado: string };
  personalLimpieza?: { nombre: string } | null;
}

export interface VentaItemDTO {
  id: string;
  ventaId: string;
  tipo: string;
  itemId: string | null;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface ConsumoDTO {
  id: string;
  reservaId: string;
  tipo: string;
  itemId: string | null;
  nombre: string;
  cantidad: number;
  precio: number;
  fecha: string;
  usuarioId: string | null;
}

export interface VentaDTO {
  id: string;
  fecha: string;
  subtotal: number;
  igv: number;
  total: number;
  metodoPagoId: string;
  huespedId: string | null;
  reservaId: string | null;
  cliente: string | null;
  documento: string | null;
  estado: string;
  caja: string | null;
  createdAt: string;
  metodoPago?: { nombre: string };
  huesped?: { nombre: string; apellido: string } | null;
  items?: VentaItemDTO[];
}

export interface ConfiguracionDTO {
  id: string;
  moneda: string;
  impuestoId: string | null;
  checkIn: string;
  checkOut: string;
  cancelacionDias: number;
  cancelacionPenalidad: number;
  formatoFecha: string;
  zonaHoraria: string;
  createdAt: string;
  updatedAt: string;
}
