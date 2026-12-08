export function serializarFiltros(nombre: string, rol: string): string {
  const params = new URLSearchParams();
  
  params.set("nombre", nombre.trim());
  params.set("rol", rol.trim());
  return params.toString();
}
