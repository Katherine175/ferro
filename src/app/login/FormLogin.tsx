"use client";

import { useActionState } from "react";
import { ingresar, type EstadoLogin } from "./actions";

export function FormLogin() {
  const [estado, accion, enviando] = useActionState<EstadoLogin, FormData>(ingresar, {});
  return (
    <form action={accion} className="acceso-form" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="campo">
        <label htmlFor="email">Correo</label>
        <input id="email" name="email" type="email" autoComplete="username" required inputMode="email" />
      </div>
      <div className="campo">
        <label htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {estado.error && <p className="aviso bad" role="alert">{estado.error}</p>}
      <button className="boton" type="submit" disabled={enviando}>
        {enviando ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
