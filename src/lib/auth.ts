import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

const COOKIE = "fs_sesion";
const DURACION_HORAS = 12;

export type Sesion = {
  usuarioId: string;
  empresaId: string | null; // null hasta que elige ferretería (contador con varias)
  superAdmin: boolean;
};

function clave() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET debe tener al menos 32 caracteres");
  return new TextEncoder().encode(s);
}

export async function crearSesion(s: Sesion) {
  const token = await new SignJWT(s)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DURACION_HORAS}h`)
    .sign(clave());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_HORAS * 3600,
  });
}

export async function leerSesion(): Promise<Sesion | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave());
    return payload as unknown as Sesion;
  } catch {
    return null;
  }
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
export const verificarPassword = (p: string, h: string) => bcrypt.compare(p, h);
export const NOMBRE_COOKIE = COOKIE;
