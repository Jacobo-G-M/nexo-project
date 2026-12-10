import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./esqueleto.css";
import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fuente-dm-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fuente-space-grotesk",
});

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${spaceGrotesk.variable}`}
    >
      <body>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>
        <footer className="pie-app">
          NEXO · Reto 04 · Frontend Universidad de Caldas
        </footer>
      </body>
    </html>
  );
}
