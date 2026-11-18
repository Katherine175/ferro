import type { Rol } from "@prisma/client";

/**
 * Lista única de permisos del sistema.
 * Las pantallas y las acciones del servidor preguntan siempre con `puede()`,
 * nunca por el nombre del rol, así cambiar un rol no obliga a tocar pantallas.
 */
export const PERMISOS = [
  // Vender
  "venta.crear",
  "venta.ver_todas",
  "venta.ver_propias",
  "venta.anular",
  "venta.descuento",
  "venta.credito",
  "cotizacion.gestionar",
  "cliente.ver",
  "cliente.gestionar",
  "credito.cobrar",
  // Almacén
  "producto.ver",
  "producto.gestionar",
  "producto.precios",
  "producto.costos",
  "compra.gestionar",
  "inventario.ajustar",
  "kardex.ver",
  "proveedor.gestionar",
  // SUNAT
  "sunat.comprobantes",
  "sunat.notas",
  "sunat.guias",
  "sunat.descargar",
  // Caja
  "caja.propia",
  "caja.todas",
  "cuentas_pagar.ver",
  // Reportes
  "reporte.ventas",
  "reporte.utilidad",
  "reporte.sire",
  // Ajustes
  "usuarios.gestionar",
  "empresa.configurar",
  "plan.ver",
] as const;

export type Permiso = (typeof PERMISOS)[number];

const TODO = [...PERMISOS] as Permiso[];

export const PERMISOS_POR_ROL: Record<Rol, Permiso[]> = {
  DUENO: TODO,
  ADMIN: TODO.filter(
    (p) =>
      !["reporte.utilidad", "producto.costos", "usuarios.gestionar", "empresa.configurar", "plan.ver"].includes(p),
  ),
  CAJERO: [
    "venta.crear",
    "venta.ver_propias",
    "cotizacion.gestionar",
    "cliente.ver",
    "cliente.gestionar",
    "producto.ver",
    "caja.propia",
  ],
  VENDEDOR: ["venta.ver_propias", "cotizacion.gestionar", "cliente.ver", "cliente.gestionar", "producto.ver"],
  ALMACENERO: [
    "producto.ver",
    "producto.gestionar",
    "compra.gestionar",
    "inventario.ajustar",
    "kardex.ver",
    "proveedor.gestionar",
    "sunat.guias",
  ],
  CONTADOR: [
    "venta.ver_todas",
    "cliente.ver",
    "kardex.ver",
    "sunat.comprobantes",
    "sunat.descargar",
    "cuentas_pagar.ver",
    "reporte.ventas",
    "reporte.utilidad",
    "reporte.sire",
    "producto.costos",
  ],
};

/** Ajustes finos que el dueño puede dar a una persona concreta. */
export type AjustesMembresia = {
  descuentoMaxPct?: number; // cajero: descuento permitido sin pedir autorización
  puedeVenderCredito?: boolean;
};

export function permisosDe(roles: Rol[], ajustes: AjustesMembresia = {}): Set<Permiso> {
  const set = new Set<Permiso>();
  for (const r of roles) for (const p of PERMISOS_POR_ROL[r]) set.add(p);
  if ((ajustes.descuentoMaxPct ?? 0) > 0) set.add("venta.descuento");
  if (ajustes.puedeVenderCredito) set.add("venta.credito");
  return set;
}

export const NOMBRE_ROL: Record<Rol, string> = {
  DUENO: "Dueño",
  ADMIN: "Administrador",
  CAJERO: "Cajero",
  VENDEDOR: "Vendedor",
  ALMACENERO: "Almacenero",
  CONTADOR: "Contador",
};
