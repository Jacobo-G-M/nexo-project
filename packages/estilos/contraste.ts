const HEX_VALIDO = /^#[0-9a-fA-F]{6}$/;

function linealizarCanal(valor8Bits: number): number {
  const c = valor8Bits / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminancia(hex: string): number {
  if (!HEX_VALIDO.test(hex)) {
    throw new Error(`Color hexadecimal inválido: ${hex}`);
  }

  const r = linealizarCanal(Number.parseInt(hex.slice(1, 3), 16));
  const g = linealizarCanal(Number.parseInt(hex.slice(3, 5), 16));
  const b = linealizarCanal(Number.parseInt(hex.slice(5, 7), 16));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const l1 = luminancia(a);
  const l2 = luminancia(b);
  const mayor = Math.max(l1, l2);
  const menor = Math.min(l1, l2);

  return Math.round(((mayor + 0.05) / (menor + 0.05)) * 100) / 100;
}

export function cumpleAA(
  texto: string,
  fondo: string,
  grande = false
): boolean {
  return contraste(texto, fondo) >= (grande ? 3 : 4.5);
}
