"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { cerrarSesion, crearSesion, leerSesion, verificarPassword } from "@/lib/auth";

const Datos = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export type EstadoLogin = { error?: string };

export async function ingresar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const d = Datos.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!d.success) return { error: "Escribe tu correo y tu contraseña." };

  const u = await db.usuario.findUnique({
    where: { email: d.data.email },
    include: { membresias: { where: { activo: true } } },
  });
  // Mismo mensaje si no existe o si la clave falla: no revelamos qué correos existen.
  if (!u || !u.activo || !(await verificarPassword(d.data.password, u.passwordHash))) {
    return { error: "Correo o contraseña incorrectos." };
  }
  if (!u.membresias.length) return { error: "Tu usuario no está asignado a ninguna ferretería." };

  const unica = u.membresias.length === 1 ? u.membresias[0].empresaId : null;
  await crearSesion({ usuarioId: u.id, empresaId: unica, superAdmin: u.esSuperAdmin });
  redirect(unica ? "/inicio" : "/elegir-ferreteria");
}

export async function elegirEmpresa(form: FormData) {
  const s = await leerSesion();
  if (!s) redirect("/login");
  const empresaId = String(form.get("empresaId") ?? "");
  const m = await db.membresia.findUnique({
    where: { usuarioId_empresaId: { usuarioId: s.usuarioId, empresaId } },
  });
  if (!m || !m.activo) redirect("/elegir-ferreteria");
  await crearSesion({ ...s, empresaId });
  redirect("/inicio");
}

export async function salir() {
  await cerrarSesion();
  redirect("/login");
}
