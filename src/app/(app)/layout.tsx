import Link from "next/link";
import { contexto } from "@/lib/tenant";
import { accesosPermitidos, COLORES_MARCA } from "@/lib/areas";
import { NOMBRE_ROL } from "@/lib/permisos";
import { db } from "@/lib/db";
import { Menu } from "@/components/Menu";
import { salir } from "../login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await contexto();
  const accesos = accesosPermitidos(ctx.puede);
  const caja = ctx.puede("caja.propia")
    ? await db.caja.findFirst({ where: { empresaId: ctx.empresa.id, usuarioId: ctx.usuario.id, cerradaEl: null } })
    : null;
  const iniciales = ctx.usuario.nombre.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const siglas = ctx.empresa.nombreComercial.replace(/ferreter[ií]a\s*/i, "").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const marca = COLORES_MARCA[ctx.empresa.colorMarca] ?? COLORES_MARCA.naranja;

  return (
    <div className="app" style={{ ["--marca" as string]: marca }}>
      <header className="barra">
        <Link href="/inicio" className="marca" aria-label="Ir al inicio">
          <div className="logo">{siglas || "FS"}</div>
          <div>
            <b>FerroSimple</b>
            <small>Gestión para ferreterías</small>
          </div>
        </Link>
        <div className="tienda">
          <b>{ctx.empresa.nombreComercial}</b>
          <small>{ctx.sucursal?.nombre ?? "Sin local"}</small>
        </div>
        <div className="espacio" />
        {ctx.soloLectura && <span className="pastilla bad">Solo lectura · pago pendiente</span>}
        {ctx.empresa.estado === "PRUEBA" && <span className="pastilla warn">Modo prueba</span>}
        {ctx.puede("caja.propia") && (
          <span className={`pastilla ${caja ? "ok" : "warn"}`}>● {caja ? "Caja abierta" : "Caja cerrada"}</span>
        )}
        <div className="usuario">
          <div className="avatar">{iniciales}</div>
          <div>
            <b>{ctx.usuario.nombre}</b>
            <small>{ctx.roles.map((r) => NOMBRE_ROL[r]).join(" · ")}</small>
          </div>
        </div>
        <form action={salir}>
          <button className="salir" type="submit">Salir</button>
        </form>
      </header>
      <Menu accesos={accesos} />
      <main className="contenido">{children}</main>
    </div>
  );
}
