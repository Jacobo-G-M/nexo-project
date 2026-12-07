"use client";

import type { ReactNode } from "react";
import { SesionProveedor } from "../context/sesion";
import { EquipoProveedor } from "../context/equipo";

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <SesionProveedor>
      <EquipoProveedor>{children}</EquipoProveedor>
    </SesionProveedor>
  );
}
