// Perú no cambia de horario: siempre UTC−5.
const OFFSET_H = 5;

function ahoraLima() {
  return new Date(Date.now() - OFFSET_H * 3600_000);
}

export function inicioDeHoy() {
  const l = ahoraLima();
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate(), OFFSET_H));
}

export function inicioDeMes() {
  const l = ahoraLima();
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), 1, OFFSET_H));
}

export function fechaLarga(d = new Date()) {
  const s = d.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Lima" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function saludo() {
  const h = ahoraLima().getUTCHours();
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}
