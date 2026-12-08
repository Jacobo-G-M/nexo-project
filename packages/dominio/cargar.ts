export async function cargarJSON<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Error ${res.status}`);
  }
  return (await res.json()) as T;
}
