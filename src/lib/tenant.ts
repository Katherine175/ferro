import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { leerSesion } from "./auth";
import { permisosDe, type AjustesMembresia, type Permiso } from "./permisos";

/**
 * Contexto de la ferretería actual. TODA pantalla y acción del servidor
 * debe empezar con `contexto()` y filtrar por `ctx.empresa.id`.
 */
export const contexto = cache(async () => {
  const sesion = await leerSesion();
  if (!sesion) redirect("/login");
  if (!sesion.empresaId) redirect("/elegir-ferreteria");

  const m = await db.membresia.findUnique({
    where: { usuarioId_empresaId: { usuarioId: sesion.usuarioId, empresaId: sesion.empresaId } },
    include: { usuario: true, empresa: { include: { plan: true, sucursales: { where: { activo: true } } } } },
  });
  if (!m || !m.activo || !m.usuario.activo) redirect("/login");

  const permisos = permisosDe(m.roles, m.ajustes as AjustesMembresia);
  const soloLectura = ["SOLO_LECTURA", "SUSPENDIDA"].includes(m.empresa.estado);

  return {
    usuario: m.usuario,
    empresa: m.empresa,
    sucursal: m.empresa.sucursales[0],
    roles: m.roles,
    permisos,
    soloLectura,
    puede: (p: Permiso) => permisos.has(p),
  };
});

export type Contexto = Awaited<ReturnType<typeof contexto>>;

/** Úsalo al inicio de una página o acción: corta si no tiene permiso. */
export async function exigir(p: Permiso) {
  const ctx = await contexto();
  if (!ctx.puede(p)) redirect("/inicio?sin_permiso=1");
  return ctx;
}
