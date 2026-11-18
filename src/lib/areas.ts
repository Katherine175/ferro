import type { Permiso } from "./permisos";

/**
 * Mapa único de áreas y accesos. De aquí salen el tablero de Inicio,
 * el menú lateral y el buscador. Orden y colores FIJOS: así el sistema
 * es predecible para todos los roles.
 */
export type AreaId = "vender" | "almacen" | "sunat" | "dinero" | "reportes" | "ajustes";

export const AREAS: { id: AreaId; nombre: string }[] = [
  { id: "vender", nombre: "Vender" },
  { id: "almacen", nombre: "Almacén" },
  { id: "sunat", nombre: "SUNAT" },
  { id: "dinero", nombre: "Caja y dinero" },
  { id: "reportes", nombre: "Reportes" },
  { id: "ajustes", nombre: "Ajustes" },
];

export type Acceso = {
  id: string;
  area: AreaId;
  nombre: string;
  descripcion: string;
  href: string;
  icono: IconoId;
  permiso: Permiso;
  atajo?: "F2" | "F3" | "F4" | "F5" | "F6" | "F7";
  claves?: string; // palabras para el buscador
};

export type IconoId =
  | "cart" | "doc" | "receipt" | "users" | "coins" | "tag" | "box" | "truck" | "clip"
  | "sliders" | "list" | "building" | "undo" | "download" | "register" | "minus" | "lock"
  | "wallet" | "bars" | "trend" | "star" | "book" | "store" | "card" | "home";

