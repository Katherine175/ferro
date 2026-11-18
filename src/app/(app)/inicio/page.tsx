import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { contexto } from "@/lib/tenant";
import { accesoPrincipal, accesosPermitidos } from "@/lib/areas";
import { soles } from "@/lib/igv";
import { fechaLarga, inicioDeHoy, inicioDeMes, saludo } from "@/lib/fechas";
import { Tablero, type DatoVivo } from "@/components/Tablero";

const n = (c: number, uno: string, varios: string) => `${c} ${c === 1 ? uno : varios}`;

export const metadata = { title: "Inicio · FerroSimple" };

export default async function Inicio({ searchParams }: { searchParams: Promise<{ sin_permiso?: string }> }) {
  const ctx = await contexto();
  const sp = await searchParams;
  const E = ctx.empresa.id;
  const hoy = inicioDeHoy();
  const mes = inicioDeMes();
  const accesos = accesosPermitidos(ctx.puede);
  const principal = accesoPrincipal(accesos);
  const datos: Record<string, DatoVivo> = {};
  const verTodo = ctx.puede("venta.ver_todas");

  // Cada dato vivo se calcula solo si el rol puede verlo.
  const [ventasHoy, ventasMes, porCobrar, stockBajo, problemasSunat, cotizPend, caja, utilidad] = await Promise.all([
    db.venta.aggregate({
      where: { empresaId: E, fecha: { gte: hoy }, estado: "EMITIDA", ...(verTodo ? {} : { usuarioId: ctx.usuario.id }) },
      _sum: { total: true },
      _count: true,
    }),
    verTodo
      ? db.venta.aggregate({ where: { empresaId: E, fecha: { gte: mes }, estado: "EMITIDA" }, _sum: { total: true } })
      : null,
    ctx.puede("credito.cobrar")
      ? db.venta.aggregate({ where: { empresaId: E, credito: true, saldoPendiente: { gt: 0 } }, _sum: { saldoPendiente: true }, _count: true })
      : null,
    ctx.puede("producto.ver")
      ? db.$queryRaw<{ n: bigint }[]>(Prisma.sql`
          SELECT COUNT(*) AS n FROM stocks s JOIN productos p ON p.id = s."productoId"
          WHERE p."empresaId" = ${E} AND p.activo AND s.cantidad < p."stockMinimo"`)
      : null,
    ctx.puede("sunat.comprobantes")
      ? db.comprobanteElectronico.count({
          where: { venta: { empresaId: E }, estado: { in: ["PENDIENTE", "RECHAZADO", "OBSERVADO"] } },
        })
      : null,
    ctx.puede("cotizacion.gestionar") ? db.cotizacion.count({ where: { empresaId: E, estado: "PENDIENTE" } }) : null,
    ctx.puede("caja.propia")
      ? db.caja.findFirst({ where: { empresaId: E, usuarioId: ctx.usuario.id, cerradaEl: null } })
      : null,
    ctx.puede("reporte.utilidad")
      ? db.$queryRaw<{ u: Prisma.Decimal | null }[]>(Prisma.sql`
          SELECT SUM(i.total / 1.18 - i."costoUnitario" * i.cantidad * i.factor) AS u
          FROM venta_items i JOIN ventas v ON v.id = i."ventaId"
          WHERE v."empresaId" = ${E} AND v.fecha >= ${mes} AND v.estado = 'EMITIDA' AND v.tipo IN ('BOLETA','FACTURA','NOTA_VENTA')`)
      : null,
  ]);

  const totalHoy = Number(ventasHoy._sum.total ?? 0);
  datos.vender = { texto: `${n(ventasHoy._count, "venta", "ventas")} hoy · ${soles(totalHoy)}` };
  datos.ventas = { texto: verTodo ? `${n(ventasHoy._count, "venta", "ventas")} hoy` : `Tus ventas hoy: ${ventasHoy._count}` };
  const nBajo = stockBajo ? Number(stockBajo[0].n) : 0;
  if (nBajo) datos.inventario = { texto: `${nBajo} con stock bajo`, estado: "warn" };
  if (problemasSunat) datos.comprobantes = { texto: `${problemasSunat} por revisar`, estado: "bad" };
  if (cotizPend !== null) datos.cotizar = { texto: cotizPend ? n(cotizPend, "pendiente", "pendientes") : "Sin pendientes" };
  if (porCobrar?._count) datos.creditos = { texto: `${n(porCobrar._count, "cliente debe", "clientes deben")} ${soles(Number(porCobrar._sum.saldoPendiente ?? 0))}`, estado: "warn" };
  if (ctx.puede("caja.propia")) datos.caja = { texto: caja ? `Abierta · inicial ${soles(Number(caja.montoInicial))}` : "Cerrada · ábrela para vender" };

  const indicadores = verTodo && ctx.puede("reporte.ventas")
    ? [
        { t: "Ventas de hoy", v: soles(totalHoy), s: n(ventasHoy._count, "venta", "ventas") },
        { t: "Ventas del mes", v: soles(Number(ventasMes?._sum.total ?? 0)), s: "Desde el día 1" },
        ...(utilidad ? [{ t: "Utilidad del mes", v: soles(Number(utilidad[0].u ?? 0)), s: "Precio sin IGV − costo" }] : []),
        ...(porCobrar ? [{ t: "Por cobrar", v: soles(Number(porCobrar._sum.saldoPendiente ?? 0)), s: n(porCobrar._count, "cliente", "clientes") }] : []),
      ]
    : [];

  return (
    <>
      <div className="saludo">
        <div>
          <h1>{saludo()}, {ctx.usuario.nombre.split(" ")[0]}</h1>
          <p>{fechaLarga()} · {ctx.empresa.nombreComercial}</p>
        </div>
      </div>

      {sp.sin_permiso && <p className="aviso warn" role="status">No tienes permiso para esa pantalla. Pídeselo al dueño.</p>}
      {ctx.soloLectura && (
        <p className="aviso bad" role="status">
          Tu plan tiene un pago pendiente. Puedes ver y descargar tu información, pero no registrar ventas.
        </p>
      )}

      {indicadores.length > 0 && (
        <div className="indicadores">
          {indicadores.map((k) => (
            <div key={k.t} className="indicador">
              <span>{k.t}</span>
              <b>{k.v}</b>
              <small>{k.s}</small>
            </div>
          ))}
        </div>
      )}

      <Tablero accesos={accesos} principal={principal} datos={datos} />
    </>
  );
}
