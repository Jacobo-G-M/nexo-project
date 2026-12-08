import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const textoNormalizado = texto.toLocaleLowerCase().trim();
  if (!textoNormalizado) return [...heroes];

  return heroes.filter((h) =>
    h.nombre.toLocaleLowerCase().includes(textoNormalizado)
  );
};
