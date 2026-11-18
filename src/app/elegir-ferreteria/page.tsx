import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { leerSesion } from "@/lib/auth";
import { NOMBRE_ROL } from "@/lib/permisos";
import { elegirEmpresa } from "../login/actions";

export const metadata = { title: "Elegir ferretería · FerroSimple" };

// Para quien trabaja con varias ferreterías (por ejemplo, el contador).
export default async function ElegirFerreteria() {
  const s = await leerSesion();
  if (!s) redirect("/login");
  const ms = await db.membresia.findMany({
    where: { usuarioId: s.usuarioId, activo: true },
    include: { empresa: true },
    orderBy: { empresa: { nombreComercial: "asc" } },
  });
  return (
    <main className="acceso">
      <div className="acceso-caja">
        <h1 style={{ fontSize: 22 }}>¿A qué ferretería entras?</h1>
        <form action={elegirEmpresa} className="lista-empresas">
          {ms.map((m) => (
            <button key={m.empresaId} name="empresaId" value={m.empresaId} type="submit">
              <b>{m.empresa.nombreComercial}</b>
              <small>RUC {m.empresa.ruc} · {m.roles.map((r) => NOMBRE_ROL[r]).join(", ")}</small>
            </button>
          ))}
        </form>
      </div>
    </main>
  );
}
