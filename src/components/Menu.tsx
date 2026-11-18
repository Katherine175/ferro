"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AREAS, type Acceso } from "@/lib/areas";
import { Icono } from "./Icono";

/** Menú lateral: mismas áreas, mismo orden y mismos colores que el tablero. */
export function Menu({ accesos }: { accesos: Acceso[] }) {
  const ruta = usePathname();
  const activo = (href: string) => ruta === href.split("?")[0] || ruta.startsWith(href.split("?")[0] + "/");
  return (
    <nav className="menu" aria-label="Menú principal">
      <Link href="/inicio" className={`menu-item ${ruta === "/inicio" ? "activo" : ""}`}>
        <Icono id="home" size={20} />
        <span>Inicio</span>
      </Link>
      {AREAS.map((ar) => {
        const lista = accesos.filter((a) => a.area === ar.id);
        if (!lista.length) return null;
        return (
          <div key={ar.id} className={`menu-grupo area-${ar.id}`}>
            <span className="menu-titulo">{ar.nombre}</span>
            {lista.map((a) => (
              <Link key={a.id} href={a.href} className={`menu-item ${activo(a.href) ? "activo" : ""}`} title={a.nombre}>
                <Icono id={a.icono} size={20} />
                <span>{a.nombre}</span>
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );
}
