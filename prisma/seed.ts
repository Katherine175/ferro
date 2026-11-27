/**
 * Datos iniciales. Se puede correr varias veces: borra y vuelve a crear
 * SOLO las ferreterías de ejemplo, nunca toca ferreterías reales.
 */
import { PrismaClient, type Rol } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calcularLinea, calcularTotales } from "../src/lib/igv";

const db = new PrismaClient();
// En internet, define SEED_CLAVE en Vercel para que nadie conozca la clave inicial.
const CLAVE_DEMO = process.env.SEED_CLAVE || "Ferro2026!";
const RUC_FAMILIA = "20000000001"; // ← reemplazar por el RUC real de tus papás
const RUC_DEMO = "20601234567";

async function borrarEmpresa(ruc: string) {
  const e = await db.empresa.findUnique({ where: { ruc } });
  if (!e) return;
  const id = e.id;
  await db.$transaction([
    db.comprobanteElectronico.deleteMany({ where: { venta: { empresaId: id } } }),
    db.pago.deleteMany({ where: { venta: { empresaId: id } } }),
    db.ventaItem.deleteMany({ where: { venta: { empresaId: id } } }),
    db.venta.deleteMany({ where: { empresaId: id } }),
    db.movimientoCaja.deleteMany({ where: { caja: { empresaId: id } } }),
    db.caja.deleteMany({ where: { empresaId: id } }),
    db.cotizacionItem.deleteMany({ where: { cotizacion: { empresaId: id } } }),
    db.cotizacion.deleteMany({ where: { empresaId: id } }),
    db.compraItem.deleteMany({ where: { compra: { empresaId: id } } }),
    db.compra.deleteMany({ where: { empresaId: id } }),
    db.movimientoInventario.deleteMany({ where: { empresaId: id } }),
    db.stock.deleteMany({ where: { producto: { empresaId: id } } }),
    db.productoPresentacion.deleteMany({ where: { producto: { empresaId: id } } }),
    db.producto.deleteMany({ where: { empresaId: id } }),
    db.categoria.deleteMany({ where: { empresaId: id } }),
    db.marca.deleteMany({ where: { empresaId: id } }),
    db.cliente.deleteMany({ where: { empresaId: id } }),
    db.proveedor.deleteMany({ where: { empresaId: id } }),
    db.serie.deleteMany({ where: { empresaId: id } }),
    db.sucursal.deleteMany({ where: { empresaId: id } }),
    db.membresia.deleteMany({ where: { empresaId: id } }),
    db.auditoria.deleteMany({ where: { empresaId: id } }),
    db.pagoSuscripcion.deleteMany({ where: { empresaId: id } }),
    db.empresa.delete({ where: { id } }),
  ]);
}

async function usuario(email: string, nombre: string, superAdmin = false) {
  const passwordHash = await bcrypt.hash(CLAVE_DEMO, 10);
  return db.usuario.upsert({
    where: { email },
    update: { nombre },
    create: { email, nombre, passwordHash, esSuperAdmin: superAdmin },
  });
}