export const ACCESOS: Acceso[] = [
  { id: "vender", area: "vender", nombre: "Vender", descripcion: "Nueva venta, boleta o factura", href: "/vender", icono: "cart", permiso: "venta.crear", atajo: "F2", claves: "boleta factura cobrar venta" },
  { id: "cotizar", area: "vender", nombre: "Cotizar", descripcion: "Proformas para clientes", href: "/cotizaciones", icono: "doc", permiso: "cotizacion.gestionar", atajo: "F3", claves: "proforma presupuesto" },
  { id: "ventas", area: "vender", nombre: "Ventas", descripcion: "Historial y reimpresión", href: "/ventas", icono: "receipt", permiso: "venta.ver_propias", claves: "historial reimprimir" },
  { id: "clientes", area: "vender", nombre: "Clientes", descripcion: "DNI, RUC y deudas", href: "/clientes", icono: "users", permiso: "cliente.ver", claves: "dni ruc" },
  { id: "precio", area: "vender", nombre: "Consultar precio", descripcion: "Precio y stock al instante", href: "/productos?consulta=1", icono: "tag", permiso: "producto.ver", atajo: "F5", claves: "buscar stock" },
  { id: "creditos", area: "vender", nombre: "Cobrar créditos", descripcion: "Abonos de clientes", href: "/creditos", icono: "coins", permiso: "credito.cobrar", claves: "deuda abono fiado" },

  { id: "productos", area: "almacen", nombre: "Productos", descripcion: "Catálogo y precios", href: "/productos", icono: "box", permiso: "producto.gestionar", claves: "articulos precios" },
  { id: "compra", area: "almacen", nombre: "Registrar compra", descripcion: "Ingresar mercadería", href: "/compras/nueva", icono: "truck", permiso: "compra.gestionar", atajo: "F4", claves: "compras proveedor factura" },
  { id: "inventario", area: "almacen", nombre: "Inventario", descripcion: "Stock y conteo físico", href: "/inventario", icono: "clip", permiso: "inventario.ajustar", claves: "stock bajo agotado" },
  { id: "ajuste", area: "almacen", nombre: "Ajustar stock", descripcion: "Merma, rotura, corrección", href: "/inventario/ajuste", icono: "sliders", permiso: "inventario.ajustar", claves: "merma" },
  { id: "kardex", area: "almacen", nombre: "Kardex", descripcion: "Entradas y salidas", href: "/kardex", icono: "list", permiso: "kardex.ver", claves: "movimientos" },
  { id: "proveedores", area: "almacen", nombre: "Proveedores", descripcion: "Contactos y deudas", href: "/proveedores", icono: "building", permiso: "proveedor.gestionar", claves: "distribuidor" },

  { id: "comprobantes", area: "sunat", nombre: "Comprobantes", descripcion: "Boletas y facturas emitidas", href: "/comprobantes", icono: "receipt", permiso: "sunat.comprobantes", atajo: "F7", claves: "boleta factura xml cdr" },
  { id: "nota", area: "sunat", nombre: "Nota de crédito", descripcion: "Devoluciones y anulaciones", href: "/comprobantes/nota-credito", icono: "undo", permiso: "sunat.notas", claves: "anular devolucion" },
  { id: "guia", area: "sunat", nombre: "Guía de remisión", descripcion: "Envíos a obra", href: "/comprobantes/guias", icono: "truck", permiso: "sunat.guias", claves: "traslado envio" },
  { id: "descargas", area: "sunat", nombre: "Descargar XML y PDF", descripcion: "Comprobantes del mes", href: "/comprobantes/descargas", icono: "download", permiso: "sunat.descargar", claves: "contador xml pdf" },

  { id: "caja", area: "dinero", nombre: "Mi caja", descripcion: "Apertura, cierre y cuadre", href: "/caja", icono: "register", permiso: "caja.propia", atajo: "F6", claves: "cierre apertura cuadre" },
  { id: "gasto", area: "dinero", nombre: "Registrar gasto", descripcion: "Salida de dinero de caja", href: "/caja/gasto", icono: "minus", permiso: "caja.propia", claves: "egreso" },
  { id: "cierres", area: "dinero", nombre: "Cierres de caja", descripcion: "Todas las cajas", href: "/caja/cierres", icono: "lock", permiso: "caja.todas", claves: "diferencia faltante" },
  { id: "porpagar", area: "dinero", nombre: "Cuentas por pagar", descripcion: "Deudas con proveedores", href: "/cuentas-por-pagar", icono: "wallet", permiso: "cuentas_pagar.ver", claves: "deudas" },

  { id: "rventas", area: "reportes", nombre: "Reporte de ventas", descripcion: "Por día, producto y vendedor", href: "/reportes/ventas", icono: "bars", permiso: "reporte.ventas", claves: "reportes" },
  { id: "utilidad", area: "reportes", nombre: "Utilidad", descripcion: "Ganancia y margen", href: "/reportes/utilidad", icono: "trend", permiso: "reporte.utilidad", claves: "ganancia" },
  { id: "top", area: "reportes", nombre: "Más vendidos", descripcion: "Ranking del mes", href: "/reportes/mas-vendidos", icono: "star", permiso: "reporte.ventas", claves: "ranking" },
  { id: "sire", area: "reportes", nombre: "Registros SIRE", descripcion: "Ventas y compras del mes", href: "/reportes/sire", icono: "book", permiso: "reporte.sire", claves: "contador ple registro" },

  { id: "usuarios", area: "ajustes", nombre: "Usuarios y permisos", descripcion: "Quién entra y qué hace", href: "/ajustes/usuarios", icono: "users", permiso: "usuarios.gestionar", claves: "roles" },
  { id: "empresa", area: "ajustes", nombre: "Mi ferretería", descripcion: "Logo, color y SUNAT", href: "/ajustes/empresa", icono: "store", permiso: "empresa.configurar", claves: "configuracion logo color" },
  { id: "plan", area: "ajustes", nombre: "Mi plan", descripcion: "Pagos y vencimiento", href: "/ajustes/plan", icono: "card", permiso: "plan.ver", claves: "pago suscripcion" },
];

/** El botón grande del tablero: la tarea principal del rol. */
const PRIORIDAD_PRINCIPAL = ["vender", "cotizar", "compra", "descargas", "rventas"];

export function accesosPermitidos(puede: (p: Permiso) => boolean) {
  return ACCESOS.filter((a) => puede(a.permiso));
}

export function accesoPrincipal(permitidos: Acceso[]) {
  return PRIORIDAD_PRINCIPAL.find((id) => permitidos.some((a) => a.id === id)) ?? permitidos[0]?.id;
}

/** Paleta fija para la marca de cada ferretería (legible en claro y oscuro). */
export const COLORES_MARCA: Record<string, string> = {
  naranja: "#d9692a",
  acero: "#3d6a86",
  verde: "#2f7d50",
  ladrillo: "#b2453a",
  azul: "#2563a8",
  grafito: "#4a5350",
  vino: "#8a2c45",
  mostaza: "#9a7410",
};
