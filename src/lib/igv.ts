/**
 * Cálculos de IGV. En ferretería los precios se muestran CON IGV,
 * así que el valor sin IGV se obtiene dividiendo entre 1.18.
 * Se redondea a 2 decimales por línea, como lo valida SUNAT.
 */
export const TASA_IGV = 0.18;
export const ICBPER_POR_BOLSA = 0.5; // soles por bolsa plástica (vigente desde 2023)

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export type LineaEntrada = {
  cantidad: number;
  precioUnitario: number; // con IGV
  descuento?: number; // en soles, sobre la línea
  afectoIgv?: boolean;
  icbper?: boolean;
};

export type LineaCalculada = {
  valorUnitario: number;
  igv: number;
  total: number;
  base: number;
  icbper: number;
};

export function calcularLinea(l: LineaEntrada): LineaCalculada {
  const total = r2(l.cantidad * l.precioUnitario - (l.descuento ?? 0));
  const afecto = l.afectoIgv ?? true;
  const base = afecto ? r2(total / (1 + TASA_IGV)) : total;
  const igv = afecto ? r2(total - base) : 0;
  const icbper = l.icbper ? r2(Math.ceil(l.cantidad) * ICBPER_POR_BOLSA) : 0;
  return {
    valorUnitario: afecto ? l.precioUnitario / (1 + TASA_IGV) : l.precioUnitario,
    igv,
    total,
    base,
    icbper,
  };
}

export function calcularTotales(lineas: LineaEntrada[]) {
  let opGravada = 0,
    opExonerada = 0,
    igv = 0,
    icbper = 0,
    total = 0;
  for (const l of lineas) {
    const c = calcularLinea(l);
    if (l.afectoIgv ?? true) opGravada += c.base;
    else opExonerada += c.base;
    igv += c.igv;
    icbper += c.icbper;
    total += c.total + c.icbper;
  }
  return {
    opGravada: r2(opGravada),
    opExonerada: r2(opExonerada),
    igv: r2(igv),
    icbper: r2(icbper),
    total: r2(total),
  };
}

export const soles = (n: number | string | { toString(): string }) =>
  "S/ " +
  Number(n.toString()).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
