# FerroSimple

Sistema de gestión para ferreterías, pensado para alquilarse por mes a muchas ferreterías (multiempresa).
Funciona en PC, tablet y celular.

## Qué hay hecho (Fase 1, inicio)

- Base de datos multiempresa completa: ferreterías, planes, usuarios, roles, productos con unidades y
  presentaciones, stock por local, kardex, clientes, proveedores, caja, ventas, comprobantes SUNAT,
  cotizaciones y compras (`prisma/schema.prisma`).
- 6 roles por ferretería con sus permisos (`src/lib/permisos.ts`).
- Inicio de sesión, y selección de ferretería para quien trabaja con varias (contador).
- Pantalla de Inicio estilo **tablero**: cada rol ve solo sus botones, con datos en vivo, buscador
  (Ctrl K) y atajos (F2 vender, F3 cotizar, F4 compra, F5 precio, F6 caja, F7 comprobantes).
- Menú lateral con las mismas áreas y colores; en tablet se vuelve una barra de íconos.
- Cálculo de IGV e ICBPER (`src/lib/igv.ts`).
- Listo para servidor: `Dockerfile`, `docker-compose.yml` con base de datos, HTTPS automático y
  respaldo diario.

Las demás pantallas existen en el menú pero muestran "en construcción".

## Estructura

| Carpeta | Qué contiene |
|---|---|
| `prisma/schema.prisma` | Todas las tablas |
| `prisma/seed.ts` | Planes, ferretería familiar (plan Cortesía) y ferretería demo |
| `src/lib/areas.ts` | Áreas, botones del tablero y paleta de colores por ferretería |
| `src/lib/permisos.ts` | Qué puede hacer cada rol |
| `src/lib/tenant.ts` | `contexto()`: ferretería, usuario y permisos de la sesión. **Toda consulta filtra por `empresa.id`** |
| `src/app/(app)/` | Pantallas internas (requieren sesión) |
| `src/components/` | Tablero, menú, íconos |

## Correrlo en tu computadora

Necesitas Node 22 y PostgreSQL 16.

```bash
cp .env.example .env          # y completa SESSION_SECRET
npm install
npx prisma migrate dev        # crea las tablas
npm run db:semilla            # datos de ejemplo
npm run dev                   # abre http://localhost:3000
```

### Usuarios de ejemplo (clave: `Ferro2026!`)

| Correo | Rol |
|---|---|
| dueno@demo.pe | Dueño |
| admin@demo.pe | Administrador |
| cajero@demo.pe | Cajero |
| vendedor@demo.pe | Vendedor |
| almacen@demo.pe | Almacenero |
| contador@demo.pe | Contador (2 ferreterías) |
| papa@ferreteria-familiar.pe | Dueño de la ferretería familiar |

**Antes de usarlo de verdad:** cambia el RUC y nombre de la ferretería familiar en `prisma/seed.ts`
y las contraseñas de todos los usuarios.

## Subirlo a un servidor

1. Contrata un servidor (VPS) con Ubuntu, 2 GB de RAM como mínimo, e instala Docker.
2. Apunta tu dominio (ej. `app.ferrosimple.pe`) a la IP del servidor.
3. En el servidor:

```bash
git clone <tu-repositorio> ferrosimple && cd ferrosimple
cp .env.example .env          # completa SESSION_SECRET, DB_PASSWORD y DOMINIO
docker compose up -d --build
```

La primera vez, carga los planes y la ferretería familiar:

```bash
docker build --target build -t ferrosimple-build .
docker run --rm --network ferrosimple_default \
  -e DATABASE_URL="postgresql://ferro:TU_DB_PASSWORD@db:5432/ferrosimple" \
  ferrosimple-build npx prisma db seed
```

> Los archivos de Docker todavía no se han probado en un servidor real; la primera instalación
> conviene hacerla juntos.

Los respaldos diarios quedan en la carpeta `respaldos/`. Cópialos también fuera del servidor.

## Publicarlo con Neon + Vercel (recomendado para empezar)

1. En **Neon** crea el proyecto `ferrosimple` en la región **São Paulo (aws-sa-east-1)**.
2. En **Vercel** importa el repositorio de GitHub y agrega estas variables de entorno:
   - `DATABASE_URL`: conexión de Neon **con** "Connection pooling" activado.
   - `DATABASE_URL_UNPOOLED`: conexión de Neon **sin** "Connection pooling".
   - `SESSION_SECRET`: 40 o más caracteres al azar.
   - `SEED_CLAVE`: la contraseña inicial de los usuarios (elige una segura).
3. Publica. Vercel corre `vercel-build`: crea las tablas, carga los datos iniciales la primera vez
   y compila la app.
