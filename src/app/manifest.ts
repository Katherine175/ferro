import type { MetadataRoute } from "next";

// Permite "instalar" FerroSimple en la tablet como si fuera una app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FerroSimple",
    short_name: "FerroSimple",
    description: "Gestión para ferreterías",
    start_url: "/inicio",
    display: "standalone",
    orientation: "any",
    background_color: "#ecebe7",
    theme_color: "#262d2a",
    icons: [{ src: "/icono.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
