import { db } from "@/lib/db";

// Para que el servidor sepa si la app y la base de datos están vivas.
export async function GET() {
  await db.$queryRaw`SELECT 1`;
  return Response.json({ ok: true });
}
