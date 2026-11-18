"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AREAS, type Acceso } from "@/lib/areas";
import { Icono } from "./Icono";

export type DatoVivo = { texto: string; estado?: "ok" | "warn" | "bad" };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function Tablero({
  accesos,
  principal,
  datos,
}: {
  accesos: Acceso[];
  principal?: string;
  datos: Record<string, DatoVivo>;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const coincide = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return null;
    const palabras = t.split(/\s+/);
    return new Set(
      accesos
        .filter((a) => {
          const texto = norm(`${a.nombre} ${a.descripcion} ${a.claves ?? ""}`);
          return palabras.every((w) => texto.includes(w));
        })
        .map((a) => a.id),
    );
  }, [q, accesos]);

  const primero = coincide ? accesos.find((a) => coincide.has(a.id)) : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        return;
      }
      const a = accesos.find((x) => x.atajo === e.key);
      if (a) {
        e.preventDefault();
        router.push(a.href);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [accesos, router]);

  const areas = AREAS.map((ar) => {
    const lista = accesos.filter((a) => a.area === ar.id);
    lista.sort((x, y) => Number(y.id === principal) - Number(x.id === principal));
    return { ...ar, lista };
  }).filter((ar) => ar.lista.length);

  return (
    <>
      <div className="buscador">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={input}
          id="buscar-accion"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && primero) router.push(primero.href);
            if (e.key === "Escape") setQ("");
          }}
          placeholder="¿Qué quieres hacer? Ej: boleta, compra, stock"
          aria-label="Buscar una acción"
          autoComplete="off"
        />
        <kbd>Ctrl K</kbd>
      </div>

      <div className="tablero">
        {areas.map((ar) => (
          <section key={ar.id} className={`panel area-${ar.id}`} aria-label={ar.nombre}>
            <span className="placa">{ar.nombre}</span>
            <div className="fichas">
              {ar.lista.map((a) => {
                const dato = datos[a.id];
                const esPrincipal = a.id === principal;
                const clases = [
                  "ficha",
                  esPrincipal && "principal",
                  coincide && !coincide.has(a.id) && "atenuada",
                  primero?.id === a.id && "resaltada",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <Link key={a.id} href={a.href} className={clases}>
                    {a.atajo && <kbd>{a.atajo}</kbd>}
                    <Icono id={a.icono} size={esPrincipal ? 34 : 22} />
                    <span className="nombre">{a.nombre}</span>
                    {dato?.estado && dato.estado !== "ok" && !esPrincipal ? (
                      <span className={`chip ${dato.estado}`}>{dato.texto}</span>
                    ) : (
                      <span className="desc">{dato?.texto ?? a.descripcion}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
