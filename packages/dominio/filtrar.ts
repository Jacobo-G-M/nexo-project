import type { Heroe } from "./tipos";

export const filtrarHeroes = (
  heroes: Heroe[],
  nombre: string,
  rol: string | null = null
): Heroe[] => {
  const nombreNormalizado = nombre.toLocaleLowerCase().trim();
  const rolNormalizado = rol?.toLocaleLowerCase().trim();

  return heroes.filter((h) => {
    const nombreCoincide =
      !nombreNormalizado ||
      h.nombre.toLocaleLowerCase().includes(nombreNormalizado);
    const rolCoincide =
      !rolNormalizado || h.rol.toLocaleLowerCase().includes(rolNormalizado);
    return nombreCoincide && rolCoincide;
  });
};
