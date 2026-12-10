function limpiarBarraFinal(url: string): string {
  return url.replace(/\/+$/, "");
}

async function consultarEstado(url: string): Promise<number | null> {
  try {
    const respuesta = await fetch(url);
    return respuesta.status;
  } catch {
    return null;
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const urlFrontend = `${limpiarBarraFinal(frontend)}/catalogo`;
  const urlApi = `${limpiarBarraFinal(api)}/salud`;

  const [estadoFrontend, estadoApi] = await Promise.all([
    consultarEstado(urlFrontend),
    consultarEstado(urlApi),
  ]);

  return {
    lista: estadoFrontend === 200 && estadoApi === 200,
    frontend: estadoFrontend,
    api: estadoApi,
  };
}
