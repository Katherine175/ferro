-- CreateEnum
CREATE TYPE "public"."EstadoEmpresa" AS ENUM ('PRUEBA', 'ACTIVA', 'MOROSA', 'SOLO_LECTURA', 'SUSPENDIDA');

-- CreateEnum
CREATE TYPE "public"."RegimenTributario" AS ENUM ('NRUS', 'RER', 'MYPE', 'GENERAL');

-- CreateEnum
CREATE TYPE "public"."Rol" AS ENUM ('DUENO', 'ADMIN', 'CAJERO', 'VENDEDOR', 'ALMACENERO', 'CONTADOR');

-- CreateEnum
CREATE TYPE "public"."TipoComprobante" AS ENUM ('NOTA_VENTA', 'BOLETA', 'FACTURA', 'NOTA_CREDITO', 'NOTA_DEBITO', 'GUIA_REMISION', 'COTIZACION');

-- CreateEnum
CREATE TYPE "public"."TipoMovimiento" AS ENUM ('INICIAL', 'VENTA', 'COMPRA', 'AJUSTE_ENTRADA', 'AJUSTE_SALIDA', 'DEVOLUCION_VENTA', 'DEVOLUCION_COMPRA', 'TRASLADO_ENTRADA', 'TRASLADO_SALIDA');

-- CreateEnum
CREATE TYPE "public"."TipoDocumento" AS ENUM ('SIN_DOC', 'DNI', 'CE', 'RUC', 'PASAPORTE');

-- CreateEnum
CREATE TYPE "public"."MetodoPago" AS ENUM ('EFECTIVO', 'YAPE', 'PLIN', 'TARJETA', 'TRANSFERENCIA', 'CREDITO');

-- CreateEnum
CREATE TYPE "public"."EstadoVenta" AS ENUM ('EMITIDA', 'ANULADA');

-- CreateEnum
CREATE TYPE "public"."EstadoSunat" AS ENUM ('NO_APLICA', 'PENDIENTE', 'ACEPTADO', 'OBSERVADO', 'RECHAZADO', 'ANULADO');

-- CreateEnum
CREATE TYPE "public"."EstadoCotizacion" AS ENUM ('PENDIENTE', 'APROBADA', 'VENDIDA', 'VENCIDA');

-- CreateTable
CREATE TABLE "public"."planes" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "precioMensual" DECIMAL(10,2) NOT NULL,
    "maxUsuarios" INTEGER,
    "maxSucursales" INTEGER NOT NULL DEFAULT 1,
    "modulos" TEXT[],
    "publico" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "planes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."empresas" (
    "id" TEXT NOT NULL,
    "ruc" TEXT NOT NULL,
    "razonSocial" TEXT NOT NULL,
    "nombreComercial" TEXT NOT NULL,
    "direccion" TEXT,
    "telefono" TEXT,
    "logoUrl" TEXT,
    "colorMarca" TEXT NOT NULL DEFAULT 'naranja',
    "regimen" "public"."RegimenTributario" NOT NULL DEFAULT 'MYPE',
    "planId" TEXT NOT NULL,
    "exentoPago" BOOLEAN NOT NULL DEFAULT false,
    "estado" "public"."EstadoEmpresa" NOT NULL DEFAULT 'PRUEBA',
    "pagadoHasta" TIMESTAMP(3),
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pseProveedor" TEXT,
    "pseTokenCifrado" TEXT,
    "sunatProduccion" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."pagos_suscripcion" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "periodo" TEXT NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "metodo" TEXT NOT NULL,
    "pagadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nota" TEXT,

    CONSTRAINT "pagos_suscripcion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."usuarios" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "esSuperAdmin" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."membresias" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "roles" "public"."Rol"[],
    "ajustes" JSONB NOT NULL DEFAULT '{}',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membresias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."auditoria" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT,
    "detalle" JSONB,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."sucursales" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "direccion" TEXT,
    "codigoSunat" TEXT NOT NULL DEFAULT '0000',
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "sucursales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."series" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT NOT NULL,
    "tipo" "public"."TipoComprobante" NOT NULL,
    "serie" TEXT NOT NULL,
    "correlativo" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "series_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."categorias" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."marcas" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "marcas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."productos" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "codigoBarras" TEXT,
    "nombre" TEXT NOT NULL,
    "categoriaId" TEXT,
    "marcaId" TEXT,
    "unidad" TEXT NOT NULL DEFAULT 'NIU',
    "unidadNombre" TEXT NOT NULL DEFAULT 'und',
    "permiteFraccion" BOOLEAN NOT NULL DEFAULT false,
    "costo" DECIMAL(12,4) NOT NULL DEFAULT 0,
    "precioMenor" DECIMAL(12,2) NOT NULL,
    "precioMayor" DECIMAL(12,2),
    "cantidadMayor" DECIMAL(12,3),
    "stockMinimo" DECIMAL(12,3) NOT NULL DEFAULT 0,
    "afectoIgv" BOOLEAN NOT NULL DEFAULT true,
    "icbper" BOOLEAN NOT NULL DEFAULT false,
    "ubicacion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "productos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."producto_presentaciones" (
    "id" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "unidad" TEXT NOT NULL,
    "factor" DECIMAL(12,3) NOT NULL,
    "precio" DECIMAL(12,2) NOT NULL,
    "codigoBarras" TEXT,

    CONSTRAINT "producto_presentaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."stocks" (
    "productoId" TEXT NOT NULL,
    "sucursalId" TEXT NOT NULL,
    "cantidad" DECIMAL(12,3) NOT NULL DEFAULT 0,

    CONSTRAINT "stocks_pkey" PRIMARY KEY ("productoId","sucursalId")
);

