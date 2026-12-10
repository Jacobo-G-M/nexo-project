export type Heroe = {
  id: number;
  nombre: string;
  slug?: string;
  rol: string;
  faccionId?: number;
  poder?: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  descripcion?: string;
  arte?: {
    retrato: string;
    cuerpoCompleto?: string;
    columna: number;
    fila: number;
    columnas: number;
    filas: number;
  };
};

export type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};
