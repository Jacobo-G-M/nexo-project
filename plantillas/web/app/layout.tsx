import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./esqueleto.css";
import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";

// Paso 35: agrega aquí DM Sans y Space Grotesk con next/font y pon sus variables
// en la etiqueta <html>. El taller muestra el código en «Cómo conectarlo con la aplicación».

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>
        <footer className="pie-app">NEXO · Reto 04 · Frontend Universidad de Caldas</footer>
      </body>
    </html>
  );
}
