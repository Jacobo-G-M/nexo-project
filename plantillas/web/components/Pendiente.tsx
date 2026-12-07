import type { ReactNode } from "react";

type Props = {
  pasos: number[];
  titulo: string;
  children: ReactNode;
};

// Marca una parte de la app que todavía no está construida. Cuando termines esa
// parte, borra el <Pendiente> y pon tu componente en su lugar. En la entrega no
// debe quedar ninguno.
export function Pendiente({ pasos, titulo, children }: Props) {
  return (
    <div className="pendiente" role="note">
      <strong>
        {pasos.length === 1 ? "Paso" : "Pasos"} {pasos.join(", ")} · {titulo}
      </strong>
      <p>{children}</p>
    </div>
  );
}