async function main() {
  // Al publicar en Vercel se corre con --si-vacia: solo carga datos la primera vez.
  if (process.argv.includes("--si-vacia") && (await db.plan.count()) > 0) {
    console.log("✔ La base ya tiene datos, no se cargan ejemplos.");
    return;
  }

  // Planes
  const planes = [
    { codigo: "cortesia", nombre: "Cortesía", precioMensual: 0, maxUsuarios: null, maxSucursales: 3, publico: false,
      modulos: ["facturas", "cotizaciones", "credito", "guias", "sucursales"] },
    { codigo: "basico", nombre: "Básico", precioMensual: 69, maxUsuarios: 1, maxSucursales: 1, publico: true, modulos: [] },
    { codigo: "estandar", nombre: "Estándar", precioMensual: 119, maxUsuarios: 3, maxSucursales: 1, publico: true,
      modulos: ["facturas", "cotizaciones", "credito"] },
    { codigo: "pro", nombre: "Pro", precioMensual: 179, maxUsuarios: null, maxSucursales: 5, publico: true,
      modulos: ["facturas", "cotizaciones", "credito", "guias", "sucursales"] },
  ];
  for (const p of planes) await db.plan.upsert({ where: { codigo: p.codigo }, update: p, create: p });
  const plan = Object.fromEntries((await db.plan.findMany()).map((p) => [p.codigo, p.id]));

  // Tú: dueño de la plataforma
  await usuario("admin@ferrosimple.pe", "Administrador FerroSimple", true);

  // ── Ferretería de tus papás: plan Cortesía, sin cobro, sin datos inventados ──
  if (!(await db.empresa.findUnique({ where: { ruc: RUC_FAMILIA } }))) {
    const fam = await db.empresa.create({
      data: {
        ruc: RUC_FAMILIA, razonSocial: "FERRETERÍA FAMILIAR (EDITAR)", nombreComercial: "Ferretería Familiar",
        planId: plan.cortesia, exentoPago: true, estado: "PRUEBA", colorMarca: "naranja",
        sucursales: { create: { nombre: "Local principal" } },
      },
      include: { sucursales: true },
    });
    const papa = await usuario("papa@ferreteria-familiar.pe", "Dueño Familia");
    await db.membresia.create({ data: { usuarioId: papa.id, empresaId: fam.id, roles: ["DUENO"] } });
    const s = fam.sucursales[0].id;
    await db.serie.createMany({
      data: [
        { empresaId: fam.id, sucursalId: s, tipo: "BOLETA", serie: "B001" },
        { empresaId: fam.id, sucursalId: s, tipo: "FACTURA", serie: "F001" },
        { empresaId: fam.id, sucursalId: s, tipo: "NOTA_VENTA", serie: "NV01" },
      ],
    });
  }

  // ── Ferretería demo con un usuario por rol ──
  await borrarEmpresa(RUC_DEMO);
  const demo = await db.empresa.create({
    data: {
      ruc: RUC_DEMO, razonSocial: "FERRETERÍA SAN MARTÍN E.I.R.L.", nombreComercial: "Ferretería San Martín",
      direccion: "Av. Los Constructores 123", planId: plan.estandar, estado: "ACTIVA", colorMarca: "naranja",
      sucursales: { create: { nombre: "Local principal", direccion: "Av. Los Constructores 123" } },
    },
    include: { sucursales: true },
  });
  const S = demo.sucursales[0].id;
  const E = demo.id;

  const equipo: [string, string, Rol[]][] = [
    ["dueno@demo.pe", "Víctor Sánchez", ["DUENO"]],
    ["admin@demo.pe", "Ana Torres", ["ADMIN"]],
    ["cajero@demo.pe", "Rosa Pérez", ["CAJERO"]],
    ["vendedor@demo.pe", "Luis Ramos", ["VENDEDOR"]],
    ["almacen@demo.pe", "Jorge Quispe", ["ALMACENERO"]],
    ["contador@demo.pe", "Carlos Díaz", ["CONTADOR"]],
  ];
  const U: Record<string, string> = {};
  for (const [email, nombre, roles] of equipo) {
    const u = await usuario(email, nombre);
    U[roles[0]] = u.id;
    await db.membresia.create({ data: { usuarioId: u.id, empresaId: E, roles } });
  }
  // El contador también atiende la ferretería familiar → verá la pantalla "elegir ferretería"
  const fam = await db.empresa.findUnique({ where: { ruc: RUC_FAMILIA } });
  if (fam) {
    await db.membresia.upsert({
      where: { usuarioId_empresaId: { usuarioId: U.CONTADOR, empresaId: fam.id } },
      update: {},
      create: { usuarioId: U.CONTADOR, empresaId: fam.id, roles: ["CONTADOR"] },
    });
  }

  await db.serie.createMany({
    data: [
      { empresaId: E, sucursalId: S, tipo: "BOLETA", serie: "B001" },
      { empresaId: E, sucursalId: S, tipo: "FACTURA", serie: "F001" },
      { empresaId: E, sucursalId: S, tipo: "NOTA_VENTA", serie: "NV01" },
      { empresaId: E, sucursalId: S, tipo: "NOTA_CREDITO", serie: "BC01" },
    ],
  });

  const cat = async (n: string) => (await db.categoria.create({ data: { empresaId: E, nombre: n } })).id;
  const C = { construccion: await cat("Construcción"), electricidad: await cat("Electricidad"), gasfiteria: await cat("Gasfitería"),
    pinturas: await cat("Pinturas"), ferreteria: await cat("Ferretería general") };

  // [codigo, nombre, categoria, unidad SUNAT, nombre unidad, fracción, costo, precio, mayor, stock, mínimo, ubicación]
  const productos: [string, string, string, string, string, boolean, number, number, number | null, number, number, string][] = [
    ["CEM-001", "Cemento Sol tipo I 42.5 kg", C.construccion, "BG", "bolsa", false, 25.8, 29.5, 28.5, 8, 30, "Depósito"],
    ["FIE-012", 'Fierro corrugado 1/2" x 9 m', C.construccion, "NIU", "varilla", false, 31.5, 38, 36.5, 120, 40, "Patio"],
    ["CAB-014", "Cable THW 14 AWG", C.electricidad, "MTR", "metro", true, 0.95, 1.4, 1.25, 450, 100, "Pasillo 2 - A"],
    ["CLA-003", 'Clavo para madera 3"', C.ferreteria, "KGM", "kg", true, 5.6, 7.5, 7, 6, 10, "Pasillo 1 - C"],
    ["PVC-012", 'Tubo PVC 1/2" x 5 m', C.gasfiteria, "NIU", "und", false, 6.2, 8.9, 8.3, 64, 20, "Pasillo 3 - B"],
    ["PIN-001", "Pintura látex blanco 1 gl", C.pinturas, "GLL", "galón", false, 34, 45, 42, 0, 6, "Pasillo 4 - A"],
    ["CIN-3M", "Cinta aislante 3M", C.electricidad, "NIU", "und", false, 2.9, 4.5, 4, 48, 20, "Mostrador"],
    ["PEG-PVC", "Pegamento PVC 1/4 gl", C.gasfiteria, "NIU", "und", false, 16, 22, 20.5, 4, 8, "Pasillo 3 - A"],
    ["LIJ-100", "Lija de agua N° 100", C.pinturas, "NIU", "und", false, 0.9, 1.5, 1.3, 200, 50, "Pasillo 4 - C"],
    ["BOL-PL", "Bolsa plástica", C.ferreteria, "NIU", "und", false, 0.05, 0.1, null, 1000, 200, "Mostrador"],
  ];
  const P: Record<string, { id: string; costo: number; precio: number; nombre: string; unidad: string; icbper: boolean }> = {};
  for (const [codigo, nombre, categoriaId, unidad, unidadNombre, frac, , precio, mayor, stock, minimo, ubic] of productos) {
    // Costo sin IGV con ~22% de margen
    const costo = Math.round((precio / 1.18) * 0.78 * 100) / 100;
    const p = await db.producto.create({
      data: { empresaId: E, codigo, nombre, categoriaId, unidad, unidadNombre, permiteFraccion: frac, costo, precioMenor: precio,
        precioMayor: mayor, cantidadMayor: mayor ? 10 : null, stockMinimo: minimo, ubicacion: ubic, icbper: codigo === "BOL-PL",
        stocks: { create: { sucursalId: S, cantidad: stock } } },
    });
    await db.movimientoInventario.create({
      data: { empresaId: E, sucursalId: S, productoId: p.id, tipo: "INICIAL", cantidad: stock, costoUnitario: costo, saldo: stock,
        motivo: "Inventario inicial", usuarioId: U.DUENO },
    });
    P[codigo] = { id: p.id, costo, precio, nombre, unidad, icbper: codigo === "BOL-PL" };
  }

  const varios = await db.cliente.create({ data: { empresaId: E, tipoDoc: "SIN_DOC", numeroDoc: "00000000", nombre: "Clientes varios" } });
  const maria = await db.cliente.create({ data: { empresaId: E, tipoDoc: "DNI", numeroDoc: "45678912", nombre: "María Quispe Rojas" } });
  const constr = await db.cliente.create({
    data: { empresaId: E, tipoDoc: "RUC", numeroDoc: "20512345678", nombre: "CONSTRUCTORA LOS ANDES S.A.C.", direccion: "Jr. Ayacucho 450", limiteCredito: 5000 },
  });

  // Caja abierta de Rosa y algunas ventas de hoy
  const caja = await db.caja.create({ data: { empresaId: E, sucursalId: S, usuarioId: U.CAJERO, montoInicial: 200 } });
  let nB = 0, nF = 0;
  const vender = async (tipo: "BOLETA" | "FACTURA", clienteId: string, lineas: [string, number][], credito = false, estadoSunat: "ACEPTADO" | "PENDIENTE" | "RECHAZADO" = "ACEPTADO") => {
    const serie = tipo === "BOLETA" ? "B001" : "F001";
    const numero = tipo === "BOLETA" ? ++nB : ++nF;
    const ent = lineas.map(([c, q]) => ({ cantidad: q, precioUnitario: P[c].precio, icbper: P[c].icbper }));
    const t = calcularTotales(ent);
    await db.venta.create({
      data: {
        empresaId: E, sucursalId: S, cajaId: caja.id, usuarioId: U.CAJERO, clienteId, tipo, serie, numero,
        opGravada: t.opGravada, igv: t.igv, icbper: t.icbper, total: t.total, credito, saldoPendiente: credito ? t.total : 0,
        items: { create: lineas.map(([c, q]) => {
          const l = calcularLinea({ cantidad: q, precioUnitario: P[c].precio, icbper: P[c].icbper });
          return { productoId: P[c].id, descripcion: P[c].nombre, unidad: P[c].unidad, cantidad: q, precioUnitario: P[c].precio,
            valorUnitario: l.valorUnitario, igv: l.igv, total: l.total, costoUnitario: P[c].costo };
        }) },
        pagos: credito ? undefined : { create: { metodo: "EFECTIVO", monto: t.total } },
        electronico: { create: { estado: estadoSunat, mensaje: estadoSunat === "RECHAZADO" ? "El RUC del cliente no está activo" : null } },
      },
    });
  };
  await vender("BOLETA", maria.id, [["CEM-001", 5], ["CAB-014", 20], ["CLA-003", 2], ["PVC-012", 4]]);
  await vender("BOLETA", varios.id, [["CIN-3M", 2], ["LIJ-100", 6], ["BOL-PL", 1]]);
  await vender("FACTURA", constr.id, [["FIE-012", 40], ["CEM-001", 30]], true);
  await vender("BOLETA", varios.id, [["PEG-PVC", 1], ["PVC-012", 2]], false, "PENDIENTE");
  await vender("FACTURA", constr.id, [["PIN-001", 2]], false, "RECHAZADO");
  await db.serie.update({ where: { empresaId_serie: { empresaId: E, serie: "B001" } }, data: { correlativo: nB } });
  await db.serie.update({ where: { empresaId_serie: { empresaId: E, serie: "F001" } }, data: { correlativo: nF } });

  await db.cotizacion.create({
    data: { empresaId: E, usuarioId: U.VENDEDOR, clienteId: constr.id, numero: 1, total: 1520,
      items: { create: [{ productoId: P["FIE-012"].id, descripcion: P["FIE-012"].nombre, cantidad: 40, precioUnitario: 38, total: 1520 }] } },
  });

  console.log("✔ Datos listos.");
}

main().finally(() => db.$disconnect());
