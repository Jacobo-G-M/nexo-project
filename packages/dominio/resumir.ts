import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  if (!equipo.length) {
    return { coste: 0, potencia: 0, roles: [] as string[] };
  }

  const { coste, potenciaTotal, roles } = equipo.reduce(
    (acc, h) => {
      acc.coste += h.coste;
      acc.potenciaTotal += h.fuerza + h.inteligencia + h.velocidad;
      acc.roles.add(h.rol);
      return acc;
    },
    { coste: 0, potenciaTotal: 0, roles: new Set<string>() }
  );

  return {
    coste,
    potencia: Math.round(potenciaTotal / 3),
    roles: [...roles],
  };
}
