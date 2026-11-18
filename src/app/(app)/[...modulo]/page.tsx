import { notFound, redirect } from "next/navigation";
import { contexto } from "@/lib/tenant";
import { ACCESOS, AREAS } from "@/lib/areas";
import { Icono } from "@/components/Icono";

// Pantallas que aún no están construidas. Respetan permisos igual que las reales.
export default async function Modulo({ params }: { params: Promise<{ modulo: string[] }> }) {
  const { modulo } = await params;
  const ruta = "/" + modulo.join("/");
  const acceso = ACCESOS.find((a) => a.href.split("?")[0] === ruta);
  if (!acceso) notFound();
  const ctx = await contexto();
  if (!ctx.puede(acceso.permiso)) redirect("/inicio?sin_permiso=1");
  const area = AREAS.find((a) => a.id === acceso.area)!;
  return (
    <div className={`area-${acceso.area}`} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="cabecera">
        <Icono id={acceso.icono} size={28} />
        <div>
          <small style={{ color: "var(--muted)", fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase" }}>
            {area.nombre}
          </small>
          <h1>{acceso.nombre}</h1>
        </div>
      </div>
      <div className="vacio">
        <p><b>{acceso.descripcion}.</b> Esta pantalla está en construcción.</p>
      </div>
    </div>
  );
}