-- CreateTable
CREATE TABLE "public"."movimientos_inventario" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "tipo" "public"."TipoMovimiento" NOT NULL,
    "cantidad" DECIMAL(12,3) NOT NULL,
    "costoUnitario" DECIMAL(12,4) NOT NULL,
    "saldo" DECIMAL(12,3) NOT NULL,
    "referencia" TEXT,
    "motivo" TEXT,
    "usuarioId" TEXT NOT NULL,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movimientos_inventario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."clientes" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "tipoDoc" "public"."TipoDocumento" NOT NULL,
    "numeroDoc" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "direccion" TEXT,
    "telefono" TEXT,
    "email" TEXT,
    "limiteCredito" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."proveedores" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "ruc" TEXT NOT NULL,
    "razonSocial" TEXT NOT NULL,
    "contacto" TEXT,
    "telefono" TEXT,

    CONSTRAINT "proveedores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."cajas" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "abiertaEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cerradaEl" TIMESTAMP(3),
    "montoInicial" DECIMAL(12,2) NOT NULL,
    "montoContado" DECIMAL(12,2),
    "diferencia" DECIMAL(12,2),
    "observacion" TEXT,

    CONSTRAINT "cajas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."movimientos_caja" (
    "id" TEXT NOT NULL,
    "cajaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "metodo" "public"."MetodoPago" NOT NULL,
    "monto" DECIMAL(12,2) NOT NULL,
    "motivo" TEXT NOT NULL,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movimientos_caja_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ventas" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT NOT NULL,
    "cajaId" TEXT,
    "usuarioId" TEXT NOT NULL,
    "clienteId" TEXT,
    "tipo" "public"."TipoComprobante" NOT NULL,
    "serie" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "moneda" TEXT NOT NULL DEFAULT 'PEN',
    "opGravada" DECIMAL(12,2) NOT NULL,
    "opExonerada" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "igv" DECIMAL(12,2) NOT NULL,
    "icbper" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "descuento" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(12,2) NOT NULL,
    "credito" BOOLEAN NOT NULL DEFAULT false,
    "saldoPendiente" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "estado" "public"."EstadoVenta" NOT NULL DEFAULT 'EMITIDA',
    "ventaOrigenId" TEXT,
    "motivoNota" TEXT,

    CONSTRAINT "ventas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."venta_items" (
    "id" TEXT NOT NULL,
    "ventaId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "unidad" TEXT NOT NULL,
    "cantidad" DECIMAL(12,3) NOT NULL,
    "factor" DECIMAL(12,3) NOT NULL DEFAULT 1,
    "precioUnitario" DECIMAL(12,4) NOT NULL,
    "valorUnitario" DECIMAL(12,4) NOT NULL,
    "descuento" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "igv" DECIMAL(12,2) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "costoUnitario" DECIMAL(12,4) NOT NULL DEFAULT 0,

    CONSTRAINT "venta_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."pagos" (
    "id" TEXT NOT NULL,
    "ventaId" TEXT NOT NULL,
    "metodo" "public"."MetodoPago" NOT NULL,
    "monto" DECIMAL(12,2) NOT NULL,
    "referencia" TEXT,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."comprobantes_electronicos" (
    "id" TEXT NOT NULL,
    "ventaId" TEXT NOT NULL,
    "estado" "public"."EstadoSunat" NOT NULL DEFAULT 'PENDIENTE',
    "hash" TEXT,
    "xmlUrl" TEXT,
    "cdrUrl" TEXT,
    "pdfUrl" TEXT,
    "mensaje" TEXT,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "enviadoEl" TIMESTAMP(3),

    CONSTRAINT "comprobantes_electronicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."cotizaciones" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "clienteId" TEXT,
    "numero" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validaDias" INTEGER NOT NULL DEFAULT 7,
    "total" DECIMAL(12,2) NOT NULL,
    "estado" "public"."EstadoCotizacion" NOT NULL DEFAULT 'PENDIENTE',
    "ventaId" TEXT,

    CONSTRAINT "cotizaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."cotizacion_items" (
    "id" TEXT NOT NULL,
    "cotizacionId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "cantidad" DECIMAL(12,3) NOT NULL,
    "precioUnitario" DECIMAL(12,4) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "cotizacion_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."compras" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT NOT NULL,
    "proveedorId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "tipoDoc" TEXT NOT NULL,
    "serie" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "fechaEmision" TIMESTAMP(3) NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "igv" DECIMAL(12,2) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "credito" BOOLEAN NOT NULL DEFAULT false,
    "venceEl" TIMESTAMP(3),
    "saldoPendiente" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "creadoEl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "compras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."compra_items" (
    "id" TEXT NOT NULL,
    "compraId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "cantidad" DECIMAL(12,3) NOT NULL,
    "factor" DECIMAL(12,3) NOT NULL DEFAULT 1,
    "costoUnitario" DECIMAL(12,4) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "compra_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "planes_codigo_key" ON "public"."planes"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "empresas_ruc_key" ON "public"."empresas"("ruc");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "public"."usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "membresias_usuarioId_empresaId_key" ON "public"."membresias"("usuarioId", "empresaId");

-- CreateIndex
CREATE INDEX "auditoria_empresaId_creadoEl_idx" ON "public"."auditoria"("empresaId", "creadoEl");

-- CreateIndex
CREATE UNIQUE INDEX "series_empresaId_serie_key" ON "public"."series"("empresaId", "serie");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_empresaId_nombre_key" ON "public"."categorias"("empresaId", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "marcas_empresaId_nombre_key" ON "public"."marcas"("empresaId", "nombre");

-- CreateIndex
CREATE INDEX "productos_empresaId_codigoBarras_idx" ON "public"."productos"("empresaId", "codigoBarras");

-- CreateIndex
CREATE INDEX "productos_empresaId_nombre_idx" ON "public"."productos"("empresaId", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "productos_empresaId_codigo_key" ON "public"."productos"("empresaId", "codigo");

-- CreateIndex
CREATE INDEX "movimientos_inventario_empresaId_productoId_creadoEl_idx" ON "public"."movimientos_inventario"("empresaId", "productoId", "creadoEl");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_empresaId_tipoDoc_numeroDoc_key" ON "public"."clientes"("empresaId", "tipoDoc", "numeroDoc");

-- CreateIndex
CREATE UNIQUE INDEX "proveedores_empresaId_ruc_key" ON "public"."proveedores"("empresaId", "ruc");

-- CreateIndex
CREATE INDEX "cajas_empresaId_usuarioId_cerradaEl_idx" ON "public"."cajas"("empresaId", "usuarioId", "cerradaEl");

-- CreateIndex
CREATE INDEX "ventas_empresaId_fecha_idx" ON "public"."ventas"("empresaId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "ventas_empresaId_serie_numero_key" ON "public"."ventas"("empresaId", "serie", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "comprobantes_electronicos_ventaId_key" ON "public"."comprobantes_electronicos"("ventaId");

-- CreateIndex
CREATE UNIQUE INDEX "cotizaciones_empresaId_numero_key" ON "public"."cotizaciones"("empresaId", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "compras_empresaId_proveedorId_serie_numero_key" ON "public"."compras"("empresaId", "proveedorId", "serie", "numero");

-- AddForeignKey
ALTER TABLE "public"."empresas" ADD CONSTRAINT "empresas_planId_fkey" FOREIGN KEY ("planId") REFERENCES "public"."planes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."pagos_suscripcion" ADD CONSTRAINT "pagos_suscripcion_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."membresias" ADD CONSTRAINT "membresias_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."membresias" ADD CONSTRAINT "membresias_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."auditoria" ADD CONSTRAINT "auditoria_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sucursales" ADD CONSTRAINT "sucursales_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."series" ADD CONSTRAINT "series_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."series" ADD CONSTRAINT "series_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "public"."sucursales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."categorias" ADD CONSTRAINT "categorias_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marcas" ADD CONSTRAINT "marcas_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."productos" ADD CONSTRAINT "productos_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."productos" ADD CONSTRAINT "productos_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "public"."categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."productos" ADD CONSTRAINT "productos_marcaId_fkey" FOREIGN KEY ("marcaId") REFERENCES "public"."marcas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."producto_presentaciones" ADD CONSTRAINT "producto_presentaciones_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."productos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stocks" ADD CONSTRAINT "stocks_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stocks" ADD CONSTRAINT "stocks_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "public"."sucursales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimientos_inventario" ADD CONSTRAINT "movimientos_inventario_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimientos_inventario" ADD CONSTRAINT "movimientos_inventario_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "public"."sucursales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimientos_inventario" ADD CONSTRAINT "movimientos_inventario_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."clientes" ADD CONSTRAINT "clientes_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."proveedores" ADD CONSTRAINT "proveedores_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cajas" ADD CONSTRAINT "cajas_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cajas" ADD CONSTRAINT "cajas_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "public"."sucursales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimientos_caja" ADD CONSTRAINT "movimientos_caja_cajaId_fkey" FOREIGN KEY ("cajaId") REFERENCES "public"."cajas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ventas" ADD CONSTRAINT "ventas_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ventas" ADD CONSTRAINT "ventas_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "public"."sucursales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ventas" ADD CONSTRAINT "ventas_cajaId_fkey" FOREIGN KEY ("cajaId") REFERENCES "public"."cajas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ventas" ADD CONSTRAINT "ventas_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."venta_items" ADD CONSTRAINT "venta_items_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "public"."ventas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."venta_items" ADD CONSTRAINT "venta_items_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."pagos" ADD CONSTRAINT "pagos_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "public"."ventas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."comprobantes_electronicos" ADD CONSTRAINT "comprobantes_electronicos_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "public"."ventas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cotizaciones" ADD CONSTRAINT "cotizaciones_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cotizaciones" ADD CONSTRAINT "cotizaciones_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cotizacion_items" ADD CONSTRAINT "cotizacion_items_cotizacionId_fkey" FOREIGN KEY ("cotizacionId") REFERENCES "public"."cotizaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cotizacion_items" ADD CONSTRAINT "cotizacion_items_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."compras" ADD CONSTRAINT "compras_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "public"."empresas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."compras" ADD CONSTRAINT "compras_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "public"."sucursales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."compras" ADD CONSTRAINT "compras_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "public"."proveedores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."compra_items" ADD CONSTRAINT "compra_items_compraId_fkey" FOREIGN KEY ("compraId") REFERENCES "public"."compras"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."compra_items" ADD CONSTRAINT "compra_items_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
