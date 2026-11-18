import { NextResponse, type NextRequest } from "next/server";

// Filtro rápido: sin cookie de sesión, al login. La validación real
// (firma, empresa y permisos) se hace en el servidor con contexto().
export function middleware(req: NextRequest) {
  if (!req.cookies.get("fs_sesion")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|_next|icono.svg|manifest.webmanifest|favicon.ico|api/salud).*)"],
};
