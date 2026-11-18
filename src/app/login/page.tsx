import { FormLogin } from "./FormLogin";

export const metadata = { title: "Ingresar · FerroSimple" };

export default function Login() {
  return (
    <main className="acceso">
      <div className="acceso-caja">
        <div className="marca">
          <div className="logo">FS</div>
          <div>
            <b>FerroSimple</b>
            <small>Gestión para ferreterías</small>
          </div>
        </div>
        <h1 style={{ fontSize: 22 }}>Ingresa a tu ferretería</h1>
        <FormLogin />
      </div>
    </main>
  );
}
